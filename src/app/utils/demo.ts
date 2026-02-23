import type { Task, Project } from "../types";

const DEMO_KEY = "3step-demo-mode";

export function isDemoMode(): boolean {
  return localStorage.getItem(DEMO_KEY) === "true";
}

export function enableDemoMode(): void {
  localStorage.setItem(DEMO_KEY, "true");
}

export function disableDemoMode(): void {
  localStorage.removeItem(DEMO_KEY);
  localStorage.removeItem("3step-demo-tasks");
  localStorage.removeItem("3step-demo-project");
}

export const DEMO_USER = {
  id: "demo-user-001",
  email: "jose@3step.app",
  name: "Jose Maria",
  avatar: "https://images.unsplash.com/photo-1548544507-7de0e7a931d6?w=200&q=80",
};

const DEFAULT_TASKS: Task[] = [
  {
    id: "1",
    title: "Create brand identity & logo concepts",
    subtitle: "High priority",
    time: "09:00",
    duration: "45 min",
    color: "#D5583C",
    priority: "High",
    isPersonal: false,
    completed: false,
    whyItMatters: "A strong brand identity is crucial for attracting your first clients and standing out in the market.",
    steps: [
      "Research 3-5 competitors and analyze their branding",
      "Sketch 5 different logo concepts on paper",
      "Choose the best 2 concepts and refine them digitally",
    ],
    scheduledDate: new Date().toISOString().split("T")[0],
  },
  {
    id: "2",
    title: "Develop client outreach strategy",
    subtitle: "Medium priority",
    time: "10:45",
    duration: "30 min",
    color: "#99A0CB",
    priority: "Medium",
    isPersonal: false,
    completed: false,
    whyItMatters: "Proactive outreach is the fastest way to land your first clients and build momentum.",
    steps: [
      "Define your ideal client profile",
      "Draft a compelling outreach message template",
      "Identify 10 potential clients and their contact info",
    ],
    scheduledDate: new Date().toISOString().split("T")[0],
  },
  {
    id: "3",
    title: "Set up social media presence",
    subtitle: "High priority",
    time: "14:00",
    duration: "40 min",
    color: "#9BC184",
    priority: "High",
    isPersonal: false,
    completed: false,
    whyItMatters: "Social media builds credibility and attracts inbound leads organically.",
    steps: [
      "Create business profiles on 2 key platforms",
      "Write your bio and upload branding assets",
      "Schedule your first 3 content posts",
    ],
    scheduledDate: new Date().toISOString().split("T")[0],
  },
];

function getStoredTasks(): Task[] {
  try {
    const stored = localStorage.getItem("3step-demo-tasks");
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return [...DEFAULT_TASKS];
}

function setStoredTasks(tasks: Task[]): void {
  localStorage.setItem("3step-demo-tasks", JSON.stringify(tasks));
}

function getStoredProject(): Project | null {
  try {
    const stored = localStorage.getItem("3step-demo-project");
    if (stored) return JSON.parse(stored);
  } catch { /* ignore */ }
  return null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const AI_RESPONSES: Record<string, string> = {
  "Create a 3-step plan for launch": `Here's your 3-step launch plan:

**Step 1: Build Your Foundation (Today)**
Create your brand kit — logo, colors, and a one-page website that clearly explains what you offer and who it's for.

**Step 2: Seed Your Audience (Tomorrow)**
Reach out to 10 potential clients via LinkedIn or email with a personalized message. Post your first piece of content sharing your expertise.

**Step 3: Validate & Iterate (Day 3)**
Follow up with anyone who engaged, schedule discovery calls, and refine your pitch based on feedback.`,

  "Break down my design task": `Here's your design task broken into 3 steps:

**Step 1: Research & Inspiration (15 min)**
Browse 5 competitor designs and save 10 screenshots that match the aesthetic you want.

**Step 2: Wireframe (20 min)**
Sketch the layout on paper — focus on hierarchy and user flow, not aesthetics.

**Step 3: High-Fidelity Design (25 min)**
Open Figma and build out the design using your wireframe as guide. Start with mobile.`,

  "Schedule focus time for tomorrow": `I've planned your focus blocks for tomorrow:

**9:00 AM — Deep Work Block (90 min)**
Tackle your highest-priority task first when energy is peak.

**11:00 AM — Creative Block (60 min)**
Work on design or brainstorming tasks.

**2:00 PM — Admin Block (45 min)**
Handle emails, scheduling, and smaller tasks.

Each block includes a 15-minute break after. You'll have 3 hours of focused output!`,
};

function generateAIResponse(message: string): string {
  const lowerMsg = message.toLowerCase();

  for (const [key, response] of Object.entries(AI_RESPONSES)) {
    if (lowerMsg.includes(key.toLowerCase().slice(0, 15))) {
      return response;
    }
  }

  if (lowerMsg.includes("plan") || lowerMsg.includes("step")) {
    return `Great question! Here's a focused 3-step plan:

**Step 1: Define the Goal**
Get clear on exactly what "done" looks like. Write it in one sentence.

**Step 2: Break It Down**
Split the work into 3 chunks of 15-30 minutes each. Small bites = less resistance.

**Step 3: Execute with Focus**
Set a timer, put your phone away, and tackle step one. Momentum builds from action.

You've got this! Want me to customize this further?`;
  }

  if (lowerMsg.includes("task") || lowerMsg.includes("todo")) {
    return `I've broken this down into manageable steps:

1. **Start small** — pick the easiest sub-task and do it first
2. **Build momentum** — use the energy from step 1 to tackle the core work
3. **Ship it** — get to "good enough" and move on

Remember: done is better than perfect. What specific task would you like me to break down?`;
  }

  return `I understand you're asking about: "${message}"

Here's my suggestion in 3 steps:

**Step 1:** Clarify what outcome you want
**Step 2:** Identify the single most important action
**Step 3:** Do that action in the next 30 minutes

Would you like me to create a more specific plan? Just tell me more about your project!`;
}

export const demoApi = {
  async getTasks(): Promise<{ tasks: Task[] }> {
    await delay(300);
    return { tasks: getStoredTasks() };
  },

  async getTask(id: string): Promise<{ task: Task }> {
    await delay(200);
    const tasks = getStoredTasks();
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new Error("Task not found");
    return { task };
  },

  async saveTask(task: Partial<Task>): Promise<{ task: Task }> {
    await delay(400);
    const tasks = getStoredTasks();
    const newTask: Task = {
      id: Date.now().toString(),
      title: task.title ?? "New Task",
      completed: false,
      ...task,
    };
    tasks.push(newTask);
    setStoredTasks(tasks);
    return { task: newTask };
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<{ task: Task }> {
    await delay(300);
    const tasks = getStoredTasks();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Task not found");
    tasks[idx] = { ...tasks[idx], ...updates };
    setStoredTasks(tasks);
    return { task: tasks[idx] };
  },

  async deleteTask(id: string): Promise<{ success: boolean }> {
    await delay(300);
    const tasks = getStoredTasks().filter((t) => t.id !== id);
    setStoredTasks(tasks);
    return { success: true };
  },

  async generateTasks(data: { projectDescription: string }): Promise<{ tasks: Task[] }> {
    await delay(1500);
    const colors = ["#D5583C", "#99A0CB", "#9BC184"];
    const priorities: Array<"High" | "Medium" | "Low"> = ["High", "Medium", "High"];
    const times = ["09:00", "11:00", "14:00"];
    const durations = ["45 min", "30 min", "35 min"];

    const words = data.projectDescription.split(" ").filter(Boolean);
    const topic = words.slice(0, 4).join(" ") || "your project";

    const newTasks: Task[] = [
      {
        id: Date.now().toString(),
        title: `Research and plan ${topic}`,
        subtitle: "High priority",
        time: times[0],
        duration: durations[0],
        color: colors[0],
        priority: priorities[0],
        completed: false,
        whyItMatters: `Understanding the landscape is essential before taking action on ${topic}.`,
        steps: [
          "Research 3-5 examples or competitors",
          "Identify the key requirements and constraints",
          "Create a simple action plan document",
        ],
        scheduledDate: new Date().toISOString().split("T")[0],
        provider: "demo",
      },
      {
        id: (Date.now() + 1).toString(),
        title: `Build core foundation for ${topic}`,
        subtitle: "Medium priority",
        time: times[1],
        duration: durations[1],
        color: colors[1],
        priority: priorities[1],
        completed: false,
        whyItMatters: `The foundation work determines the quality of everything that follows.`,
        steps: [
          "Set up the basic structure",
          "Create the first working version",
          "Review and adjust the approach",
        ],
        scheduledDate: new Date().toISOString().split("T")[0],
        provider: "demo",
      },
      {
        id: (Date.now() + 2).toString(),
        title: `Share and get feedback on ${topic}`,
        subtitle: "High priority",
        time: times[2],
        duration: durations[2],
        color: colors[2],
        priority: priorities[2],
        completed: false,
        whyItMatters: `Early feedback prevents wasted effort and helps you iterate faster.`,
        steps: [
          "Share your work with 2-3 people",
          "Collect specific feedback",
          "Plan tomorrow's 3 steps based on insights",
        ],
        scheduledDate: new Date().toISOString().split("T")[0],
        provider: "demo",
      },
    ];

    setStoredTasks(newTasks);
    return { tasks: newTasks };
  },

  async saveProject(project: Project): Promise<{ project: Project }> {
    await delay(300);
    localStorage.setItem("3step-demo-project", JSON.stringify(project));
    return { project };
  },

  async getProject(): Promise<{ project: Project }> {
    await delay(200);
    const project = getStoredProject();
    return { project: project ?? { description: "" } };
  },

  async chat(message: string): Promise<{ response: string }> {
    await delay(1200);
    return { response: generateAIResponse(message) };
  },

  async simplifyTask(taskTitle: string): Promise<{ task: Partial<Task> }> {
    await delay(800);
    return {
      task: {
        title: taskTitle,
        duration: "15 min",
        steps: [
          "Focus on the single most important part",
          "Skip the research — use what you know",
          "Get it to 80% done and move on",
        ],
      },
    };
  },

  async deleteAllData(): Promise<{ success: boolean }> {
    await delay(500);
    localStorage.removeItem("3step-demo-tasks");
    localStorage.removeItem("3step-demo-project");
    return { success: true };
  },

  async checkSubscription(): Promise<{ isPremium: boolean; trialDaysRemaining: number; trialExpired: boolean }> {
    await delay(200);
    return { isPremium: true, trialDaysRemaining: 3, trialExpired: false };
  },

  async activatePremium(): Promise<{ success: boolean }> {
    await delay(500);
    return { success: true };
  },
};
