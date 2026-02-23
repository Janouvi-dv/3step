import { Outlet, useLocation, useNavigate } from "react-router";
import { Toaster } from "./ui/sonner";
import { AnimatePresence, motion } from "motion/react";
import { BottomNav } from "./BottomNav";
import { AuthGuard, useAuth } from "./AuthGuard";
import { useEffect } from "react";

const PUBLIC_PATHS = ['/'];
const HIDE_NAV_PATHS = ['/', '/project-input', '/voice', '/ai-chat'];

function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isPublicPath = PUBLIC_PATHS.includes(location.pathname);

  useEffect(() => {
    if (loading) return;

    if (user && isPublicPath) {
      navigate("/today", { replace: true });
    } else if (!user && !isPublicPath) {
      navigate("/", { replace: true });
    }
  }, [user, loading, isPublicPath, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-[#D5583C]/20 border-t-[#D5583C] rounded-full animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}

export function RootLayout() {
  const location = useLocation();
  const isTaskDetail = location.pathname.startsWith('/task/');
  const showBottomNav = !HIDE_NAV_PATHS.includes(location.pathname) && !isTaskDetail;

  return (
    <AuthGuard>
      <AuthRedirect>
        <div className="flex flex-col min-h-screen bg-background text-foreground font-sans overflow-x-hidden">
          <div className="flex-1 flex flex-col md:items-center md:justify-start w-full">
            <div className="flex-1 flex flex-col w-full md:max-w-2xl md:w-full md:shadow-2xl md:shadow-black/10 relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{
                    duration: 0.25,
                    ease: [0.25, 0.1, 0.25, 1],
                  }}
                  className={`flex-1 w-full ${showBottomNav ? 'pb-28' : ''}`}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
              <Toaster />
              {showBottomNav && <BottomNav />}
            </div>
          </div>
        </div>
      </AuthRedirect>
    </AuthGuard>
  );
}
