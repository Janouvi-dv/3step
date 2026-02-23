import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { AuthContextType, AppUser } from "../types";

const STORAGE_KEY = "3step-user";

function getStoredUser(): AppUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function storeUser(user: AppUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

function clearUser() {
  localStorage.removeItem(STORAGE_KEY);
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isPremium: true,
  trialDaysRemaining: 30,
  trialExpired: false,
  loading: true,
  signIn: () => ({ id: "", email: "" }),
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthGuard({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setUser(getStoredUser());
    setLoading(false);
  }, []);

  const signIn = useCallback((name: string): AppUser => {
    const newUser: AppUser = {
      id: `user-${Date.now()}`,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@3step.local`,
      user_metadata: { full_name: name },
    };
    storeUser(newUser);
    setUser(newUser);
    return newUser;
  }, []);

  const signOut = useCallback(async () => {
    clearUser();
    setUser(null);
    window.location.href = "/";
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session: null,
        isPremium: true,
        trialDaysRemaining: 30,
        trialExpired: false,
        loading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
