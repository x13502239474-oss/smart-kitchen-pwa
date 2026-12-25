import type {
  AirFryerParams,
  CookwareType,
  Difficulty,
  HealthVariants,
  NutritionEstimate,
  Recipe,
  RecipeCategory,
  RecipeIngredient,
  RecipeSeasoning,
  RecipeStep,
  SpiceLevel,
} from '../../types';

export interface CompactIngredientInput {
  id: string;
  name: string;
  amount: number;
  unit: string;
  required?: boolean;
  replaceable?: boolean;
  substitutes?: string[];
  prepNote: string;
}

export interface CompactSeasoningInput {
  id: string;
  name: string;
  amount: number;
  unit: string;
  measureNote?: string;
  optional?: boolean;
}

export interface CompactStepInput {
  title: string;
  instruction: string;
  durationMin: number;
  temperatureC?: number;
  needsTimer?: boolean;
  needsFlip?: boolean;
  needsStir?: boolean;
  needsSeasoning?: boolean;
  doneVisualCue: string;
  tips: string;
}

export interface CompactRecipeInput {
  id: string;
  name: string;
  aliases: string[];
  category: RecipeCategory;
  description: string;
  photoUrl?: string;
  difficulty: Difficulty;
  prepTime: number;
  cookTime: number;
  marinateTime?: number;
  servings?: number;
  cookware: CookwareType[];
  tags: string[];
  flavorTags: string[];
  spiceLevel: SpiceLevel;
  estimatedCost: number;
  ingredients: CompactIngredientInput[];
  seasonings: CompactSeasoningInput[];
  steps: CompactStepInput[];
  nutrition: { calories: number; protein: number; carbs: number; fat: number };
  airFryerParams?: Omit<AirFryerParams, 'safetyNote' | 'tempRangeNote' | 'timeRangeNote'> & {
    safetyNote?: string;
    tempRangeNote?: string;
    timeRangeNote?: string;
  };
  commonFailures: string[];
  donenessCriteria: string;
  healthVariants?: Partial<HealthVariants>;
}

const DEFAULT_SAFETY_MEAT =
  '不同品牌空气炸锅实际温差可达 ±10°C，冷冻与完全解冻食材不可套用同一时间；厚度、重量和摆放密度均会影响受热。禽肉中心温度须达 74°C、猪牛肉及绞肉须按食品安全标准彻底熟透，建议配合食物温度计查验。生熟厨具分开，接触过生肉的腌料不可直接淋在熟食上。';

const DEFAULT_SAFETY_GENERAL =
  '不同品牌空气炸锅实际温度与风速存在差异，请以起始参数为参考并按食材厚度、份量与摆放密度微调；表面上色过快时可降 10°C 或盖锡纸防焦。';

function defaultMeasureNote(unit: string, amount: number): string {
  if (unit === 'ml') {
    if (amount <= 5) return '约 1 茶匙（1 茶匙 ≈ 5 ml）';
    if (amount <= 10) return '约 2 茶匙（1 茶匙 ≈ 5 ml）';
    if (amount <= 15) return '约 1 汤匙（1 汤匙 ≈ 15 ml）';
    if (amount <= 30) return '约 2 汤匙（1 汤匙 ≈ 15 ml）';
    return `约 ${Math.round((amount / 15) * 10) / 10} 汤匙`;
  }
  if (unit === 'g') {
    return `按实际重量称量 ${amount}g（粉状/盐糖请勿用毫升直接等同克数）`;
  }
  if (unit === '茶匙') return '1 茶匙 ≈ 5 ml';
  if (unit === '汤匙') return '1 汤匙 ≈ 15 ml';
  return `建议用量 ${amount}${unit}`;
}

export function createRecipe(input: CompactRecipeInput): Recipe {
  const marinateTime = input.marinateTime ?? 0;
  const totalTime = input.prepTime + input.cookTime + marinateTime;
  const servings = input.servings ?? 2;
  const isMeatCategory =
    input.category === 'airfryer-meat' ||
    input.ingredients.some((i) =>
      ['chicken-wing', 'chicken-leg', 'chicken-breast', 'pork', 'pork-belly', 'pork-ribs', 'beef', 'lamb', 'minced-meat', 'duck'].includes(
        i.id
      )
    );

  const ingredients: RecipeIngredient[] = input.ingredients.map((item) => ({
    ingredientId: item.id,
    name: item.name,
    amount: item.amount,
    unit: item.unit,
    required: item.required ?? true,
    replaceable: item.replaceable ?? (item.substitutes ? item.substitutes.length > 0 : false),
    substitutes: item.substitutes ?? [],
    prepNote: item.prepNote,
  }));

  const seasonings: RecipeSeasoning[] = input.seasonings.map((s) => ({
    ingredientId: s.id,
    name: s.name,
    amount: s.amount,
    unit: s.unit,
    measureNote: s.measureNote ?? defaultMeasureNote(s.unit, s.amount),
    optional: s.optional ?? false,
  }));

  const steps: RecipeStep[] = input.steps.map((st, idx) => ({
    stepNumber: idx + 1,
    title: st.title,
    instruction: st.instruction,
    durationMin: st.durationMin,
    temperatureC: st.temperatureC,
    needsTimer: st.needsTimer ?? st.durationMin >= 2,
    needsFlip: st.needsFlip ?? false,
    needsStir: st.needsStir ?? false,
    needsSeasoning: st.needsSeasoning ?? false,
    doneVisualCue: st.doneVisualCue,
    tips: st.tips,
  }));

  const nutrition: NutritionEstimate = {
    calories: Math.round(input.nutrition.calories),
    protein: Math.round(input.nutrition.protein),
    carbs: Math.round(input.nutrition.carbs),
    fat: Math.round(input.nutrition.fat),
    isEstimated: true,
    note: '每份估算值，基于默认食材重量计算，实际数值会因食材肥瘦与用油量浮动。',
  };

  let airFryerParams: AirFryerParams | undefined;
  if (input.airFryerParams) {
    const af = input.airFryerParams;
    airFryerParams = {
      ...af,
      tempRangeNote:
        af.tempRangeNote ??
        `参考起始温度 ${af.stage1TempC}°C（可按机型火候在 ${af.stage1TempC - 10}～${af.stage1TempC + 10}°C 间微调）`,
      timeRangeNote:
        af.timeRangeNote ??
        `总烤制参考 ${af.stage1Min + af.stage2Min} 分钟（按厚度与摆放密度可增减 2～4 分钟）`,
      safetyNote: af.safetyNote ?? (isMeatCategory ? DEFAULT_SAFETY_MEAT : DEFAULT_SAFETY_GENERAL),
    };
  }

  const hv = input.healthVariants ?? {};
  const healthVariants: HealthVariants = {
    normalNote: hv.normalNote ?? '按默认配方制作，风味均衡且新手容错率高。',
    lowOilVersion:
      hv.lowOilVersion ??
      (input.cookware.includes('空气炸锅')
        ? '表面用喷油壶轻喷 1～2 下（约 2～3 ml）替代刷油，或改用不粘烘焙纸控油。'
        : '炒制用油减半并改用不粘锅，出锅前可加少许热水防粘，减少油脂摄入。'),
    lowSugarTip:
      hv.lowSugarTip ?? '配方中的糖或甜味酱汁可减半，或用少量代糖替代，不影响基本成菜。',
    addProteinTip:
      hv.addProteinTip ?? '可搭配 1 颗水煮蛋、100g 嫩豆腐或 80g 虾仁，轻松把单餐蛋白质拉高。',
    addVeggieTip:
      hv.addVeggieTip ?? '建议配 150g 清炒时蔬或空气炸锅烤西兰花/口蘑，兼顾膳食纤维与饱腹感。',
  };

  return {
    id: input.id,
    name: input.name,
    aliases: input.aliases,
    category: input.category,
    description: input.description,
    image: input.photoUrl ?? `art:${input.id}`,
    photoUrl: input.photoUrl,
    difficulty: input.difficulty,
    prepTime: input.prepTime,
    cookTime: input.cookTime,
    marinateTime,
    totalTime,
    servings,
    mainIngredientId: ingredients[0]?.ingredientId ?? 'egg',
    cookware: input.cookware,
    tags: input.tags,
    flavorTags: input.flavorTags,
    spiceLevel: input.spiceLevel,
    estimatedCost: input.estimatedCost,
    ingredients,
    seasonings,
    steps,
    nutrition,
    airFryerParams,
    commonFailures: input.commonFailures,
    donenessCriteria: input.donenessCriteria,
    healthVariants,
  };
}
