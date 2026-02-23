import { createBrowserRouter, type RouteObject } from "react-router";
import { lazy, Suspense, type ComponentType } from "react";
import { RootLayout } from "./components/RootLayout";
import { LoadingSpinner } from "./components/LoadingSpinner";

function lazyPage(factory: () => Promise<{ [key: string]: ComponentType }>, name: string) {
  const LazyComponent = lazy(() =>
    factory().then((mod) => ({ default: (mod as Record<string, ComponentType>)[name] }))
  );

  return function LazyRoute() {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-background">
            <LoadingSpinner />
          </div>
        }
      >
        <LazyComponent />
      </Suspense>
    );
  };
}

const Welcome = lazyPage(() => import("./pages/Welcome"), "Welcome");
const ProjectInput = lazyPage(() => import("./pages/ProjectInput"), "ProjectInput");
const Today = lazyPage(() => import("./pages/Today"), "Today");
const DayTimeline = lazyPage(() => import("./pages/DayTimeline"), "DayTimeline");
const WeekView = lazyPage(() => import("./pages/WeekView"), "WeekView");
const MonthView = lazyPage(() => import("./pages/MonthView"), "MonthView");
const TaskDetails = lazyPage(() => import("./pages/TaskDetails"), "TaskDetails");
const AIChat = lazyPage(() => import("./pages/AIChat"), "AIChat");
const VoiceAssistant = lazyPage(() => import("./pages/VoiceAssistant"), "VoiceAssistant");
const Progress = lazyPage(() => import("./pages/Progress"), "Progress");
const Settings = lazyPage(() => import("./pages/Settings"), "Settings");
const NotFound = lazyPage(() => import("./pages/NotFound"), "NotFound");

const routes: RouteObject[] = [
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: Welcome },
      { path: "project-input", Component: ProjectInput },
      { path: "today", Component: Today },
      { path: "timeline", Component: DayTimeline },
      { path: "week", Component: WeekView },
      { path: "month", Component: MonthView },
      { path: "task/:id", Component: TaskDetails },
      { path: "ai-chat", Component: AIChat },
      { path: "voice", Component: VoiceAssistant },
      { path: "progress", Component: Progress },
      { path: "settings", Component: Settings },
      { path: "*", Component: NotFound },
    ],
  },
];

export const router = createBrowserRouter(routes);
