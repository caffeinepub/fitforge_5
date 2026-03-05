import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BodyMeasurement {
    id: bigint;
    date: bigint;
    weightKg: number;
    notes: string;
    waistCm: number;
}
export interface FoodEntry {
    id: bigint;
    fiber: number;
    carbs: number;
    fats: number;
    calories: number;
    unit: string;
    timestamp: bigint;
    quantity: number;
    foodName: string;
    protein: number;
}
export interface WorkoutSession {
    id: bigint;
    date: bigint;
    exercises: Array<WorkoutExercise>;
}
export interface ActivityLog {
    id: bigint;
    activeMinutes: bigint;
    date: bigint;
    steps: bigint;
    caloriesBurned: number;
}
export interface FoodItem {
    proteinPer100g: number;
    name: string;
    carbsPer100g: number;
    fiberPer100g: number;
    fatsPer100g: number;
    caloriesPer100g: number;
}
export interface WorkoutExercise {
    name: string;
    reps: bigint;
    sets: bigint;
    weightKg: number;
    notes: string;
}
export interface UserProfile {
    age: bigint;
    weight: number;
    height: number;
    activityLevel: string;
    bodyFatPercent: number;
    goal: string;
    createdAt: bigint;
    gender: string;
}
export interface backendInterface {
    addActivityLog(log: ActivityLog): Promise<void>;
    addBodyMeasurement(measurement: BodyMeasurement): Promise<void>;
    addMealEntry(entry: FoodEntry): Promise<void>;
    addWorkoutSession(session: WorkoutSession): Promise<void>;
    deleteBodyMeasurement(id: bigint): Promise<void>;
    deleteMealEntry(id: bigint): Promise<void>;
    deleteWorkoutSession(id: bigint): Promise<void>;
    getActivityLogs(): Promise<Array<ActivityLog>>;
    getBodyMeasurements(): Promise<Array<BodyMeasurement>>;
    getFoodSuggestions(): Promise<Array<FoodItem>>;
    getLowCalorieFoods(): Promise<Array<FoodItem>>;
    getMealsByDate(date: bigint): Promise<Array<FoodEntry>>;
    getTodayActivity(): Promise<Array<ActivityLog>>;
    getUserProfile(): Promise<UserProfile>;
    getWorkoutSessions(): Promise<Array<WorkoutSession>>;
    saveUserProfile(profile: UserProfile): Promise<void>;
    searchFoods(searchText: string): Promise<Array<FoodItem>>;
}
