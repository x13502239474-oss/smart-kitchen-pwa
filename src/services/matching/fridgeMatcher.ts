import {
  getCanonicalIngredient,
  resolveIngredientId,
} from '../../data/ingredients';
import type {
  CanonicalIngredient,
  FridgeItem,
  FridgeMatchResult,
  MatchTier,
  Recipe,
  ShoppingItem,
} from '../../types';

export function getDaysUntilExpiry(item: FridgeItem, nowDate: Date = new Date()): number {
  const parts = item.purchaseDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return item.shelfLifeDays;
  const purchase = new Date(parts[0], parts[1] - 1, parts[2]);
  const expiry = new Date(purchase.getTime() + item.shelfLifeDays * 86400000);
  const todayMidnight = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
  return Math.ceil((expiry.getTime() - todayMidnight.getTime()) / 86400000);
}

export function isExpiringSoon(item: FridgeItem, nowDate: Date = new Date()): boolean {
  const days = getDaysUntilExpiry(item, nowDate);
  return days <= 2;
}

/**
 * Compute fridge reverse-matching across all recipes.
 * Required ingredients drive match percentage; optional garnishes never tank score.
 */
export function matchRecipesWithFridge(
  recipes: Recipe[],
  fridgeItems: FridgeItem[],
  customIngredients: CanonicalIngredient[] = [],
  nowDate: Date = new Date()
): FridgeMatchResult[] {
  const fridgeIdSet = new Set<string>();
  const expiringIdSet = new Set<string>();

  for (const item of fridgeItems) {
    if (item.quantity <= 0) continue;
    const resolved = resolveIngredientId(item.ingredientId, customIngredients) ?? item.ingredientId;
    fridgeIdSet.add(resolved);
    if (isExpiringSoon(item, nowDate)) {
      expiringIdSet.add(resolved);
    }
  }

  // Also allow basic pantry staples (water) to never block
  const results: FridgeMatchResult[] = [];

  for (const recipe of recipes) {
    // Combine required main ingredients + non-optional key specialty seasonings (like orleans-marinade, curry)
    const keySeasonings = recipe.seasonings.filter(
      (s) =>
        !s.optional &&
        ['orleans-marinade', 'curry', 'sesame-paste'].includes(s.ingredientId)
    );

    const requiredItems: {
      ingredientId: string;
      name: string;
      replaceable: boolean;
      substitutes: string[];
    }[] = [
      ...recipe.ingredients
        .filter((i) => i.required)
        .map((i) => ({
          ingredientId: i.ingredientId,
          name: i.name,
          replaceable: i.replaceable,
          substitutes: i.substitutes,
        })),
      ...keySeasonings.map((s) => ({
        ingredientId: s.ingredientId,
        name: s.name,
        replaceable: true,
        substitutes: getCanonicalIngredient(s.ingredientId)?.substitutes ?? [],
      })),
    ];

    const availableRequired: string[] = [];
    const missingRequired: string[] = [];
    const replaceableDetails: { missing: string; substitute: string; inFridge: boolean }[] = [];
    const expiringMatched: string[] = [];

    for (const req of requiredItems) {
      if (fridgeIdSet.has(req.ingredientId)) {
        availableRequired.push(req.name);
        if (expiringIdSet.has(req.ingredientId)) {
          expiringMatched.push(req.name);
        }
      } else {
        missingRequired.push(req.name);
        const canonicalSubs = getCanonicalIngredient(req.ingredientId)?.substitutes ?? [];
        const mergedSubs = Array.from(new Set([...req.substitutes, ...canonicalSubs]));
        if (mergedSubs.length > 0) {
          let matchedSub: { sub: string; inFridge: boolean } | null = null;
          for (const sub of mergedSubs) {
            const subId = resolveIngredientId(sub, customIngredients);
            if (subId && fridgeIdSet.has(subId)) {
              matchedSub = { sub, inFridge: true };
              break;
            }
          }
          if (matchedSub) {
            replaceableDetails.push({
              missing: req.name,
              substitute: matchedSub.sub,
              inFridge: true,
            });
          } else if (req.replaceable) {
            replaceableDetails.push({
              missing: req.name,
              substitute: mergedSubs[0],
              inFridge: false,
            });
          }
        }
      }
    }

    // Bonus check for common seasonings in fridge (small 10% weight)
    const nonKeySeasonings = recipe.seasonings.filter(
      (s) => !s.optional && !['orleans-marinade', 'curry', 'sesame-paste'].includes(s.ingredientId)
    );
    const matchedCommonSeasoningCount = nonKeySeasonings.filter((s) =>
      fridgeIdSet.has(s.ingredientId)
    ).length;

    const reqTotal = Math.max(1, requiredItems.length);
    const reqScore = (availableRequired.length / reqTotal) * 90;
    const seasoningScore =
      nonKeySeasonings.length > 0
        ? (matchedCommonSeasoningCount / nonKeySeasonings.length) * 10
        : 10;
    const matchPercent = Math.min(100, Math.round(reqScore + seasoningScore));

    const allMissingCoveredByInFridgeSub =
      missingRequired.length > 0 &&
      missingRequired.every((m) =>
        replaceableDetails.some((d) => d.missing === m && d.inFridge)
      );

    let tier: MatchTier | null = null;
    if (missingRequired.length === 0) {
      tier = 'ready';
    } else if (allMissingCoveredByInFridgeSub) {
      tier = 'replaceable';
    } else if (missingRequired.length === 1) {
      tier = 'missing-1';
    } else if (missingRequired.length === 2) {
      tier = 'missing-2';
    } else if (replaceableDetails.some((d) => d.inFridge) && missingRequired.length <= 3) {
      tier = 'replaceable';
    }

    if (tier) {
      results.push({
        recipe,
        tier,
        matchPercent,
        availableRequired,
        missingRequired,
        replaceableDetails,
        expiringMatched,
      });
    }
  }

  // Add smart alternative recipe hints when missing only a specialty seasoning (e.g. 奥尔良鸡翅 -> 蒜香黄油鸡翅)
  const readyByMainIngredient = new Map<string, Recipe>();
  for (const r of results) {
    if (r.tier === 'ready' && !readyByMainIngredient.has(r.recipe.mainIngredientId)) {
      readyByMainIngredient.set(r.recipe.mainIngredientId, r.recipe);
    }
  }
  for (const r of results) {
    if (r.tier !== 'ready') {
      const alt = readyByMainIngredient.get(r.recipe.mainIngredientId);
      if (alt && alt.id !== r.recipe.id) {
        r.alternativeRecipeHint = { id: alt.id, name: alt.name };
      }
    }
  }

  const tierOrder: Record<MatchTier, number> = {
    ready: 0,
    replaceable: 1,
    'missing-1': 2,
    'missing-2': 3,
  };

  return results.sort((a, b) => {
    if (tierOrder[a.tier] !== tierOrder[b.tier]) {
      return tierOrder[a.tier] - tierOrder[b.tier];
    }
    if (b.expiringMatched.length !== a.expiringMatched.length) {
      return b.expiringMatched.length - a.expiringMatched.length;
    }
    if (b.matchPercent !== a.matchPercent) {
      return b.matchPercent - a.matchPercent;
    }
    return a.recipe.totalTime - b.recipe.totalTime;
  });
}

/**
 * Multi-token smart recipe search supporting aliases (e.g. "番茄" matches "西红柿"),
 * multi-ingredient search ("土豆 鸡蛋"), cookware + time ("空气炸锅 15分钟").
 */
export function searchRecipes(
  recipes: Recipe[],
  rawQuery: string,
  customIngredients: CanonicalIngredient[] = []
): { recipe: Recipe; relevance: number }[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return recipes.map((recipe) => ({ recipe, relevance: 1 }));
  }

  const tokens = query.split(/[\s,，、+]+/).filter(Boolean);
  const matched: { recipe: Recipe; relevance: number }[] = [];

  for (const recipe of recipes) {
    let score = 0;
    let allTokensMatched = true;

    const ingIds = new Set([
      ...recipe.ingredients.map((i) => i.ingredientId),
      ...recipe.seasonings.map((s) => s.ingredientId),
    ]);

    const searchableText = [
      recipe.name,
      ...recipe.aliases,
      ...recipe.cookware,
      ...recipe.tags,
      ...recipe.flavorTags,
      recipe.spiceLevel,
      ...recipe.ingredients.map((i) => i.name),
      ...recipe.seasonings.map((s) => s.name),
    ]
      .join(' ')
      .toLowerCase();

    for (const token of tokens) {
      // Check time constraint token like "15分钟" / "20分钟内" / "10min"
      const timeMatch = token.match(/^(\d+)\s*(?:分钟|分|min)/);
      if (timeMatch) {
        const maxMin = Number(timeMatch[1]);
        if (recipe.totalTime <= maxMin || recipe.cookTime <= maxMin) {
          score += 20;
          continue;
        } else {
          allTokensMatched = false;
          break;
        }
      }

      const resolvedIng = resolveIngredientId(token, customIngredients);
      let tokenHit = false;

      if (recipe.name.toLowerCase().includes(token)) {
        score += 35;
        tokenHit = true;
      } else if (recipe.aliases.some((a) => a.toLowerCase().includes(token))) {
        score += 30;
        tokenHit = true;
      }

      if (resolvedIng && ingIds.has(resolvedIng)) {
        score += 25;
        tokenHit = true;
      }

      if (recipe.cookware.some((c) => c.toLowerCase().includes(token))) {
        score += 20;
        tokenHit = true;
      }

      if (!tokenHit && searchableText.includes(token)) {
        score += 12;
        tokenHit = true;
      }

      if (!tokenHit) {
        allTokensMatched = false;
        break;
      }
    }

    if (allTokensMatched && score > 0) {
      matched.push({ recipe, relevance: score });
    }
  }

  return matched.sort((a, b) => b.relevance - a.relevance);
}

/**
 * Merge new ingredients into shopping list, summing quantities for identical ingredientId + unit.
 */
export function mergeShoppingItems(
  current: ShoppingItem[],
  incoming: Omit<ShoppingItem, 'id' | 'checked'>[]
): ShoppingItem[] {
  const next = current.map((item) => ({
    ...item,
    fromRecipeNames: [...item.fromRecipeNames],
  }));

  for (const add of incoming) {
    const existing = next.find(
      (item) =>
        item.ingredientId === add.ingredientId &&
        item.unit === add.unit &&
        !item.checked
    );
    if (existing) {
      existing.amount = Math.round((existing.amount + add.amount) * 10) / 10;
      for (const rName of add.fromRecipeNames) {
        if (!existing.fromRecipeNames.includes(rName)) {
          existing.fromRecipeNames.push(rName);
        }
      }
    } else {
      next.push({
        ...add,
        id: `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        checked: false,
      });
    }
  }

  return next;
}
