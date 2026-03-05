import Text "mo:core/Text";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";

actor {
  public type UserProfile = {
    weight : Float;
    height : Float;
    age : Nat;
    gender : Text;
    bodyFatPercent : Float;
    activityLevel : Text;
    goal : Text;
    createdAt : Int;
  };

  public type FoodEntry = {
    id : Nat;
    foodName : Text;
    quantity : Float;
    unit : Text;
    calories : Float;
    protein : Float;
    carbs : Float;
    fats : Float;
    fiber : Float;
    timestamp : Int;
  };

  public type BodyMeasurement = {
    id : Nat;
    date : Int;
    weightKg : Float;
    waistCm : Float;
    notes : Text;
  };

  public type WorkoutExercise = {
    name : Text;
    sets : Nat;
    reps : Nat;
    weightKg : Float;
    notes : Text;
  };

  public type WorkoutSession = {
    id : Nat;
    date : Int;
    exercises : [WorkoutExercise];
  };

  public type ActivityLog = {
    id : Nat;
    date : Int;
    steps : Nat;
    caloriesBurned : Float;
    activeMinutes : Nat;
  };

  public type FoodItem = {
    name : Text;
    caloriesPer100g : Float;
    proteinPer100g : Float;
    carbsPer100g : Float;
    fatsPer100g : Float;
    fiberPer100g : Float;
  };

  module FoodItem {
    public func compareByCalories(a : FoodItem, b : FoodItem) : Order.Order {
      Float.compare(a.caloriesPer100g, b.caloriesPer100g);
    };
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let mealLogs = Map.empty<Principal, [FoodEntry]>();
  let bodyMeasurements = Map.empty<Principal, [BodyMeasurement]>();
  let workoutSessions = Map.empty<Principal, [WorkoutSession]>();
  let activityLogs = Map.empty<Principal, [ActivityLog]>();

  var foodEntryId = 0;
  var measurementId = 0;
  var workoutId = 0;
  var activityId = 0;

  let foodDatabase : [FoodItem] = [
    { name = "Rice"; caloriesPer100g = 130.0; proteinPer100g = 2.7; carbsPer100g = 28.0; fatsPer100g = 0.3; fiberPer100g = 0.4 },
    { name = "Dosa"; caloriesPer100g = 168.0; proteinPer100g = 4.3; carbsPer100g = 32.0; fatsPer100g = 3.7; fiberPer100g = 1.1 },
    { name = "Idli"; caloriesPer100g = 132.0; proteinPer100g = 2.7; carbsPer100g = 29.0; fatsPer100g = 0.8; fiberPer100g = 0.4 },
    { name = "Chicken breast"; caloriesPer100g = 165.0; proteinPer100g = 31.0; carbsPer100g = 0.0; fatsPer100g = 3.6; fiberPer100g = 0.0 },
    { name = "Eggs"; caloriesPer100g = 143.0; proteinPer100g = 13.0; carbsPer100g = 1.1; fatsPer100g = 10.0; fiberPer100g = 0.0 },
    { name = "Paneer"; caloriesPer100g = 265.0; proteinPer100g = 18.0; carbsPer100g = 1.2; fatsPer100g = 20.0; fiberPer100g = 0.0 },
    { name = "Chapati"; caloriesPer100g = 297.0; proteinPer100g = 7.6; carbsPer100g = 60.0; fatsPer100g = 3.1; fiberPer100g = 3.9 },
    { name = "Roti"; caloriesPer100g = 297.0; proteinPer100g = 7.6; carbsPer100g = 60.0; fatsPer100g = 3.1; fiberPer100g = 3.9 },
    { name = "Dal"; caloriesPer100g = 113.0; proteinPer100g = 8.1; carbsPer100g = 19.2; fatsPer100g = 0.8; fiberPer100g = 8.3 },
    { name = "Sambar"; caloriesPer100g = 70.0; proteinPer100g = 3.3; carbsPer100g = 12.0; fatsPer100g = 1.7; fiberPer100g = 3.4 },
    { name = "Curd"; caloriesPer100g = 61.0; proteinPer100g = 3.5; carbsPer100g = 4.7; fatsPer100g = 3.3; fiberPer100g = 0.0 },
    { name = "Banana"; caloriesPer100g = 89.0; proteinPer100g = 1.1; carbsPer100g = 23.0; fatsPer100g = 0.3; fiberPer100g = 2.6 },
    { name = "Apple"; caloriesPer100g = 52.0; proteinPer100g = 0.3; carbsPer100g = 14.0; fatsPer100g = 0.2; fiberPer100g = 2.4 },
    { name = "Oats"; caloriesPer100g = 389.0; proteinPer100g = 16.9; carbsPer100g = 66.3; fatsPer100g = 6.9; fiberPer100g = 10.6 },
    { name = "Milk"; caloriesPer100g = 42.0; proteinPer100g = 3.4; carbsPer100g = 5.0; fatsPer100g = 1.0; fiberPer100g = 0.0 },
    { name = "Protein shake"; caloriesPer100g = 400.0; proteinPer100g = 80.0; carbsPer100g = 12.0; fatsPer100g = 6.0; fiberPer100g = 0.5 },
    { name = "Almonds"; caloriesPer100g = 579.0; proteinPer100g = 21.0; carbsPer100g = 22.0; fatsPer100g = 50.0; fiberPer100g = 12.5 },
    { name = "Peanuts"; caloriesPer100g = 567.0; proteinPer100g = 25.8; carbsPer100g = 16.1; fatsPer100g = 49.2; fiberPer100g = 8.5 },
    { name = "Sweet potato"; caloriesPer100g = 86.0; proteinPer100g = 1.6; carbsPer100g = 20.0; fatsPer100g = 0.1; fiberPer100g = 3.0 },
    { name = "Broccoli"; caloriesPer100g = 34.0; proteinPer100g = 2.8; carbsPer100g = 7.0; fatsPer100g = 0.4; fiberPer100g = 2.6 },
    { name = "Spinach"; caloriesPer100g = 23.0; proteinPer100g = 2.9; carbsPer100g = 3.6; fatsPer100g = 0.4; fiberPer100g = 2.2 },
    { name = "Cucumber"; caloriesPer100g = 16.0; proteinPer100g = 0.7; carbsPer100g = 3.6; fatsPer100g = 0.1; fiberPer100g = 0.5 },
    { name = "Tomato"; caloriesPer100g = 18.0; proteinPer100g = 0.9; carbsPer100g = 3.9; fatsPer100g = 0.2; fiberPer100g = 1.2 },
    { name = "Bread"; caloriesPer100g = 265.0; proteinPer100g = 9.0; carbsPer100g = 49.0; fatsPer100g = 3.2; fiberPer100g = 2.7 },
    { name = "Butter"; caloriesPer100g = 717.0; proteinPer100g = 0.8; carbsPer100g = 0.1; fatsPer100g = 81.0; fiberPer100g = 0.0 },
    { name = "Ghee"; caloriesPer100g = 900.0; proteinPer100g = 0.0; carbsPer100g = 0.0; fatsPer100g = 100.0; fiberPer100g = 0.0 },
    { name = "Toor dal"; caloriesPer100g = 343.0; proteinPer100g = 22.3; carbsPer100g = 57.6; fatsPer100g = 1.7; fiberPer100g = 6.8 },
    { name = "Moong dal"; caloriesPer100g = 347.0; proteinPer100g = 24.0; carbsPer100g = 59.0; fatsPer100g = 1.0; fiberPer100g = 8.0 },
    { name = "Upma"; caloriesPer100g = 135.0; proteinPer100g = 3.6; carbsPer100g = 24.0; fatsPer100g = 2.6; fiberPer100g = 1.3 },
    { name = "Poha"; caloriesPer100g = 180.0; proteinPer100g = 3.0; carbsPer100g = 40.0; fatsPer100g = 1.5; fiberPer100g = 1.1 },
    { name = "Biryani"; caloriesPer100g = 214.0; proteinPer100g = 5.3; carbsPer100g = 35.0; fatsPer100g = 6.1; fiberPer100g = 1.7 },
    { name = "Naan"; caloriesPer100g = 294.0; proteinPer100g = 8.2; carbsPer100g = 53.0; fatsPer100g = 5.2; fiberPer100g = 2.5 },
    { name = "Paratha"; caloriesPer100g = 315.0; proteinPer100g = 7.7; carbsPer100g = 49.0; fatsPer100g = 9.8; fiberPer100g = 2.9 },
    { name = "Fish curry"; caloriesPer100g = 110.0; proteinPer100g = 9.8; carbsPer100g = 3.0; fatsPer100g = 6.0; fiberPer100g = 1.0 },
    { name = "Mutton"; caloriesPer100g = 294.0; proteinPer100g = 25.6; carbsPer100g = 0.0; fatsPer100g = 21.7; fiberPer100g = 0.0 },
    { name = "Prawns"; caloriesPer100g = 99.0; proteinPer100g = 24.0; carbsPer100g = 0.2; fatsPer100g = 0.3; fiberPer100g = 0.0 },
    { name = "Tofu"; caloriesPer100g = 76.0; proteinPer100g = 8.1; carbsPer100g = 1.9; fatsPer100g = 4.8; fiberPer100g = 0.3 },
    { name = "Soy milk"; caloriesPer100g = 54.0; proteinPer100g = 3.3; carbsPer100g = 6.3; fatsPer100g = 1.8; fiberPer100g = 0.6 },
    { name = "Greek yogurt"; caloriesPer100g = 59.0; proteinPer100g = 10.0; carbsPer100g = 3.6; fatsPer100g = 0.4; fiberPer100g = 0.0 },
    { name = "Cottage cheese"; caloriesPer100g = 98.0; proteinPer100g = 11.0; carbsPer100g = 3.4; fatsPer100g = 4.3; fiberPer100g = 0.0 },
    { name = "Whey protein"; caloriesPer100g = 400.0; proteinPer100g = 80.0; carbsPer100g = 12.0; fatsPer100g = 6.0; fiberPer100g = 0.5 },
    { name = "Beef"; caloriesPer100g = 250.0; proteinPer100g = 26.0; carbsPer100g = 0.0; fatsPer100g = 15.0; fiberPer100g = 0.0 },
    { name = "Pork"; caloriesPer100g = 242.0; proteinPer100g = 27.0; carbsPer100g = 0.0; fatsPer100g = 14.0; fiberPer100g = 0.0 },
    { name = "Turkey"; caloriesPer100g = 104.0; proteinPer100g = 17.0; carbsPer100g = 0.0; fatsPer100g = 3.7; fiberPer100g = 0.0 },
    { name = "Avocado"; caloriesPer100g = 160.0; proteinPer100g = 2.0; carbsPer100g = 9.0; fatsPer100g = 15.0; fiberPer100g = 7.0 },
    { name = "Olive oil"; caloriesPer100g = 884.0; proteinPer100g = 0.0; carbsPer100g = 0.0; fatsPer100g = 100.0; fiberPer100g = 0.0 },
    { name = "Coconut oil"; caloriesPer100g = 862.0; proteinPer100g = 0.0; carbsPer100g = 0.0; fatsPer100g = 100.0; fiberPer100g = 0.0 },
    { name = "Peanut butter"; caloriesPer100g = 588.0; proteinPer100g = 25.0; carbsPer100g = 20.0; fatsPer100g = 50.0; fiberPer100g = 6.0 },
    { name = "Honey"; caloriesPer100g = 304.0; proteinPer100g = 0.3; carbsPer100g = 82.0; fatsPer100g = 0.0; fiberPer100g = 0.2 },
    { name = "Sugar"; caloriesPer100g = 387.0; proteinPer100g = 0.0; carbsPer100g = 100.0; fatsPer100g = 0.0; fiberPer100g = 0.0 },
    { name = "Jaggery"; caloriesPer100g = 383.0; proteinPer100g = 0.4; carbsPer100g = 92.0; fatsPer100g = 0.1; fiberPer100g = 0.9 },
    { name = "Tea with milk"; caloriesPer100g = 35.0; proteinPer100g = 1.9; carbsPer100g = 4.7; fatsPer100g = 1.0; fiberPer100g = 0.0 },
    { name = "Coffee"; caloriesPer100g = 2.0; proteinPer100g = 0.3; carbsPer100g = 0.2; fatsPer100g = 0.0; fiberPer100g = 0.0 },
    { name = "Orange juice"; caloriesPer100g = 45.0; proteinPer100g = 0.7; carbsPer100g = 10.4; fatsPer100g = 0.2; fiberPer100g = 0.2 },
    { name = "Watermelon"; caloriesPer100g = 30.0; proteinPer100g = 0.6; carbsPer100g = 7.6; fatsPer100g = 0.2; fiberPer100g = 0.4 },
    { name = "Grapes"; caloriesPer100g = 69.0; proteinPer100g = 0.7; carbsPer100g = 18.0; fatsPer100g = 0.2; fiberPer100g = 0.9 },
    { name = "Mango"; caloriesPer100g = 60.0; proteinPer100g = 0.8; carbsPer100g = 15.0; fatsPer100g = 0.4; fiberPer100g = 1.6 },
    { name = "Papaya"; caloriesPer100g = 43.0; proteinPer100g = 0.5; carbsPer100g = 11.0; fatsPer100g = 0.3; fiberPer100g = 1.7 },
    { name = "Guava"; caloriesPer100g = 68.0; proteinPer100g = 2.6; carbsPer100g = 14.3; fatsPer100g = 1.0; fiberPer100g = 5.4 },
    { name = "Lentil soup"; caloriesPer100g = 78.0; proteinPer100g = 4.3; carbsPer100g = 16.0; fatsPer100g = 0.8; fiberPer100g = 5.1 },
    { name = "Vegetable curry"; caloriesPer100g = 89.0; proteinPer100g = 2.2; carbsPer100g = 13.0; fatsPer100g = 3.9; fiberPer100g = 3.2 },
    { name = "Mixed nuts"; caloriesPer100g = 607.0; proteinPer100g = 20.0; carbsPer100g = 20.0; fatsPer100g = 54.0; fiberPer100g = 7.0 },
    { name = "Biscuit"; caloriesPer100g = 462.0; proteinPer100g = 6.3; carbsPer100g = 71.0; fatsPer100g = 18.6; fiberPer100g = 2.0 },
    { name = "Samosa"; caloriesPer100g = 262.0; proteinPer100g = 3.6; carbsPer100g = 32.0; fatsPer100g = 14.4; fiberPer100g = 2.3 },
    { name = "Vada"; caloriesPer100g = 315.0; proteinPer100g = 10.7; carbsPer100g = 31.0; fatsPer100g = 17.0; fiberPer100g = 4.5 },
    { name = "Idli sambar"; caloriesPer100g = 100.0; proteinPer100g = 5.0; carbsPer100g = 20.0; fatsPer100g = 2.0; fiberPer100g = 2.0 },
  ];

  // Profile Management
  public shared ({ caller }) func saveUserProfile(profile : UserProfile) : async () {
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile() : async UserProfile {
    switch (userProfiles.get(caller)) {
      case (?profile) { profile };
      case (null) { Runtime.trap("Profile does not exist") };
    };
  };

  // Meal Management
  public shared ({ caller }) func addMealEntry(entry : FoodEntry) : async () {
    let updatedEntry = { entry with id = foodEntryId };
    let existingMeals = switch (mealLogs.get(caller)) {
      case (?meals) { meals };
      case (null) { [] };
    };
    let updatedMeals = existingMeals.concat([updatedEntry]);
    mealLogs.add(caller, updatedMeals);
    foodEntryId += 1;
  };

  public query ({ caller }) func getMealsByDate(date : Int) : async [FoodEntry] {
    switch (mealLogs.get(caller)) {
      case (?meals) {
        meals.filter(func(m) { m.timestamp / 86_400_000_000_000 == date / 86_400_000_000_000 });
      };
      case (null) { Runtime.trap("No meals found") };
    };
  };

  public shared ({ caller }) func deleteMealEntry(id : Nat) : async () {
    switch (mealLogs.get(caller)) {
      case (?meals) {
        let updatedMeals = meals.filter(func(m) { m.id != id });
        mealLogs.add(caller, updatedMeals);
      };
      case (null) { Runtime.trap("No meals found") };
    };
  };

  // Body Measurement Management
  public shared ({ caller }) func addBodyMeasurement(measurement : BodyMeasurement) : async () {
    let updatedMeasurement = { measurement with id = measurementId };
    let existing = switch (bodyMeasurements.get(caller)) {
      case (?m) { m };
      case (null) { [] };
    };
    let updated = existing.concat([updatedMeasurement]);
    bodyMeasurements.add(caller, updated);
    measurementId += 1;
  };

  public query ({ caller }) func getBodyMeasurements() : async [BodyMeasurement] {
    switch (bodyMeasurements.get(caller)) {
      case (?m) { m };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func deleteBodyMeasurement(id : Nat) : async () {
    switch (bodyMeasurements.get(caller)) {
      case (?m) {
        let updated = m.filter(func(measurement) { measurement.id != id });
        bodyMeasurements.add(caller, updated);
      };
      case (null) { Runtime.trap("No measurements found") };
    };
  };

  // Workout Management
  public shared ({ caller }) func addWorkoutSession(session : WorkoutSession) : async () {
    let updatedSession = { session with id = workoutId };
    let existing = switch (workoutSessions.get(caller)) {
      case (?w) { w };
      case (null) { [] };
    };
    let updated = existing.concat([updatedSession]);
    workoutSessions.add(caller, updated);
    workoutId += 1;
  };

  public query ({ caller }) func getWorkoutSessions() : async [WorkoutSession] {
    switch (workoutSessions.get(caller)) {
      case (?w) { w };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func deleteWorkoutSession(id : Nat) : async () {
    switch (workoutSessions.get(caller)) {
      case (?w) {
        let updated = w.filter(func(session) { session.id != id });
        workoutSessions.add(caller, updated);
      };
      case (null) { Runtime.trap("No workouts found") };
    };
  };

  // Activity Log Management
  public shared ({ caller }) func addActivityLog(log : ActivityLog) : async () {
    let updatedLog = { log with id = activityId };
    let existing = switch (activityLogs.get(caller)) {
      case (?a) { a };
      case (null) { [] };
    };
    let updated = existing.concat([updatedLog]);
    activityLogs.add(caller, updated);
    activityId += 1;
  };

  public query ({ caller }) func getActivityLogs() : async [ActivityLog] {
    switch (activityLogs.get(caller)) {
      case (?a) { a };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getTodayActivity() : async [ActivityLog] {
    let today = Time.now() / 86_400_000_000_000;
    switch (activityLogs.get(caller)) {
      case (?a) { a.filter(func(log) { log.date / 86_400_000_000_000 == today }) };
      case (null) { [] };
    };
  };

  // Food Database Search
  public query ({ caller }) func searchFoods(searchText : Text) : async [FoodItem] {
    let lowerSearch = searchText.toLower();
    foodDatabase.filter(func(item) { item.name.toLower().contains(#text lowerSearch) });
  };

  public query ({ caller }) func getFoodSuggestions() : async [FoodItem] {
    foodDatabase.values().take(10).toArray();
  };

  public query ({ caller }) func getLowCalorieFoods() : async [FoodItem] {
    foodDatabase.filter(func(item) { item.caloriesPer100g <= 100.0 }).sort(FoodItem.compareByCalories);
  };
};
