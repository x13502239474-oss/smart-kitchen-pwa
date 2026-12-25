import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { RecipeCard } from '../../components/RecipeCard';
import { RECIPE_CATEGORIES } from '../../data/recipes';
import { useKitchen } from '../../hooks/useKitchenStore';
import { matchRecipesWithFridge, searchRecipes } from '../../services/matching/fridgeMatcher';
import type { CookwareType, Difficulty, RecipeCategory, SpiceLevel } from '../../types';

type SortOption = 'default' | 'fastest' | 'lowest-cal' | 'easiest' | 'recent' | 'favorite';

const COOKWARE_OPTIONS: CookwareType[] = ['空气炸锅', '电饭煲', '炒锅', '平底锅', '煮锅', '不开火'];
const DIFFICULTY_OPTIONS: Difficulty[] = ['新手友好', '简单', '中等'];
const SPICE_OPTIONS: SpiceLevel[] = ['不辣', '微辣', '中辣', '重辣'];
const FLAVOR_OPTIONS = ['蒜香', '孜然', '黑椒', '酱香', '酸甜', '香辣', '清淡', '奶香', '咸鲜'];

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  新手友好: 0,
  简单: 1,
  中等: 2,
};

export const RecipesPage: React.FC = () => {
  const { allRecipes, fridgeItems, customIngredients, favorites, recentCookedIds } = useKitchen();

  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedGroup, setSelectedGroup] = useState<'全部' | '空气炸锅' | '电饭煲' | '家常快手'>('全部');
  const [selectedCategory, setSelectedCategory] = useState<RecipeCategory | 'all'>('all');
  const [selectedCookware, setSelectedCookware] = useState<CookwareType | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'all'>('all');
  const [selectedSpice, setSelectedSpice] = useState<SpiceLevel | 'all'>('all');
  const [selectedFlavor, setSelectedFlavor] = useState<string>('all');
  const [maxTotalTime, setMaxTotalTime] = useState<number>(0);
  const [maxCalories, setMaxCalories] = useState<number>(0);
  const [onlyFatLoss, setOnlyFatLoss] = useState(false);
  const [onlyFav, setOnlyFav] = useState(false);
  const [onlyCooked, setOnlyCooked] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [showFilters, setShowFilters] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(24);

  const matchMap = useMemo(() => {
    const matches = matchRecipesWithFridge(allRecipes, fridgeItems, customIngredients);
    return new Map(matches.map((m) => [m.recipe.id, m.matchPercent]));
  }, [allRecipes, fridgeItems, customIngredients]);

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const recentIndexMap = useMemo(
    () => new Map(recentCookedIds.map((id, idx) => [id, idx])),
    [recentCookedIds]
  );

  const visibleCategories = useMemo(() => {
    if (selectedGroup === '全部') return RECIPE_CATEGORIES;
    return RECIPE_CATEGORIES.filter((c) => c.group === selectedGroup);
  }, [selectedGroup]);

  const filtered = useMemo(() => {
    const searched = searchRecipes(allRecipes, query, customIngredients);
    const list = searched
      .map((s) => s.recipe)
      .filter((r) => {
        if (selectedGroup !== '全部') {
          const catMeta = RECIPE_CATEGORIES.find((c) => c.id === r.category);
          if (catMeta && catMeta.group !== selectedGroup) return false;
        }
        if (selectedCategory !== 'all' && r.category !== selectedCategory) return false;
        if (selectedCookware !== 'all' && !r.cookware.includes(selectedCookware)) return false;
        if (selectedDifficulty !== 'all' && r.difficulty !== selectedDifficulty) return false;
        if (selectedSpice !== 'all' && r.spiceLevel !== selectedSpice) return false;
        if (selectedFlavor !== 'all' && !r.flavorTags.includes(selectedFlavor)) return false;
        if (maxTotalTime > 0 && r.totalTime > maxTotalTime) return false;
        if (maxCalories > 0 && r.nutrition.calories > maxCalories) return false;
        if (onlyFatLoss && !r.tags.includes('减脂') && r.nutrition.calories > 380) return false;
        if (onlyFav && !favSet.has(r.id)) return false;
        if (onlyCooked && !recentIndexMap.has(r.id)) return false;
        return true;
      });

    if (sortBy === 'fastest') {
      return [...list].sort((a, b) => a.totalTime - b.totalTime);
    }
    if (sortBy === 'lowest-cal') {
      return [...list].sort((a, b) => a.nutrition.calories - b.nutrition.calories);
    }
    if (sortBy === 'easiest') {
      return [...list].sort(
        (a, b) => DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty] || a.totalTime - b.totalTime
      );
    }
    if (sortBy === 'recent') {
      return [...list].sort((a, b) => {
        const ra = recentIndexMap.get(a.id) ?? 9999;
        const rb = recentIndexMap.get(b.id) ?? 9999;
        return ra - rb;
      });
    }
    if (sortBy === 'favorite') {
      return [...list].sort((a, b) => Number(favSet.has(b.id)) - Number(favSet.has(a.id)));
    }
    if (!query.trim()) {
      return [...list].sort(
        (a, b) => (matchMap.get(b.id) ?? 0) - (matchMap.get(a.id) ?? 0)
      );
    }
    return list;
  }, [
    allRecipes,
    query,
    customIngredients,
    selectedGroup,
    selectedCategory,
    selectedCookware,
    selectedDifficulty,
    selectedSpice,
    selectedFlavor,
    maxTotalTime,
    maxCalories,
    onlyFatLoss,
    onlyFav,
    onlyCooked,
    sortBy,
    favSet,
    recentIndexMap,
    matchMap,
  ]);

  const activeFilterCount = [
    selectedCookware !== 'all',
    selectedDifficulty !== 'all',
    selectedSpice !== 'all',
    selectedFlavor !== 'all',
    maxTotalTime > 0,
    maxCalories > 0,
    onlyFatLoss,
    onlyFav,
    onlyCooked,
  ].filter(Boolean).length;

  const resetAllFilters = () => {
    setQuery('');
    setSelectedGroup('全部');
    setSelectedCategory('all');
    setSelectedCookware('all');
    setSelectedDifficulty('all');
    setSelectedSpice('all');
    setSelectedFlavor('all');
    setMaxTotalTime(0);
    setMaxCalories(0);
    setOnlyFatLoss(false);
    setOnlyFav(false);
    setOnlyCooked(false);
    setSortBy('default');
    setVisibleLimit(24);
  };

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center justify-between gap-2 pt-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">菜谱库</h1>
          <p className="text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            内置 {allRecipes.length} 道完整结构化菜谱 · 支持多食材、厨具与耗时组合检索
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl border border-kitchen-border bg-kitchen-surface p-1 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <button
            type="button"
            aria-label="图片浏览"
            onClick={() => setViewMode('grid')}
            className={`rounded-lg p-1.5 transition ${
              viewMode === 'grid'
                ? 'bg-kitchen-accent text-white'
                : 'text-kitchen-muted hover:text-kitchen-ink'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="紧凑列表"
            onClick={() => setViewMode('list')}
            className={`rounded-lg p-1.5 transition ${
              viewMode === 'list'
                ? 'bg-kitchen-accent text-white'
                : 'text-kitchen-muted hover:text-kitchen-ink'
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-kitchen-muted" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleLimit(24);
          }}
          placeholder="搜索菜名、食材或条件，如「鸡翅」「土豆 鸡蛋」「空气炸锅 15分钟」"
          className="w-full rounded-2xl border border-kitchen-border bg-kitchen-surface py-3 pl-10 pr-10 text-sm text-kitchen-ink shadow-soft placeholder:text-kitchen-muted focus:border-kitchen-accent focus:outline-none dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
        />
        {query && (
          <button
            type="button"
            aria-label="清除搜索"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-kitchen-muted hover:bg-kitchen-surfaceAlt"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Group Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        {(['全部', '空气炸锅', '电饭煲', '家常快手'] as const).map((group) => (
          <button
            key={group}
            type="button"
            onClick={() => {
              setSelectedGroup(group);
              setSelectedCategory('all');
              setVisibleLimit(24);
            }}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              selectedGroup === group
                ? 'bg-kitchen-ink text-white dark:bg-kitchen-accent'
                : 'bg-kitchen-surface text-kitchen-muted border border-kitchen-border dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkMuted'
            }`}
          >
            {group}
          </button>
        ))}
      </div>

      {/* Sub-Category Horizontal Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all');
            setVisibleLimit(24);
          }}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
            selectedCategory === 'all'
              ? 'bg-kitchen-accent text-white'
              : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkMuted'
          }`}
        >
          全部分类
        </button>
        {visibleCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.id);
              setVisibleLimit(24);
            }}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
              selectedCategory === cat.id
                ? 'bg-kitchen-accent text-white'
                : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkMuted'
            }`}
          >
            {cat.shortName}
          </button>
        ))}
      </div>

      {/* Sort & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              showFilters || activeFilterCount > 0
                ? 'border-kitchen-accent bg-kitchen-accentSoft text-kitchen-accent dark:bg-kitchen-accent/20'
                : 'border-kitchen-border bg-kitchen-surface text-kitchen-ink dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            精准筛选{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>

          <select
            aria-label="排序方式"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-xl border border-kitchen-border bg-kitchen-surface px-3 py-1.5 text-xs font-semibold text-kitchen-ink focus:border-kitchen-accent focus:outline-none dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
          >
            <option value="default">默认推荐</option>
            <option value="fastest">耗时最短</option>
            <option value="lowest-cal">热量最低</option>
            <option value="easiest">难度最低</option>
            <option value="recent">最近制作</option>
            <option value="favorite">收藏优先</option>
          </select>
        </div>

        <span className="text-xs font-medium text-kitchen-muted tabular-nums dark:text-kitchen-darkMuted">
          共 {filtered.length} 道菜谱
        </span>
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <div className="space-y-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-[11px] font-semibold text-kitchen-muted">厨具</label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(['all', ...COOKWARE_OPTIONS] as const).map((cw) => (
                  <button
                    key={cw}
                    type="button"
                    onClick={() => setSelectedCookware(cw)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                      selectedCookware === cw
                        ? 'bg-kitchen-accent text-white'
                        : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                    }`}
                  >
                    {cw === 'all' ? '不限' : cw}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-kitchen-muted">难度与辣度</label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(['all', ...DIFFICULTY_OPTIONS] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDifficulty(d)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                      selectedDifficulty === d
                        ? 'bg-kitchen-accent text-white'
                        : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                    }`}
                  >
                    {d === 'all' ? '全难度' : d}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {(['all', ...SPICE_OPTIONS] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSelectedSpice(sp)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                      selectedSpice === sp
                        ? 'bg-kitchen-accent text-white'
                        : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                    }`}
                  >
                    {sp === 'all' ? '全辣度' : sp}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-kitchen-muted">总耗时与热量上限</label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[0, 15, 25, 40].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMaxTotalTime(m)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums ${
                      maxTotalTime === m
                        ? 'bg-kitchen-accent text-white'
                        : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                    }`}
                  >
                    {m === 0 ? '不限时' : `≤${m}分`}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {[0, 300, 450, 600].map((cal) => (
                  <button
                    key={cal}
                    type="button"
                    onClick={() => setMaxCalories(cal)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium tabular-nums ${
                      maxCalories === cal
                        ? 'bg-kitchen-herb text-white'
                        : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                    }`}
                  >
                    {cal === 0 ? '不限热量' : `≤${cal} kcal`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-kitchen-muted">口味标签</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {['all', ...FLAVOR_OPTIONS].map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setSelectedFlavor(fl)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    selectedFlavor === fl
                      ? 'bg-kitchen-accent text-white'
                      : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                  }`}
                >
                  {fl === 'all' ? '全部口味' : fl}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-kitchen-border pt-3 dark:border-kitchen-darkBorder">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOnlyFatLoss((v) => !v)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  onlyFatLoss ? 'bg-kitchen-herb text-white' : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                }`}
              >
                仅看减脂
              </button>
              <button
                type="button"
                onClick={() => setOnlyFav((v) => !v)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  onlyFav ? 'bg-kitchen-accent text-white' : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                }`}
              >
                仅看收藏
              </button>
              <button
                type="button"
                onClick={() => setOnlyCooked((v) => !v)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  onlyCooked ? 'bg-kitchen-ink text-white dark:bg-kitchen-accent' : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                }`}
              >
                仅看做过
              </button>
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-semibold text-kitchen-accent hover:underline"
            >
              重置全部筛选
            </button>
          </div>
        </div>
      )}

      {/* Results Grid / Compact List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-10 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <p className="text-base font-bold">没有找到符合条件的菜谱</p>
          <p className="mt-1 text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            试试减少筛选条件，或输入单个食材关键词如「鸡翅」「番茄」「土豆」
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 rounded-full bg-kitchen-accent px-5 py-2 text-xs font-bold text-white"
          >
            重置筛选查看全部 {allRecipes.length} 道菜
          </button>
        </div>
      ) : (
        <>
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3'
                : 'space-y-2.5'
            }
          >
            {filtered.slice(0, visibleLimit).map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                compact={viewMode === 'list'}
                matchPercent={matchMap.get(recipe.id)}
              />
            ))}
          </div>

          {visibleLimit < filtered.length && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 24)}
                className="rounded-full border border-kitchen-border bg-kitchen-surface px-6 py-2.5 text-xs font-bold text-kitchen-ink shadow-soft hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
              >
                加载更多（还有 {filtered.length - visibleLimit} 道）
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
