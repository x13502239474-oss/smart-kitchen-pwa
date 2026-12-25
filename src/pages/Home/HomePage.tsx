import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ChefHat,
  Clock,
  Flame,
  Heart,
  Leaf,
  Moon,
  RefreshCw,
  Refrigerator,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Thermometer,
  Utensils,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { DishVisual } from '../../components/DishVisual';
import { RecipeCard } from '../../components/RecipeCard';
import { CANONICAL_INGREDIENTS } from '../../data/ingredients';
import { QUICK_ACCESS_RECIPE_IDS } from '../../data/recipes';
import { useKitchen } from '../../hooks/useKitchenStore';
import { isExpiringSoon } from '../../services/matching/fridgeMatcher';
import {
  ALL_QUICK_DECISION_FILTERS,
  getDailyRecommendations,
  getMealPeriod,
  pickSmartDecision,
  type QuickDecisionFilter,
} from '../../services/recommendation/engine';
import type { RecommendationResult } from '../../types';

const QUICK_FRIDGE_IDS = ['chicken-wing', 'egg', 'tomato', 'potato', 'chicken-breast', 'beef', 'tofu', 'broccoli'];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    allRecipes,
    fridgeItems,
    customIngredients,
    favorites,
    recentCookedIds,
    cookwareSettings,
    tastePreferences,
    shoppingList,
    toggleFavorite,
    quickToggleFridgeIngredient,
    themeMode,
    setThemeMode,
  } = useKitchen();

  const [selectedFilters, setSelectedFilters] = useState<QuickDecisionFilter[]>([]);
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [recentPickedIds, setRecentPickedIds] = useState<string[]>([]);
  const [decision, setDecision] = useState<RecommendationResult | null>(() =>
    pickSmartDecision({
      recipes: allRecipes,
      fridgeItems,
      customIngredients,
      favorites,
      recentCookedIds,
      cookwareSettings,
      tastePreferences,
    })
  );

  const now = new Date();
  const mealPeriod = getMealPeriod(now);
  const dateDisplay = now.toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  const expiringCount = useMemo(
    () => fridgeItems.filter((item) => isExpiringSoon(item)).length,
    [fridgeItems]
  );

  const dailyRecs = useMemo(
    () =>
      getDailyRecommendations(
        {
          recipes: allRecipes,
          fridgeItems,
          customIngredients,
          favorites,
          recentCookedIds,
          cookwareSettings,
          tastePreferences,
        },
        4
      ),
    [allRecipes, fridgeItems, customIngredients, favorites, recentCookedIds, cookwareSettings, tastePreferences]
  );

  const recentRecipes = useMemo(
    () =>
      recentCookedIds
        .slice(0, 4)
        .map((id) => allRecipes.find((r) => r.id === id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r)),
    [recentCookedIds, allRecipes]
  );

  const quickAccessRecipes = useMemo(
    () =>
      QUICK_ACCESS_RECIPE_IDS.map((id) => allRecipes.find((r) => r.id === id)).filter(
        (r): r is NonNullable<typeof r> => Boolean(r)
      ),
    [allRecipes]
  );

  const quickFridgePresets = useMemo(
    () =>
      QUICK_FRIDGE_IDS.map((id) => CANONICAL_INGREDIENTS.find((c) => c.id === id)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c)
      ),
    []
  );

  const fridgeIdSet = useMemo(() => new Set(fridgeItems.map((i) => i.ingredientId)), [fridgeItems]);
  const uncheckedShoppingCount = useMemo(
    () => shoppingList.filter((i) => !i.checked).length,
    [shoppingList]
  );

  const handleToggleFilter = (filter: QuickDecisionFilter) => {
    const next = selectedFilters.includes(filter)
      ? selectedFilters.filter((f) => f !== filter)
      : [...selectedFilters, filter];
    setSelectedFilters(next);
    const picked = pickSmartDecision(
      {
        recipes: allRecipes,
        fridgeItems,
        customIngredients,
        favorites,
        recentCookedIds,
        cookwareSettings,
        tastePreferences,
        activeFilters: next,
      },
      decision ? [decision.recipe.id] : []
    );
    setDecision(picked);
  };

  const handleDecide = () => {
    const exclude = decision ? [...recentPickedIds, decision.recipe.id].slice(-8) : recentPickedIds;
    const picked = pickSmartDecision(
      {
        recipes: allRecipes,
        fridgeItems,
        customIngredients,
        favorites,
        recentCookedIds,
        cookwareSettings,
        tastePreferences,
        activeFilters: selectedFilters,
      },
      exclude
    );
    if (picked) {
      setRecentPickedIds((prev) => [...prev.slice(-7), picked.recipe.id]);
      setDecision(picked);
    } else {
      setDecision(null);
    }
  };

  const cycleTheme = () => {
    setThemeMode(themeMode === 'dark' ? 'light' : 'dark');
  };

  const visibleFilters = showAllFilters
    ? ALL_QUICK_DECISION_FILTERS
    : ALL_QUICK_DECISION_FILTERS.slice(0, 8);

  return (
    <div className="space-y-6 pb-4">
      {/* Top Bar: Date, Meal Period, Title & Theme */}
      <header className="flex items-start justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-kitchen-muted dark:text-kitchen-darkMuted">
            <span>{dateDisplay}</span>
            <span className="h-1 w-1 rounded-full bg-kitchen-accent" />
            <span className="rounded-full bg-kitchen-accentSoft px-2 py-0.5 font-semibold text-kitchen-accent dark:bg-kitchen-accent/20">
              {mealPeriod.label}时段
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-kitchen-ink dark:text-kitchen-darkInk sm:text-3xl">
            今天吃什么？
          </h1>
          <p className="mt-0.5 text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            {mealPeriod.greeting} · 本地 {allRecipes.length} 道离线菜谱随时可用
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/shopping"
            aria-label="购物清单"
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-kitchen-border bg-kitchen-surface text-kitchen-ink shadow-soft transition hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
          >
            <ShoppingCart className="h-4 w-4" />
            {uncheckedShoppingCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-kitchen-accent px-1 text-[10px] font-bold text-white tabular-nums">
                {uncheckedShoppingCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={cycleTheme}
            aria-label="切换深色或浅色模式"
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-kitchen-border bg-kitchen-surface text-kitchen-ink shadow-soft transition hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
          >
            {themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Module A: One-Click Decide What to Eat */}
      <section className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-card dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-kitchen-accentSoft text-kitchen-accent dark:bg-kitchen-accent/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-kitchen-ink dark:text-kitchen-darkInk">
                智能选菜决策器
              </h2>
              <p className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
                结合冰箱库存、厨具与口味本地计算，避免连续重复
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAllFilters((s) => !s)}
            className="inline-flex items-center gap-1 rounded-full border border-kitchen-border px-3 py-1 text-xs font-medium text-kitchen-muted transition hover:text-kitchen-ink dark:border-kitchen-darkBorder dark:text-kitchen-darkMuted"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showAllFilters ? '收起条件' : `全部 ${ALL_QUICK_DECISION_FILTERS.length} 项筛选`}
          </button>
        </div>

        {/* Filter Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {visibleFilters.map((filter) => {
            const active = selectedFilters.includes(filter);
            return (
              <button
                key={filter}
                type="button"
                onClick={() => handleToggleFilter(filter)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-kitchen-accent text-white shadow-sm'
                    : 'bg-kitchen-surfaceAlt text-kitchen-muted hover:text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkMuted'
                }`}
              >
                {filter}
              </button>
            );
          })}
          {selectedFilters.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedFilters([]);
                const picked = pickSmartDecision({
                  recipes: allRecipes,
                  fridgeItems,
                  customIngredients,
                  favorites,
                  recentCookedIds,
                  cookwareSettings,
                  tastePreferences,
                });
                setDecision(picked);
              }}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-kitchen-accent underline"
            >
              清空条件
            </button>
          )}
        </div>

        {/* Primary Big CTA Button */}
        <button
          type="button"
          onClick={handleDecide}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-kitchen-accent py-3.5 text-base font-bold text-white shadow-md transition hover:bg-kitchen-accentHover active:scale-[0.99]"
        >
          <RefreshCw className="h-5 w-5" />
          帮我决定今天吃什么
        </button>

        {/* Recommended Result Card */}
        {decision ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-kitchen-border bg-kitchen-bg/70 dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg/60 sm:grid sm:grid-cols-12">
            <Link to={`/recipe/${decision.recipe.id}`} className="block sm:col-span-5">
              <DishVisual recipe={decision.recipe} aspect="wide" className="h-full min-h-[180px]" />
            </Link>
            <div className="flex flex-col p-4 sm:col-span-7">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-md bg-kitchen-herbSoft px-2 py-0.5 text-[11px] font-semibold text-kitchen-herb dark:bg-kitchen-herb/20">
                    {decision.reasons[0]}
                  </span>
                  <h3 className="mt-1.5 text-xl font-extrabold text-kitchen-ink dark:text-kitchen-darkInk">
                    {decision.recipe.name}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="收藏此菜谱"
                  onClick={() => toggleFavorite(decision.recipe.id)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-kitchen-border bg-kitchen-surface text-kitchen-muted transition hover:text-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      favorites.includes(decision.recipe.id)
                        ? 'fill-kitchen-accent text-kitchen-accent'
                        : ''
                    }`}
                  />
                </button>
              </div>

              <div className="mt-2.5 grid grid-cols-4 gap-2 rounded-xl bg-kitchen-surface p-2.5 text-center dark:bg-kitchen-darkSurface">
                <div>
                  <div className="text-[10px] text-kitchen-muted dark:text-kitchen-darkMuted">总耗时</div>
                  <div className="text-xs font-bold tabular-nums">{decision.recipe.totalTime}分</div>
                </div>
                <div>
                  <div className="text-[10px] text-kitchen-muted dark:text-kitchen-darkMuted">难度</div>
                  <div className="text-xs font-bold">{decision.recipe.difficulty}</div>
                </div>
                <div>
                  <div className="text-[10px] text-kitchen-muted dark:text-kitchen-darkMuted">估算热量</div>
                  <div className="text-xs font-bold tabular-nums">{decision.recipe.nutrition.calories}</div>
                </div>
                <div>
                  <div className="text-[10px] text-kitchen-muted dark:text-kitchen-darkMuted">估算成本</div>
                  <div className="text-xs font-bold tabular-nums">¥{decision.recipe.estimatedCost}</div>
                </div>
              </div>

              <div className="mt-2.5 space-y-1 text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
                <p>
                  <span className="font-semibold text-kitchen-ink dark:text-kitchen-darkInk">主食材：</span>
                  {decision.recipe.ingredients.map((i) => i.name).join('、')}
                </p>
                <p>
                  <span className="font-semibold text-kitchen-ink dark:text-kitchen-darkInk">所需厨具：</span>
                  {decision.recipe.cookware.join(' / ')}
                  {decision.recipe.airFryerParams
                    ? `（参考 ${decision.recipe.airFryerParams.stage1TempC}°C · ${
                        decision.recipe.airFryerParams.stage1Min + decision.recipe.airFryerParams.stage2Min
                      }分钟）`
                    : ''}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/cook/${decision.recipe.id}`)}
                  className="col-span-1 flex items-center justify-center gap-1 rounded-xl bg-kitchen-accent py-2.5 text-xs font-bold text-white shadow-sm hover:bg-kitchen-accentHover"
                >
                  <ChefHat className="h-3.5 w-3.5" />
                  开始做菜
                </button>
                <button
                  type="button"
                  onClick={handleDecide}
                  className="flex items-center justify-center gap-1 rounded-xl border border-kitchen-border bg-kitchen-surface py-2.5 text-xs font-semibold text-kitchen-ink hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  换一道
                </button>
                <Link
                  to={`/recipe/${decision.recipe.id}`}
                  className="flex items-center justify-center gap-1 rounded-xl border border-kitchen-border bg-kitchen-surface py-2.5 text-xs font-semibold text-kitchen-ink hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  看菜谱
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-kitchen-border p-6 text-center dark:border-kitchen-darkBorder">
            <p className="text-sm font-medium text-kitchen-ink dark:text-kitchen-darkInk">
              当前组合条件较严格，暂未找到完全匹配的菜谱
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedFilters([]);
                handleDecide();
              }}
              className="mt-2 rounded-full bg-kitchen-accentSoft px-4 py-1.5 text-xs font-semibold text-kitchen-accent"
            >
              放宽条件重新推荐
            </button>
          </div>
        )}
      </section>

      {/* Quick Kitchen Tools Strip (4 specialized utilities directly accessible) */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Link
          to="/airfryer-chart"
          className="flex items-center gap-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 shadow-soft transition hover:border-kitchen-accent/50 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-kitchen-accentSoft text-kitchen-accent dark:bg-kitchen-accent/20">
            <Thermometer className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">烤制速查表</div>
            <div className="truncate text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
              86 项一键定时
            </div>
          </div>
        </Link>

        <Link
          to="/seasoning"
          className="flex items-center gap-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 shadow-soft transition hover:border-kitchen-accent/50 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-kitchen-amberSoft text-kitchen-amber dark:bg-kitchen-amber/20">
            <Utensils className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">万能调味工坊</div>
            <div className="truncate text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
              腌料换算 · 32酱汁
            </div>
          </div>
        </Link>

        <Link
          to="/fat-loss"
          className="flex items-center gap-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 shadow-soft transition hover:border-kitchen-herb/50 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-kitchen-herbSoft text-kitchen-herb dark:bg-kitchen-herb/20">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">减脂健康专区</div>
            <div className="truncate text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
              热量与蛋白筛选
            </div>
          </div>
        </Link>

        <Link
          to="/shopping"
          className="flex items-center gap-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 shadow-soft transition hover:border-kitchen-accent/50 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-kitchen-surfaceAlt text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkInk">
            <ShoppingCart className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">买菜清单</div>
            <div className="truncate text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
              {uncheckedShoppingCount > 0 ? `待买 ${uncheckedShoppingCount} 项` : '智能合并食材'}
            </div>
          </div>
        </Link>
      </section>

      {/* Module B: What's in the Fridge */}
      <section className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Refrigerator className="h-5 w-5 text-kitchen-herb" />
            <div>
              <h2 className="text-base font-bold">冰箱里有什么？</h2>
              <p className="text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
                当前已登记 {fridgeItems.length} 种食材 · 点选即时反推可做菜谱
              </p>
            </div>
          </div>
          <Link
            to="/fridge"
            className="inline-flex items-center gap-1 rounded-full bg-kitchen-herbSoft px-3 py-1.5 text-xs font-semibold text-kitchen-herb dark:bg-kitchen-herb/20"
          >
            管理与匹配
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {expiringCount > 0 && (
          <Link
            to="/fridge"
            className="mt-3 flex items-center gap-2 rounded-xl bg-kitchen-amberSoft px-3 py-2 text-xs font-medium text-kitchen-amber dark:bg-kitchen-amber/15"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>有 {expiringCount} 种食材即将到期，推荐优先安排今晚消化</span>
          </Link>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {quickFridgePresets.map((ing) => {
            const hasIt = fridgeIdSet.has(ing.id);
            return (
              <button
                key={ing.id}
                type="button"
                onClick={() => quickToggleFridgeIngredient(ing)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  hasIt
                    ? 'border-kitchen-herb bg-kitchen-herb text-white'
                    : 'border-kitchen-border bg-kitchen-bg text-kitchen-ink hover:border-kitchen-herb dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg dark:text-kitchen-darkInk'
                }`}
              >
                {hasIt ? '✓ ' : '+ '}
                {ing.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Module C: Today's 4 Smart Recommendations */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">今日为你推荐</h2>
            <p className="text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
              按冰箱匹配度、临期食材与当前时段综合排序
            </p>
          </div>
          <Link
            to="/recipes"
            className="inline-flex items-center gap-1 text-xs font-semibold text-kitchen-accent"
          >
            全部 {allRecipes.length} 道 <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {dailyRecs.map((item) => (
            <RecipeCard
              key={item.recipe.id}
              recipe={item.recipe}
              reason={item.reasons.join(' · ')}
              matchPercent={item.matchPercent}
            />
          ))}
        </div>
      </section>

      {/* Module D: Recently Cooked (with one-click Cook Again) */}
      {recentRecipes.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">最近做过</h2>
            <Link to="/profile" className="text-xs font-semibold text-kitchen-accent">
              全部烹饪记录
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {recentRecipes.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
              >
                <Link to={`/recipe/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                    <DishVisual recipe={r} showCookwareBadge={false} className="h-full w-full" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold">{r.name}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-kitchen-muted dark:text-kitchen-darkMuted">
                      <span className="inline-flex items-center gap-0.5 tabular-nums">
                        <Clock className="h-3 w-3" /> {r.totalTime}分
                      </span>
                      <span className="inline-flex items-center gap-0.5 tabular-nums">
                        <Flame className="h-3 w-3 text-kitchen-accent" /> {r.nutrition.calories} kcal
                      </span>
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => navigate(`/cook/${r.id}`)}
                  className="shrink-0 rounded-xl bg-kitchen-accentSoft px-3 py-2 text-xs font-bold text-kitchen-accent hover:bg-kitchen-accent hover:text-white dark:bg-kitchen-accent/20"
                >
                  再做一次
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Module E: Quick Access Classics */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">新手高频快捷菜</h2>
            <p className="text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
              零失误国民家常与空气炸锅爆款，点开即刻上手
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickAccessRecipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} />
          ))}
        </div>
      </section>
    </div>
  );
};
