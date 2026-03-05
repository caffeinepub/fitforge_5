# FitForge

## Current State
Empty project scaffold — no backend Motoko files, no frontend App component. Only base shadcn UI components exist.

## Requested Changes (Diff)

### Add
- **User Profile & Goal Setup**: Input weight, height, age, gender, body fat %, activity level, goal (cutting/recomposition/bulking). Auto-calculate maintenance calories, cutting calories, macro targets (protein at 1.6–2.2 g/kg, carbs, fats).
- **Daily Macro & Calorie Dashboard**: Home screen showing calories consumed vs goal, protein/carbs/fats vs targets with progress bars, remaining calories.
- **Food Logging System**: Search bar, common food suggestions, recent meals, favorites. Database of global foods especially Indian foods (rice, dosa, idli, chicken breast, eggs, paneer, chapati, fruits, tea snacks, biscuits, street foods). Each entry tracks calories, protein, carbs, fats, fiber.
- **AI Natural Language Food Input**: Parse "I ate 3 eggs, 200g rice and 200g chicken breast" into macro totals.
- **Hunger Assistant**: "I am hungry" button suggesting low-calorie filling foods under 100 cal.
- **Body Transformation Tracker**: Log daily/weekly weight, waist measurement, progress photos. Show weight trend graphs, body fat progress, projected timeline to visible abs.
- **Workout Tracking**: Log exercises, sets, reps, weight lifted. Support bench press, squat, deadlift, shoulder press, rows, pullups. Strength progress charts.
- **Steps & Activity Tracking**: Input daily steps, calories burned, weekly movement average.
- **Weekly Progress Reports**: Average calorie intake, average protein, weight change, adherence score, motivational feedback.
- **Transformation Timeline Engine**: Predict fat loss per week, estimated time to 15%/12%/10% body fat, timeline to visible abs.
- **Dark mode** toggle support.
- **Social motivation**: Share weekly progress, streaks, achievements (UI only).

### Modify
- main.tsx is already set up — App.tsx to be created.

### Remove
- Nothing to remove (empty project).

## Implementation Plan

### Backend (Motoko)
1. `UserProfile` data type: weight, height, age, gender, bodyFatPercent, activityLevel, goal. CRUD operations.
2. `FoodEntry` and `MealLog` types: foodName, quantity, calories, protein, carbs, fats, fiber, timestamp. Add/get/delete log entries.
3. `BodyMeasurement` type: date, weight, waistCm. Log and retrieve measurements.
4. `WorkoutLog` type: date, exercises array (name, sets, reps, weightKg). Log and retrieve workouts.
5. `ActivityLog` type: date, steps, caloriesBurned. Log and retrieve activity.
6. Computed queries: weekly summary (avg calories, avg protein, weight change, adherence), transformation timeline (fat loss/week, time to target BF%).
7. Food database: static array of ~100 common foods (global + Indian) with macro data.

### Frontend
1. Bottom navigation: Dashboard, Log Food, Workouts, Progress, Profile.
2. **Dashboard page**: macro rings/bars, remaining calories, quick-add meal button, hunger assistant button.
3. **Log Food page**: search input, NLP text input, food results list, recent/favorites tabs, add food modal.
4. **Workouts page**: add workout session, exercise list with sets/reps/weight, strength charts.
5. **Progress page**: weight/waist chart, body fat estimate, transformation timeline card, weekly report card, progress photo placeholder.
6. **Profile page**: goal setup form, calorie/macro targets display, dark mode toggle, activity level selector.
7. All data persisted to backend via actor calls; local state for in-progress logging.
8. Hunger assistant overlay showing food suggestions under 100 cal.
9. Responsive mobile-first layout.
