import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper to clean JSON string from markdown code blocks
function cleanJson(text: string) {
  return text.replace(/^```json\s*|\s*```$/g, "").trim();
}

// Health check endpoint
app.get("/make-server-d64e379c/health", (c) => {
  return c.json({ status: "ok" });
});

// ============ AUTH: SIGNUP ============

app.post("/make-server-d64e379c/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: "Email and password are required for signup" }, 400);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || "User", created_at: new Date().toISOString() },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.log("Signup error:", error.message);
      return c.json({ error: `Signup failed: ${error.message}` }, 400);
    }

    // Store trial start date in kv for the user
    await kv.set(`user_trial_${data.user.id}`, {
      trialStartDate: new Date().toISOString(),
      isPremium: false,
    });

    return c.json({ success: true, user: { id: data.user.id, email: data.user.email } });
  } catch (error) {
    console.log("Error during signup:", error);
    return c.json({
      error: "Failed to create account",
      details: error instanceof Error ? error.message : String(error),
    }, 500);
  }
});

// ============ AUTH: CHECK SUBSCRIPTION ============

app.get("/make-server-d64e379c/subscription", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "Authorization required" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Unauthorized: invalid session" }, 401);
    }

    // Get trial info from kv
    const trialData = await kv.get(`user_trial_${user.id}`);

    if (!trialData) {
      // No trial data — create it now (first check)
      const newTrialData = {
        trialStartDate: user.created_at || new Date().toISOString(),
        isPremium: false,
      };
      await kv.set(`user_trial_${user.id}`, newTrialData);
      return c.json({
        isPremium: false,
        trialStartDate: newTrialData.trialStartDate,
        trialDaysRemaining: 3,
        trialExpired: false,
      });
    }

    const trialStart = new Date(trialData.trialStartDate);
    const now = new Date();
    const daysSinceStart = Math.floor((now.getTime() - trialStart.getTime()) / (1000 * 60 * 60 * 24));
    const trialDaysRemaining = Math.max(0, 3 - daysSinceStart);
    const trialExpired = daysSinceStart >= 3;

    return c.json({
      isPremium: trialData.isPremium || false,
      trialStartDate: trialData.trialStartDate,
      trialDaysRemaining,
      trialExpired: trialData.isPremium ? false : trialExpired,
    });
  } catch (error) {
    console.log("Error checking subscription:", error);
    return c.json({ error: "Failed to check subscription status" }, 500);
  }
});

// ============ AUTH: ACTIVATE PREMIUM ============

app.post("/make-server-d64e379c/activate-premium", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    if (!accessToken) {
      return c.json({ error: "Authorization required" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      return c.json({ error: "Unauthorized: invalid session" }, 401);
    }

    const trialData = await kv.get(`user_trial_${user.id}`);
    await kv.set(`user_trial_${user.id}`, {
      ...trialData,
      isPremium: true,
      activatedAt: new Date().toISOString(),
    });

    return c.json({ success: true, isPremium: true });
  } catch (error) {
    console.log("Error activating premium:", error);
    return c.json({ error: "Failed to activate premium" }, 500);
  }
});

// ============ AI TASK GENERATION (DEMO MODE) ============

app.post("/make-server-d64e379c/generate-tasks", async (c) => {
  try {
    const { projectDescription, deadline, timeAvailable, energy, mode } = await c.req.json();
    
    if (!projectDescription) {
      return c.json({ error: "Project description is required" }, 400);
    }

    // Generate demo tasks based on project description
    const colors = ["#D5583C", "#99A0CB", "#9BC184"];
    
    // Simple keyword-based task generation
    const tasks = [
      {
        id: Date.now().toString(),
        title: `Research and plan: ${projectDescription.substring(0, 50)}`,
        subtitle: "High priority",
        duration: "45 min",
        priority: "High",
        whyItMatters: "Breaking down your project into clear milestones helps maintain focus and track progress effectively.",
        steps: [
          "List 3-5 main goals for your project",
          "Break each goal into actionable steps",
          "Prioritize steps based on impact and urgency"
        ],
        color: colors[0],
      },
      {
        id: (Date.now() + 1).toString(),
        title: "Create initial action plan",
        subtitle: "Medium priority",
        duration: "30 min",
        priority: "Medium",
        whyItMatters: "A clear action plan provides direction and helps you avoid feeling overwhelmed.",
        steps: [
          "Identify the most critical task to start with",
          "Set realistic deadlines for each milestone",
          "Gather necessary resources and tools"
        ],
        color: colors[1],
      },
      {
        id: (Date.now() + 2).toString(),
        title: "Set up tracking system",
        subtitle: "Medium priority",
        duration: "20 min",
        priority: "Medium",
        whyItMatters: "Consistent tracking ensures accountability and helps you stay on course with minimal mental load.",
        steps: [
          "Choose a simple tracking method",
          "Schedule daily check-in times",
          "Define success metrics"
        ],
        color: colors[2],
      },
    ];

    return c.json({ tasks });
  } catch (error) {
    console.error("Error generating tasks:", error);
    return c.json({ 
      error: "Failed to generate tasks",
      details: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

// ============ TASK SIMPLIFICATION (DEMO MODE) ============

app.post("/make-server-d64e379c/simplify-task", async (c) => {
  try {
    const { taskTitle, currentDuration } = await c.req.json();
    
    const result = {
      simplified: {
        title: taskTitle.replace(/^(Research and plan:|Create|Set up|Build|Design|Develop)/i, "Quick start:"),
        duration: "15 min",
        steps: [
          "Focus on core deliverable only",
          "Skip optional research phase",
          "Create minimal viable version"
        ]
      }
    };

    return c.json(result);
  } catch (error) {
    console.error("Error simplifying task:", error);
    return c.json({ error: "Failed to simplify task" }, 500);
  }
});

// ============ CHAT ENDPOINT (DEMO MODE) ============

app.post("/make-server-d64e379c/chat", async (c) => {
  try {
    const { message, history } = await c.req.json();
    
    if (!message) {
      return c.json({ error: "Message is required" }, 400);
    }

    // Simple response based on keywords
    let response = "I'm here to help you stay productive! 🎯";
    
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes("task") || lowerMessage.includes("todo")) {
      response = "Great question about tasks! Break them into small steps, start with the easiest one, and celebrate each win. You've got this! 💪";
    } else if (lowerMessage.includes("focus") || lowerMessage.includes("concentrate")) {
      response = "Staying focused can be tough! Try the Pomodoro technique: work for 25 minutes, then take a 5-minute break. Small chunks make big progress! ⏱️";
    } else if (lowerMessage.includes("overwhelm") || lowerMessage.includes("stressed")) {
      response = "Feeling overwhelmed is normal. Take a deep breath. Pick just ONE small task and complete it. Momentum builds confidence! 🌟";
    } else if (lowerMessage.includes("help") || lowerMessage.includes("how")) {
      response = "I can help you break down tasks, stay on track, and build productive habits. What's your biggest challenge right now? 🤔";
    } else if (lowerMessage.includes("thank")) {
      response = "You're very welcome! Keep up the great work! 🎉";
    } else if (lowerMessage.includes("start") || lowerMessage.includes("begin")) {
      response = "Starting is the hardest part! Choose the smallest, easiest task first. Just 5 minutes of action beats hours of planning! 🚀";
    }
    
    return c.json({ response });

  } catch (error) {
    console.error("Error in chat endpoint:", error);
    return c.json({ error: "Failed to process chat message" }, 500);
  }
});

// ============ PROJECT MANAGEMENT ============

app.post("/make-server-d64e379c/project", async (c) => {
  try {
    const project = await c.req.json();
    await kv.set("current_project", project);
    return c.json({ success: true, project });
  } catch (error) {
    console.error("Error saving project:", error);
    return c.json({ error: "Failed to save project" }, 500);
  }
});

app.get("/make-server-d64e379c/project", async (c) => {
  try {
    const project = await kv.get("current_project");
    return c.json(project || {});
  } catch (error) {
    console.error("Error getting project:", error);
    return c.json({ error: "Failed to get project" }, 500);
  }
});

// ============ TASK MANAGEMENT ============

app.post("/make-server-d64e379c/tasks", async (c) => {
  try {
    const task = await c.req.json();
    const taskId = task.id || Date.now().toString();
    await kv.set(`task_${taskId}`, { ...task, id: taskId });
    return c.json({ success: true, task: { ...task, id: taskId } });
  } catch (error) {
    console.error("Error saving task:", error);
    return c.json({ error: "Failed to save task" }, 500);
  }
});

app.get("/make-server-d64e379c/tasks", async (c) => {
  try {
    const tasks = await kv.getByPrefix("task_");
    return c.json({ tasks: tasks || [] });
  } catch (error) {
    console.error("Error getting tasks:", error);
    return c.json({ error: "Failed to get tasks" }, 500);
  }
});

app.get("/make-server-d64e379c/tasks/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const task = await kv.get(`task_${id}`);
    if (!task) {
      return c.json({ error: "Task not found" }, 404);
    }
    return c.json(task);
  } catch (error) {
    console.error("Error getting task:", error);
    return c.json({ error: "Failed to get task" }, 500);
  }
});

app.put("/make-server-d64e379c/tasks/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    const existingTask = await kv.get(`task_${id}`);
    if (!existingTask) {
      return c.json({ error: "Task not found" }, 404);
    }
    const updatedTask = { ...existingTask, ...updates, id };
    await kv.set(`task_${id}`, updatedTask);
    return c.json({ success: true, task: updatedTask });
  } catch (error) {
    console.error("Error updating task:", error);
    return c.json({ error: "Failed to update task" }, 500);
  }
});

app.delete("/make-server-d64e379c/tasks/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(`task_${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting task:", error);
    return c.json({ error: "Failed to delete task" }, 500);
  }
});

// ============ DATA MANAGEMENT ============

app.delete("/make-server-d64e379c/delete-all-data", async (c) => {
  try {
    // Get all tasks and delete them
    const tasks = await kv.getByPrefix("task_");
    const taskKeys = tasks.map((task: any) => `task_${task.id}`);
    if (taskKeys.length > 0) {
      await kv.mdel(taskKeys);
    }
    
    // Delete project
    await kv.del("current_project");
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting all data:", error);
    return c.json({ error: "Failed to delete data" }, 500);
  }
});

// Start server
Deno.serve(app.fetch);