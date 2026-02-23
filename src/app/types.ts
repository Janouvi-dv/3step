export interface Task {
  id: string;
  title: string;
  subtitle?: string;
  time?: string;
  duration?: string;
  color?: string;
  priority?: "High" | "Medium" | "Low";
  isPersonal?: boolean;
  completed?: boolean;
  whyItMatters?: string;
  steps?: string[];
  scheduledDate?: string;
  provider?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Project {
  id?: string;
  description: string;
  deadline?: string;
  timeAvailable?: string;
  energy?: string;
  mode?: string;
}

export interface SubscriptionData {
  isPremium: boolean;
  trialDaysRemaining: number;
  trialExpired: boolean;
}

export interface AppUser {
  id: string;
  email: string;
  user_metadata?: { full_name?: string };
}

export interface AuthContextType {
  user: AppUser | null;
  session: null;
  isPremium: boolean;
  trialDaysRemaining: number;
  trialExpired: boolean;
  loading: boolean;
  signIn: (name: string) => AppUser;
  signOut: () => Promise<void>;
}

export interface GenerateTasksPayload {
  projectDescription: string;
  deadline?: string;
  timeAvailable?: string;
  energy?: string;
  mode?: string;
}
