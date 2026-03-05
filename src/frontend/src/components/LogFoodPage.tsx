import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { FoodEntry, FoodItem, UserProfile } from "../backend.d";
import { useBackend } from "../hooks/useBackend";
import {
  addRecentFood,
  getFavoriteFoods,
  getRecentFoods,
  getTodayMidnightBigInt,
  toggleFavoriteFood,
} from "../utils/calculations";

interface LogFoodPageProps {
  userProfile: UserProfile | null;
}

interface ParsedFood {
  foodName: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  fiber: number;
}

const FOOD_DATABASE: FoodItem[] = [
  {
    name: "White Rice (cooked)",
    caloriesPer100g: 130,
    proteinPer100g: 2.7,
    carbsPer100g: 28,
    fatsPer100g: 0.3,
    fiberPer100g: 0.4,
  },
  {
    name: "Brown Rice (cooked)",
    caloriesPer100g: 123,
    proteinPer100g: 2.7,
    carbsPer100g: 26,
    fatsPer100g: 0.9,
    fiberPer100g: 1.8,
  },
  {
    name: "Chicken Breast (grilled)",
    caloriesPer100g: 165,
    proteinPer100g: 31,
    carbsPer100g: 0,
    fatsPer100g: 3.6,
    fiberPer100g: 0,
  },
  {
    name: "Eggs (whole, raw)",
    caloriesPer100g: 155,
    proteinPer100g: 13,
    carbsPer100g: 1.1,
    fatsPer100g: 11,
    fiberPer100g: 0,
  },
  {
    name: "Paneer",
    caloriesPer100g: 265,
    proteinPer100g: 18,
    carbsPer100g: 1.2,
    fatsPer100g: 20,
    fiberPer100g: 0,
  },
  {
    name: "Chapati / Roti",
    caloriesPer100g: 297,
    proteinPer100g: 9,
    carbsPer100g: 56,
    fatsPer100g: 4.5,
    fiberPer100g: 3,
  },
  {
    name: "Dosa",
    caloriesPer100g: 133,
    proteinPer100g: 3.5,
    carbsPer100g: 25,
    fatsPer100g: 2.5,
    fiberPer100g: 0.8,
  },
  {
    name: "Idli",
    caloriesPer100g: 58,
    proteinPer100g: 2,
    carbsPer100g: 12,
    fatsPer100g: 0.4,
    fiberPer100g: 0.5,
  },
  {
    name: "Dal (lentils, cooked)",
    caloriesPer100g: 116,
    proteinPer100g: 9,
    carbsPer100g: 20,
    fatsPer100g: 0.4,
    fiberPer100g: 7.9,
  },
  {
    name: "Banana",
    caloriesPer100g: 89,
    proteinPer100g: 1.1,
    carbsPer100g: 23,
    fatsPer100g: 0.3,
    fiberPer100g: 2.6,
  },
  {
    name: "Apple",
    caloriesPer100g: 52,
    proteinPer100g: 0.3,
    carbsPer100g: 14,
    fatsPer100g: 0.2,
    fiberPer100g: 2.4,
  },
  {
    name: "Milk (full fat)",
    caloriesPer100g: 61,
    proteinPer100g: 3.2,
    carbsPer100g: 4.8,
    fatsPer100g: 3.3,
    fiberPer100g: 0,
  },
  {
    name: "Greek Yogurt",
    caloriesPer100g: 59,
    proteinPer100g: 10,
    carbsPer100g: 3.6,
    fatsPer100g: 0.4,
    fiberPer100g: 0,
  },
  {
    name: "Oats",
    caloriesPer100g: 389,
    proteinPer100g: 17,
    carbsPer100g: 66,
    fatsPer100g: 7,
    fiberPer100g: 10.6,
  },
  {
    name: "Bread (white)",
    caloriesPer100g: 265,
    proteinPer100g: 9,
    carbsPer100g: 51,
    fatsPer100g: 3.2,
    fiberPer100g: 2.7,
  },
  {
    name: "Potato (boiled)",
    caloriesPer100g: 87,
    proteinPer100g: 1.9,
    carbsPer100g: 20,
    fatsPer100g: 0.1,
    fiberPer100g: 1.8,
  },
  {
    name: "Tuna (canned)",
    caloriesPer100g: 116,
    proteinPer100g: 26,
    carbsPer100g: 0,
    fatsPer100g: 1,
    fiberPer100g: 0,
  },
  {
    name: "Almonds",
    caloriesPer100g: 579,
    proteinPer100g: 21,
    carbsPer100g: 22,
    fatsPer100g: 50,
    fiberPer100g: 12.5,
  },
  {
    name: "Peanut Butter",
    caloriesPer100g: 588,
    proteinPer100g: 25,
    carbsPer100g: 20,
    fatsPer100g: 50,
    fiberPer100g: 6,
  },
  {
    name: "Salmon (grilled)",
    caloriesPer100g: 208,
    proteinPer100g: 28,
    carbsPer100g: 0,
    fatsPer100g: 11,
    fiberPer100g: 0,
  },
  {
    name: "Whey Protein (scoop 30g)",
    caloriesPer100g: 370,
    proteinPer100g: 80,
    carbsPer100g: 7,
    fatsPer100g: 4,
    fiberPer100g: 0,
  },
  {
    name: "Cucumber",
    caloriesPer100g: 16,
    proteinPer100g: 0.7,
    carbsPer100g: 3.6,
    fatsPer100g: 0.1,
    fiberPer100g: 0.5,
  },
  {
    name: "Spinach",
    caloriesPer100g: 23,
    proteinPer100g: 2.9,
    carbsPer100g: 3.6,
    fatsPer100g: 0.4,
    fiberPer100g: 2.2,
  },
  {
    name: "Samosa (1 piece ~50g)",
    caloriesPer100g: 262,
    proteinPer100g: 4,
    carbsPer100g: 30,
    fatsPer100g: 14,
    fiberPer100g: 2,
  },
  {
    name: "Vada (medu)",
    caloriesPer100g: 228,
    proteinPer100g: 8,
    carbsPer100g: 26,
    fatsPer100g: 10,
    fiberPer100g: 2.5,
  },
  {
    name: "Chai (with milk & sugar)",
    caloriesPer100g: 50,
    proteinPer100g: 1.5,
    carbsPer100g: 8,
    fatsPer100g: 1.5,
    fiberPer100g: 0,
  },
  {
    name: "Parle-G Biscuits",
    caloriesPer100g: 462,
    proteinPer100g: 6,
    carbsPer100g: 77,
    fatsPer100g: 14,
    fiberPer100g: 1,
  },
  {
    name: "Egg White",
    caloriesPer100g: 52,
    proteinPer100g: 11,
    carbsPer100g: 0.7,
    fatsPer100g: 0.2,
    fiberPer100g: 0,
  },
  {
    name: "Sweet Potato (boiled)",
    caloriesPer100g: 90,
    proteinPer100g: 2,
    carbsPer100g: 21,
    fatsPer100g: 0.1,
    fiberPer100g: 3.3,
  },
  {
    name: "Broccoli (steamed)",
    caloriesPer100g: 35,
    proteinPer100g: 2.4,
    carbsPer100g: 7.2,
    fatsPer100g: 0.4,
    fiberPer100g: 2.6,
  },
];

function computeMacros(food: FoodItem, quantityG: number): ParsedFood {
  const factor = quantityG / 100;
  return {
    foodName: food.name,
    quantity: quantityG,
    unit: "g",
    calories: Math.round(food.caloriesPer100g * factor),
    protein: Math.round(food.proteinPer100g * factor * 10) / 10,
    carbs: Math.round(food.carbsPer100g * factor * 10) / 10,
    fats: Math.round(food.fatsPer100g * factor * 10) / 10,
    fiber: Math.round((food.fiberPer100g ?? 0) * factor * 10) / 10,
  };
}

function parseNLPText(text: string, suggestions: FoodItem[]): ParsedFood[] {
  const allFoods = [...suggestions, ...FOOD_DATABASE];
  const results: ParsedFood[] = [];

  // Patterns: "3 eggs", "200g rice", "200 grams chicken breast", "2 chapati"
  const patterns = [
    /(\d+(?:\.\d+)?)\s*(?:g|grams?|gr)\s+(?:of\s+)?([a-z][a-z\s]+?)(?=,|and|\.|$)/gi,
    /(\d+(?:\.\d+)?)\s+(?:pieces?|pcs?|units?)?\s*(?:of\s+)?([a-z][a-z\s]+?)(?=,|and|\.|$)/gi,
  ];

  const matched = new Set<string>();

  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    let match = pattern.exec(text);
    while (match !== null) {
      const qty = Number.parseFloat(match[1]);
      const foodQuery = match[2].trim().toLowerCase();

      if (!matched.has(foodQuery)) {
        matched.add(foodQuery);

        // Find best matching food
        const foodItem = allFoods.find(
          (f) =>
            f.name.toLowerCase().includes(foodQuery) ||
            foodQuery.includes(f.name.toLowerCase().split(" ")[0]),
        );

        if (foodItem) {
          // If matched with "g/grams" pattern, use as grams directly
          // Otherwise, estimate portion size (1 egg ~50g, 1 chapati ~30g)
          const isGramMatch = match[0].toLowerCase().includes("g");
          const grams = isGramMatch ? qty : estimatePortion(foodItem.name, qty);
          results.push(computeMacros(foodItem, grams));
        }
      }
      match = pattern.exec(text);
    }
  }

  return results;
}

function estimatePortion(foodName: string, count: number): number {
  const portionSizes: Record<string, number> = {
    egg: 55,
    chapati: 30,
    roti: 30,
    dosa: 100,
    idli: 45,
    banana: 120,
    apple: 182,
    samosa: 50,
    vada: 40,
    biscuit: 7,
  };
  const lc = foodName.toLowerCase();
  for (const [key, size] of Object.entries(portionSizes)) {
    if (lc.includes(key)) return count * size;
  }
  return count * 100;
}

export default function LogFoodPage({
  userProfile: _userProfile,
}: LogFoodPageProps) {
  const { actor } = useBackend();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [nlpText, setNlpText] = useState("");
  const [parsedFoods, setParsedFoods] = useState<ParsedFood[]>([]);
  const [todayMeals, setTodayMeals] = useState<FoodEntry[]>([]);
  const [favorites, setFavorites] = useState<string[]>(getFavoriteFoods);
  const [recentFoods, setRecentFoods] = useState<string[]>(getRecentFoods);
  const [suggestions, setSuggestions] = useState<FoodItem[]>([]);

  // Add food sheet state
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState("100");
  const [addingFood, setAddingFood] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadTodayMeals = useCallback(async () => {
    if (!actor) return;
    try {
      const meals = await actor.getMealsByDate(getTodayMidnightBigInt());
      setTodayMeals(meals);
    } catch (err) {
      console.error("Failed to load meals:", err);
    }
  }, [actor]);

  const loadSuggestions = useCallback(async () => {
    if (!actor) return;
    try {
      const foods = await actor.getFoodSuggestions();
      setSuggestions(foods);
    } catch (err) {
      console.error("Failed to load suggestions:", err);
      setSuggestions(FOOD_DATABASE.slice(0, 10));
    }
  }, [actor]);

  useEffect(() => {
    loadTodayMeals();
    loadSuggestions();
  }, [loadTodayMeals, loadSuggestions]);

  // Debounced search
  useEffect(() => {
    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    searchDebounceRef.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        let results: FoodItem[] = [];
        if (actor) {
          results = await actor.searchFoods(searchQuery);
        }
        // Also search local database
        const localResults = FOOD_DATABASE.filter((f) =>
          f.name.toLowerCase().includes(searchQuery.toLowerCase()),
        );
        const combined = [...results, ...localResults].filter(
          (f, i, arr) => arr.findIndex((ff) => ff.name === f.name) === i,
        );
        setSearchResults(combined);
      } catch {
        const localResults = FOOD_DATABASE.filter((f) =>
          f.name.toLowerCase().includes(searchQuery.toLowerCase()),
        );
        setSearchResults(localResults);
      } finally {
        setSearchLoading(false);
      }
    }, 300);
  }, [searchQuery, actor]);

  const handleOpenAddSheet = (food: FoodItem) => {
    setSelectedFood(food);
    setQuantity("100");
    setSheetOpen(true);
  };

  const handleAddFood = async () => {
    if (!actor || !selectedFood) return;
    const qty = Number.parseFloat(quantity);
    if (Number.isNaN(qty) || qty <= 0) {
      toast.error("Enter a valid quantity");
      return;
    }
    setAddingFood(true);
    try {
      const entry = computeMacros(selectedFood, qty);
      await actor.addMealEntry({
        id: BigInt(Date.now()),
        foodName: entry.foodName,
        quantity: entry.quantity,
        unit: entry.unit,
        calories: entry.calories,
        protein: entry.protein,
        carbs: entry.carbs,
        fats: entry.fats,
        fiber: entry.fiber,
        timestamp: BigInt(Date.now()),
      });
      addRecentFood(selectedFood.name);
      setRecentFoods(getRecentFoods());
      await loadTodayMeals();
      setSheetOpen(false);
      toast.success(`Added ${entry.foodName}`);
    } catch (err) {
      console.error("Failed to add food:", err);
      toast.error("Failed to add food");
    } finally {
      setAddingFood(false);
    }
  };

  const handleNLPParse = () => {
    if (!nlpText.trim()) return;
    const allFoods = [...suggestions, ...FOOD_DATABASE];
    const parsed = parseNLPText(nlpText, allFoods);
    if (parsed.length === 0) {
      toast.error("Could not parse any foods. Try: '2 eggs, 200g rice'");
      return;
    }
    setParsedFoods(parsed);
  };

  const handleAddNLPFoods = async () => {
    if (!actor || parsedFoods.length === 0) return;
    setAddingFood(true);
    try {
      await Promise.all(
        parsedFoods.map((food) =>
          actor.addMealEntry({
            id: BigInt(Date.now() + Math.random() * 1000),
            foodName: food.foodName,
            quantity: food.quantity,
            unit: food.unit,
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fats: food.fats,
            fiber: food.fiber,
            timestamp: BigInt(Date.now()),
          }),
        ),
      );
      await loadTodayMeals();
      setParsedFoods([]);
      setNlpText("");
      toast.success(`Added ${parsedFoods.length} food item(s)`);
    } catch (err) {
      console.error("Failed to add NLP foods:", err);
      toast.error("Failed to add foods");
    } finally {
      setAddingFood(false);
    }
  };

  const handleDeleteMeal = async (id: bigint) => {
    if (!actor) return;
    try {
      await actor.deleteMealEntry(id);
      await loadTodayMeals();
      toast.success("Meal deleted");
    } catch (err) {
      console.error("Failed to delete meal:", err);
      toast.error("Failed to delete meal");
    }
  };

  const handleToggleFavorite = (foodName: string) => {
    toggleFavoriteFood(foodName);
    setFavorites(getFavoriteFoods());
  };

  const previewMacros = selectedFood
    ? computeMacros(selectedFood, Number.parseFloat(quantity) || 0)
    : null;

  const favoriteFoodItems = FOOD_DATABASE.filter((f) =>
    favorites.includes(f.name),
  );
  const recentFoodItems = FOOD_DATABASE.filter((f) =>
    recentFoods.includes(f.name),
  );

  return (
    <div className="flex flex-col h-screen overflow-y-auto no-scrollbar pb-20">
      {/* Header */}
      <div className="px-5 pt-10 pb-4">
        <h1 className="text-2xl font-display font-bold text-foreground mb-1">
          Log Food
        </h1>
        <p className="text-muted-foreground text-sm">
          Search, describe, or browse foods
        </p>
      </div>

      {/* Search bar */}
      <div className="px-5 mb-4">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            data-ocid="logfood.search.input"
            placeholder="Search foods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-secondary/40 border-border/60 h-11"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Search results */}
      {searchQuery && (
        <div className="px-5 mb-4">
          {searchLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground text-sm">
              No foods found for "{searchQuery}"
            </div>
          ) : (
            <div className="space-y-2">
              {searchResults.map((food) => (
                <FoodCard
                  key={food.name}
                  food={food}
                  isFavorite={favorites.includes(food.name)}
                  onAdd={() => handleOpenAddSheet(food)}
                  onToggleFavorite={() => handleToggleFavorite(food.name)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* NLP Input */}
      <div className="px-5 mb-4">
        <div className="glass-card rounded-2xl p-4">
          <h2 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="text-primary">✦</span> Describe Your Meal
          </h2>
          <Textarea
            data-ocid="logfood.nlp.textarea"
            placeholder="e.g. 3 eggs, 200g rice and 200g chicken breast"
            value={nlpText}
            onChange={(e) => setNlpText(e.target.value)}
            className="bg-secondary/40 border-border/60 resize-none text-sm mb-3"
            rows={2}
          />
          {parsedFoods.length > 0 && (
            <div className="space-y-2 mb-3">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                Parsed foods:
              </p>
              {parsedFoods.map((food, idx) => (
                <div
                  key={`${food.foodName}-${idx}`}
                  className="flex items-center justify-between p-2 rounded-lg bg-secondary/40"
                >
                  <div>
                    <p className="text-sm font-medium">{food.foodName}</p>
                    <p className="text-xs text-muted-foreground">
                      {food.quantity}g · {food.calories}kcal · P:{food.protein}g
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setParsedFoods((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              <Button
                data-ocid="logfood.add_food.button"
                onClick={handleAddNLPFoods}
                disabled={addingFood}
                className="w-full h-10 bg-primary text-primary-foreground font-semibold"
              >
                {addingFood ? (
                  <Loader2 size={16} className="mr-2 animate-spin" />
                ) : (
                  <CheckCircle2 size={16} className="mr-2" />
                )}
                Add All to Log
              </Button>
            </div>
          )}
          {parsedFoods.length === 0 && (
            <Button
              onClick={handleNLPParse}
              variant="outline"
              className="w-full h-10 border-primary/30 text-primary hover:bg-primary/10"
            >
              Parse Meal
            </Button>
          )}
        </div>
      </div>

      {/* Browse tabs */}
      {!searchQuery && (
        <div className="px-5 mb-4">
          <Tabs defaultValue="recent">
            <TabsList className="w-full bg-secondary/40">
              <TabsTrigger value="recent" className="flex-1 gap-1.5">
                <Clock size={14} /> Recent
              </TabsTrigger>
              <TabsTrigger value="favorites" className="flex-1 gap-1.5">
                <Star size={14} /> Favorites
              </TabsTrigger>
              <TabsTrigger value="common" className="flex-1 gap-1.5">
                <Search size={14} /> Common
              </TabsTrigger>
            </TabsList>
            <TabsContent value="recent" className="mt-3 space-y-2">
              {recentFoodItems.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground text-sm"
                  data-ocid="logfood.recent.empty_state"
                >
                  <Clock size={24} className="mx-auto mb-2 opacity-40" />
                  No recent foods yet
                </div>
              ) : (
                recentFoodItems.map((food) => (
                  <FoodCard
                    key={food.name}
                    food={food}
                    isFavorite={favorites.includes(food.name)}
                    onAdd={() => handleOpenAddSheet(food)}
                    onToggleFavorite={() => handleToggleFavorite(food.name)}
                  />
                ))
              )}
            </TabsContent>
            <TabsContent value="favorites" className="mt-3 space-y-2">
              {favoriteFoodItems.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground text-sm"
                  data-ocid="logfood.favorites.empty_state"
                >
                  <Star size={24} className="mx-auto mb-2 opacity-40" />
                  Star foods to save them here
                </div>
              ) : (
                favoriteFoodItems.map((food) => (
                  <FoodCard
                    key={food.name}
                    food={food}
                    isFavorite={true}
                    onAdd={() => handleOpenAddSheet(food)}
                    onToggleFavorite={() => handleToggleFavorite(food.name)}
                  />
                ))
              )}
            </TabsContent>
            <TabsContent value="common" className="mt-3 space-y-2">
              {FOOD_DATABASE.slice(0, 15).map((food) => (
                <FoodCard
                  key={food.name}
                  food={food}
                  isFavorite={favorites.includes(food.name)}
                  onAdd={() => handleOpenAddSheet(food)}
                  onToggleFavorite={() => handleToggleFavorite(food.name)}
                />
              ))}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Today's Log */}
      <div className="px-5 mb-6">
        <h2 className="text-base font-display font-bold text-foreground mb-3">
          Today's Log
        </h2>
        {todayMeals.length === 0 ? (
          <div
            className="text-center py-6 text-muted-foreground text-sm glass-card rounded-2xl"
            data-ocid="logfood.meals.empty_state"
          >
            No meals logged today
          </div>
        ) : (
          <div className="space-y-2">
            {todayMeals.map((meal, idx) => (
              <div
                key={String(meal.id)}
                data-ocid={`logfood.meals.item.${idx + 1}`}
                className="glass-card rounded-xl p-3 flex items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">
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
                <button
                  type="button"
                  onClick={() => handleDeleteMeal(meal.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors ml-1 flex-shrink-0"
                  aria-label="Delete meal"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Food Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl bg-card border-border"
          data-ocid="food.add_modal.dialog"
        >
          <SheetHeader className="mb-4">
            <SheetTitle className="font-display text-xl">
              {selectedFood?.name}
            </SheetTitle>
          </SheetHeader>
          <div className="space-y-4 pb-4">
            {/* Quantity input */}
            <div>
              <Label className="text-sm font-medium mb-1 block">
                Quantity (grams)
              </Label>
              <Input
                data-ocid="food.quantity.input"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="bg-secondary/40 border-border/60 h-11"
                min="1"
                max="2000"
              />
            </div>

            {/* Live macro preview */}
            {previewMacros && Number.parseFloat(quantity) > 0 && (
              <div className="grid grid-cols-4 gap-2">
                <MacroChip
                  label="Cal"
                  value={previewMacros.calories}
                  color="text-primary"
                />
                <MacroChip
                  label="Protein"
                  value={`${previewMacros.protein}g`}
                  color="text-[oklch(0.72_0.18_50)]"
                />
                <MacroChip
                  label="Carbs"
                  value={`${previewMacros.carbs}g`}
                  color="text-[oklch(0.72_0.18_140)]"
                />
                <MacroChip
                  label="Fats"
                  value={`${previewMacros.fats}g`}
                  color="text-[oklch(0.72_0.18_300)]"
                />
              </div>
            )}

            {/* Per 100g info */}
            {selectedFood && (
              <p className="text-xs text-muted-foreground text-center">
                Per 100g: {Math.round(selectedFood.caloriesPer100g)} kcal · P:
                {Math.round(selectedFood.proteinPer100g)}g · C:
                {Math.round(selectedFood.carbsPer100g)}g · F:
                {Math.round(selectedFood.fatsPer100g)}g
              </p>
            )}

            <Button
              data-ocid="food.confirm.button"
              onClick={handleAddFood}
              disabled={addingFood}
              className="w-full h-12 bg-primary text-primary-foreground font-semibold shadow-glow-sm"
            >
              {addingFood ? (
                <Loader2 size={16} className="mr-2 animate-spin" />
              ) : (
                <Plus size={16} className="mr-2" />
              )}
              Add to Log
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function FoodCard({
  food,
  isFavorite,
  onAdd,
  onToggleFavorite,
}: {
  food: FoodItem;
  isFavorite: boolean;
  onAdd: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <div className="glass-card rounded-xl p-3 flex items-center gap-3">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold truncate">{food.name}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          {Math.round(food.caloriesPer100g)} kcal · P:
          {Math.round(food.proteinPer100g)}g · C:{Math.round(food.carbsPer100g)}
          g · F:
          {Math.round(food.fatsPer100g)}g
        </p>
        <p className="text-[10px] text-muted-foreground/60">per 100g</p>
      </div>
      <button
        type="button"
        onClick={onToggleFavorite}
        className={`transition-colors flex-shrink-0 ${isFavorite ? "text-yellow-400" : "text-muted-foreground hover:text-yellow-400"}`}
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <Star size={16} fill={isFavorite ? "currentColor" : "none"} />
      </button>
      <Button
        size="sm"
        onClick={onAdd}
        className="h-8 w-8 p-0 rounded-full bg-primary/15 text-primary hover:bg-primary/25 flex-shrink-0"
      >
        <Plus size={16} />
      </Button>
    </div>
  );
}

function MacroChip({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="bg-secondary/40 rounded-xl p-2 text-center">
      <p className={`text-sm font-bold ${color}`}>{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
