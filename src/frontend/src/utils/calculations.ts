import type { UserProfile } from "../backend.d";

export interface MacroTargets {
  calories: number;
  maintenance: number;
  protein: number;
  carbs: number;
  fats: number;
}

export function calculateMacroTargets(profile: UserProfile): MacroTargets {
  const weight = profile.weight;
  const height = profile.height;
  const age = Number(profile.age);
  const gender = profile.gender.toLowerCase();
  const activityLevel = profile.activityLevel.toLowerCase();
  const goal = profile.goal.toLowerCase();

  // Mifflin-St Jeor BMR
  let bmr: number;
  if (gender === "male") {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  // Activity multiplier
  const multipliers: Record<string, number> = {
    sedentary: 1.2,
    "lightly active": 1.375,
    "moderately active": 1.55,
    "very active": 1.725,
    "extremely active": 1.9,
  };
  const multiplier = multipliers[activityLevel] ?? 1.55;
  const maintenance = Math.round(bmr * multiplier);

  // Goal-based calorie target
  let targetCalories: number;
  if (goal === "cutting") {
    targetCalories = maintenance - 500;
  } else if (goal === "bulking") {
    targetCalories = maintenance + 300;
  } else {
    targetCalories = maintenance; // recomposition
  }

  // Macro targets
  const proteinG = Math.round(weight * 1.8);
  const fatsG = Math.round(weight * 0.8);
  const proteinCal = proteinG * 4;
  const fatsCal = fatsG * 9;
  const carbsCal = Math.max(0, targetCalories - proteinCal - fatsCal);
  const carbsG = Math.round(carbsCal / 4);

  return {
    calories: Math.max(1200, targetCalories),
    maintenance,
    protein: proteinG,
    carbs: carbsG,
    fats: fatsG,
  };
}

export function getGoalLabel(goal: string): string {
  const labels: Record<string, string> = {
    cutting: "Cutting Mode 🔥",
    bulking: "Bulking Mode 💪",
    recomposition: "Recomp Mode ⚡",
  };
  return labels[goal.toLowerCase()] ?? "Fitness Mode";
}

export function getTodayMidnightBigInt(): bigint {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return BigInt(midnight.getTime());
}

export function formatDate(timestamp: bigint): string {
  return new Date(Number(timestamp)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function calculateTransformationTimeline(profile: UserProfile): {
  weeklyFatLossKg: number;
  weeksTo15: number | null;
  weeksTo12: number | null;
  weeksTo10: number | null;
  weeksToVisibleAbs: number | null;
} {
  const currentBF = profile.bodyFatPercent;
  const weight = profile.weight;
  const gender = profile.gender.toLowerCase();

  // Fat loss rate: 0.5–1% of body weight per week on a cut
  const weeklyFatLossKg = weight * 0.007; // ~0.7% per week

  // Fat-free mass
  const fatMassKg = (currentBF / 100) * weight;
  const leanMassKg = weight - fatMassKg;

  const weeksToReach = (targetBF: number): number | null => {
    if (currentBF <= targetBF) return null;
    // New weight when at targetBF: leanMass / (1 - targetBF/100)
    const targetWeight = leanMassKg / (1 - targetBF / 100);
    const fatToLose = weight - targetWeight;
    return Math.round(fatToLose / weeklyFatLossKg);
  };

  // Visible abs typically at ~12% BF for men, ~18% for women
  const absTarget = gender === "male" ? 12 : 18;

  return {
    weeklyFatLossKg: Math.round(weeklyFatLossKg * 10) / 10,
    weeksTo15: weeksToReach(15),
    weeksTo12: weeksToReach(12),
    weeksTo10: weeksToReach(10),
    weeksToVisibleAbs: weeksToReach(absTarget),
  };
}

export function getStreak(): number {
  try {
    const stored = localStorage.getItem("fitforge_streak");
    if (!stored) return 0;
    const data = JSON.parse(stored) as { streak: number; lastDate: string };
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (data.lastDate === today) return data.streak;
    if (data.lastDate === yesterday) return data.streak;
    return 0;
  } catch {
    return 0;
  }
}

export function updateStreak(): void {
  try {
    const today = new Date().toDateString();
    const stored = localStorage.getItem("fitforge_streak");
    if (stored) {
      const data = JSON.parse(stored) as { streak: number; lastDate: string };
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (data.lastDate === today) return;
      if (data.lastDate === yesterday) {
        localStorage.setItem(
          "fitforge_streak",
          JSON.stringify({ streak: data.streak + 1, lastDate: today }),
        );
      } else {
        localStorage.setItem(
          "fitforge_streak",
          JSON.stringify({ streak: 1, lastDate: today }),
        );
      }
    } else {
      localStorage.setItem(
        "fitforge_streak",
        JSON.stringify({ streak: 1, lastDate: today }),
      );
    }
  } catch {
    // ignore
  }
}

export function getRecentFoods(): string[] {
  try {
    const stored = localStorage.getItem("fitforge_recent_foods");
    return stored ? (JSON.parse(stored) as string[]) : [];
  } catch {
    return [];
  }
}

export function addRecentFood(foodName: string): void {
  try {
    const recent = getRecentFoods();
    const updated = [foodName, ...recent.filter((f) => f !== foodName)].slice(
      0,
      10,
    );
    localStorage.setItem("fitforge_recent_foods", JSON.stringify(updated));
  } catch {
    // ignore
  }
}

export function getFavoriteFoods(): string[] {
  try {
    const stored = localStorage.getItem("fitforge_favorite_foods");
    return stored ? (JSON.parse(stored) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteFood(foodName: string): void {
  try {
    const favorites = getFavoriteFoods();
    const idx = favorites.indexOf(foodName);
    if (idx >= 0) {
      favorites.splice(idx, 1);
    } else {
      favorites.unshift(foodName);
    }
    localStorage.setItem("fitforge_favorite_foods", JSON.stringify(favorites));
  } catch {
    // ignore
  }
}
