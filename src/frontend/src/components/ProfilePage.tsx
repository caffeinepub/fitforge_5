import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useQuery } from "@tanstack/react-query";
import {
  Dumbbell,
  Flame,
  Loader2,
  Moon,
  Sun,
  Target,
  Trophy,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useBackend } from "../hooks/useBackend";
import { calculateMacroTargets, getStreak } from "../utils/calculations";

interface ProfilePageProps {
  onProfileSaved: (profile: UserProfile) => void;
  darkMode: boolean;
  onDarkModeToggle: (value: boolean) => void;
  isSetup?: boolean;
}

export default function ProfilePage({
  onProfileSaved,
  darkMode,
  onDarkModeToggle,
  isSetup = false,
}: ProfilePageProps) {
  const { actor } = useBackend();
  const { actor: actorRaw } = useActor();

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    weight: "",
    height: "",
    age: "",
    gender: "male",
    bodyFatPercent: "",
    activityLevel: "moderately active",
    goal: "cutting",
  });

  // Total workouts count
  const { data: workouts } = useQuery({
    queryKey: ["workouts"],
    queryFn: async () => {
      if (!actorRaw) return [];
      return actorRaw.getWorkoutSessions();
    },
    enabled: !!actorRaw,
  });

  // Load existing profile
  useEffect(() => {
    const loadProfile = async () => {
      if (!actor) return;
      try {
        const profile = await actor.getUserProfile();
        if (profile.weight > 0) {
          setForm({
            weight: String(profile.weight),
            height: String(profile.height),
            age: String(Number(profile.age)),
            gender: profile.gender,
            bodyFatPercent: String(profile.bodyFatPercent),
            activityLevel: profile.activityLevel,
            goal: profile.goal,
          });
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      }
    };
    loadProfile();
  }, [actor]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!actor) return;
    const weight = Number.parseFloat(form.weight);
    const height = Number.parseFloat(form.height);
    const age = Number.parseInt(form.age);
    const bf = Number.parseFloat(form.bodyFatPercent);

    if (
      Number.isNaN(weight) ||
      weight <= 0 ||
      Number.isNaN(height) ||
      height <= 0 ||
      Number.isNaN(age) ||
      age <= 0
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSaving(true);
    try {
      const profile: UserProfile = {
        weight,
        height,
        age: BigInt(age),
        gender: form.gender,
        bodyFatPercent: Number.isNaN(bf) ? 20 : bf,
        activityLevel: form.activityLevel,
        goal: form.goal,
        createdAt: BigInt(Date.now()),
      };
      await actor.saveUserProfile(profile);
      onProfileSaved(profile);
      toast.success("Profile saved!");
    } catch (err) {
      console.error("Failed to save profile:", err);
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  // Computed targets preview
  const previewTargets = (() => {
    const w = Number.parseFloat(form.weight);
    const h = Number.parseFloat(form.height);
    const a = Number.parseInt(form.age);
    const bf = Number.parseFloat(form.bodyFatPercent) || 20;
    if (Number.isNaN(w) || Number.isNaN(h) || Number.isNaN(a)) return null;
    return calculateMacroTargets({
      weight: w,
      height: h,
      age: BigInt(a),
      gender: form.gender,
      bodyFatPercent: bf,
      activityLevel: form.activityLevel,
      goal: form.goal,
      createdAt: BigInt(Date.now()),
    });
  })();

  const streak = getStreak();
  const totalWorkouts = workouts?.length ?? 0;

  return (
    <div className="flex flex-col min-h-screen overflow-y-auto no-scrollbar pb-20">
      {/* Header */}
      <div className="px-5 pt-10 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
            <User size={20} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">
              {isSetup ? "Set Up Your Profile" : "Profile"}
            </h1>
            {isSetup && (
              <p className="text-muted-foreground text-sm">
                Let's calculate your targets
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Stats (non-setup only) */}
      {!isSetup && (
        <div className="px-5 mb-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-card rounded-xl p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
                <Flame size={16} className="text-primary" />
              </div>
              <div>
                <p className="text-lg font-display font-bold text-foreground">
                  {streak}
                </p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </div>
            <div className="glass-card rounded-xl p-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
                <Dumbbell size={16} className="text-primary" />
              </div>
              <div>
                <p className="text-lg font-display font-bold text-foreground">
                  {totalWorkouts}
                </p>
                <p className="text-xs text-muted-foreground">Workouts</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Form */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-4 space-y-4">
          <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider text-muted-foreground">
            Body Stats
          </h2>

          {/* Weight & Height */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Weight (kg) *
              </Label>
              <Input
                type="number"
                placeholder="75"
                value={form.weight}
                onChange={(e) => handleChange("weight", e.target.value)}
                className="h-10 bg-secondary/40 border-border/60"
                step="0.1"
                min="30"
                max="300"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Height (cm) *
              </Label>
              <Input
                type="number"
                placeholder="175"
                value={form.height}
                onChange={(e) => handleChange("height", e.target.value)}
                className="h-10 bg-secondary/40 border-border/60"
                min="100"
                max="250"
              />
            </div>
          </div>

          {/* Age & Body Fat */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Age *
              </Label>
              <Input
                type="number"
                placeholder="25"
                value={form.age}
                onChange={(e) => handleChange("age", e.target.value)}
                className="h-10 bg-secondary/40 border-border/60"
                min="13"
                max="100"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Body Fat %
              </Label>
              <Input
                type="number"
                placeholder="20"
                value={form.bodyFatPercent}
                onChange={(e) => handleChange("bodyFatPercent", e.target.value)}
                className="h-10 bg-secondary/40 border-border/60"
                min="3"
                max="60"
                step="0.5"
              />
            </div>
          </div>

          {/* Gender */}
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">
              Gender
            </Label>
            <Select
              value={form.gender}
              onValueChange={(v) => handleChange("gender", v)}
            >
              <SelectTrigger className="h-10 bg-secondary/40 border-border/60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Activity Level */}
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">
              Activity Level
            </Label>
            <Select
              value={form.activityLevel}
              onValueChange={(v) => handleChange("activityLevel", v)}
            >
              <SelectTrigger className="h-10 bg-secondary/40 border-border/60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sedentary">Sedentary (desk job)</SelectItem>
                <SelectItem value="lightly active">
                  Lightly Active (1-3x/week)
                </SelectItem>
                <SelectItem value="moderately active">
                  Moderately Active (3-5x/week)
                </SelectItem>
                <SelectItem value="very active">
                  Very Active (6-7x/week)
                </SelectItem>
                <SelectItem value="extremely active">
                  Extremely Active (athlete)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Goal */}
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">
              Goal
            </Label>
            <Select
              value={form.goal}
              onValueChange={(v) => handleChange("goal", v)}
            >
              <SelectTrigger
                data-ocid="profile.goal.select"
                className="h-10 bg-secondary/40 border-border/60"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cutting">🔥 Cutting (Lose Fat)</SelectItem>
                <SelectItem value="recomposition">
                  ⚡ Recomposition (Body Recomp)
                </SelectItem>
                <SelectItem value="bulking">
                  💪 Bulking (Build Muscle)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Calculated Targets Preview */}
      {previewTargets && (
        <div className="px-5 mb-5">
          <div className="glass-card rounded-2xl p-4">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Target size={16} className="text-primary" />
              Your Daily Targets
            </h2>
            <div className="space-y-2">
              <TargetRow
                label="Maintenance"
                value={`${previewTargets.maintenance} kcal`}
                color="text-muted-foreground"
              />
              <TargetRow
                label={`Target (${form.goal})`}
                value={`${previewTargets.calories} kcal`}
                color="text-primary"
                highlight
              />
              <TargetRow
                label="Protein"
                value={`${previewTargets.protein}g`}
                color="text-[oklch(0.72_0.18_50)]"
              />
              <TargetRow
                label="Carbs"
                value={`${previewTargets.carbs}g`}
                color="text-[oklch(0.72_0.18_140)]"
              />
              <TargetRow
                label="Fats"
                value={`${previewTargets.fats}g`}
                color="text-[oklch(0.72_0.18_300)]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Settings */}
      {!isSetup && (
        <div className="px-5 mb-5">
          <div className="glass-card rounded-2xl p-4">
            <h2 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider text-muted-foreground">
              Settings
            </h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {darkMode ? (
                  <Moon size={16} className="text-primary" />
                ) : (
                  <Sun size={16} className="text-yellow-400" />
                )}
                <span className="text-sm font-medium text-foreground">
                  Dark Mode
                </span>
              </div>
              <Switch
                data-ocid="profile.darkmode.switch"
                checked={darkMode}
                onCheckedChange={onDarkModeToggle}
              />
            </div>
          </div>
        </div>
      )}

      {/* Achievements (non-setup) */}
      {!isSetup && streak > 0 && (
        <div className="px-5 mb-5">
          <div className="glass-card rounded-2xl p-4">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Trophy size={16} className="text-primary" />
              Achievements
            </h2>
            <div className="flex flex-wrap gap-2">
              {streak >= 1 && (
                <Badge
                  variant="outline"
                  className="border-primary/40 text-primary"
                >
                  🔥 {streak} Day Streak
                </Badge>
              )}
              {streak >= 7 && (
                <Badge
                  variant="outline"
                  className="border-yellow-400/40 text-yellow-400"
                >
                  ⭐ Week Warrior
                </Badge>
              )}
              {totalWorkouts >= 1 && (
                <Badge
                  variant="outline"
                  className="border-primary/40 text-primary"
                >
                  💪 First Workout
                </Badge>
              )}
              {totalWorkouts >= 10 && (
                <Badge
                  variant="outline"
                  className="border-yellow-400/40 text-yellow-400"
                >
                  🏆 10 Workouts
                </Badge>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="px-5 mb-6">
        <Button
          data-ocid="profile.save.button"
          onClick={handleSave}
          disabled={saving}
          className="w-full h-12 bg-primary text-primary-foreground font-semibold shadow-glow-sm text-base"
        >
          {saving ? (
            <Loader2 size={16} className="mr-2 animate-spin" />
          ) : (
            <User size={16} className="mr-2" />
          )}
          {isSetup ? "Create Profile & Get Started" : "Save Profile"}
        </Button>
      </div>

      {/* Footer */}
      <div className="px-5 pb-4 text-center">
        <p className="text-xs text-muted-foreground/50">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-muted-foreground transition-colors"
          >
            Built with ♥ using caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

function TargetRow({
  label,
  value,
  color,
  highlight = false,
}: {
  label: string;
  value: string;
  color: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between px-3 py-2 rounded-lg ${
        highlight ? "bg-primary/10 border border-primary/20" : "bg-secondary/30"
      }`}
    >
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm font-bold ${color}`}>{value}</span>
    </div>
  );
}
