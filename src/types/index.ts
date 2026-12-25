export type RecipeCategory =
  | 'airfryer-meat'
  | 'airfryer-egg-tofu'
  | 'airfryer-veg'
  | 'airfryer-seafood'
  | 'airfryer-breakfast-snack'
  | 'ricecooker-braised-rice'
  | 'ricecooker-stew-soup'
  | 'ricecooker-other'
  | 'quick-stirfry'
  | 'lazy-staple-noodle';

export type CookwareType =
  | '空气炸锅'
  | '电饭煲'
  | '炒锅'
  | '煮锅'
  | '平底锅'
  | '微波炉'
  | '烤箱'
  | '不开火';

export type Difficulty = '新手友好' | '简单' | '中等';
export type SpiceLevel = '不辣' | '微辣' | '中辣' | '重辣';
export type IngredientCategory = '肉类' | '海鲜' | '蛋奶豆制品' | '蔬菜' | '主食' | '调料';
export type StorageType = '冷藏' | '冷冻' | '常温';

export interface CanonicalIngredient {
  id: string;
  name: string;
  aliases: string[];
  category: IngredientCategory;
  defaultUnit: string;
  defaultAmount: number;
  defaultShelfLifeDays: number;
  defaultStorage: StorageType;
  substitutes: string[];
  accentColor: string;
}

export interface RecipeIngredient {
  ingredientId: string;
  name: string;
  amount: number;
  unit: string;
  required: boolean;
  replaceable: boolean;
  substitutes: string[];
  prepNote: string;
}

export interface RecipeSeasoning {
  ingredientId: string;
  name: string;
  amount: number;
  unit: string;
  measureNote: string;
  optional?: boolean;
}

export interface RecipeStep {
  stepNumber: number;
  title: string;
  instruction: string;
  durationMin: number;
  temperatureC?: number;
  needsTimer: boolean;
  needsFlip: boolean;
  needsStir: boolean;
  needsSeasoning: boolean;
  doneVisualCue: string;
  tips: string;
}

export interface AirFryerParams {
  needsPreheat: boolean;
  preheatTempC: number;
  preheatMin: number;
  stage1TempC: number;
  stage1Min: number;
  tempRangeNote: string;
  timeRangeNote: string;
  flipAtMin: number;
  stage2TempC: number;
  stage2Min: number;
  needsOilBrush: boolean;
  needsSauceBrush: boolean;
  needsRest: boolean;
  restMin: number;
  donenessCheck: string;
  safetyNote: string;
}

export interface NutritionEstimate {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  isEstimated: true;
  note: string;
}

export interface HealthVariants {
  normalNote: string;
  lowOilVersion: string;
  lowSugarTip: string;
  addProteinTip: string;
  addVeggieTip: string;
}

export interface Recipe {
  id: string;
  name: string;
  aliases: string[];
  category: RecipeCategory;
  description: string;
  image: string;
  photoUrl?: string;
  difficulty: Difficulty;
  prepTime: number;
  cookTime: number;
  marinateTime: number;
  totalTime: number;
  servings: number;
  mainIngredientId: string;
  cookware: CookwareType[];
  tags: string[];
  flavorTags: string[];
  spiceLevel: SpiceLevel;
  estimatedCost: number;
  ingredients: RecipeIngredient[];
  seasonings: RecipeSeasoning[];
  steps: RecipeStep[];
  nutrition: NutritionEstimate;
  airFryerParams?: AirFryerParams;
  commonFailures: string[];
  donenessCriteria: string;
  healthVariants: HealthVariants;
  isCustom?: boolean;
  basedOnId?: string;
}

export interface AirFryerQuickParam {
  id: string;
  ingredientName: string;
  state: string;
  category: '肉类' | '海鲜' | '蔬菜' | '蛋奶豆制品' | '冷冻食品' | '主食小吃';
  tempC: number;
  tempRange: string;
  timeMin: number;
  timeRange: string;
  needsFlip: boolean;
  flipNote: string;
  weightThicknessNote: string;
  donenessNote: string;
  oilTip: string;
  safetyTip: string;
}

export type MarinadeProtein =
  | '鸡翅'
  | '鸡腿'
  | '鸡胸肉'
  | '牛肉'
  | '猪肉'
  | '排骨'
  | '虾'
  | '鱼';

export type MarinadeFlavor =
  | '奥尔良'
  | '蒜香'
  | '黑椒'
  | '孜然'
  | '蜜汁'
  | '香辣'
  | '酱香'
  | '咖喱'
  | '韩式甜辣'
  | '清淡低油';

export interface MarinadeItem {
  name: string;
  per500gAmount: number;
  unit: 'g' | 'ml';
  spoonHint?: string;
  note?: string;
}

export interface UniversalSauce {
  id: string;
  name: string;
  category: '烤肉腌制' | '家常炒菜' | '拌面凉拌' | '盖饭焖饭' | '蘸料沾水';
  suitableFor: string[];
  ingredients: {
    name: string;
    amount: number;
    unit: string;
    note?: string;
  }[];
  method: string;
  storageTip: string;
  usageNotes: string;
}

export interface FridgeItem {
  id: string;
  ingredientId: string;
  name: string;
  category: IngredientCategory;
  quantity: number;
  unit: string;
  purchaseDate: string; // YYYY-MM-DD
  shelfLifeDays: number;
  storage: StorageType;
  isCustom?: boolean;
}

export type MatchTier = 'ready' | 'missing-1' | 'missing-2' | 'replaceable';

export interface FridgeMatchResult {
  recipe: Recipe;
  tier: MatchTier;
  matchPercent: number;
  availableRequired: string[];
  missingRequired: string[];
  replaceableDetails: { missing: string; substitute: string; inFridge: boolean }[];
  expiringMatched: string[];
  alternativeRecipeHint?: { id: string; name: string };
}

export interface ShoppingItem {
  id: string;
  ingredientId: string;
  name: string;
  category: IngredientCategory;
  amount: number;
  unit: string;
  checked: boolean;
  fromRecipeNames: string[];
}

export interface CookingLog {
  id: string;
  recipeId: string;
  recipeName: string;
  date: string;
  actualDurationMin: number;
  actualTempC?: number;
  actualCookMin?: number;
  rating: number;
  notes: string;
  photoDataUrl?: string;
}

export interface CookwareSettings {
  owned: CookwareType[];
  airFryerCapacityL: number;
  airFryerModel: string;
  airFryerTempOffsetC: number;
  airFryerTimeOffsetMin: number;
}

export interface TastePreferences {
  preferredFlavors: string[];
  avoidances: string[];
  customAvoidances: string[];
  defaultServings: number;
  preferFatLoss: boolean;
  maxWeekdayTimeMin: number;
}

export interface TimerStage {
  id: string;
  label: string;
  durationSec: number;
  temperatureC?: number;
  voicePrompt: string;
  nextActionHint: string;
  needsUserConfirm: boolean;
}

export interface ActiveTimer {
  id: string;
  name: string;
  recipeId?: string;
  stages: TimerStage[];
  currentStageIndex: number;
  status: 'idle' | 'running' | 'paused' | 'waiting_confirm' | 'completed';
  remainingMs: number;
  endsAt: number | null;
  overdueNoticeShown?: boolean;
  createdAt: number;
}

export interface RecommendationResult {
  recipe: Recipe;
  score: number;
  reasons: string[];
  matchPercent: number;
}

export interface UserDataBackup {
  version: number;
  exportedAt: string;
  favorites: string[];
  fridgeItems: FridgeItem[];
  customIngredients: CanonicalIngredient[];
  shoppingList: ShoppingItem[];
  cookingLogs: CookingLog[];
  customRecipes: Recipe[];
  cookwareSettings: CookwareSettings;
  tastePreferences: TastePreferences;
  recentCookedIds: string[];
  themeMode: 'system' | 'light' | 'dark';
}
