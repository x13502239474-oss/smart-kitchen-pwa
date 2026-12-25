import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Copy,
  Flame,
  Heart,
  Leaf,
  Scale,
  ShieldAlert,
  ShoppingCart,
  Thermometer,
  Timer,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DishVisual } from '../../components/DishVisual';
import { RecipeCard } from '../../components/RecipeCard';
import { getCanonicalIngredient } from '../../data/ingredients';
import { RECIPE_CATEGORY_LABELS } from '../../data/recipes';
import { useKitchen } from '../../hooks/useKitchenStore';
import { buildStagesFromRecipe } from '../../services/timer/timerEngine';
import type { Recipe } from '../../types';
import { formatAmount, scaleRecipe } from '../../utils/scaling';

export const RecipeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    allRecipes,
    getRecipeById,
    favorites,
    toggleFavorite,
    fridgeItems,
    cookwareSettings,
    addToShoppingList,
    addTimerTask,
    saveUserCustomRecipe,
  } = useKitchen();

  const recipe = id ? getRecipeById(id) : undefined;

  const [scaleMode, setScaleMode] = useState<'servings' | 'weight'>('servings');
  const [targetServings, setTargetServings] = useState<number>(recipe?.servings ?? 2);
  const [mainWeight, setMainWeight] = useState<number>(recipe?.ingredients[0]?.amount ?? 300);
  const [checkedIngs, setCheckedIngs] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showCustomModal, setShowCustomModal] = useState(false);

  const fridgeIdSet = useMemo(() => new Set(fridgeItems.map((f) => f.ingredientId)), [fridgeItems]);

  const scaled = useMemo(() => {
    if (!recipe) return null;
    return scaleRecipe(
      recipe,
      scaleMode === 'weight'
        ? { mainIngredientWeight: mainWeight }
        : { targetServings }
    );
  }, [recipe, scaleMode, targetServings, mainWeight]);

  const stages = useMemo(
    () => (recipe ? buildStagesFromRecipe(recipe, cookwareSettings) : []),
    [recipe, cookwareSettings]
  );

  const relatedRecipes = useMemo(() => {
    if (!recipe) return [];
    return allRecipes
      .filter((r) => r.id !== recipe.id && (r.category === recipe.category || r.mainIngredientId === recipe.mainIngredientId))
      .slice(0, 4);
  }, [allRecipes, recipe]);

  if (!recipe || !scaled) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold">未找到该菜谱</p>
        <button
          type="button"
          onClick={() => navigate('/recipes')}
          className="mt-4 rounded-full bg-kitchen-accent px-5 py-2 text-xs font-bold text-white"
        >
          返回菜谱库
        </button>
      </div>
    );
  }

  const isFav = favorites.includes(recipe.id);
  const mainIng = recipe.ingredients[0];

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleAddMissingToShopping = (onlyMissing: boolean) => {
    const itemsToAdd = scaled.ingredients
      .filter((ing) => (onlyMissing ? !fridgeIdSet.has(ing.ingredientId) : true))
      .map((ing) => {
        const canonical = getCanonicalIngredient(ing.ingredientId);
        return {
          ingredientId: ing.ingredientId,
          name: ing.name,
          category: canonical?.category ?? '蔬菜',
          amount: ing.scaledAmount,
          unit: ing.unit,
          fromRecipeNames: [recipe.name],
        };
      });

    if (itemsToAdd.length === 0) {
      showToast('冰箱里已备齐所有主食材，无需重复加入购物清单！');
      return;
    }
    addToShoppingList(itemsToAdd);
    showToast(`已将 ${itemsToAdd.length} 项食材合并加入购物清单`);
  };

  const handleSendToTimer = () => {
    addTimerTask(recipe.name, stages, recipe.id, false);
    showToast('已生成多阶段计时器并发送到烹饪台');
    navigate('/cooking');
  };

  const handleForkCustomRecipe = async (form: {
    name: string;
    stage1TempC?: number;
    stage1Min?: number;
    stage2Min?: number;
    notes: string;
  }) => {
    const customId = `custom-${Date.now()}`;
    const cloned: Recipe = {
      ...recipe,
      id: customId,
      name: form.name.trim() || `我的${recipe.name}`,
      description: form.notes.trim() || recipe.description,
      isCustom: true,
      basedOnId: recipe.id,
      airFryerParams: recipe.airFryerParams
        ? {
            ...recipe.airFryerParams,
            stage1TempC: form.stage1TempC ?? recipe.airFryerParams.stage1TempC,
            stage1Min: form.stage1Min ?? recipe.airFryerParams.stage1Min,
            stage2Min: form.stage2Min ?? recipe.airFryerParams.stage2Min,
          }
        : undefined,
    };
    await saveUserCustomRecipe(cloned);
    setShowCustomModal(false);
    showToast('已另存为「我的专属配方」（不覆盖内置菜谱）');
    navigate(`/recipe/${customId}`);
  };

  return (
    <div className="space-y-5 pb-24">
      {toastMsg && (
        <div className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl bg-kitchen-ink px-4 py-3 text-center text-xs font-semibold text-white shadow-elevated dark:bg-kitchen-accent">
          {toastMsg}
        </div>
      )}

      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-kitchen-border bg-kitchen-surface px-3.5 py-1.5 text-xs font-semibold shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <ArrowLeft className="h-4 w-4" />
          返回
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="inline-flex items-center gap-1 rounded-full border border-kitchen-border bg-kitchen-surface px-3 py-1.5 text-xs font-semibold text-kitchen-ink shadow-soft hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
          >
            <Copy className="h-3.5 w-3.5" />
            存为专属配方
          </button>
          <button
            type="button"
            onClick={handleSendToTimer}
            className="inline-flex items-center gap-1 rounded-full bg-kitchen-accentSoft px-3 py-1.5 text-xs font-bold text-kitchen-accent dark:bg-kitchen-accent/20"
          >
            <Timer className="h-3.5 w-3.5" />
            发往计时器
          </button>
        </div>
      </div>

      {/* 1. Dish Hero Visual */}
      <div className="overflow-hidden rounded-3xl border border-kitchen-border shadow-card dark:border-kitchen-darkBorder">
        <DishVisual recipe={recipe} aspect="hero" />
      </div>

      {/* 2 & 3. Name, Aliases, Description */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-kitchen-accentSoft px-2.5 py-0.5 text-[11px] font-bold text-kitchen-accent dark:bg-kitchen-accent/20">
            {RECIPE_CATEGORY_LABELS[recipe.category]}
          </span>
          {recipe.isCustom && (
            <span className="rounded-full bg-kitchen-herb px-2.5 py-0.5 text-[11px] font-bold text-white">
              我的专属配方
            </span>
          )}
          <span className="rounded-full bg-kitchen-surfaceAlt px-2.5 py-0.5 text-[11px] font-medium text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt">
            辣度：{recipe.spiceLevel}
          </span>
          {recipe.flavorTags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-kitchen-surfaceAlt px-2.5 py-0.5 text-[11px] font-medium text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt"
            >
              {t}
            </span>
          ))}
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{recipe.name}</h1>
        {recipe.aliases.length > 0 && (
          <p className="text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            又名：{recipe.aliases.join(' / ')}
          </p>
        )}
        <p className="text-sm leading-relaxed text-kitchen-ink/85 dark:text-kitchen-darkInk/85">
          {recipe.description}
        </p>
      </section>

      {/* 4. Time, Difficulty, Servings, Cost */}
      <section className="grid grid-cols-4 gap-2 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 text-center shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div>
          <div className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">准备+烹饪</div>
          <div className="mt-0.5 text-sm font-extrabold tabular-nums">{recipe.prepTime + recipe.cookTime} 分钟</div>
          {recipe.marinateTime > 0 && (
            <div className="text-[10px] text-kitchen-amber">另腌制 {recipe.marinateTime}分</div>
          )}
        </div>
        <div>
          <div className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">上手难度</div>
          <div className="mt-0.5 text-sm font-extrabold">{recipe.difficulty}</div>
        </div>
        <div>
          <div className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">当前份数</div>
          <div className="mt-0.5 text-sm font-extrabold tabular-nums">{formatAmount(scaled.targetServings)} 人份</div>
        </div>
        <div>
          <div className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">估算成本</div>
          <div className="mt-0.5 text-sm font-extrabold tabular-nums">
            ¥{Math.round(recipe.estimatedCost * scaled.scaleFactor)}
          </div>
        </div>
      </section>

      {/* 5. Nutrition Estimate */}
      <section className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Flame className="h-4 w-4 text-kitchen-accent" />
            营养参考（每份估算值）
          </h2>
          <span className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">非实验室实测，仅供参考</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          <div className="rounded-xl bg-kitchen-bg p-2.5 dark:bg-kitchen-darkBg">
            <div className="text-base font-extrabold text-kitchen-accent tabular-nums">{recipe.nutrition.calories}</div>
            <div className="text-[11px] text-kitchen-muted">热量 kcal</div>
          </div>
          <div className="rounded-xl bg-kitchen-bg p-2.5 dark:bg-kitchen-darkBg">
            <div className="text-base font-extrabold text-kitchen-herb tabular-nums">{recipe.nutrition.protein}g</div>
            <div className="text-[11px] text-kitchen-muted">蛋白质</div>
          </div>
          <div className="rounded-xl bg-kitchen-bg p-2.5 dark:bg-kitchen-darkBg">
            <div className="text-base font-extrabold tabular-nums">{recipe.nutrition.carbs}g</div>
            <div className="text-[11px] text-kitchen-muted">碳水</div>
          </div>
          <div className="rounded-xl bg-kitchen-bg p-2.5 dark:bg-kitchen-darkBg">
            <div className="text-base font-extrabold tabular-nums">{recipe.nutrition.fat}g</div>
            <div className="text-[11px] text-kitchen-muted">脂肪</div>
          </div>
        </div>
      </section>

      {/* Servings & Main Ingredient Auto-Scaling Calculator */}
      <section className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-bold">
            <Scale className="h-4 w-4 text-kitchen-accent" />
            食材与调料自动换算
          </h2>
          <div className="flex rounded-xl bg-kitchen-surfaceAlt p-0.5 text-xs dark:bg-kitchen-darkSurfaceAlt">
            <button
              type="button"
              onClick={() => setScaleMode('servings')}
              className={`rounded-lg px-2.5 py-1 font-semibold ${
                scaleMode === 'servings' ? 'bg-kitchen-surface text-kitchen-accent shadow-sm dark:bg-kitchen-darkSurface' : 'text-kitchen-muted'
              }`}
            >
              按食用人数
            </button>
            <button
              type="button"
              onClick={() => {
                setScaleMode('weight');
                if (mainIng) setMainWeight(scaled.mainIngredientWeight || mainIng.amount);
              }}
              className={`rounded-lg px-2.5 py-1 font-semibold ${
                scaleMode === 'weight' ? 'bg-kitchen-surface text-kitchen-accent shadow-sm dark:bg-kitchen-darkSurface' : 'text-kitchen-muted'
              }`}
            >
              按主食材重量
            </button>
          </div>
        </div>

        {scaleMode === 'servings' ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setTargetServings(n)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold tabular-nums transition ${
                  targetServings === n
                    ? 'bg-kitchen-accent text-white'
                    : 'bg-kitchen-surfaceAlt text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkInk'
                }`}
              >
                {n} 人份
              </button>
            ))}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-kitchen-muted">自定义：</span>
              <input
                type="number"
                min={1}
                max={12}
                value={targetServings}
                onChange={(e) => setTargetServings(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-1 text-center text-xs font-bold tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
              />
            </div>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium">
              实际拥有「{mainIng?.name}」（原配方 {mainIng?.amount}{mainIng?.unit}）：
            </span>
            <input
              type="number"
              min={1}
              step={mainIng?.unit === 'g' ? 50 : 1}
              value={mainWeight}
              onChange={(e) => setMainWeight(Math.max(1, Number(e.target.value) || 1))}
              className="w-24 rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-1.5 text-center text-xs font-bold tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
            />
            <span className="text-xs font-semibold">{mainIng?.unit}</span>
            <span className="rounded-full bg-kitchen-accentSoft px-2.5 py-0.5 text-[11px] font-bold text-kitchen-accent tabular-nums">
              换算倍率 ×{scaled.scaleFactor.toFixed(2)}
            </span>
          </div>
        )}

        <p className="mt-2.5 rounded-xl bg-kitchen-amberSoft/80 px-3 py-2 text-xs leading-relaxed text-kitchen-ink dark:bg-kitchen-amber/15 dark:text-kitchen-darkInk">
          <span className="font-bold text-kitchen-amber">耗时调整说明：</span>
          {scaled.cookingTimeAdvice}
        </p>
      </section>

      {/* 6. Ingredients Checklist */}
      <section className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">食材清单（点击勾选备料）</h2>
          <button
            type="button"
            onClick={() => handleAddMissingToShopping(true)}
            className="text-xs font-semibold text-kitchen-accent hover:underline"
          >
            + 仅将缺少食材加入清单
          </button>
        </div>
        <ul className="mt-3 divide-y divide-kitchen-border/70 dark:divide-kitchen-darkBorder/70">
          {scaled.ingredients.map((ing) => {
            const checked = Boolean(checkedIngs[ing.ingredientId + ing.name]);
            const inFridge = fridgeIdSet.has(ing.ingredientId);
            return (
              <li key={ing.ingredientId + ing.name} className="py-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setCheckedIngs((prev) => ({
                      ...prev,
                      [ing.ingredientId + ing.name]: !prev[ing.ingredientId + ing.name],
                    }))
                  }
                  className="flex w-full items-start gap-3 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      checked
                        ? 'border-kitchen-herb bg-kitchen-herb text-white'
                        : 'border-kitchen-border dark:border-kitchen-darkBorder'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold ${
                          checked ? 'line-through opacity-50' : ''
                        }`}
                      >
                        {ing.name}
                        {!ing.required && (
                          <span className="ml-1.5 rounded bg-kitchen-surfaceAlt px-1.5 py-0.5 text-[10px] font-normal text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt">
                            可选
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            inFridge
                              ? 'bg-kitchen-herbSoft text-kitchen-herb dark:bg-kitchen-herb/20'
                              : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                          }`}
                        >
                          {inFridge ? '冰箱已有' : '需采购'}
                        </span>
                        <span className="text-sm font-bold text-kitchen-accent tabular-nums">
                          {formatAmount(ing.scaledAmount)} {ing.unit}
                        </span>
                      </div>
                    </div>
                    <p className="mt-0.5 text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
                      处理：{ing.prepNote}
                      {ing.substitutes.length > 0 ? ` · 可替换为：${ing.substitutes.join(' / ')}` : ''}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 7. Seasonings Checklist */}
      <section className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">精确调料清单</h2>
          <span className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
            参考：1 茶匙 ≈ 5 ml · 1 汤匙 ≈ 15 ml（盐糖粉末按克称量）
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {scaled.seasonings.map((s) => (
            <div
              key={s.ingredientId + s.name}
              className="flex items-center justify-between gap-2 rounded-xl bg-kitchen-bg px-3 py-2.5 dark:bg-kitchen-darkBg"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {s.name}
                  {s.optional && (
                    <span className="ml-1 text-[10px] font-normal text-kitchen-muted">(可选)</span>
                  )}
                </div>
                <div className="truncate text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
                  {s.measureNote}
                </div>
              </div>
              <span className="shrink-0 text-sm font-extrabold text-kitchen-accent tabular-nums">
                {formatAmount(s.scaledAmount)} {s.unit}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Cookware, Air-Fryer Pro Parameters & Stage Timeline */}
      <section className="space-y-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-base font-extrabold">
            <Thermometer className="h-4 w-4 text-kitchen-accent" />
            厨具参数与分阶段时间轴
          </h2>
          <span className="rounded-full bg-kitchen-surfaceAlt px-2.5 py-0.5 text-xs font-semibold dark:bg-kitchen-darkSurfaceAlt">
            {recipe.cookware.join(' + ')}
          </span>
        </div>

        {recipe.airFryerParams && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl bg-kitchen-accentSoft/70 p-3 dark:bg-kitchen-accent/15">
                <div className="text-[11px] text-kitchen-muted">预热参考</div>
                <div className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {recipe.airFryerParams.needsPreheat
                    ? `${recipe.airFryerParams.preheatTempC + cookwareSettings.airFryerTempOffsetC}°C · ${recipe.airFryerParams.preheatMin}分`
                    : '无需预热'}
                </div>
              </div>
              <div className="rounded-xl bg-kitchen-accentSoft/70 p-3 dark:bg-kitchen-accent/15">
                <div className="text-[11px] text-kitchen-muted">第一阶段</div>
                <div className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {recipe.airFryerParams.stage1TempC + cookwareSettings.airFryerTempOffsetC}°C · {recipe.airFryerParams.stage1Min}分
                </div>
              </div>
              <div className="rounded-xl bg-kitchen-accentSoft/70 p-3 dark:bg-kitchen-accent/15">
                <div className="text-[11px] text-kitchen-muted">翻面 & 第二阶段</div>
                <div className="mt-0.5 text-sm font-extrabold tabular-nums">
                  {recipe.airFryerParams.stage2Min > 0
                    ? `${recipe.airFryerParams.stage2TempC + cookwareSettings.airFryerTempOffsetC}°C · ${recipe.airFryerParams.stage2Min}分`
                    : '无需翻面'}
                </div>
              </div>
              <div className="rounded-xl bg-kitchen-accentSoft/70 p-3 dark:bg-kitchen-accent/15">
                <div className="text-[11px] text-kitchen-muted">刷油 / 刷酱 / 静置</div>
                <div className="mt-0.5 text-xs font-bold">
                  {recipe.airFryerParams.needsOilBrush ? '需刷薄油' : '免刷油'} ·{' '}
                  {recipe.airFryerParams.needsSauceBrush ? '中途刷酱' : '免刷酱'} ·{' '}
                  {recipe.airFryerParams.needsRest ? `静置${recipe.airFryerParams.restMin}分` : '即出锅'}
                </div>
              </div>
            </div>

            {(cookwareSettings.airFryerTempOffsetC !== 0 || cookwareSettings.airFryerTimeOffsetMin !== 0) && (
              <p className="text-[11px] font-medium text-kitchen-accent">
                * 已应用你在「我的厨具」中设置的个人校准参考（温度 {cookwareSettings.airFryerTempOffsetC >= 0 ? '+' : ''}
                {cookwareSettings.airFryerTempOffsetC}°C，时间 {cookwareSettings.airFryerTimeOffsetMin >= 0 ? '+' : ''}
                {cookwareSettings.airFryerTimeOffsetMin} 分钟），仅作个人经验参考。
              </p>
            )}

            <div className="rounded-xl border border-kitchen-amber/40 bg-kitchen-amberSoft/70 p-3 text-xs leading-relaxed dark:bg-kitchen-amber/15">
              <div className="flex items-center gap-1.5 font-bold text-kitchen-amber">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                空气炸锅温差与食品安全提示
              </div>
              <p className="mt-1 text-kitchen-ink/90 dark:text-kitchen-darkInk/90">
                {recipe.airFryerParams.tempRangeNote}；{recipe.airFryerParams.timeRangeNote}。
              </p>
              <p className="mt-1 text-kitchen-ink/85 dark:text-kitchen-darkInk/85">
                {recipe.airFryerParams.safetyNote}
              </p>
            </div>
          </div>
        )}

        {/* Visual Stage Timeline */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 no-scrollbar">
          {stages.map((st, idx) => (
            <div
              key={st.id}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-xs dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-kitchen-accent text-[11px] font-bold text-white tabular-nums">
                {idx + 1}
              </span>
              <div>
                <div className="font-bold">{st.label}</div>
                <div className="text-[10px] text-kitchen-muted tabular-nums">
                  {Math.round(st.durationSec / 60)} 分钟
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Detailed Steps */}
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold">详细步骤（共 {recipe.steps.length} 步）</h2>
        {recipe.steps.map((step) => (
          <div
            key={step.stepNumber}
            className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-kitchen-accent text-sm font-extrabold text-white tabular-nums">
                  {step.stepNumber}
                </span>
                <h3 className="text-base font-bold">{step.title}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                {step.temperatureC && (
                  <span className="rounded-full bg-kitchen-accentSoft px-2.5 py-0.5 text-kitchen-accent tabular-nums">
                    {step.temperatureC}°C
                  </span>
                )}
                <span className="inline-flex items-center gap-0.5 rounded-full bg-kitchen-surfaceAlt px-2.5 py-0.5 text-kitchen-muted tabular-nums dark:bg-kitchen-darkSurfaceAlt">
                  <Clock className="h-3 w-3" /> {step.durationMin} 分钟
                </span>
                {step.needsFlip && (
                  <span className="rounded-full bg-kitchen-amberSoft px-2 py-0.5 text-kitchen-amber">需翻面</span>
                )}
                {step.needsStir && (
                  <span className="rounded-full bg-kitchen-amberSoft px-2 py-0.5 text-kitchen-amber">需翻拌</span>
                )}
                {step.needsSeasoning && (
                  <span className="rounded-full bg-kitchen-herbSoft px-2 py-0.5 text-kitchen-herb">加调料</span>
                )}
              </div>
            </div>

            <p className="mt-3 text-[15px] leading-relaxed text-kitchen-ink dark:text-kitchen-darkInk">
              {step.instruction}
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 rounded-xl bg-kitchen-bg p-3 text-xs dark:bg-kitchen-darkBg sm:grid-cols-2">
              <div>
                <span className="font-bold text-kitchen-herb">完成判断：</span>
                {step.doneVisualCue}
              </div>
              <div>
                <span className="font-bold text-kitchen-amber">新手贴士：</span>
                {step.tips}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* 10 & 11. Common Failures & Doneness Criteria */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-kitchen-accent">
            <AlertCircle className="h-4 w-4" />
            常见失败原因与避坑
          </h2>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-kitchen-ink/90 dark:text-kitchen-darkInk/90">
            {recipe.commonFailures.map((f, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-bold text-kitchen-accent">•</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-kitchen-herb">
            <CheckCircle2 className="h-4 w-4" />
            成品熟透判断标准
          </h2>
          <p className="mt-2.5 text-xs leading-relaxed text-kitchen-ink/90 dark:text-kitchen-darkInk/90">
            {recipe.donenessCriteria}
          </p>
          {recipe.airFryerParams?.donenessCheck && (
            <p className="mt-2 rounded-xl bg-kitchen-herbSoft/70 p-2.5 text-xs text-kitchen-herb dark:bg-kitchen-herb/15">
              核心检查：{recipe.airFryerParams.donenessCheck}
            </p>
          )}
        </div>
      </section>

      {/* 12. Health & Substitution Advice */}
      <section className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-kitchen-herb">
          <Leaf className="h-4 w-4" />
          减脂低油改良与营养搭配建议
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
          <div className="rounded-xl bg-kitchen-bg p-3 dark:bg-kitchen-darkBg">
            <div className="font-bold">常规经典版</div>
            <p className="mt-1 text-kitchen-muted dark:text-kitchen-darkMuted">{recipe.healthVariants.normalNote}</p>
          </div>
          <div className="rounded-xl bg-kitchen-bg p-3 dark:bg-kitchen-darkBg">
            <div className="font-bold text-kitchen-herb">低油控卡版</div>
            <p className="mt-1 text-kitchen-muted dark:text-kitchen-darkMuted">{recipe.healthVariants.lowOilVersion}</p>
          </div>
          <div className="rounded-xl bg-kitchen-bg p-3 dark:bg-kitchen-darkBg">
            <div className="font-bold">减糖替换建议</div>
            <p className="mt-1 text-kitchen-muted dark:text-kitchen-darkMuted">{recipe.healthVariants.lowSugarTip}</p>
          </div>
          <div className="rounded-xl bg-kitchen-bg p-3 dark:bg-kitchen-darkBg">
            <div className="font-bold">均衡加蛋白与蔬菜</div>
            <p className="mt-1 text-kitchen-muted dark:text-kitchen-darkMuted">
              {recipe.healthVariants.addProteinTip} {recipe.healthVariants.addVeggieTip}
            </p>
          </div>
        </div>
      </section>

      {/* 13. Related Recommendations */}
      {relatedRecipes.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold">同类或同食材相关推荐</h2>
            <Link to="/recipes" className="text-xs font-semibold text-kitchen-accent">
              逛菜谱库
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {relatedRecipes.map((rel) => (
              <RecipeCard key={rel.id} recipe={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Fixed Bottom Action Bar (above 5-tab nav or pinned cleanly) */}
      <div
        className="fixed inset-x-0 z-30 border-t border-kitchen-border bg-kitchen-surface/95 px-4 py-2.5 backdrop-blur-md dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface/95"
        style={{ bottom: 'calc(3.85rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="mx-auto flex max-w-5xl items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(recipe.id)}
            className={`flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs font-bold transition ${
              isFav
                ? 'border-kitchen-accent bg-kitchen-accentSoft text-kitchen-accent dark:bg-kitchen-accent/20'
                : 'border-kitchen-border bg-kitchen-bg text-kitchen-ink dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg dark:text-kitchen-darkInk'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFav ? 'fill-kitchen-accent' : ''}`} />
            {isFav ? '已收藏' : '收藏'}
          </button>

          <button
            type="button"
            onClick={() => handleAddMissingToShopping(false)}
            className="flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-kitchen-border bg-kitchen-bg px-3.5 text-xs font-bold text-kitchen-ink hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg dark:text-kitchen-darkInk"
          >
            <ShoppingCart className="h-4 w-4" />
            加清单
          </button>

          <button
            type="button"
            onClick={() => navigate(`/cook/${recipe.id}`)}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-kitchen-accent px-4 text-sm font-extrabold text-white shadow-md hover:bg-kitchen-accentHover"
          >
            <ChefHat className="h-4 w-4" />
            开始做菜
          </button>
        </div>
      </div>

      {/* Custom Recipe Fork Modal */}
      {showCustomModal && (
        <CustomForkModal
          recipe={recipe}
          onClose={() => setShowCustomModal(false)}
          onSave={handleForkCustomRecipe}
        />
      )}
    </div>
  );
};

const CustomForkModal: React.FC<{
  recipe: Recipe;
  onClose: () => void;
  onSave: (form: {
    name: string;
    stage1TempC?: number;
    stage1Min?: number;
    stage2Min?: number;
    notes: string;
  }) => void;
}> = ({ recipe, onClose, onSave }) => {
  const [name, setName] = useState(`我的${recipe.name}`);
  const [stage1TempC, setStage1TempC] = useState(recipe.airFryerParams?.stage1TempC ?? 185);
  const [stage1Min, setStage1Min] = useState(recipe.airFryerParams?.stage1Min ?? 10);
  const [stage2Min, setStage2Min] = useState(recipe.airFryerParams?.stage2Min ?? 6);
  const [notes, setNotes] = useState(recipe.description);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl bg-kitchen-surface p-5 shadow-elevated dark:bg-kitchen-darkSurface">
        <h3 className="text-lg font-extrabold">保存为「我的专属配方」</h3>
        <p className="mt-1 text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
          不会覆盖原内置菜谱，会生成独立副本保存在本地「我的」页面。
        </p>

        <div className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold">专属菜名</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
            />
          </div>

          {recipe.airFryerParams && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-semibold">温度 (°C)</label>
                <input
                  type="number"
                  value={stage1TempC}
                  onChange={(e) => setStage1TempC(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div>
                <label className="font-semibold">一段(分)</label>
                <input
                  type="number"
                  value={stage1Min}
                  onChange={(e) => setStage1Min(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div>
                <label className="font-semibold">二段(分)</label>
                <input
                  type="number"
                  value={stage2Min}
                  onChange={(e) => setStage2Min(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
            </div>
          )}

          <div>
            <label className="font-semibold">个人微调备注（如减盐/多放蒜）</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-kitchen-border px-4 py-2 text-xs font-semibold dark:border-kitchen-darkBorder"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                name,
                stage1TempC: recipe.airFryerParams ? stage1TempC : undefined,
                stage1Min: recipe.airFryerParams ? stage1Min : undefined,
                stage2Min: recipe.airFryerParams ? stage2Min : undefined,
                notes,
              })
            }
            className="rounded-xl bg-kitchen-accent px-5 py-2 text-xs font-bold text-white"
          >
            保存专属版本
          </button>
        </div>
      </div>
    </div>
  );
};
