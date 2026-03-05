import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Dumbbell, Home, Plus, TrendingUp, User } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { UserProfile } from "./backend.d";
import DashboardPage from "./components/DashboardPage";
import LogFoodPage from "./components/LogFoodPage";
import ProfilePage from "./components/ProfilePage";
import ProgressPage from "./components/ProgressPage";
import WorkoutsPage from "./components/WorkoutsPage";
import { useBackend } from "./hooks/useBackend";

type Tab = "dashboard" | "logfood" | "workouts" | "progress" | "profile";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem("fitforge_dark_mode");
    return stored !== "false"; // default to dark
  });

  const { actor, isFetching } = useBackend();

  // Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
    }
    localStorage.setItem("fitforge_dark_mode", String(darkMode));
  }, [darkMode]);

  const loadProfile = useCallback(async () => {
    if (!actor || isFetching) return;
    try {
      setProfileLoading(true);
      const profile = await actor.getUserProfile();
      // Check if profile has been set up (weight > 0 is a good indicator)
      if (profile.weight > 0) {
        setUserProfile(profile);
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setProfileLoading(false);
    }
  }, [actor, isFetching]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleProfileSaved = (profile: UserProfile) => {
    setUserProfile(profile);
    setActiveTab("dashboard");
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Home", icon: <Home size={20} /> },
    { id: "logfood", label: "Log Food", icon: <Plus size={22} /> },
    { id: "workouts", label: "Workouts", icon: <Dumbbell size={20} /> },
    { id: "progress", label: "Progress", icon: <TrendingUp size={20} /> },
    { id: "profile", label: "Profile", icon: <User size={20} /> },
  ];

  // Show loading state
  if (profileLoading && isFetching) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
            <Dumbbell size={32} className="text-primary animate-pulse" />
          </div>
          <div className="space-y-2 text-center">
            <Skeleton className="h-4 w-32 mx-auto" />
            <Skeleton className="h-3 w-24 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  // Show profile setup if no profile exists
  if (!profileLoading && !userProfile && activeTab !== "profile") {
    return (
      <div className="min-h-screen bg-background">
        <ProfilePage
          onProfileSaved={handleProfileSaved}
          darkMode={darkMode}
          onDarkModeToggle={setDarkMode}
          isSetup
        />
        <Toaster />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Main content */}
      <main className="flex-1 overflow-hidden">
        <div className="max-w-[430px] mx-auto h-full">
          {activeTab === "dashboard" && (
            <DashboardPage
              userProfile={userProfile}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === "logfood" && <LogFoodPage userProfile={userProfile} />}
          {activeTab === "workouts" && <WorkoutsPage />}
          {activeTab === "progress" && (
            <ProgressPage userProfile={userProfile} />
          )}
          {activeTab === "profile" && (
            <ProfilePage
              onProfileSaved={handleProfileSaved}
              darkMode={darkMode}
              onDarkModeToggle={setDarkMode}
            />
          )}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="sticky bottom-0 z-50 bg-card border-t border-border safe-bottom">
        <div className="max-w-[430px] mx-auto">
          <div className="flex items-center">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              const isLogFood = item.id === "logfood";
              return (
                <button
                  type="button"
                  key={item.id}
                  data-ocid={`nav.${item.id}.link`}
                  onClick={() => setActiveTab(item.id)}
                  className={`
                    flex-1 flex flex-col items-center justify-center py-2 gap-0.5 min-h-[56px] transition-all duration-200
                    ${isLogFood ? "relative" : ""}
                    ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}
                  `}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                >
                  {isLogFood ? (
                    <div
                      className={`
                        w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200
                        ${isActive ? "bg-primary text-primary-foreground shadow-glow" : "bg-primary/20 text-primary"}
                      `}
                    >
                      {item.icon}
                    </div>
                  ) : (
                    <>
                      <span
                        className={`transition-transform duration-200 ${isActive ? "scale-110" : ""}`}
                      >
                        {item.icon}
                      </span>
                      <span
                        className={`text-[10px] font-medium ${isActive ? "text-primary" : ""}`}
                      >
                        {item.label}
                      </span>
                      {isActive && (
                        <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full" />
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <Toaster richColors position="top-center" />
    </div>
  );
}
