import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  Camera,
  Loader2,
  Plus,
  Scale,
  Target,
  TrendingDown,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { BodyMeasurement, FoodEntry, UserProfile } from "../backend.d";
import { useBackend } from "../hooks/useBackend";
import {
  calculateMacroTargets,
  calculateTransformationTimeline,
  formatDate,
  getTodayMidnightBigInt,
} from "../utils/calculations";

interface ProgressPageProps {
  userProfile: UserProfile | null;
}

export default function ProgressPage({ userProfile }: ProgressPageProps) {
  const { actor } = useBackend();
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingWeight, setSavingWeight] = useState(false);
  const [weightInput, setWeightInput] = useState("");
  const [waistInput, setWaistInput] = useState("");
  const [weeklyReport, setWeeklyReport] = useState<{
    avgCalories: number;
    avgProtein: number;
    weightChange: number;
    adherenceScore: number;
    daysLogged: number;
  } | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [photos, setPhotos] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("fitforge_progress_photos");
      return stored ? (JSON.parse(stored) as string[]) : [];
    } catch {
      return [];
    }
  });

  const loadMeasurements = useCallback(async () => {
    if (!actor) return;
    setLoading(true);
    try {
      const data = await actor.getBodyMeasurements();
      setMeasurements(data.sort((a, b) => Number(a.date) - Number(b.date)));
    } catch (err) {
      console.error("Failed to load measurements:", err);
    } finally {
      setLoading(false);
    }
  }, [actor]);

  const loadWeeklyReport = useCallback(async () => {
    if (!actor) return;
    setReportLoading(true);
    try {
      const today = new Date();
      const dates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        return BigInt(midnight.getTime());
      });

      const allMeals: FoodEntry[][] = await Promise.all(
        dates.map((d) => actor.getMealsByDate(d)),
      );

      const daysWithMeals = allMeals.filter((day) => day.length > 0);
      const daysLogged = daysWithMeals.length;

      const totalCals = daysWithMeals.reduce(
        (acc, day) => acc + day.reduce((s, m) => s + m.calories, 0),
        0,
      );
      const totalProtein = daysWithMeals.reduce(
        (acc, day) => acc + day.reduce((s, m) => s + m.protein, 0),
        0,
      );

      const avgCalories =
        daysLogged > 0 ? Math.round(totalCals / daysLogged) : 0;
      const avgProtein =
        daysLogged > 0 ? Math.round(totalProtein / daysLogged) : 0;
      const adherenceScore = Math.round((daysLogged / 7) * 100);

      // Weight change: compare oldest vs newest measurement this week
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const recentMeasurements = measurements.filter(
        (m) => Number(m.date) >= weekAgo,
      );
      const weightChange =
        recentMeasurements.length >= 2
          ? recentMeasurements[recentMeasurements.length - 1].weightKg -
            recentMeasurements[0].weightKg
          : 0;

      setWeeklyReport({
        avgCalories,
        avgProtein,
        weightChange: Math.round(weightChange * 10) / 10,
        adherenceScore,
        daysLogged,
      });
    } catch (err) {
      console.error("Failed to load weekly report:", err);
    } finally {
      setReportLoading(false);
    }
  }, [actor, measurements]);

  useEffect(() => {
    loadMeasurements();
  }, [loadMeasurements]);

  useEffect(() => {
    loadWeeklyReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadWeeklyReport]);

  const handleLogWeight = async () => {
    if (!actor) return;
    const weight = Number.parseFloat(weightInput);
    const waist = Number.parseFloat(waistInput);
    if (Number.isNaN(weight) || weight <= 0) {
      toast.error("Enter a valid weight");
      return;
    }
    setSavingWeight(true);
    try {
      await actor.addBodyMeasurement({
        id: BigInt(Date.now()),
        date: getTodayMidnightBigInt(),
        weightKg: weight,
        waistCm: Number.isNaN(waist) ? 0 : waist,
        notes: "",
      });
      await loadMeasurements();
      setWeightInput("");
      setWaistInput("");
      toast.success("Weight logged!");
    } catch (err) {
      console.error("Failed to log weight:", err);
      toast.error("Failed to save measurement");
    } finally {
      setSavingWeight(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string;
      const updated = [base64, ...photos].slice(0, 6);
      setPhotos(updated);
      localStorage.setItem("fitforge_progress_photos", JSON.stringify(updated));
      toast.success("Photo saved locally");
    };
    reader.readAsDataURL(file);
  };

  const timeline = userProfile
    ? calculateTransformationTimeline(userProfile)
    : null;
  const targets = userProfile ? calculateMacroTargets(userProfile) : null;

  const chartData = measurements.slice(-30).map((m) => ({
    date: formatDate(m.date),
    weight: m.weightKg,
    waist: m.waistCm || undefined,
  }));

  const getAdherenceMessage = (score: number): string => {
    if (score >= 85) return "Incredible consistency! You're crushing it 🔥";
    if (score >= 70) return "Great work! Keep pushing and stay the course 💪";
    if (score >= 50)
      return "Decent effort. A few more consistent days makes all the difference ⚡";
    if (score > 0)
      return "Tracking is the first step. Build the habit — you've got this!";
    return "Start logging meals to see your weekly report";
  };

  return (
    <div className="flex flex-col h-screen overflow-y-auto no-scrollbar pb-20">
      {/* Header */}
      <div className="px-5 pt-10 pb-4">
        <h1 className="text-2xl font-display font-bold text-foreground">
          Progress
        </h1>
        <p className="text-muted-foreground text-sm">
          Track your transformation
        </p>
      </div>

      {/* Log Weight */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Scale size={16} className="text-primary" />
            Log Today's Measurements
          </h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Weight (kg)
              </Label>
              <Input
                data-ocid="progress.weight.input"
                type="number"
                placeholder={userProfile?.weight?.toString() ?? "75"}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="h-10 bg-secondary/40 border-border/60"
                step="0.1"
                min="30"
                max="300"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">
                Waist (cm) — optional
              </Label>
              <Input
                data-ocid="progress.waist.input"
                type="number"
                placeholder="80"
                value={waistInput}
                onChange={(e) => setWaistInput(e.target.value)}
                className="h-10 bg-secondary/40 border-border/60"
                step="0.5"
                min="40"
                max="200"
              />
            </div>
          </div>
          <Button
            data-ocid="progress.log_weight.button"
            onClick={handleLogWeight}
            disabled={savingWeight || !weightInput}
            className="w-full h-10 bg-primary text-primary-foreground font-semibold"
          >
            {savingWeight ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : (
              <Plus size={16} className="mr-2" />
            )}
            Save Measurement
          </Button>
        </div>
      </div>

      {/* Weight Chart */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <TrendingDown size={16} className="text-primary" />
            Weight Trend
          </h2>
          {loading ? (
            <Skeleton className="h-32 w-full" />
          ) : chartData.length < 2 ? (
            <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
              Log at least 2 measurements to see trend
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.28 0.02 260 / 0.5)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 9, fill: "oklch(0.62 0.014 260)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 9, fill: "oklch(0.62 0.014 260)" }}
                  axisLine={false}
                  tickLine={false}
                  domain={["dataMin - 1", "dataMax + 1"]}
                  width={28}
                  unit="kg"
                />
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.16 0.014 260)",
                    border: "1px solid oklch(0.28 0.02 260)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  labelStyle={{ color: "oklch(0.97 0.005 260)" }}
                  itemStyle={{ color: "oklch(0.72 0.19 220)" }}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="oklch(0.72 0.19 220)"
                  strokeWidth={2.5}
                  dot={{ fill: "oklch(0.72 0.19 220)", r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}

          {/* Current stats */}
          {measurements.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div className="bg-secondary/40 rounded-lg p-2 text-center">
                <p className="text-sm font-bold text-foreground">
                  {measurements[measurements.length - 1].weightKg}kg
                </p>
                <p className="text-[10px] text-muted-foreground">Current</p>
              </div>
              <div className="bg-secondary/40 rounded-lg p-2 text-center">
                <p className="text-sm font-bold text-foreground">
                  {measurements[0].weightKg}kg
                </p>
                <p className="text-[10px] text-muted-foreground">Start</p>
              </div>
              <div className="bg-secondary/40 rounded-lg p-2 text-center">
                <p
                  className={`text-sm font-bold ${
                    measurements[measurements.length - 1].weightKg -
                      measurements[0].weightKg <
                    0
                      ? "text-green-500"
                      : "text-[oklch(0.72_0.18_50)]"
                  }`}
                >
                  {(
                    measurements[measurements.length - 1].weightKg -
                    measurements[0].weightKg
                  ).toFixed(1)}
                  kg
                </p>
                <p className="text-[10px] text-muted-foreground">Change</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Body Fat Estimate */}
      {userProfile && (
        <div className="px-5 mb-5">
          <div className="glass-card rounded-2xl p-4">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Target size={16} className="text-primary" />
              Body Composition
            </h2>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-secondary/40 rounded-xl p-3 text-center">
                <p className="text-2xl font-display font-bold text-primary">
                  {userProfile.bodyFatPercent}%
                </p>
                <p className="text-[10px] text-muted-foreground">Body Fat</p>
              </div>
              <div className="bg-secondary/40 rounded-xl p-3 text-center">
                <p className="text-2xl font-display font-bold text-foreground">
                  {Math.round(
                    userProfile.weight * (1 - userProfile.bodyFatPercent / 100),
                  )}
                </p>
                <p className="text-[10px] text-muted-foreground">Lean kg</p>
              </div>
              <div className="bg-secondary/40 rounded-xl p-3 text-center">
                <p className="text-2xl font-display font-bold text-foreground">
                  {Math.round(
                    userProfile.weight * (userProfile.bodyFatPercent / 100),
                  )}
                </p>
                <p className="text-[10px] text-muted-foreground">Fat kg</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transformation Timeline */}
      {timeline && userProfile && (
        <div className="px-5 mb-5">
          <div className="glass-card rounded-2xl p-4">
            <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Award size={16} className="text-primary" />
              Transformation Timeline
            </h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
                <span className="text-sm text-muted-foreground">
                  Weekly fat loss (est.)
                </span>
                <Badge
                  variant="outline"
                  className="border-primary/40 text-primary font-semibold"
                >
                  ~{timeline.weeklyFatLossKg}kg/week
                </Badge>
              </div>
              {timeline.weeksTo15 !== null && (
                <TimelineRow
                  label="Reach 15% body fat"
                  weeks={timeline.weeksTo15}
                  current={userProfile.bodyFatPercent}
                  target={15}
                />
              )}
              {timeline.weeksTo12 !== null && (
                <TimelineRow
                  label="Reach 12% body fat"
                  weeks={timeline.weeksTo12}
                  current={userProfile.bodyFatPercent}
                  target={12}
                />
              )}
              {timeline.weeksTo10 !== null && (
                <TimelineRow
                  label="Reach 10% body fat"
                  weeks={timeline.weeksTo10}
                  current={userProfile.bodyFatPercent}
                  target={10}
                />
              )}
              {timeline.weeksToVisibleAbs !== null && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-primary/10 border border-primary/20">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      🎯 Visible Abs
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {userProfile.gender === "male" ? "~12%" : "~18%"} body fat
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-primary">
                      {timeline.weeksToVisibleAbs} weeks
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      ~
                      {new Date(
                        Date.now() + timeline.weeksToVisibleAbs * 7 * 86400000,
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              )}
              {timeline.weeksToVisibleAbs === null && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="text-sm font-semibold text-green-500">
                    🎉 You've already reached visible abs territory!
                  </p>
                </div>
              )}
            </div>
            {targets && (
              <p className="text-xs text-muted-foreground mt-3 text-center">
                Based on {targets.calories} kcal/day goal ({userProfile.goal})
              </p>
            )}
          </div>
        </div>
      )}

      {/* Weekly Report */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <TrendingDown size={16} className="text-primary" />
            Weekly Report
          </h2>
          {reportLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : weeklyReport ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-secondary/40 rounded-xl p-3 text-center">
                  <p className="text-lg font-display font-bold text-primary">
                    {weeklyReport.avgCalories}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Avg kcal/day
                  </p>
                </div>
                <div className="bg-secondary/40 rounded-xl p-3 text-center">
                  <p className="text-lg font-display font-bold text-[oklch(0.72_0.18_50)]">
                    {weeklyReport.avgProtein}g
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Avg protein/day
                  </p>
                </div>
                <div className="bg-secondary/40 rounded-xl p-3 text-center">
                  <p
                    className={`text-lg font-display font-bold ${
                      weeklyReport.weightChange < 0 &&
                      userProfile?.goal === "cutting"
                        ? "text-green-500"
                        : "text-foreground"
                    }`}
                  >
                    {weeklyReport.weightChange >= 0 ? "+" : ""}
                    {weeklyReport.weightChange}kg
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Weight change
                  </p>
                </div>
                <div className="bg-secondary/40 rounded-xl p-3 text-center">
                  <p className="text-lg font-display font-bold text-foreground">
                    {weeklyReport.daysLogged}/7
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Days tracked
                  </p>
                </div>
              </div>

              {/* Adherence bar */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">
                    Adherence
                  </span>
                  <span className="text-xs font-bold text-primary">
                    {weeklyReport.adherenceScore}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary/40 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-700"
                    style={{ width: `${weeklyReport.adherenceScore}%` }}
                  />
                </div>
              </div>

              <p className="text-sm text-muted-foreground text-center italic">
                {getAdherenceMessage(weeklyReport.adherenceScore)}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Progress Photos */}
      <div className="px-5 mb-6">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Camera size={16} className="text-primary" />
              Progress Photos
            </h2>
            <label className="cursor-pointer">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-7 text-xs border-primary/30 text-primary hover:bg-primary/10"
                data-ocid="progress.photos.upload_button"
              >
                <span>
                  <Plus size={12} className="mr-1" />
                  Add Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoUpload}
                  />
                </span>
              </Button>
            </label>
          </div>
          {photos.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground text-sm">
              <Camera size={24} className="mx-auto mb-2 opacity-40" />
              Add progress photos to track your transformation
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((photo) => {
                const photoKey = photo.slice(0, 40);
                return (
                  <div
                    key={photoKey}
                    className="aspect-square rounded-xl overflow-hidden bg-secondary/40 relative"
                  >
                    <img
                      src={photo}
                      alt="Body transformation snapshot"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = photos.filter((p) => p !== photo);
                        setPhotos(updated);
                        localStorage.setItem(
                          "fitforge_progress_photos",
                          JSON.stringify(updated),
                        );
                      }}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 flex items-center justify-center text-white text-xs"
                      aria-label="Remove photo"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TimelineRow({
  label,
  weeks,
  current,
  target,
}: {
  label: string;
  weeks: number;
  current: number;
  target: number;
}) {
  const estimatedDate = new Date(Date.now() + weeks * 7 * 86400000);
  const progress = Math.min(
    100,
    Math.max(0, ((current - target) / current) * 100),
  );

  return (
    <div className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
      <div className="flex-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <div className="h-1 w-20 rounded-full bg-secondary/60 mt-1 overflow-hidden">
          <div
            className="h-full rounded-full bg-primary/60"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="text-right ml-3">
        <p className="text-sm font-bold text-primary">{weeks}w</p>
        <p className="text-[10px] text-muted-foreground">
          {estimatedDate.toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          })}
        </p>
      </div>
    </div>
  );
}
