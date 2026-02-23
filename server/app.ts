import { readFileSync } from "fs";
import { resolve } from "path";
import express, { type Request, type Response, type NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import OpenAI from "openai";

function loadEnvFile() {
  try {
    const envPath = resolve(process.cwd(), ".env");
    const content = readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {}
}
loadEnvFile();

let prisma: PrismaClient;
let openai: OpenAI | null = null;
let openaiChecked = false;

function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

export function createApp() {
  const app = express();

  if (!prisma) prisma = new PrismaClient();

  if (!openaiChecked) {
    const key = process.env.OPENAI_API_KEY;
    if (key && key.startsWith("sk-")) {
      openai = new OpenAI({ apiKey: key });
      console.log("[api] OpenAI initialized");
    } else {
      console.log("[api] No valid OPENAI_API_KEY — using fallback mode");
    }
    openaiChecked = true;
  }

  app.use(express.json());

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error("[api] Unhandled error:", err.message);
    res.status(500).json({ error: "Internal server error" });
  });

  const TASK_COLORS = ["#D5583C", "#99A0CB", "#9BC184"];
  const TASK_TIMES = ["09:00", "11:00", "14:00"];

  function serializeTask(task: any) {
    return {
      ...task,
      steps: task.steps ? (typeof task.steps === "string" ? JSON.parse(task.steps) : task.steps) : [],
    };
  }

  // ── Tasks CRUD ──────────────────────────────────────────

  app.get("/api/tasks", asyncHandler(async (_req, res) => {
    const tasks = await prisma.task.findMany({ orderBy: { createdAt: "asc" } });
    res.json({ tasks: tasks.map(serializeTask) });
  }));

  app.post("/api/tasks", asyncHandler(async (req, res) => {
    const task = await prisma.task.create({
      data: {
        title: req.body.title || "New Task",
        subtitle: req.body.subtitle,
        time: req.body.time,
        duration: req.body.duration,
        color: req.body.color,
        priority: req.body.priority,
        isPersonal: req.body.isPersonal ?? false,
        completed: req.body.completed ?? false,
        whyItMatters: req.body.whyItMatters,
        steps: req.body.steps ? JSON.stringify(req.body.steps) : null,
        scheduledDate: req.body.scheduledDate,
        provider: req.body.provider,
      },
    });
    res.json({ task: serializeTask(task) });
  }));

  app.get("/api/tasks/:id", asyncHandler(async (req, res) => {
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) { res.status(404).json({ error: "Task not found" }); return; }
    res.json({ task: serializeTask(task) });
  }));

  app.put("/api/tasks/:id", asyncHandler(async (req, res) => {
    const data: Record<string, unknown> = {};
    const fields = ["title", "subtitle", "time", "duration", "color", "priority", "isPersonal", "completed", "whyItMatters", "scheduledDate", "provider"];
    for (const f of fields) {
      if (req.body[f] !== undefined) data[f] = req.body[f];
    }
    if (req.body.steps !== undefined) data.steps = JSON.stringify(req.body.steps);
    try {
      const task = await prisma.task.update({ where: { id: req.params.id }, data });
      res.json({ task: serializeTask(task) });
    } catch {
      res.status(404).json({ error: "Task not found" });
    }
  }));

  app.delete("/api/tasks/:id", asyncHandler(async (req, res) => {
    try {
      await prisma.task.delete({ where: { id: req.params.id } });
      res.json({ success: true });
    } catch {
      res.status(404).json({ error: "Task not found" });
    }
  }));

  // ── Auto-reschedule incomplete past tasks to the next day ──
  app.post("/api/tasks/reschedule-overdue", asyncHandler(async (_req, res) => {
    const today = new Date().toISOString().split("T")[0];

    const overdue = await prisma.task.findMany({
      where: {
        completed: false,
        scheduledDate: { not: null, lt: today },
      },
    });

    if (overdue.length === 0) {
      res.json({ rescheduled: 0, tasks: [] });
      return;
    }

    const rescheduledTasks: { title: string; from: string; to: string }[] = [];

    for (const task of overdue) {
      const oldDate = task.scheduledDate!;
      const next = new Date(oldDate + "T00:00:00");
      next.setDate(next.getDate() + 1);
      let newDate = next.toISOString().split("T")[0];
      if (newDate < today) newDate = today;

      await prisma.task.update({
        where: { id: task.id },
        data: { scheduledDate: newDate },
      });
      rescheduledTasks.push({ title: task.title, from: oldDate, to: newDate });
    }

    console.log(`[api] Rescheduled ${overdue.length} overdue task(s)`);
    res.json({ rescheduled: overdue.length, tasks: rescheduledTasks });
  }));

  // ── Generate Tasks ────────────────────────────────────────

  const GENERATE_PROMPT = `You are 3Step, an AI productivity coach. Given a project description and context, generate exactly 3 focused, actionable tasks for today.

Return a JSON object with a "tasks" array containing exactly 3 objects, each with:
- title: Clear, action-oriented task title (max 60 chars)
- priority: "High", "Medium", or "Low"
- time: Suggested start time in HH:MM format
- duration: Estimated time (e.g. "45 min", "30 min", "40 min")
- whyItMatters: 1-2 sentences explaining why this task matters
- steps: Array of exactly 3 concrete sub-steps

Assign priorities: first task High, second Medium, third High.
Adapt duration and complexity based on energy level and time available.`;

  function fallbackTasks(desc: string) {
    const topic = desc.split(" ").filter(Boolean).slice(0, 4).join(" ") || "your project";
    return [
      { title: `Research and plan ${topic}`, priority: "High", time: "09:00", duration: "45 min", whyItMatters: `Understanding the landscape is essential before taking action on ${topic}.`, steps: ["Research 3-5 examples or competitors", "Identify key requirements and constraints", "Create a simple action plan document"] },
      { title: `Build core foundation for ${topic}`, priority: "Medium", time: "11:00", duration: "30 min", whyItMatters: "The foundation work determines the quality of everything that follows.", steps: ["Set up the basic structure", "Create the first working version", "Review and adjust the approach"] },
      { title: `Share and get feedback on ${topic}`, priority: "High", time: "14:00", duration: "40 min", whyItMatters: "Early feedback prevents wasted effort and helps you iterate faster.", steps: ["Share your work with 2-3 people", "Collect specific feedback", "Plan tomorrow's 3 steps based on insights"] },
    ];
  }

  app.post("/api/generate-tasks", asyncHandler(async (req, res) => {
    const { projectDescription, deadline, timeAvailable, energy, mode } = req.body;
    if (!projectDescription?.trim()) {
      res.status(400).json({ error: "Project description is required" });
      return;
    }
    const today = new Date().toISOString().split("T")[0];

    await prisma.task.deleteMany({ where: { scheduledDate: today } });

    let tasksData;
    if (openai) {
      try {
        const c = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: GENERATE_PROMPT },
            { role: "user", content: `Project: ${projectDescription}\nDeadline: ${deadline || "None"}\nTime: ${timeAvailable || "1h"}\nEnergy: ${energy || "Med"}\nMode: ${mode || "Medium"}` },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        });
        const r = JSON.parse(c.choices[0].message?.content || "{}");
        tasksData = Array.isArray(r.tasks) && r.tasks.length >= 3 ? r.tasks : fallbackTasks(projectDescription);
      } catch (e: any) {
        console.error("[api] OpenAI error:", e.message);
        tasksData = fallbackTasks(projectDescription);
      }
    } else {
      tasksData = fallbackTasks(projectDescription);
    }

    const saved = [];
    for (let i = 0; i < Math.min(tasksData.length, 3); i++) {
      const t = tasksData[i];
      const task = await prisma.task.create({
        data: {
          title: t.title,
          subtitle: `${t.priority || "Medium"} priority`,
          time: t.time || TASK_TIMES[i],
          duration: t.duration || "30 min",
          color: TASK_COLORS[i],
          priority: t.priority || "Medium",
          isPersonal: false,
          completed: false,
          whyItMatters: t.whyItMatters || "",
          steps: JSON.stringify(t.steps || []),
          scheduledDate: today,
          provider: openai ? "openai" : "fallback",
        },
      });
      saved.push(serializeTask(task));
    }
    res.json({ tasks: saved });
  }));

  // ── Simplify Task ─────────────────────────────────────────

  app.post("/api/simplify-task", asyncHandler(async (req, res) => {
    const { taskTitle, currentDuration } = req.body;
    const fb = { title: taskTitle, duration: "15 min", steps: ["Focus on the single most important part", "Skip the research — use what you know", "Get it to 80% done and move on"] };
    if (!openai) { res.json({ task: fb }); return; }
    try {
      const c = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: 'Simplify this task into a 10-15 minute version. Return JSON: { "title": "...", "duration": "15 min", "steps": ["step1", "step2", "step3"] }' },
          { role: "user", content: `Task: ${taskTitle}\nCurrent duration: ${currentDuration}` },
        ],
        max_tokens: 300,
      });
      const r = JSON.parse(c.choices[0].message?.content || "{}");
      res.json({ task: r.title ? r : fb });
    } catch {
      res.json({ task: fb });
    }
  }));

  // ── Project ───────────────────────────────────────────────

  app.post("/api/project", asyncHandler(async (req, res) => {
    await prisma.project.deleteMany();
    const project = await prisma.project.create({
      data: {
        description: req.body.description,
        deadline: req.body.deadline,
        timeAvailable: req.body.timeAvailable,
        energy: req.body.energy,
        mode: req.body.mode,
      },
    });
    res.json({ project });
  }));

  app.get("/api/project", asyncHandler(async (_req, res) => {
    const project = await prisma.project.findFirst({ orderBy: { createdAt: "desc" } });
    res.json({ project: project || { description: "" } });
  }));

  // ── Chat ──────────────────────────────────────────────────

  const CHAT_PROMPT = `You are 3Step AI, a friendly productivity coach. Break tasks into 3 clear steps. Use bold formatting (**Step 1**, **Step 2**, **Step 3**). Be concise and encouraging. Under 300 words.`;

  function chatFallback(msg: string): string {
    const l = msg.toLowerCase();
    if (l.includes("plan") || l.includes("step"))
      return "Here's a focused 3-step plan:\n\n**Step 1: Define the Goal**\nGet clear on exactly what \"done\" looks like.\n\n**Step 2: Break It Down**\nSplit the work into 3 chunks of 15-30 minutes each.\n\n**Step 3: Execute with Focus**\nSet a timer and tackle step one. Momentum builds from action.\n\nYou've got this!";
    if (l.includes("task") || l.includes("todo"))
      return "Let me help:\n\n**Step 1: Start small** — pick the easiest sub-task first\n**Step 2: Build momentum** — use that energy for the core work\n**Step 3: Ship it** — get to 80% and move on\n\nDone is better than perfect!";
    return "Here's my suggestion:\n\n**Step 1:** Clarify what outcome you want\n**Step 2:** Identify the single most important action\n**Step 3:** Do that action in the next 30 minutes\n\nWant me to create a more specific plan?";
  }

  app.post("/api/chat", asyncHandler(async (req, res) => {
    const { message, history } = req.body;
    if (!message?.trim()) { res.status(400).json({ error: "Message is required" }); return; }
    if (!openai) { res.json({ response: chatFallback(message) }); return; }
    try {
      const msgs: any[] = [{ role: "system", content: CHAT_PROMPT }];
      if (Array.isArray(history)) msgs.push(...history.slice(-10));
      msgs.push({ role: "user", content: message });
      const c = await openai.chat.completions.create({ model: "gpt-4o-mini", messages: msgs, temperature: 0.7, max_tokens: 500 });
      res.json({ response: c.choices[0].message?.content || chatFallback(message) });
    } catch {
      res.json({ response: chatFallback(message) });
    }
  }));

  // ── Data Management ───────────────────────────────────────

  app.delete("/api/delete-all-data", asyncHandler(async (_req, res) => {
    await prisma.task.deleteMany();
    await prisma.project.deleteMany();
    await prisma.chatMessage.deleteMany();
    res.json({ success: true });
  }));

  // ── Subscription (always premium locally) ─────────────────

  app.get("/api/subscription", (_req, res) => {
    res.json({ isPremium: true, trialDaysRemaining: 30, trialExpired: false });
  });

  app.post("/api/activate-premium", (_req, res) => {
    res.json({ success: true });
  });

  // ── Stats ─────────────────────────────────────────────────

  app.get("/api/stats", asyncHandler(async (_req, res) => {
    const today = new Date().toISOString().split("T")[0];
    const [total, completed, todayTotal, todayDone] = await Promise.all([
      prisma.task.count(),
      prisma.task.count({ where: { completed: true } }),
      prisma.task.count({ where: { scheduledDate: today } }),
      prisma.task.count({ where: { scheduledDate: today, completed: true } }),
    ]);

    const dates = await prisma.task.findMany({
      where: { completed: true },
      select: { scheduledDate: true },
      distinct: ["scheduledDate"],
      orderBy: { scheduledDate: "desc" },
    });
    let streak = 0;
    const d = new Date();
    for (const row of dates) {
      if (row.scheduledDate === d.toISOString().split("T")[0]) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }

    res.json({
      total, completed, todayTotal, todayDone, streak,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    });
  }));

  // ── AI Daily Brief ────────────────────────────────────────

  app.post("/api/daily-brief", asyncHandler(async (_req, res) => {
    const today = new Date().toISOString().split("T")[0];
    const [tasks, project] = await Promise.all([
      prisma.task.findMany({ where: { scheduledDate: today } }),
      prisma.project.findFirst({ orderBy: { createdAt: "desc" } }),
    ]);
    const done = tasks.filter((t) => t.completed).length;
    const total = tasks.length;
    const hour = new Date().getHours();

    if (!openai) {
      let message: string;
      if (total === 0) message = "Ready to make progress? Describe your project and I'll create 3 focused steps.";
      else if (done === total) message = "All tasks done! You crushed it today. Rest well — tomorrow brings new opportunities.";
      else if (hour < 12) message = `Good morning! ${total - done} task${total - done > 1 ? "s" : ""} ahead. Start with the first one — momentum builds from action.`;
      else if (hour < 18) message = `${done}/${total} done. Keep the momentum — you're making great progress!`;
      else message = `Evening check-in: ${done}/${total} completed. ${total - done > 0 ? "There's still time to finish strong!" : ""}`;
      res.json({ message, motivation: "Small steps lead to big results.", focusTip: "Start with the easiest task to build momentum." });
      return;
    }

    try {
      const c = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: 'You are 3Step AI, a warm productivity coach. Generate a personalized daily brief. Return JSON: { "message": "...", "motivation": "...", "focusTip": "..." }. 1-2 sentences each. Encouraging, not pushy.' },
          { role: "user", content: `Hour: ${hour}. Tasks: ${total}, Done: ${done}. List: ${tasks.map((t) => `${t.title} (${t.completed ? "done" : "pending"})`).join(", ")}. Project: ${project?.description || "Not set"}.` },
        ],
        temperature: 0.8,
        max_tokens: 300,
      });
      const parsed = JSON.parse(c.choices[0].message?.content || "{}");
      res.json({
        message: parsed.message || "Let's make today count!",
        motivation: parsed.motivation || "Progress over perfection.",
        focusTip: parsed.focusTip || "Start with your highest priority task.",
      });
    } catch {
      res.json({ message: "Let's make today count!", motivation: "Progress over perfection.", focusTip: "Start with your highest priority task." });
    }
  }));

  // ── AI Insights ───────────────────────────────────────────

  app.post("/api/ai-insights", asyncHandler(async (_req, res) => {
    const all = await prisma.task.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
    const done = all.filter((t) => t.completed);
    const rate = all.length > 0 ? Math.round((done.length / all.length) * 100) : 0;

    if (!openai) {
      res.json({
        insights: [
          `${done.length} out of ${all.length} tasks completed (${rate}%).`,
          all.length >= 3 ? "You're building a great daily planning habit!" : "Generate your first daily plan to get started.",
          "Tip: Complete your hardest task first thing in the morning.",
        ],
        weekSummary: `${done.length} tasks completed. ${rate >= 67 ? "Excellent pace!" : "Room to grow!"}`,
      });
      return;
    }

    try {
      const c = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: 'Analyze productivity data. Return JSON: { "insights": ["...", "...", "..."], "weekSummary": "..." }. Be specific and encouraging.' },
          { role: "user", content: `Total: ${all.length}. Done: ${done.length}. Rate: ${rate}%. Recent: ${all.slice(0, 10).map((t) => `"${t.title}" (${t.completed ? "done" : t.priority})`).join(", ")}.` },
        ],
        max_tokens: 400,
      });
      const parsed = JSON.parse(c.choices[0].message?.content || "{}");
      res.json({
        insights: Array.isArray(parsed.insights) ? parsed.insights : ["Keep going!"],
        weekSummary: parsed.weekSummary || `${done.length} done.`,
      });
    } catch {
      res.json({ insights: ["Keep going!", `${rate}% completion rate.`, "Try starting earlier."], weekSummary: `${done.length} done.` });
    }
  }));

  // ── AI Smart Reschedule ───────────────────────────────────

  app.post("/api/ai-reschedule", asyncHandler(async (req, res) => {
    const { taskId } = req.body;
    if (!taskId) { res.status(400).json({ error: "taskId is required" }); return; }

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) { res.status(404).json({ error: "Task not found" }); return; }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const newDate = tomorrow.toISOString().split("T")[0];

    await prisma.task.update({ where: { id: taskId }, data: { scheduledDate: newDate, time: "10:00" } });

    let message = `"${task.title}" moved to tomorrow at 10:00. Fresh start!`;
    if (openai) {
      try {
        const c = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: 'A task was rescheduled. Give a brief encouraging message. Return JSON: { "message": "..." }' },
            { role: "user", content: `Task "${task.title}" rescheduled to tomorrow. Duration: ${task.duration}.` },
          ],
          max_tokens: 100,
        });
        const r = JSON.parse(c.choices[0].message?.content || "{}");
        if (r.message) message = r.message;
      } catch {}
    }
    res.json({ message, newDate, newTime: "10:00" });
  }));

  // ── AI Simplify Task ──────────────────────────────────────

  const SIMPLIFY_PROMPT = `You are 3Step AI, a productivity coach. Given a task, provide:
1. A simplified 15-min version of the task
2. 3-4 concrete solutions/approaches to accomplish this task
3. Potential obstacles and how to overcome them

Return JSON:
{
  "title": "simplified task title",
  "duration": "15 min",
  "steps": ["step 1", "step 2", "step 3"],
  "whyItMatters": "why this simplified version still delivers value",
  "solutions": [
    { "approach": "short title", "description": "1-2 sentences explaining this approach", "effort": "Low|Medium|High", "timeNeeded": "10 min|30 min|1h" }
  ],
  "obstacles": [
    { "problem": "what might go wrong", "fix": "how to handle it" }
  ],
  "quickWin": "The single fastest thing to do right now in 5 minutes"
}
Be specific to the task. Use simple language. Be encouraging.`;

  function fallbackSimplify(title: string) {
    return {
      title, duration: "15 min",
      steps: ["Focus on the most important part", "Skip research — use what you know", "Get to 80% and move on"],
      whyItMatters: "A simplified version lets you progress without overwhelm.",
      solutions: [
        { approach: "Break it smaller", description: "Split into 3 micro-tasks of 5 minutes each. Do the first one now.", effort: "Low", timeNeeded: "15 min" },
        { approach: "Use a template", description: "Find an existing template or example online and adapt it instead of starting from scratch.", effort: "Low", timeNeeded: "20 min" },
        { approach: "Ask for help", description: "Delegate part of it or ask someone who's done it before for quick guidance.", effort: "Medium", timeNeeded: "10 min" },
        { approach: "Minimum viable version", description: "Do the simplest possible version that still delivers value. Polish later.", effort: "Low", timeNeeded: "15 min" },
      ],
      obstacles: [
        { problem: "Feeling overwhelmed by scope", fix: "Focus only on the next 15 minutes, not the whole task" },
        { problem: "Not sure where to start", fix: "Start with the easiest sub-part to build momentum" },
        { problem: "Perfectionism blocking progress", fix: "Done is better than perfect — aim for 80%" },
      ],
      quickWin: "Open a blank document and write the first 3 bullet points that come to mind about this task.",
    };
  }

  app.post("/api/ai-simplify/:id", asyncHandler(async (req, res) => {
    const task = await prisma.task.findUnique({ where: { id: req.params.id } });
    if (!task) { res.status(404).json({ error: "Task not found" }); return; }

    let s: any = null;
    if (openai) {
      try {
        const c = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SIMPLIFY_PROMPT },
            { role: "user", content: `Task: ${task.title}\nDuration: ${task.duration}\nPriority: ${task.priority}\nSteps: ${task.steps}\nWhy it matters: ${task.whyItMatters}` },
          ],
          max_tokens: 800,
        });
        s = JSON.parse(c.choices[0].message?.content || "{}");
      } catch {}
    }
    if (!s?.title) {
      s = fallbackSimplify(task.title);
    }
    if (!s.solutions?.length) s.solutions = fallbackSimplify(task.title).solutions;
    if (!s.obstacles?.length) s.obstacles = fallbackSimplify(task.title).obstacles;
    if (!s.quickWin) s.quickWin = fallbackSimplify(task.title).quickWin;

    const updated = await prisma.task.update({
      where: { id: req.params.id },
      data: { duration: s.duration, steps: JSON.stringify(s.steps), whyItMatters: s.whyItMatters || task.whyItMatters, subtitle: `${task.priority} priority · Simplified` },
    });
    res.json({
      task: serializeTask(updated),
      message: "Task simplified to 15 minutes!",
      solutions: s.solutions,
      obstacles: s.obstacles,
      quickWin: s.quickWin,
    });
  }));

  // ── Onboarding AI Chat (multi-step) ──────────────────────

  const ONBOARDING_PROMPTS: Record<string, string> = {
    welcome: `You are 3Step, a warm and friendly AI onboarding assistant inside a productivity app.
This is the user's FIRST login. Greet them warmly by name if provided.
Then ask them to describe their project/business idea using this guided template:

1. What are you building?
2. Who is it for?
3. What problem does it solve?
4. How will it make money?
5. What resources do you have? (time, budget, skills, team)

Keep it conversational, warm, encouraging. Under 120 words. Use line breaks for readability.
Do NOT use markdown headers. Use simple text with line breaks.`,

    summarize: `You are 3Step AI. The user just described their project.
Create a clear 5-7 line summary of their project.
End with: "Is this accurate? Reply Yes to continue, or tell me what to adjust."
Be concise. Under 100 words. No markdown headers.`,

    schema: `You are 3Step AI project architect. Based on the conversation, create a complete Project Schema.
Return a JSON object with EXACTLY this structure:
{
  "projectName": "short name (max 40 chars)",
  "mission": "one sentence mission",
  "targetUsers": "who this is for",
  "coreOffer": "the product/service",
  "revenueModel": "how it makes money",
  "assumptions": ["assumption 1", "assumption 2", "assumption 3"],
  "constraints": { "time": "...", "budget": "...", "tech": "..." },
  "phases": [
    {
      "name": "Phase name",
      "objective": "What this phase achieves",
      "deliverables": ["deliverable 1", "deliverable 2"],
      "definitionOfDone": "How we know this phase is complete"
    }
  ],
  "risks": [
    { "risk": "description", "mitigation": "how to handle it" }
  ],
  "successMetrics": ["metric 1", "metric 2", "metric 3", "metric 4", "metric 5"]
}
Include 4-6 phases. Include 5 risks. Include 5 success metrics. Be specific and actionable.`,

    plan: `You are 3Step AI execution planner. Based on the project schema and conversation, create a 14-day execution plan.
HARD RULES:
- EXACTLY 3 tasks per day, no more
- Tasks must be executable actions (verb + deliverable)
- Each task takes 20-45 minutes
- Day 7 is a weekly review day
- Day 10 is a validation day (calls, surveys, testing)
- If something is huge, split across days
- Include uncertainty-reducing tasks (research, validation, calls)

Return a JSON object:
{
  "durationWeeks": 2,
  "totalTasks": 42,
  "days": [
    {
      "day": 1,
      "date": "2026-02-19",
      "theme": "Research & Setup",
      "isReview": false,
      "isValidation": false,
      "tasks": [
        { "title": "action verb + specific deliverable (max 50 chars)", "minutes": 30, "deliverable": "what you'll have when done" }
      ]
    }
  ],
  "todayStart": [
    { "title": "first task to do RIGHT NOW", "minutes": 25, "deliverable": "outcome" },
    { "title": "second task", "minutes": 30, "deliverable": "outcome" },
    { "title": "third task", "minutes": 20, "deliverable": "outcome" }
  ]
}
Start dates from today. Use simple language. Be specific, not generic. EXACTLY 3 tasks per day, 14 days.`,
  };

  function fallbackSchema(desc: string) {
    const topic = desc.split(" ").filter(Boolean).slice(0, 5).join(" ") || "Your Project";
    return {
      projectName: topic,
      mission: `Build and launch ${topic} to solve a real problem.`,
      targetUsers: "People who need this solution",
      coreOffer: topic,
      revenueModel: "To be validated during research phase",
      assumptions: [
        "There is demand for this solution",
        "The target audience can be reached online",
        "An MVP can be built within 2 weeks",
      ],
      constraints: { time: "2 weeks sprint", budget: "Bootstrap / low budget", tech: "Standard web technologies" },
      phases: [
        { name: "Research & Validation", objective: "Understand the market and validate demand", deliverables: ["Market research doc", "5 customer interviews", "Competitor analysis"], definitionOfDone: "Clear understanding of market need" },
        { name: "Planning & Design", objective: "Define the MVP and create wireframes", deliverables: ["Feature list", "User flow diagram", "Basic wireframes"], definitionOfDone: "Approved MVP scope and design" },
        { name: "Build MVP", objective: "Create a working minimum viable product", deliverables: ["Functional prototype", "Landing page", "Core feature working"], definitionOfDone: "MVP ready for first users" },
        { name: "Launch & Feedback", objective: "Get real users and collect feedback", deliverables: ["Launch announcement", "10 beta users", "Feedback report"], definitionOfDone: "First users onboarded and feedback collected" },
      ],
      risks: [
        { risk: "No real demand", mitigation: "Validate with 5+ interviews before building" },
        { risk: "Scope creep", mitigation: "Stick to 3 tasks/day, defer extras" },
        { risk: "Technical blockers", mitigation: "Use proven tools, avoid over-engineering" },
        { risk: "Running out of motivation", mitigation: "Small daily wins, track progress visually" },
        { risk: "No revenue model", mitigation: "Test willingness to pay in week 1" },
      ],
      successMetrics: ["5+ validated customer interviews", "Working MVP in 14 days", "10 beta sign-ups", "1 paying customer or LOI", "Clear next-sprint plan"],
    };
  }

  function fallbackPlan() {
    const today = new Date();
    const days = [];
    for (let d = 1; d <= 14; d++) {
      const dt = new Date(today); dt.setDate(today.getDate() + d - 1);
      const isReview = d === 7;
      const isValidation = d === 10;
      const themes = ["Research", "Research", "Planning", "Planning", "Build", "Build", "Review", "Build", "Build", "Validation", "Polish", "Polish", "Launch Prep", "Launch"];
      days.push({
        day: d,
        date: dt.toISOString().split("T")[0],
        theme: themes[d - 1] || "Build",
        isReview, isValidation,
        tasks: isReview
          ? [{ title: "Review all progress this week", minutes: 30, deliverable: "Progress report" }, { title: "Identify blockers and solutions", minutes: 25, deliverable: "Blocker list with fixes" }, { title: "Plan next week's priorities", minutes: 20, deliverable: "Week 2 priority list" }]
          : isValidation
          ? [{ title: "Call 3 potential users for feedback", minutes: 40, deliverable: "3 feedback notes" }, { title: "Create a simple survey", minutes: 25, deliverable: "Published survey link" }, { title: "Analyze responses and adjust plan", minutes: 30, deliverable: "Updated feature priorities" }]
          : [{ title: `Day ${d} task 1: Core work`, minutes: 30, deliverable: "Deliverable 1" }, { title: `Day ${d} task 2: Support work`, minutes: 25, deliverable: "Deliverable 2" }, { title: `Day ${d} task 3: Outreach`, minutes: 20, deliverable: "Deliverable 3" }],
      });
    }
    return {
      durationWeeks: 2,
      totalTasks: 42,
      days,
      todayStart: days[0].tasks,
    };
  }

  app.post("/api/onboarding-chat", asyncHandler(async (req, res) => {
    const { step, message, history, userName } = req.body;
    if (!step) { res.status(400).json({ error: "step is required" }); return; }

    const systemPrompt = ONBOARDING_PROMPTS[step] || ONBOARDING_PROMPTS.welcome;
    const isJsonStep = step === "schema" || step === "plan";

    if (!openai) {
      if (step === "welcome") {
        res.json({ type: "text", content: `Welcome to 3Step${userName ? `, ${userName}` : ""}! I'm your AI planning assistant.\n\nI'll help you turn your idea into an actionable plan with just 3 tasks per day.\n\nTell me about your project:\n\n1. What are you building?\n2. Who is it for?\n3. What problem does it solve?\n4. How will it make money?\n5. What resources do you have? (time, budget, skills, team)\n\nDescribe it however you want — I'll organize everything!` });
      } else if (step === "summarize") {
        res.json({ type: "text", content: `Here's what I understand:\n\nYou're building a project based on your description. The goal is to create something valuable for your target users.\n\nIs this accurate? Reply Yes to continue, or tell me what to adjust.` });
      } else if (step === "schema") {
        const desc = history?.map((m: any) => m.role === "user" ? m.content : "").join(" ") || "";
        res.json({ type: "schema", schema: fallbackSchema(desc) });
      } else if (step === "plan") {
        res.json({ type: "plan", plan: fallbackPlan() });
      } else {
        res.json({ type: "text", content: "I'm here to help! Tell me more about your project." });
      }
      return;
    }

    try {
      const msgs: any[] = [{ role: "system", content: systemPrompt }];
      if (userName) msgs[0].content += `\nThe user's name is ${userName}.`;
      if (step === "plan") {
        const today = new Date().toISOString().split("T")[0];
        msgs[0].content += `\nToday's date is ${today}. Start the 14-day plan from today.`;
      }
      if (Array.isArray(history)) msgs.push(...history.slice(-20));
      if (message?.trim()) msgs.push({ role: "user", content: message });

      const c = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        ...(isJsonStep ? { response_format: { type: "json_object" } } : {}),
        messages: msgs,
        temperature: isJsonStep ? 0.6 : 0.8,
        max_tokens: isJsonStep ? 3000 : 600,
      });

      const raw = c.choices[0].message?.content || "";

      if (isJsonStep) {
        try {
          const parsed = JSON.parse(raw);
          if (step === "schema") {
            res.json({ type: "schema", schema: parsed });
          } else {
            if (!parsed.days?.length) {
              res.json({ type: "plan", plan: fallbackPlan() });
            } else {
              res.json({ type: "plan", plan: parsed });
            }
          }
        } catch {
          if (step === "schema") {
            const desc = history?.map((m: any) => m.role === "user" ? m.content : "").join(" ") || "";
            res.json({ type: "schema", schema: fallbackSchema(desc) });
          } else {
            res.json({ type: "plan", plan: fallbackPlan() });
          }
        }
      } else {
        res.json({ type: "text", content: raw });
      }
    } catch (e: any) {
      console.error("[api] Onboarding chat error:", e.message);
      if (step === "schema") {
        const desc = history?.map((m: any) => m.role === "user" ? m.content : "").join(" ") || "";
        res.json({ type: "schema", schema: fallbackSchema(desc) });
      } else if (step === "plan") {
        res.json({ type: "plan", plan: fallbackPlan() });
      } else {
        res.json({ type: "text", content: "Sorry, I had a brief issue. Could you tell me more about your project?" });
      }
    }
  }));

  // ── Accept Execution Plan (schedule all tasks) ──────────

  app.post("/api/accept-plan", asyncHandler(async (req, res) => {
    const { plan, projectName } = req.body;
    if (!plan?.days?.length) {
      res.status(400).json({ error: "Invalid plan" });
      return;
    }

    const TASK_COLORS = ["#D5583C", "#99A0CB", "#9BC184"];
    const TIMES = ["09:00", "11:00", "14:00"];
    const PRIORITIES = ["High", "Medium", "High"];

    await prisma.task.deleteMany();
    await prisma.project.deleteMany();
    await prisma.project.create({
      data: { description: projectName || "AI Project Plan", deadline: null, timeAvailable: null, energy: null, mode: null },
    });

    let totalSaved = 0;
    for (const day of plan.days) {
      const tasks = day.tasks || [];
      for (let i = 0; i < Math.min(tasks.length, 3); i++) {
        const t = tasks[i];
        await prisma.task.create({
          data: {
            title: t.title,
            subtitle: `${PRIORITIES[i]} priority · ${day.theme || ""}`.trim(),
            time: TIMES[i],
            duration: `${t.minutes || 30} min`,
            color: TASK_COLORS[i],
            priority: PRIORITIES[i],
            isPersonal: false,
            completed: false,
            whyItMatters: t.deliverable || "",
            steps: JSON.stringify([]),
            scheduledDate: day.date,
            provider: openai ? "openai" : "fallback",
          },
        });
        totalSaved++;
      }
    }

    res.json({
      success: true,
      totalTasks: totalSaved,
      totalDays: plan.days.length,
    });
  }));

  // ── Health check ──────────────────────────────────────────

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, ai: !!openai, time: new Date().toISOString() });
  });

  return app;
}
