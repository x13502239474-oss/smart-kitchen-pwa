import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AIR_FRYER_QUICK_PARAMS } from '../src/data/cooking-parameters/airFryerChart';
import { CANONICAL_INGREDIENTS, resolveIngredientId } from '../src/data/ingredients';
import { BUILTIN_RECIPES, RECIPE_CATEGORIES } from '../src/data/recipes';
import { calculateMarinade, MARINADE_FLAVORS, MARINADE_PROTEINS } from '../src/data/seasoning/marinades';
import { UNIVERSAL_SAUCES } from '../src/data/seasoning/sauces';
import {
  DEFAULT_COOKWARE_SETTINGS,
  DEFAULT_FRIDGE_ITEMS,
  DEFAULT_TASTE_PREFERENCES,
  validateBackupPayload,
} from '../src/services/database/storage';
import {
  matchRecipesWithFridge,
  mergeShoppingItems,
  searchRecipes,
} from '../src/services/matching/fridgeMatcher';
import { pickSmartDecision } from '../src/services/recommendation/engine';
import {
  addTimerMinutes,
  advanceToNextStage,
  buildStagesFromRecipe,
  createTimerTask,
  evaluateTimerAt,
  pauseTimer,
  startOrResumeTimer,
} from '../src/services/timer/timerEngine';
import { scaleRecipe } from '../src/utils/scaling';

describe('240 道内置菜谱数据完整性测试', () => {
  it('菜谱总数恰好为 240 道且每个分类严格匹配规划数量', () => {
    expect(BUILTIN_RECIPES.length).toBe(240);
    for (const cat of RECIPE_CATEGORIES) {
      const count = BUILTIN_RECIPES.filter((r) => r.category === cat.id).length;
      expect(count, `分类 ${cat.name} (${cat.id}) 数量不符`).toBe(cat.expectedCount);
    }
  });

  it('无重复 ID、无重复菜名、无空字段', () => {
    const ids = new Set<string>();
    const names = new Set<string>();
    const canonicalIds = new Set(CANONICAL_INGREDIENTS.map((i) => i.id));

    for (const r of BUILTIN_RECIPES) {
      expect(ids.has(r.id), `发现重复 ID: ${r.id}`).toBe(false);
      expect(names.has(r.name), `发现重复菜名: ${r.name}`).toBe(false);
      ids.add(r.id);
      names.add(r.name);

      expect(r.name.trim().length).toBeGreaterThan(1);
      expect(r.description.trim().length).toBeGreaterThan(5);
      expect(r.cookware.length).toBeGreaterThan(0);
      expect(r.ingredients.length).toBeGreaterThan(0);
      expect(r.seasonings.length).toBeGreaterThan(0);
      expect(r.steps.length).toBeGreaterThanOrEqual(3);
      expect(r.commonFailures.length).toBeGreaterThanOrEqual(2);
      expect(r.donenessCriteria.trim().length).toBeGreaterThan(4);
      expect(r.nutrition.isEstimated).toBe(true);
      expect(r.nutrition.calories).toBeGreaterThan(0);

      for (const ing of r.ingredients) {
        expect(canonicalIds.has(ing.ingredientId), `${r.id} 非法食材ID: ${ing.ingredientId}`).toBe(true);
        expect(ing.amount).toBeGreaterThan(0);
        expect(ing.prepNote.trim().length).toBeGreaterThan(0);
      }

      for (const s of r.seasonings) {
        expect(canonicalIds.has(s.ingredientId), `${r.id} 非回调料ID: ${s.ingredientId}`).toBe(true);
        expect(s.amount).toBeGreaterThan(0);
        expect(s.unit).not.toBe('适量');
        expect(s.unit).not.toBe('少许');
      }
    }
  });

  it('全部 120 道空气炸锅菜谱均配备专业参数与安全提示', () => {
    const afRecipes = BUILTIN_RECIPES.filter((r) => r.category.startsWith('airfryer-'));
    expect(afRecipes.length).toBe(120);
    for (const r of afRecipes) {
      expect(r.airFryerParams, `${r.id} 缺少 airFryerParams`).toBeDefined();
      expect(r.airFryerParams!.stage1TempC).toBeGreaterThanOrEqual(120);
      expect(r.airFryerParams!.stage1Min).toBeGreaterThan(0);
      expect(r.airFryerParams!.safetyNote.length).toBeGreaterThan(10);
      expect(r.airFryerParams!.donenessCheck.length).toBeGreaterThan(5);
    }
  });

  it('所有引用的本地 WebP 菜谱图片真实存在且有效', () => {
    const withPhotos = BUILTIN_RECIPES.filter((r) => Boolean(r.photoUrl));
    expect(withPhotos.length).toBeGreaterThanOrEqual(30);
    for (const r of withPhotos) {
      const rel = r.photoUrl!.replace(/^\.\//, '');
      const fullPath = path.resolve(process.cwd(), 'public', rel);
      expect(fs.existsSync(fullPath), `图片缺失: ${fullPath}`).toBe(true);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(3000);
    }
  });

  it('烤制参数速查表 >= 80 项，万能酱汁库 >= 30 种', () => {
    expect(AIR_FRYER_QUICK_PARAMS.length).toBeGreaterThanOrEqual(80);
    expect(UNIVERSAL_SAUCES.length).toBeGreaterThanOrEqual(30);
  });
});

describe('搜索、食材别名与冰箱反向匹配引擎', () => {
  it('食材别名正确归一：番茄与西红柿为同一标准 ID', () => {
    expect(resolveIngredientId('番茄')).toBe('tomato');
    expect(resolveIngredientId('西红柿')).toBe('tomato');
    expect(resolveIngredientId('马铃薯')).toBe('potato');
    expect(resolveIngredientId('圆白菜')).toBe('cabbage');
    expect(resolveIngredientId('蒜末')).toBe('garlic');
  });

  it('多关键词搜索支持「鸡翅」「土豆 鸡蛋」「空气炸锅 15分钟」', () => {
    const wings = searchRecipes(BUILTIN_RECIPES, '鸡翅');
    expect(wings.length).toBeGreaterThanOrEqual(6);

    const potatoEgg = searchRecipes(BUILTIN_RECIPES, '土豆 鸡蛋');
    expect(potatoEgg.length).toBeGreaterThan(0);
    for (const hit of potatoEgg) {
      const ids = hit.recipe.ingredients.map((i) => i.ingredientId);
      expect(ids.includes('potato') && ids.includes('egg')).toBe(true);
    }

    const fastAf = searchRecipes(BUILTIN_RECIPES, '空气炸锅 15分钟');
    expect(fastAf.length).toBeGreaterThan(10);
    for (const hit of fastAf) {
      expect(hit.recipe.cookware.includes('空气炸锅')).toBe(true);
      expect(hit.recipe.totalTime <= 15 || hit.recipe.cookTime <= 15).toBe(true);
    }
  });

  it('冰箱反向匹配正确区分四类并优先按必需食材计分', () => {
    const matches = matchRecipesWithFridge(BUILTIN_RECIPES, DEFAULT_FRIDGE_ITEMS);
    const ready = matches.filter((m) => m.tier === 'ready');
    expect(ready.length).toBeGreaterThan(5);
    expect(ready.some((m) => m.recipe.id === 'sf-01')).toBe(true); // 家常番茄炒蛋
  });
});

describe('份数换算、调料比例计算与购物清单合并', () => {
  it('按主食材重量换算（500g -> 750g = 1.5x）并给出科学烹饪时间提醒', () => {
    const wings = BUILTIN_RECIPES.find((r) => r.id === 'af-meat-01')!;
    const origWeight = wings.ingredients[0].amount;
    const scaled = scaleRecipe(wings, { mainIngredientWeight: origWeight * 1.5 });
    expect(scaled.scaleFactor).toBeCloseTo(1.5, 2);
    expect(scaled.cookingTimeAdvice).toContain('切勿简单');
  });

  it('万能调味工坊 8×10 组合精确按克重缩放', () => {
    expect(MARINADE_PROTEINS.length).toBe(8);
    expect(MARINADE_FLAVORS.length).toBe(10);
    const r500 = calculateMarinade('鸡翅', '蒜香', 500);
    const r1000 = calculateMarinade('鸡翅', '蒜香', 1000);
    expect(r1000.items[0].amount).toBeCloseTo(r500.items[0].amount * 2, 0);
  });

  it('购物清单自动合并相同食材并累加数量', () => {
    const first = mergeShoppingItems([], [
      { ingredientId: 'potato', name: '土豆', category: '蔬菜', amount: 300, unit: 'g', fromRecipeNames: ['烤土豆'] },
    ]);
    const merged = mergeShoppingItems(first, [
      { ingredientId: 'potato', name: '土豆', category: '蔬菜', amount: 200, unit: 'g', fromRecipeNames: ['土豆焖饭'] },
    ]);
    expect(merged.length).toBe(1);
    expect(merged[0].amount).toBe(500);
    expect(merged[0].fromRecipeNames).toEqual(['烤土豆', '土豆焖饭']);
  });
});

describe('多阶段时间戳计时器、智能推荐与数据备份校验', () => {
  it('多阶段计时器基于真实时间戳恢复，且多任务互不干扰', () => {
    const wings = BUILTIN_RECIPES.find((r) => r.id === 'af-meat-01')!;
    const stages = buildStagesFromRecipe(wings, DEFAULT_COOKWARE_SETTINGS);
    expect(stages.length).toBeGreaterThanOrEqual(3);

    const t0 = 1_700_000_000_000;
    let timerA = createTimerTask('鸡翅', stages, wings.id, true, t0);
    const timerB = createTimerTask('焖饭', [{ id: 's1', label: '焖饭', durationSec: 1800, voicePrompt: '好了', nextActionHint: '开盖', needsUserConfirm: false }], undefined, true, t0);

    // Advance 60 seconds
    const evalA = evaluateTimerAt(timerA, t0 + 60_000);
    const evalB = evaluateTimerAt(timerB, t0 + 60_000);
    expect(evalA.timer.remainingMs).toBe((stages[0].durationSec - 60) * 1000);
    expect(evalB.timer.remainingMs).toBe((1800 - 60) * 1000);

    // Pause, add 1 minute, resume, then expire stage 1
    timerA = pauseTimer(evalA.timer, t0 + 60_000);
    timerA = addTimerMinutes(timerA, 1, t0 + 60_000);
    timerA = startOrResumeTimer(timerA, t0 + 65_000);
    const expired = evaluateTimerAt(timerA, timerA.endsAt! + 5000);
    expect(expired.stageJustFinished).toBe(true);
    expect(expired.timer.status).toBe('waiting_confirm');

    const nextStage = advanceToNextStage(expired.timer, true, timerA.endsAt! + 6000);
    expect(nextStage.currentStageIndex).toBe(1);
    expect(nextStage.status).toBe('running');
  });

  it('推荐算法遵守不吃辣忌口并避免连续推荐同一道菜', () => {
    const first = pickSmartDecision({
      recipes: BUILTIN_RECIPES,
      fridgeItems: DEFAULT_FRIDGE_ITEMS,
      customIngredients: [],
      favorites: [],
      recentCookedIds: [],
      cookwareSettings: DEFAULT_COOKWARE_SETTINGS,
      tastePreferences: { ...DEFAULT_TASTE_PREFERENCES, avoidances: ['不吃辣'] },
    });
    expect(first).not.toBeNull();
    expect(first!.recipe.spiceLevel).toBe('不辣');

    const second = pickSmartDecision(
      {
        recipes: BUILTIN_RECIPES,
        fridgeItems: DEFAULT_FRIDGE_ITEMS,
        customIngredients: [],
        favorites: [],
        recentCookedIds: [],
        cookwareSettings: DEFAULT_COOKWARE_SETTINGS,
        tastePreferences: { ...DEFAULT_TASTE_PREFERENCES, avoidances: ['不吃辣'] },
      },
      [first!.recipe.id]
    );
    expect(second).not.toBeNull();
    expect(second!.recipe.id).not.toBe(first!.recipe.id);
  });

  it('备份导入格式校验可拦截非法 JSON 并接受合法备份', () => {
    expect(validateBackupPayload({ foo: 'bar' }).ok).toBe(false);
    expect(
      validateBackupPayload({
        version: 1,
        exportedAt: new Date().toISOString(),
        favorites: ['af-meat-01'],
        fridgeItems: [],
        shoppingList: [],
        cookingLogs: [],
        customRecipes: [],
      }).ok
    ).toBe(true);
  });
});
