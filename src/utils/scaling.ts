import type { Recipe, RecipeIngredient, RecipeSeasoning } from '../types';

export interface ScaledRecipeView {
  scaleFactor: number;
  targetServings: number;
  mainIngredientWeight: number;
  mainIngredientUnit: string;
  ingredients: (RecipeIngredient & { scaledAmount: number })[];
  seasonings: (RecipeSeasoning & { scaledAmount: number })[];
  cookingTimeAdvice: string;
}

export function roundKitchenAmount(amount: number, unit: string): number {
  if (amount <= 0) return 0;
  if (['个', '根', '片', '瓣', '块', '只', '条'].includes(unit)) {
    if (amount < 1) return Math.round(amount * 2) / 2;
    return Math.round(amount * 2) / 2;
  }
  if (amount < 5) return Math.round(amount * 2) / 2;
  if (amount < 50) return Math.round(amount);
  return Math.round(amount / 5) * 5;
}

export function formatAmount(amount: number): string {
  if (Number.isInteger(amount)) return String(amount);
  return String(Math.round(amount * 10) / 10);
}

/**
 * Scale recipe by either target servings or actual main ingredient weight.
 * Never naively multiplies cooking time linearly; provides practical basket/thickness advice.
 */
export function scaleRecipe(
  recipe: Recipe,
  options: { targetServings?: number; mainIngredientWeight?: number }
): ScaledRecipeView {
  const mainIng = recipe.ingredients[0];
  let scaleFactor = 1;
  let targetServings = recipe.servings;
  let mainWeight = mainIng?.amount ?? 0;

  if (options.mainIngredientWeight && mainIng && mainIng.amount > 0) {
    scaleFactor = Math.max(0.25, Math.min(5, options.mainIngredientWeight / mainIng.amount));
    mainWeight = options.mainIngredientWeight;
    targetServings = Math.max(1, Math.round(recipe.servings * scaleFactor * 2) / 2);
  } else if (options.targetServings && recipe.servings > 0) {
    scaleFactor = Math.max(0.25, Math.min(5, options.targetServings / recipe.servings));
    targetServings = options.targetServings;
    mainWeight = mainIng ? roundKitchenAmount(mainIng.amount * scaleFactor, mainIng.unit) : 0;
  }

  const ingredients = recipe.ingredients.map((ing) => ({
    ...ing,
    scaledAmount: roundKitchenAmount(ing.amount * scaleFactor, ing.unit),
  }));

  const seasonings = recipe.seasonings.map((s) => ({
    ...s,
    scaledAmount: roundKitchenAmount(s.amount * scaleFactor, s.unit),
  }));

  let cookingTimeAdvice = '份量与原配方一致，直接按推荐温度和时间操作即可。';
  const isAirFryer = recipe.cookware.includes('空气炸锅');

  if (scaleFactor > 1.25) {
    cookingTimeAdvice = isAirFryer
      ? `份量放大至 ${scaleFactor.toFixed(1)} 倍，切勿简单把烤制时间乘以 ${scaleFactor.toFixed(1)}！空气炸锅炸篮容量有限，建议单层分 2 批烤制（每批保持原时间）；若同锅略密集，建议仅延长 2～4 分钟并多翻面 1 次，以肉类中心熟透为准。`
      : `份量放大至 ${scaleFactor.toFixed(1)} 倍，烹饪时间不需同比翻倍；请按锅具受热面积适当增加 2～5 分钟，并勤翻炒/确认食材中心断生。`;
  } else if (scaleFactor < 0.75) {
    cookingTimeAdvice = isAirFryer
      ? `份量减少至 ${scaleFactor.toFixed(1)} 倍，单层空间更宽敞、热风更足，建议提前 2～3 分钟开篮查看上色和熟度，防止烤干。`
      : `份量减少至 ${scaleFactor.toFixed(1)} 倍，食材升温更快，建议比原时间提前 1～2 分钟观察熟度。`;
  }

  return {
    scaleFactor,
    targetServings,
    mainIngredientWeight: mainWeight,
    mainIngredientUnit: mainIng?.unit ?? 'g',
    ingredients,
    seasonings,
    cookingTimeAdvice,
  };
}
