import { matchRecipesWithFridge } from '../matching/fridgeMatcher';
import type {
  CanonicalIngredient,
  CookwareSettings,
  FridgeItem,
  Recipe,
  RecommendationResult,
  TastePreferences,
} from '../../types';

export type QuickDecisionFilter =
  | '空气炸锅'
  | '电饭煲'
  | '炒锅'
  | '不开火'
  | '10分钟以内'
  | '15分钟以内'
  | '20分钟以内'
  | '30分钟以内'
  | '减脂'
  | '高蛋白'
  | '低油'
  | '低预算'
  | '一人食'
  | '两人食'
  | '重口味'
  | '清淡口味'
  | '不辣'
  | '下饭菜';

export const ALL_QUICK_DECISION_FILTERS: QuickDecisionFilter[] = [
  '空气炸锅',
  '电饭煲',
  '炒锅',
  '不开火',
  '10分钟以内',
  '15分钟以内',
  '20分钟以内',
  '30分钟以内',
  '减脂',
  '高蛋白',
  '低油',
  '低预算',
  '一人食',
  '两人食',
  '重口味',
  '清淡口味',
  '不辣',
  '下饭菜',
];

export function getMealPeriod(date: Date = new Date()): {
  label: '早餐' | '午餐' | '下午茶' | '晚餐' | '夜宵';
  greeting: string;
} {
  const h = date.getHours();
  if (h >= 5 && h < 10) return { label: '早餐', greeting: '早安，5～15 分钟元气开饭' };
  if (h >= 10 && h < 14) return { label: '午餐', greeting: '中午好，快速搞定一顿热乎饭' };
  if (h >= 14 && h < 17) return { label: '下午茶', greeting: '下午好，来点酥脆解馋小食' };
  if (h >= 17 && h < 21) return { label: '晚餐', greeting: '晚上好，下班轻松不折腾' };
  return { label: '夜宵', greeting: '深夜厨房，来份快手暖胃夜宵' };
}

function matchesFilter(recipe: Recipe, filter: QuickDecisionFilter): boolean {
  switch (filter) {
    case '空气炸锅':
      return recipe.cookware.includes('空气炸锅');
    case '电饭煲':
      return recipe.cookware.includes('电饭煲');
    case '炒锅':
      return recipe.cookware.includes('炒锅') || recipe.cookware.includes('平底锅');
    case '不开火':
      return recipe.cookware.includes('不开火') || recipe.tags.includes('不开火');
    case '10分钟以内':
      return recipe.cookTime <= 10 || recipe.totalTime <= 12;
    case '15分钟以内':
      return recipe.cookTime <= 15 || recipe.totalTime <= 18;
    case '20分钟以内':
      return recipe.totalTime <= 25 && recipe.cookTime <= 20;
    case '30分钟以内':
      return recipe.totalTime <= 35;
    case '减脂':
      return recipe.tags.includes('减脂') || recipe.nutrition.calories <= 380;
    case '高蛋白':
      return recipe.tags.includes('高蛋白') || recipe.nutrition.protein >= 22;
    case '低油':
      return recipe.tags.includes('低油') || recipe.nutrition.fat <= 12;
    case '低预算':
      return recipe.tags.includes('低预算') || recipe.estimatedCost <= 15;
    case '一人食':
      return recipe.tags.includes('一人食') || recipe.servings <= 2;
    case '两人食':
      return recipe.tags.includes('两人食') || recipe.servings >= 2;
    case '重口味':
      return (
        recipe.spiceLevel === '中辣' ||
        recipe.spiceLevel === '重辣' ||
        recipe.flavorTags.some((f) => ['香辣', '麻辣', '孜然', '酱香', '蒜香', '烧烤'].includes(f))
      );
    case '清淡口味':
      return (
        recipe.spiceLevel === '不辣' &&
        (recipe.flavorTags.some((f) => ['清淡', '鲜香', '原味', '清甜', '咸鲜'].includes(f)) ||
          recipe.tags.includes('低油'))
      );
    case '不辣':
      return recipe.spiceLevel === '不辣';
    case '下饭菜':
      return (
        recipe.tags.includes('下饭菜') ||
        recipe.category === 'quick-stirfry' ||
        recipe.category === 'ricecooker-braised-rice'
      );
  }
}

function violatesAvoidances(recipe: Recipe, prefs: TastePreferences): boolean {
  const allAvoid = [...prefs.avoidances, ...prefs.customAvoidances];
  for (const avoid of allAvoid) {
    if (avoid === '不吃辣' && recipe.spiceLevel !== '不辣') return true;
    if (avoid === '不吃香菜' && recipe.ingredients.some((i) => i.name.includes('香菜'))) return true;
    if (avoid === '不吃葱' && recipe.ingredients.some((i) => i.ingredientId === 'scallion' && i.required)) return true;
    const clean = avoid.replace(/^不吃/, '').trim();
    if (
      clean &&
      clean.length >= 1 &&
      recipe.ingredients.some((i) => i.required && i.name.includes(clean))
    ) {
      return true;
    }
  }
  return false;
}

export interface RecommendationContext {
  recipes: Recipe[];
  fridgeItems: FridgeItem[];
  customIngredients: CanonicalIngredient[];
  favorites: string[];
  recentCookedIds: string[];
  cookwareSettings: CookwareSettings;
  tastePreferences: TastePreferences;
  activeFilters?: QuickDecisionFilter[];
  excludeIds?: string[];
  nowDate?: Date;
}

export function scoreRecipesForRecommendation(ctx: RecommendationContext): RecommendationResult[] {
  const now = ctx.nowDate ?? new Date();
  const period = getMealPeriod(now).label;
  const activeFilters = ctx.activeFilters ?? [];
  const excludeSet = new Set(ctx.excludeIds ?? []);
  const favSet = new Set(ctx.favorites);
  const recentTop5 = new Set(ctx.recentCookedIds.slice(0, 5));

  const fridgeMatches = matchRecipesWithFridge(
    ctx.recipes,
    ctx.fridgeItems,
    ctx.customIngredients,
    now
  );
  const matchMap = new Map(fridgeMatches.map((m) => [m.recipe.id, m]));

  const scored: RecommendationResult[] = [];

  for (const recipe of ctx.recipes) {
    if (excludeSet.has(recipe.id)) continue;
    if (violatesAvoidances(recipe, ctx.tastePreferences)) continue;
    if (activeFilters.length > 0 && !activeFilters.every((f) => matchesFilter(recipe, f))) {
      continue;
    }

    let score = 30;
    const reasons: string[] = [];
    const matchInfo = matchMap.get(recipe.id);
    const matchPercent = matchInfo?.matchPercent ?? 0;

    // 1. Fridge stock & expiring ingredients
    if (matchInfo) {
      if (matchInfo.tier === 'ready') {
        score += 36;
        reasons.push(`冰箱食材齐全，预计 ${recipe.totalTime} 分钟完成`);
      } else if (matchInfo.tier === 'replaceable') {
        score += 24;
        reasons.push('现有食材可替换制作');
      } else if (matchInfo.tier === 'missing-1') {
        score += 14;
        reasons.push(`仅差 ${matchInfo.missingRequired[0]} 即可开做`);
      } else {
        score += 6;
      }

      if (matchInfo.expiringMatched.length > 0) {
        score += 22;
        reasons.unshift(`优先消耗即将到期的${matchInfo.expiringMatched.slice(0, 2).join('和')}`);
      }
    }

    // 2. Cookware match
    const hasCookware = recipe.cookware.some((c) => ctx.cookwareSettings.owned.includes(c));
    if (hasCookware) {
      score += 14;
    } else {
      score -= 22;
    }

    // 3. Flavor & nutrition preferences
    const matchedFlavors = recipe.flavorTags.filter((f) =>
      ctx.tastePreferences.preferredFlavors.includes(f)
    );
    if (matchedFlavors.length > 0) {
      score += 10;
      if (reasons.length < 2) reasons.push(`符合你偏好的${matchedFlavors[0]}口味`);
    }

    if (ctx.tastePreferences.preferFatLoss && (recipe.tags.includes('减脂') || recipe.nutrition.calories <= 380)) {
      score += 12;
      if (reasons.length < 2) reasons.push('符合高蛋白低负担饮食偏好');
    }

    // 4. Time of day suitability
    if (period === '早餐' && (recipe.category === 'airfryer-breakfast-snack' || recipe.totalTime <= 15)) {
      score += 10;
    } else if ((period === '午餐' || period === '晚餐') && recipe.category !== 'airfryer-breakfast-snack') {
      score += 6;
    } else if (period === '夜宵' && recipe.totalTime <= 20) {
      score += 8;
    }

    // 5. Acceptable time bonus
    if (recipe.totalTime <= ctx.tastePreferences.maxWeekdayTimeMin) {
      score += 6;
    }

    // 6. Favorite boost & recency diversity penalty
    if (favSet.has(recipe.id)) {
      score += 6;
      if (reasons.length === 0) reasons.push('你的收藏常备菜');
    }
    if (recentTop5.has(recipe.id)) {
      score -= 26;
    }

    if (activeFilters.includes('减脂') || activeFilters.includes('高蛋白') || activeFilters.includes('低油')) {
      const selectedHealth = activeFilters.filter((f) => ['减脂', '高蛋白', '低油'].includes(f));
      if (!reasons.some((r) => r.includes('高蛋白'))) {
        reasons.push(`符合你选择的${selectedHealth.join('、')}要求`);
      }
    }

    if (reasons.length === 0) {
      reasons.push(`${recipe.cookware[0]}制作，约 ${recipe.totalTime} 分钟出锅`);
    }

    scored.push({
      recipe,
      score,
      reasons: reasons.slice(0, 2),
      matchPercent,
    });
  }

  return scored.sort((a, b) => b.score - a.score);
}

/**
 * Pick one smart-weighted recommendation from the top candidates while guaranteeing no consecutive repeat.
 */
export function pickSmartDecision(
  ctx: RecommendationContext,
  recentPickedIds: string[] = []
): RecommendationResult | null {
  const candidates = scoreRecipesForRecommendation({
    ...ctx,
    excludeIds: [...(ctx.excludeIds ?? []), ...recentPickedIds.slice(-6)],
  });

  const pool =
    candidates.length > 0
      ? candidates
      : scoreRecipesForRecommendation({
          ...ctx,
          excludeIds: recentPickedIds.slice(-1),
        });

  if (pool.length === 0) return null;
  const topSlice = pool.slice(0, Math.min(12, pool.length));
  const totalWeight = topSlice.reduce((sum, _item, idx) => sum + Math.max(1, topSlice.length - idx), 0);
  let r = Math.random() * totalWeight;
  for (let i = 0; i < topSlice.length; i++) {
    r -= Math.max(1, topSlice.length - i);
    if (r <= 0) return topSlice[i];
  }
  return topSlice[0];
}

/**
 * Pick 4 diverse daily recommendations spanning different categories.
 */
export function getDailyRecommendations(ctx: RecommendationContext, count = 4): RecommendationResult[] {
  const ranked = scoreRecipesForRecommendation(ctx);
  const picked: RecommendationResult[] = [];
  const usedCategories = new Set<string>();

  for (const item of ranked) {
    if (picked.length >= count) break;
    if (!usedCategories.has(item.recipe.category) || ranked.length <= count) {
      picked.push(item);
      usedCategories.add(item.recipe.category);
    }
  }
  // Fill remaining if fewer categories matched
  for (const item of ranked) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.recipe.id === item.recipe.id)) {
      picked.push(item);
    }
  }
  return picked;
}
