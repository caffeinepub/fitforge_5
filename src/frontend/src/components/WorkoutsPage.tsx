import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronDown,
  Dumbbell,
  Loader2,
  Plus,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { WorkoutExercise, WorkoutSession } from "../backend.d";
import { useBackend } from "../hooks/useBackend";
import { formatDate } from "../utils/calculations";

const PRESET_EXERCISES = [
  "Bench Press",
  "Squat",
  "Deadlift",
  "Shoulder Press",
  "Barbell Row",
  "Pull-ups",
  "Bicep Curl",
  "Tricep Pushdown",
  "Lat Pulldown",
  "Leg Press",
  "Romanian Deadlift",
  "Overhead Press",
  "Incline Bench Press",
  "Cable Fly",
  "Dumbbell Curl",
  "Dips",
];

interface SetEntry {
  reps: string;
  weight: string;
}

interface ExerciseEntry {
  name: string;
  sets: SetEntry[];
}

export default function WorkoutsPage() {
  const { actor } = useBackend();
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exercises, setExercises] = useState<ExerciseEntry[]>([
    { name: "Bench Press", sets: [{ reps: "10", weight: "60" }] },
  ]);
  const [selectedExercise, setSelectedExercise] = useState("Bench Press");
  const [chartExercise, setChartExercise] = useState("Bench Press");

  const loadSessions = useCallback(async () => {
    if (!actor) return;
    setLoading(true);
    try {
      const data = await actor.getWorkoutSessions();
      setSessions(data.sort((a, b) => Number(b.date) - Number(a.date)));
    } catch (err) {
      console.error("Failed to load workouts:", err);
    } finally {
      setLoading(false);
    }
  }, [actor]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleAddExercise = () => {
    setExercises((prev) => [
      ...prev,
      { name: selectedExercise, sets: [{ reps: "10", weight: "20" }] },
    ]);
  };

  const handleRemoveExercise = (idx: number) => {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddSet = (exerciseIdx: number) => {
    setExercises((prev) => {
      const updated = [...prev];
      const last = updated[exerciseIdx].sets.at(-1);
      updated[exerciseIdx] = {
        ...updated[exerciseIdx],
        sets: [
          ...updated[exerciseIdx].sets,
          { reps: last?.reps ?? "10", weight: last?.weight ?? "20" },
        ],
      };
      return updated;
    });
  };

  const handleRemoveSet = (exerciseIdx: number, setIdx: number) => {
    setExercises((prev) => {
      const updated = [...prev];
      updated[exerciseIdx] = {
        ...updated[exerciseIdx],
        sets: updated[exerciseIdx].sets.filter((_, i) => i !== setIdx),
      };
      return updated;
    });
  };

  const handleSetChange = (
    exerciseIdx: number,
    setIdx: number,
    field: "reps" | "weight",
    value: string,
  ) => {
    setExercises((prev) => {
      const updated = [...prev];
      updated[exerciseIdx] = {
        ...updated[exerciseIdx],
        sets: updated[exerciseIdx].sets.map((s, i) =>
          i === setIdx ? { ...s, [field]: value } : s,
        ),
      };
      return updated;
    });
  };

  const handleSaveWorkout = async () => {
    if (!actor) return;
    const validExercises = exercises.filter((e) => e.sets.length > 0);
    if (validExercises.length === 0) {
      toast.error("Add at least one exercise");
      return;
    }
    setSaving(true);
    try {
      const workoutExercises: WorkoutExercise[] = validExercises.flatMap((ex) =>
        ex.sets.map((set) => ({
          name: ex.name,
          sets: BigInt(1),
          reps: BigInt(Number.parseInt(set.reps) || 0),
          weightKg: Number.parseFloat(set.weight) || 0,
          notes: "",
        })),
      );
      await actor.addWorkoutSession({
        id: BigInt(Date.now()),
        date: BigInt(Date.now()),
        exercises: workoutExercises,
      });
      await loadSessions();
      setWorkoutOpen(false);
      setExercises([
        { name: "Bench Press", sets: [{ reps: "10", weight: "60" }] },
      ]);
      toast.success("Workout saved!");
    } catch (err) {
      console.error("Failed to save workout:", err);
      toast.error("Failed to save workout");
    } finally {
      setSaving(false);
    }
  };

  // Calculate strength progress for chart
  const chartData = sessions
    .filter((s) => s.exercises.some((e) => e.name === chartExercise))
    .map((s) => {
      const exEntries = s.exercises.filter((e) => e.name === chartExercise);
      const maxWeight = Math.max(...exEntries.map((e) => e.weightKg));
      return {
        date: formatDate(s.date),
        weight: maxWeight,
      };
    })
    .reverse()
    .slice(-12);

  return (
    <div className="flex flex-col h-screen overflow-y-auto no-scrollbar pb-20">
      {/* Header */}
      <div className="px-5 pt-10 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Workouts
          </h1>
          <p className="text-muted-foreground text-sm">
            {sessions.length} sessions logged
          </p>
        </div>
        <Button
          data-ocid="workout.start.button"
          onClick={() => setWorkoutOpen(true)}
          className="h-10 px-4 bg-primary text-primary-foreground font-semibold shadow-glow-sm"
        >
          <Plus size={16} className="mr-1" />
          New
        </Button>
      </div>

      {/* Strength Chart */}
      <div className="px-5 mb-5">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" />
              Strength Progress
            </h2>
            <Select value={chartExercise} onValueChange={setChartExercise}>
              <SelectTrigger className="w-36 h-7 text-xs bg-secondary/40 border-border/60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRESET_EXERCISES.map((ex) => (
                  <SelectItem key={ex} value={ex} className="text-xs">
                    {ex}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {chartData.length < 2 ? (
            <div className="h-32 flex items-center justify-center text-muted-foreground text-sm">
              Log more sessions to see progress
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={chartData}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "oklch(0.62 0.014 260)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "oklch(0.62 0.014 260)" }}
                  axisLine={false}
                  tickLine={false}
                  width={30}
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
                  dot={{ fill: "oklch(0.72 0.19 220)", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Past Workouts */}
      <div className="px-5 mb-6">
        <h2 className="text-base font-display font-bold text-foreground mb-3">
          Past Workouts
        </h2>
        {loading ? (
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div
            className="glass-card rounded-2xl p-8 text-center"
            data-ocid="workout.sessions.empty_state"
          >
            <Dumbbell size={32} className="text-primary/40 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No workouts logged yet
            </p>
            <p className="text-muted-foreground/60 text-xs mt-1">
              Tap "+ New" to start your first session
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session, idx) => {
              const uniqueExercises = [
                ...new Set(session.exercises.map((e) => e.name)),
              ];
              const totalVolume = session.exercises.reduce(
                (acc, e) => acc + Number(e.sets) * Number(e.reps) * e.weightKg,
                0,
              );
              return (
                <Collapsible key={String(session.id)}>
                  <CollapsibleTrigger
                    data-ocid={`workout.sessions.item.${idx + 1}`}
                    className="w-full"
                  >
                    <div className="glass-card rounded-xl p-3 flex items-center gap-3 w-full text-left">
                      <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                        <Dumbbell size={16} className="text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">
                          {formatDate(session.date)}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {uniqueExercises.slice(0, 3).join(", ")}
                          {uniqueExercises.length > 3 &&
                            ` +${uniqueExercises.length - 3} more`}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-bold text-primary">
                          {uniqueExercises.length} ex
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {Math.round(totalVolume)}kg vol
                        </p>
                      </div>
                      <ChevronDown
                        size={14}
                        className="text-muted-foreground flex-shrink-0"
                      />
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="ml-4 mt-1 space-y-1 pb-2">
                      {uniqueExercises.map((exName) => {
                        const exSets = session.exercises.filter(
                          (e) => e.name === exName,
                        );
                        return (
                          <div
                            key={exName}
                            className="text-xs text-muted-foreground bg-secondary/30 rounded-lg px-3 py-1.5"
                          >
                            <span className="font-semibold text-foreground">
                              {exName}
                            </span>{" "}
                            —{" "}
                            {exSets
                              .map(
                                (s) =>
                                  `${Number(s.reps)} reps @ ${s.weightKg}kg`,
                              )
                              .join(", ")}
                          </div>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        )}
      </div>

      {/* New Workout Sheet */}
      <Sheet open={workoutOpen} onOpenChange={setWorkoutOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl bg-card border-border h-[90vh] overflow-y-auto no-scrollbar"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display text-xl flex items-center gap-2">
              <Dumbbell size={20} className="text-primary" />
              New Workout Session
            </SheetTitle>
          </SheetHeader>

          {/* Add exercise */}
          <div className="flex gap-2 mb-4">
            <Select
              value={selectedExercise}
              onValueChange={setSelectedExercise}
            >
              <SelectTrigger className="flex-1 bg-secondary/40 border-border/60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRESET_EXERCISES.map((ex) => (
                  <SelectItem key={ex} value={ex}>
                    {ex}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleAddExercise}
              variant="outline"
              className="border-primary/30 text-primary hover:bg-primary/10 flex-shrink-0"
            >
              <Plus size={16} />
            </Button>
          </div>

          {/* Exercises */}
          <div className="space-y-4 mb-4">
            {exercises.map((ex, exIdx) => (
              <div
                key={`${ex.name}-${exIdx}`}
                className="bg-secondary/30 rounded-xl p-3"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-bold text-foreground">{ex.name}</p>
                  <button
                    type="button"
                    onClick={() => handleRemoveExercise(exIdx)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Remove exercise"
                  >
                    <X size={16} />
                  </button>
                </div>
                {/* Sets */}
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground font-medium uppercase tracking-wider px-1">
                    <span>Set</span>
                    <span>Reps</span>
                    <span>Weight (kg)</span>
                  </div>
                  {ex.sets.map((set, setIdx) => (
                    <div
                      key={`set-${exIdx}-${setIdx}-${set.reps}-${set.weight}`}
                      className="grid grid-cols-3 gap-2 items-center"
                    >
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground w-5">
                          {setIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSet(exIdx, setIdx)}
                          className="text-muted-foreground hover:text-destructive"
                          aria-label="Remove set"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      <Input
                        type="number"
                        value={set.reps}
                        onChange={(e) =>
                          handleSetChange(exIdx, setIdx, "reps", e.target.value)
                        }
                        className="h-9 text-sm bg-secondary/40 border-border/60 text-center"
                        min="1"
                      />
                      <Input
                        type="number"
                        value={set.weight}
                        onChange={(e) =>
                          handleSetChange(
                            exIdx,
                            setIdx,
                            "weight",
                            e.target.value,
                          )
                        }
                        className="h-9 text-sm bg-secondary/40 border-border/60 text-center"
                        step="2.5"
                        min="0"
                      />
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleAddSet(exIdx)}
                    className="w-full h-8 text-xs text-primary hover:bg-primary/10"
                  >
                    <Plus size={12} className="mr-1" />
                    Add Set
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Button
            data-ocid="workout.save.button"
            onClick={handleSaveWorkout}
            disabled={saving}
            className="w-full h-12 bg-primary text-primary-foreground font-semibold shadow-glow-sm"
          >
            {saving ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : (
              <Dumbbell size={16} className="mr-2" />
            )}
            Save Workout
          </Button>

          {/* Spacer for sheet scroll */}
          <div className="h-8" />

          {/* Label for select - needed for proper label association */}
          <Label className="sr-only">Exercise selector</Label>
        </SheetContent>
      </Sheet>
    </div>
  );
}
