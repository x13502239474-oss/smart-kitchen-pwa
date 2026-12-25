import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  Refrigerator,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DishVisual } from '../../components/DishVisual';
import { INGREDIENT_CATEGORIES, getCanonicalIngredient } from '../../data/ingredients';
import { useKitchen } from '../../hooks/useKitchenStore';
import { todayIso } from '../../services/database/storage';
import { getDaysUntilExpiry, matchRecipesWithFridge } from '../../services/matching/fridgeMatcher';
import type { FridgeItem, IngredientCategory, MatchTier, StorageType } from '../../types';

const TIER_META: { id: MatchTier; label: string; desc: string; badgeClass: string }[] = [
  {
    id: 'ready',
    label: '现有食材可以直接做',
    desc: '必需食材已全部在冰箱中，马上就能开火',
    badgeClass: 'bg-kitchen-herb text-white',
  },
  {
    id: 'missing-1',
    label: '只差 1 种食材',
    desc: '顺路买 1 样或点右侧一键加入买菜清单',
    badgeClass: 'bg-kitchen-accent text-white',
  },
  {
    id: 'missing-2',
    label: '缺少 2 种食材',
    desc: '补充 2 样常见食材即可解锁更多菜式',
    badgeClass: 'bg-kitchen-amber text-white',
  },
  {
    id: 'replaceable',
    label: '可以替换食材制作',
    desc: '虽缺原配方某项，但可用现有或相近食材替代',
    badgeClass: 'bg-kitchen-ink text-white dark:bg-kitchen-accent',
  },
];

export const FridgePage: React.FC = () => {
  const {
    allRecipes,
    fridgeItems,
    allCanonicalIngredients,
    customIngredients,
    quickToggleFridgeIngredient,
    upsertFridgeItem,
    removeFridgeItem,
    addCustomIngredient,
    addToShoppingList,
  } = useKitchen();

  const [activeTab, setActiveTab] = useState<'match' | 'inventory'>('match');
  const [selectedTier, setSelectedTier] = useState<MatchTier>('ready');
  const [selectedIngCat, setSelectedIngCat] = useState<IngredientCategory>('肉类');
  const [customName, setCustomName] = useState('');
  const [customUnit, setCustomUnit] = useState('g');
  const [editingItem, setEditingItem] = useState<FridgeItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const fridgeIdSet = useMemo(() => new Set(fridgeItems.map((f) => f.ingredientId)), [fridgeItems]);

  const matchResults = useMemo(
    () => matchRecipesWithFridge(allRecipes, fridgeItems, customIngredients),
    [allRecipes, fridgeItems, customIngredients]
  );

  const groupedMatches = useMemo(() => {
    const map: Record<MatchTier, typeof matchResults> = {
      ready: [],
      'missing-1': [],
      'missing-2': [],
      replaceable: [],
    };
    for (const r of matchResults) {
      map[r.tier].push(r);
    }
    return map;
  }, [matchResults]);

  const expiringItems = useMemo(
    () =>
      fridgeItems
        .map((item) => ({ item, daysLeft: getDaysUntilExpiry(item) }))
        .filter((x) => x.daysLeft <= 2)
        .sort((a, b) => a.daysLeft - b.daysLeft),
    [fridgeItems]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const created = addCustomIngredient(customName.trim(), selectedIngCat, customUnit);
    quickToggleFridgeIngredient(created);
    setCustomName('');
    showToast(`已新增自定义食材「${created.name}」并放入冰箱`);
  };

  const handleAddMissingToCart = (missingNames: string[], recipeName: string) => {
    const payload = missingNames.map((name) => {
      const canonical = allCanonicalIngredients.find(
        (c) => c.name === name || c.aliases.includes(name)
      );
      return {
        ingredientId: canonical?.id ?? `raw-${name}`,
        name,
        category: canonical?.category ?? '蔬菜',
        amount: canonical?.defaultAmount ?? 1,
        unit: canonical?.defaultUnit ?? '份',
        fromRecipeNames: [recipeName],
      };
    });
    addToShoppingList(payload);
    showToast(`已将 ${missingNames.join('、')} 加入购物清单`);
  };

  return (
    <div className="space-y-5 pb-4">
      {toast && (
        <div className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl bg-kitchen-ink px-4 py-3 text-center text-xs font-semibold text-white shadow-elevated dark:bg-kitchen-accent">
          {toast}
        </div>
      )}

      <header className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Refrigerator className="h-6 w-6 text-kitchen-herb" />
            虚拟冰箱 & 反向匹配
          </h1>
          <p className="text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            已勾选 {fridgeItems.length} 种食材 · 可直接制作 {groupedMatches.ready.length} 道菜
          </p>
        </div>

        <div className="flex rounded-2xl border border-kitchen-border bg-kitchen-surface p-1 text-xs font-bold dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <button
            type="button"
            onClick={() => setActiveTab('match')}
            className={`rounded-xl px-3.5 py-1.5 transition ${
              activeTab === 'match' ? 'bg-kitchen-accent text-white' : 'text-kitchen-muted'
            }`}
          >
            食材反推菜谱
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`rounded-xl px-3.5 py-1.5 transition ${
              activeTab === 'inventory' ? 'bg-kitchen-herb text-white' : 'text-kitchen-muted'
            }`}
          >
            冰箱库存 ({fridgeItems.length})
          </button>
        </div>
      </header>

      {/* Expiring Soon Alert Strip */}
      {expiringItems.length > 0 && (
        <div className="rounded-2xl border border-kitchen-amber/40 bg-kitchen-amberSoft/80 p-3.5 dark:bg-kitchen-amber/15">
          <div className="flex items-center gap-1.5 text-xs font-bold text-kitchen-amber">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            临期提醒：以下 {expiringItems.length} 种食材建议尽快消耗
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {expiringItems.map(({ item, daysLeft }) => (
              <span
                key={item.id}
                className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-kitchen-ink dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk"
              >
                {item.name} ·{' '}
                <span className={daysLeft <= 0 ? 'text-red-600' : 'text-kitchen-amber'}>
                  {daysLeft <= 0 ? '已到期请检查' : `剩余 ${daysLeft} 天`}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quick Ingredient Selector Drawer (always handy at top) */}
      <section className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold">勾选家里现有的食材（点一下即刻更新匹配）</h2>
          <span className="text-[11px] text-kitchen-muted">支持别名自动识别</span>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {INGREDIENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedIngCat(cat)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                selectedIngCat === cat
                  ? 'bg-kitchen-ink text-white dark:bg-kitchen-accent'
                  : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {allCanonicalIngredients
            .filter((i) => i.category === selectedIngCat)
            .map((ing) => {
              const selected = fridgeIdSet.has(ing.id);
              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => quickToggleFridgeIngredient(ing)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? 'border-kitchen-herb bg-kitchen-herb text-white shadow-sm'
                      : 'border-kitchen-border bg-kitchen-bg text-kitchen-ink hover:border-kitchen-herb dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg dark:text-kitchen-darkInk'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {ing.name}
                </button>
              );
            })}
        </div>

        {/* Custom Ingredient Quick Add */}
        <form onSubmit={handleAddCustom} className="mt-3 flex flex-wrap gap-2 border-t border-kitchen-border pt-3 dark:border-kitchen-darkBorder">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder={`在「${selectedIngCat}」自定义新增食材...`}
            className="min-w-[180px] flex-1 rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-xs dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
          />
          <select
            aria-label="默认单位"
            value={customUnit}
            onChange={(e) => setCustomUnit(e.target.value)}
            className="rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-2 text-xs dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
          >
            <option value="g">克 (g)</option>
            <option value="个">个</option>
            <option value="根">根</option>
            <option value="ml">毫升 (ml)</option>
            <option value="份">份</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-kitchen-ink px-3.5 py-2 text-xs font-bold text-white dark:bg-kitchen-accent"
          >
            <Plus className="h-3.5 w-3.5" />
            添加
          </button>
        </form>
      </section>

      {activeTab === 'match' ? (
        <section className="space-y-4">
          {/* 4-Tier Selector */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TIER_META.map((tier) => {
              const count = groupedMatches[tier.id].length;
              const active = selectedTier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTier(tier.id)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    active
                      ? 'border-kitchen-accent bg-kitchen-surface shadow-card dark:bg-kitchen-darkSurface'
                      : 'border-kitchen-border bg-kitchen-surface/60 opacity-80 hover:opacity-100 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${tier.badgeClass}`}>
                      {count} 道
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs font-extrabold">{tier.label}</div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            {TIER_META.find((t) => t.id === selectedTier)?.desc}
          </p>

          {/* Match List */}
          {groupedMatches[selectedTier].length === 0 ? (
            <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-8 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
              <p className="text-sm font-bold">该分类下暂无匹配菜谱</p>
              <p className="mt-1 text-xs text-kitchen-muted">
                在上方多勾选几种常见肉菜或基础调料（生抽、蒜、油）即可解锁大量可做菜谱
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {groupedMatches[selectedTier].slice(0, 30).map((m) => (
                <div
                  key={m.recipe.id}
                  className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
                >
                  <div className="flex gap-3.5">
                    <Link
                      to={`/recipe/${m.recipe.id}`}
                      className="h-24 w-28 shrink-0 overflow-hidden rounded-xl"
                    >
                      <DishVisual recipe={m.recipe} showCookwareBadge={false} className="h-full w-full" />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/recipe/${m.recipe.id}`}
                          className="truncate text-base font-extrabold hover:text-kitchen-accent"
                        >
                          {m.recipe.name}
                        </Link>
                        <span className="shrink-0 rounded-full bg-kitchen-herbSoft px-2.5 py-0.5 text-xs font-extrabold text-kitchen-herb tabular-nums dark:bg-kitchen-herb/20">
                          匹配 {m.matchPercent}%
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-kitchen-muted">
                        <span className="rounded bg-kitchen-surfaceAlt px-1.5 py-0.5 font-semibold text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkInk">
                          {m.recipe.cookware[0]}
                        </span>
                        <span className="inline-flex items-center gap-0.5 tabular-nums">
                          <Clock className="h-3 w-3" /> {m.recipe.totalTime} 分钟
                        </span>
                        {m.expiringMatched.length > 0 && (
                          <span className="rounded-full bg-kitchen-amberSoft px-2 py-0.5 font-semibold text-kitchen-amber">
                            消耗临期：{m.expiringMatched.join('、')}
                          </span>
                        )}
                      </div>

                      <div className="mt-2 space-y-1 text-xs">
                        {m.availableRequired.length > 0 && (
                          <p className="text-kitchen-herb">
                            <span className="font-bold">已有：</span>
                            {m.availableRequired.join('、')}
                          </p>
                        )}
                        {m.missingRequired.length > 0 && (
                          <p className="text-kitchen-accent">
                            <span className="font-bold">缺少：</span>
                            {m.missingRequired.join('、')}
                          </p>
                        )}
                        {m.replaceableDetails.length > 0 && (
                          <p className="text-kitchen-ink/85 dark:text-kitchen-darkInk/85">
                            <span className="font-bold">可替换方案：</span>
                            {m.replaceableDetails
                              .map(
                                (d) =>
                                  `${d.missing} → 用${d.substitute}${d.inFridge ? '（冰箱已有）' : ''}`
                              )
                              .join('；')}
                          </p>
                        )}
                        {m.alternativeRecipeHint && (
                          <p className="text-kitchen-muted">
                            同主料替代菜谱：
                            <Link
                              to={`/recipe/${m.alternativeRecipeHint.id}`}
                              className="font-bold text-kitchen-accent underline"
                            >
                              {m.alternativeRecipeHint.name}
                            </Link>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-kitchen-border/70 pt-2.5 dark:border-kitchen-darkBorder/70">
                    {m.missingRequired.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleAddMissingToCart(m.missingRequired, m.recipe.name)}
                        className="inline-flex items-center gap-1 rounded-xl border border-kitchen-border px-3 py-1.5 text-xs font-semibold hover:border-kitchen-accent dark:border-kitchen-darkBorder"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        缺啥加进清单
                      </button>
                    )}
                    <Link
                      to={`/recipe/${m.recipe.id}`}
                      className="rounded-xl bg-kitchen-surfaceAlt px-3.5 py-1.5 text-xs font-bold text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkInk"
                    >
                      查看菜谱
                    </Link>
                    <Link
                      to={`/cook/${m.recipe.id}`}
                      className="rounded-xl bg-kitchen-accent px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      开始做菜
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        /* Detailed Inventory Manager */
        <section className="space-y-3">
          {fridgeItems.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-8 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
              <p className="text-sm font-bold">冰箱还是空的</p>
              <p className="mt-1 text-xs text-kitchen-muted">在上方点选任意常见食材即可快速入库</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {fridgeItems.map((item) => {
                const daysLeft = getDaysUntilExpiry(item);
                const canonical = getCanonicalIngredient(item.ingredientId);
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold">{item.name}</span>
                        <span className="rounded-md bg-kitchen-surfaceAlt px-1.5 py-0.5 text-[10px] font-semibold text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt">
                          {item.storage}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            daysLeft <= 0
                              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                              : daysLeft <= 2
                                ? 'bg-kitchen-amberSoft text-kitchen-amber'
                                : 'bg-kitchen-herbSoft text-kitchen-herb dark:bg-kitchen-herb/20'
                          }`}
                        >
                          {daysLeft <= 0 ? '已过期' : `余 ${daysLeft} 天`}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-kitchen-muted tabular-nums">
                        剩余 <strong className="text-kitchen-ink dark:text-kitchen-darkInk">{item.quantity} {item.unit}</strong> · 购于 {item.purchaseDate} · 保质期约 {item.shelfLifeDays} 天
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const addQty = canonical?.defaultAmount ?? (item.unit === 'g' ? 200 : 2);
                          upsertFridgeItem({
                            ...item,
                            quantity: Math.round((item.quantity + addQty) * 10) / 10,
                            purchaseDate: todayIso(),
                          });
                          showToast(`已一键补充 ${item.name} +${addQty}${item.unit}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-kitchen-herbSoft px-2.5 py-1.5 text-xs font-bold text-kitchen-herb dark:bg-kitchen-herb/20"
                      >
                        <RefreshCw className="h-3 w-3" />
                        补货
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="rounded-xl border border-kitchen-border px-2.5 py-1.5 text-xs font-semibold dark:border-kitchen-darkBorder"
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        aria-label={`删除 ${item.name}`}
                        onClick={() => removeFridgeItem(item.id)}
                        className="rounded-xl p-1.5 text-kitchen-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Edit Inventory Item Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-kitchen-surface p-5 shadow-elevated dark:bg-kitchen-darkSurface">
            <h3 className="flex items-center gap-2 text-base font-extrabold">
              <CheckCircle2 className="h-5 w-5 text-kitchen-herb" />
              编辑库存：{editingItem.name}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-semibold">剩余数量</label>
                <input
                  type="number"
                  min={0.5}
                  step="any"
                  value={editingItem.quantity}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, quantity: Math.max(0.5, Number(e.target.value) || 0.5) })
                  }
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div>
                <label className="font-semibold">单位</label>
                <input
                  type="text"
                  value={editingItem.unit}
                  onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div>
                <label className="font-semibold">购买日期</label>
                <input
                  type="date"
                  value={editingItem.purchaseDate}
                  onChange={(e) => setEditingItem({ ...editingItem, purchaseDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div>
                <label className="font-semibold">预计保质期（天）</label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={editingItem.shelfLifeDays}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, shelfLifeDays: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div className="col-span-2">
                <label className="font-semibold">存放方式</label>
                <div className="mt-1.5 flex gap-2">
                  {(['冷藏', '冷冻', '常温'] as StorageType[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEditingItem({ ...editingItem, storage: st })}
                      className={`flex-1 rounded-xl py-2 text-xs font-bold ${
                        editingItem.storage === st
                          ? 'bg-kitchen-herb text-white'
                          : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-kitchen-border px-4 py-2 text-xs font-semibold dark:border-kitchen-darkBorder"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  upsertFridgeItem(editingItem);
                  setEditingItem(null);
                  showToast('已更新冰箱库存');
                }}
                className="rounded-xl bg-kitchen-herb px-5 py-2 text-xs font-bold text-white"
              >
                保存修改
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
