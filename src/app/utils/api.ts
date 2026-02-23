import type { Task, Project, GenerateTasksPayload } from "../types";

function getBaseUrl() {
  if (typeof window !== "undefined" && (window as any).Capacitor?.isNativePlatform?.()) {
    return "http://10.0.2.2:3000/api";
  }
  return "/api";
}

const BASE_URL = getBaseUrl();

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `API error (${response.status})`;
    try {
      const data = await response.json();
      errorMessage = data.details ?? data.error ?? errorMessage;
    } catch {}
    throw new Error(errorMessage);
  }

  return response.json();
}

// ── Tasks ─────────────────────────────────────────────────

export async function generateTasks(data: GenerateTasksPayload) {
  return apiRequest<{ tasks: Task[] }>("/generate-tasks", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getTasks() {
  return apiRequest<{ tasks: Task[] }>("/tasks");
}

export async function getTask(id: string) {
  return apiRequest<{ task: Task }>(`/tasks/${id}`);
}

export async function saveTask(task: Partial<Task>) {
  return apiRequest<{ task: Task }>("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export async function updateTask(id: string, updates: Partial<Task>) {
  return apiRequest<{ task: Task }>(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

export async function deleteTask(id: string) {
  return apiRequest(`/tasks/${id}`, { method: "DELETE" });
}

// ── Project ───────────────────────────────────────────────

export async function saveProject(project: Project) {
  return apiRequest<{ project: Project }>("/project", {
    method: "POST",
    body: JSON.stringify(project),
  });
}

export async function getProject() {
  return apiRequest<{ project: Project }>("/project");
}

// ── Auto-reschedule overdue tasks ─────────────────────────

export interface RescheduledTask {
  title: string;
  from: string;
  to: string;
}

export async function rescheduleOverdue() {
  return apiRequest<{ rescheduled: number; tasks: RescheduledTask[] }>("/tasks/reschedule-overdue", { method: "POST" });
}

// ── AI Features ───────────────────────────────────────────

export async function getDailyBrief() {
  return apiRequest<{ message: string; motivation: string; focusTip: string }>("/daily-brief", { method: "POST" });
}

export async function getStats() {
  return apiRequest<{ total: number; completed: number; todayTotal: number; todayDone: number; streak: number; completionRate: number }>("/stats");
}

export async function getAIInsights() {
  return apiRequest<{ insights: string[]; weekSummary: string }>("/ai-insights", { method: "POST" });
}

export async function aiReschedule(taskId: string) {
  return apiRequest<{ message: string; newDate: string; newTime: string }>("/ai-reschedule", {
    method: "POST",
    body: JSON.stringify({ taskId }),
  });
}

export interface AISolution {
  approach: string;
  description: string;
  effort: string;
  timeNeeded: string;
}

export interface AIObstacle {
  problem: string;
  fix: string;
}

export interface AISimplifyResult {
  task: Task;
  message: string;
  solutions: AISolution[];
  obstacles: AIObstacle[];
  quickWin: string;
}

export async function aiSimplify(taskId: string) {
  return apiRequest<AISimplifyResult>(`/ai-simplify/${taskId}`, { method: "POST" });
}

export async function sendChatMessage(message: string, history: { role: string; content: string }[]) {
  return apiRequest<{ response: string }>("/chat", {
    method: "POST",
    body: JSON.stringify({ message, history }),
  });
}

export async function deleteAllData() {
  return apiRequest<{ success: boolean }>("/delete-all-data", { method: "DELETE" });
}

export async function getHealth() {
  return apiRequest<{ ok: boolean; ai: boolean; time: string }>("/health");
}

// ── Onboarding Chat ───────────────────────────────────────

export interface ProjectSchema {
  projectName: string;
  mission: string;
  targetUsers: string;
  coreOffer: string;
  revenueModel: string;
  assumptions: string[];
  constraints: { time: string; budget: string; tech: string };
  phases: { name: string; objective: string; deliverables: string[]; definitionOfDone: string }[];
  risks: { risk: string; mitigation: string }[];
  successMetrics: string[];
}

export interface DayPlan {
  day: number;
  date: string;
  theme: string;
  isReview?: boolean;
  isValidation?: boolean;
  tasks: { title: string; minutes: number; deliverable: string }[];
}

export interface ExecutionPlan {
  durationWeeks: number;
  totalTasks: number;
  days: DayPlan[];
  todayStart: { title: string; minutes: number; deliverable: string }[];
}

export type OnboardingResponse =
  | { type: "text"; content: string }
  | { type: "schema"; schema: ProjectSchema }
  | { type: "plan"; plan: ExecutionPlan };

export async function onboardingChat(
  step: string,
  message: string,
  history: { role: string; content: string }[],
  userName?: string,
) {
  return apiRequest<OnboardingResponse>("/onboarding-chat", {
    method: "POST",
    body: JSON.stringify({ step, message, history, userName }),
  });
}

export async function acceptPlan(plan: ExecutionPlan, projectName?: string) {
  return apiRequest<{ success: boolean; totalTasks: number; totalDays: number }>("/accept-plan", {
    method: "POST",
    body: JSON.stringify({ plan, projectName }),
  });
}
