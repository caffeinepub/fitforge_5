import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Apple,
  ChevronRight,
  Flame,
  Footprints,
  Plus,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type {
  ActivityLog,
  FoodEntry,
  FoodItem,
  UserProfile,
} from "../backend.d";
import { useBackend } from "../hooks/useBackend";
import {
  calculateMacroTargets,
  getGoalLabel,
  getTodayMidnightBigInt,
} from "../utils/calculations";

interface DashboardPageProps {
  userProfile: UserProfile | null;
  onNavigate: (tab: "logfood") => void;
}

export default function DashboardPage({
  userProfile,
  onNavigate,
}: DashboardPageProps) {
  const { actor } = useBackend();
  const [meals, setMeals] = useState<FoodEntry[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog | null>(null);
  const [lowCalFoods, setLowCalFoods] = useState<FoodItem[]>([]);
  const [hungryOpen, setHungryOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!actor) return;
    setLoading(true);
    try {
      const [mealsData, activityData] = await Promise.all([
        actor.getMealsByDate(getTodayMidnightBigInt()),
        actor.getTodayActivity(),
      ]);
      setMeals(mealsData);
      setActivityLog(activityData[0] ?? null);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [actor]);

  const loadLowCalFoods = useCallback(async () => {
    if (!actor) return;
    try {
      const foods = await actor.getLowCalorieFoods();
      setLowCalFoods(foods);
    } catch (err) {
      console.error("Failed to load low cal foods:", err);
    }
  }, [actor]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleHungryOpen = () => {
    setHungryOpen(true);
    loadLowCalFoods();
  };

  const targets = userProfile ? calculateMacroTargets(userProfile) : null;

  // Sum today's macros
  const totals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fats: acc.fats + meal.fats,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 },
  );

  const remaining = targets
    ? Math.max(0, targets.calories - totals.calories)
    : 0;
  const caloriePct = targets
    ? Math.min(100, (totals.calories / targets.calories) * 100)
    : 0;

  const goalLabel = userProfile
    ? getGoalLabel(userProfile.goal)
    : "Set Your Goal";

  // SVG ring
  const RADIUS = 70;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const strokeDash = CIRCUMFERENCE - (caloriePct / 100) * CIRCUMFERENCE;

  const macros = [
    {
      label: "Protein",
      current: Math.round(totals.protein),
      target: targets?.protein ?? 0,
      color: "text-[oklch(0.72_0.18_50)]",
      bgColor: "bg-[oklch(0.72_0.18_50)]",
      trackColor: "bg-[oklch(0.72_0.18_50/0.15)]",
    },
    {
      label: "Carbs",
      current: Math.round(totals.carbs),
      target: targets?.carbs ?? 0,
      color: "text-[oklch(0.72_0.18_140)]",
      bgColor: "bg-[oklch(0.72_0.18_140)]",
      trackColor: "bg-[oklch(0.72_0.18_140/0.15)]",
    },
    {
      label: "Fats",
      current: Math.round(totals.fats),
      target: targets?.fats ?? 0,
      color: "text-[oklch(0.72_0.18_300)]",
      bgColor: "bg-[oklch(0.72_0.18_300)]",
      trackColor: "bg-[oklch(0.72_0.18_300/0.15)]",
    },
  ];

  return (
    <div className="flex flex-col h-screen overflow-y-auto no-scrollbar pb-20">
      {/* Header */}
      <div className="px-5 pt-10 pb-4">
        <div className="flex items-center justify-between mb-1">
          <div>
            <p className="text-muted-foreground text-sm font-medium">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1 className="text-2xl font-display font-bold text-foreground">
              {goalLabel}
            </h1>
          </div>
          <Badge
            variant="outline"
            className="border-primary/40 text-primary font-semibold"
          >
            <Flame size={12} className="mr-1" />
            Day Active
          </Badge>
        </div>
      </div>

      {/* Calorie Ring */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-6 flex items-center gap-6">
          {/* Ring */}
          <div className="relative flex-shrink-0">
            <svg
              width="164"
              height="164"
              className="calorie-ring -rotate-90"
              role="img"
              aria-label={`${Math.round(caloriePct)}% of daily calories consumed`}
            >
              {/* Track */}
              <circle
                cx="82"
                cy="82"
                r={RADIUS}
                fill="none"
                stroke="oklch(0.72 0.19 220 / 0.12)"
                strokeWidth="12"
              />
              {/* Progress */}
              <circle
                cx="82"
                cy="82"
                r={RADIUS}
                fill="none"
                stroke="oklch(0.72 0.19 220)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={strokeDash}
                style={{ transition: "stroke-dashoffset 0.8s ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-display font-bold text-foreground">
                {Math.round(totals.calories)}
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                of {targets?.calories ?? "—"}
              </span>
              <span className="text-xs text-muted-foreground">kcal</span>
            </div>
          </div>

          {/* Stats */}
          <div className="flex-1 space-y-3">
            <div className="text-center">
              <p className="text-3xl font-display font-bold text-primary">
                {remaining}
              </p>
              <p className="text-xs text-muted-foreground font-medium">
                kcal remaining
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-secondary/40 rounded-lg p-2 text-center">
                <p className="text-sm font-bold text-foreground">
                  {Math.round(totals.protein)}g
                </p>
                <p className="text-[10px] text-muted-foreground">Protein</p>
              </div>
              <div className="bg-secondary/40 rounded-lg p-2 text-center">
                <p className="text-sm font-bold text-foreground">
                  {meals.length}
                </p>
                <p className="text-[10px] text-muted-foreground">Meals</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Macro Bars */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Macros
          </h2>
          {macros.map((macro) => {
            const pct =
              macro.target > 0
                ? Math.min(100, (macro.current / macro.target) * 100)
                : 0;
            return (
              <div key={macro.label}>
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-sm font-semibold ${macro.color}`}>
                    {macro.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {macro.current}g / {macro.target}g
                  </span>
                </div>
                <div
                  className={`h-2.5 rounded-full ${macro.trackColor} overflow-hidden`}
                >
                  <div
                    className={`h-full rounded-full ${macro.bgColor} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action buttons */}
      <div className="px-5 mb-5 grid grid-cols-2 gap-3">
        <Button
          data-ocid="dashboard.hungry.button"
          onClick={handleHungryOpen}
          variant="outline"
          className="h-12 border-primary/30 text-primary hover:bg-primary/10 font-semibold"
        >
          <Apple size={16} className="mr-2" />
          I'm Hungry
        </Button>
        <Button
          data-ocid="dashboard.add_meal.button"
          onClick={() => onNavigate("logfood")}
          className="h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-glow-sm"
        >
          <Plus size={16} className="mr-2" />
          Log Meal
        </Button>
      </div>

      {/* Steps Card */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
            <Footprints size={20} className="text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Today's Steps</p>
            <p className="text-2xl font-display font-bold text-foreground">
              {activityLog ? Number(activityLog.steps).toLocaleString() : "—"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Burned</p>
            <p className="text-base font-bold text-primary">
              {activityLog
                ? `${Math.round(activityLog.caloriesBurned)} kcal`
                : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Today's Meals */}
      <div className="px-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-display font-bold text-foreground">
            Today's Meals
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("logfood")}
            className="text-primary text-sm font-medium flex items-center gap-1 hover:underline"
          >
            View all <ChevronRight size={14} />
          </button>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : meals.length === 0 ? (
          <div
            className="glass-card rounded-2xl p-8 text-center"
            data-ocid="dashboard.meals.empty_state"
          >
            <Zap size={32} className="text-primary/40 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No meals logged today
            </p>
            <p className="text-muted-foreground/60 text-xs mt-1">
              Tap "Log Meal" to get started
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {meals.slice(0, 5).map((meal, idx) => (
              <div
                key={String(meal.id)}
                data-ocid={`dashboard.meals.item.${idx + 1}`}
                className="glass-card rounded-xl p-3 flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <Flame size={16} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {meal.foodName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {meal.quantity}
                    {meal.unit} · P:{Math.round(meal.protein)}g C:
                    {Math.round(meal.carbs)}g F:{Math.round(meal.fats)}g
                  </p>
                </div>
                <span className="text-sm font-bold text-primary flex-shrink-0">
                  {Math.round(meal.calories)} kcal
                </span>
              </div>
            ))}
          </div>
        )}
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

      {/* Hungry Sheet */}
      <Sheet open={hungryOpen} onOpenChange={setHungryOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl bg-card border-border"
          data-ocid="hunger.sheet"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display text-xl flex items-center gap-2">
              <Apple size={20} className="text-primary" />
              Low-Calorie Options
            </SheetTitle>
          </SheetHeader>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto no-scrollbar pb-4">
            {lowCalFoods.length === 0 ? (
              <div className="space-y-2">
                {/* Default low-cal suggestions */}
                {[
                  {
                    name: "Cucumber",
                    cal: 16,
                    protein: 0.7,
                    carbs: 3.6,
                    fats: 0.1,
                  },
                  {
                    name: "Boiled Egg",
                    cal: 78,
                    protein: 6,
                    carbs: 0.6,
                    fats: 5,
                  },
                  {
                    name: "Greek Yogurt (100g)",
                    cal: 59,
                    protein: 10,
                    carbs: 3.6,
                    fats: 0.4,
                  },
                  {
                    name: "Apple",
                    cal: 52,
                    protein: 0.3,
                    carbs: 14,
                    fats: 0.2,
                  },
                  {
                    name: "Carrot sticks (100g)",
                    cal: 41,
                    protein: 0.9,
                    carbs: 10,
                    fats: 0.2,
                  },
                ].map((food, idx) => (
                  <div
                    key={food.name}
                    data-ocid={`hunger.food.item.${idx + 1}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40"
                  >
                    <div className="w-9 h-9 rounded-lg bg-green-500/15 flex items-center justify-center flex-shrink-0">
                      <Apple size={16} className="text-green-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{food.name}</p>
                      <p className="text-xs text-muted-foreground">
                        P:{food.protein}g C:{food.carbs}g F:{food.fats}g
                      </p>
                    </div>
                    <span className="text-sm font-bold text-green-500">
                      {food.cal} kcal
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              lowCalFoods.slice(0, 10).map((food, idx) => (
                <div
                  key={food.name}
                  data-ocid={`hunger.food.item.${idx + 1}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40"
                >
                  <div className="w-9 h-9 rounded-lg bg-green-500/15 flex items-center justify-center flex-shrink-0">
                    <Apple size={16} className="text-green-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{food.name}</p>
                    <p className="text-xs text-muted-foreground">
                      P:{Math.round(food.proteinPer100g)}g C:
                      {Math.round(food.carbsPer100g)}g F:
                      {Math.round(food.fatsPer100g)}g
                    </p>
                  </div>
                  <span className="text-sm font-bold text-green-500">
                    {Math.round(food.caloriesPer100g)} kcal
                  </span>
                </div>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
