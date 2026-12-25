import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ClipboardCopy,
  Plus,
  Refrigerator,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { INGREDIENT_CATEGORIES, resolveIngredientId } from '../../data/ingredients';
import { useKitchen } from '../../hooks/useKitchenStore';
import type { IngredientCategory } from '../../types';

export const ShoppingPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    shoppingList,
    customIngredients,
    addToShoppingList,
    toggleShoppingItem,
    updateShoppingAmount,
    removeShoppingItem,
    clearCheckedShopping,
    moveCheckedShoppingToFridge,
  } = useKitchen();

  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState<number>(300);
  const [newUnit, setNewUnit] = useState('g');
  const [newCategory, setNewCategory] = useState<IngredientCategory>('蔬菜');
  const [toast, setToast] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<IngredientCategory, typeof shoppingList>();
    for (const cat of INGREDIENT_CATEGORIES) {
      const items = shoppingList.filter((i) => i.category === cat);
      if (items.length > 0) map.set(cat, items);
    }
    return map;
  }, [shoppingList]);

  const checkedCount = shoppingList.filter((i) => i.checked).length;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const resolved = resolveIngredientId(newName.trim(), customIngredients) ?? `manual-${newName.trim()}`;
    addToShoppingList([
      {
        ingredientId: resolved,
        name: newName.trim(),
        category: newCategory,
        amount: Math.max(0.5, newAmount),
        unit: newUnit,
        fromRecipeNames: ['手动添加'],
      },
    ]);
    setNewName('');
    showToast('已合并加入购物清单');
  };

  const handleCopyList = async () => {
    const lines: string[] = ['【食刻厨房 · 买菜清单】'];
    for (const [cat, items] of grouped.entries()) {
      const pending = items.filter((i) => !i.checked);
      if (pending.length === 0) continue;
      lines.push(`\n${cat}：`);
      pending.forEach((item) => {
        lines.push(`- ${item.name} ${item.amount}${item.unit}`);
      });
    }
    if (lines.length === 1) {
      showToast('没有未购买的清单项目可复制');
      return;
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('已复制待买清单到剪贴板，可直接发微信');
    } catch {
      showToast('当前环境不支持自动剪贴板，请手动截图或核对');
    }
  };

  const handleMoveToFridge = () => {
    const moved = moveCheckedShoppingToFridge();
    if (moved > 0) {
      showToast(`已将 ${moved} 项已买食材自动入库到虚拟冰箱！`);
    }
  };

  return (
    <div className="space-y-5 pb-4">
      {toast && (
        <div className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl bg-kitchen-ink px-4 py-3 text-center text-xs font-semibold text-white shadow-elevated dark:bg-kitchen-accent">
          {toast}
        </div>
      )}

      <header className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="返回"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-kitchen-border bg-kitchen-surface dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="flex items-center gap-1.5 text-xl font-extrabold">
              <ShoppingCart className="h-5 w-5 text-kitchen-accent" />
              智能买菜清单
            </h1>
            <p className="text-xs text-kitchen-muted">
              自动合并相同食材与数量 · 买完一键入库到冰箱
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyList}
          className="inline-flex items-center gap-1 rounded-full border border-kitchen-border bg-kitchen-surface px-3.5 py-1.5 text-xs font-bold shadow-soft hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <ClipboardCopy className="h-3.5 w-3.5" />
          一键复制清单
        </button>
      </header>

      {/* Manual Add Form */}
      <form
        onSubmit={handleManualAdd}
        className="grid grid-cols-1 gap-2.5 rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface sm:grid-cols-12"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="手动添加食材，如：土豆、鸡翅、生抽"
          className="rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm sm:col-span-4 dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
        />
        <div className="flex gap-2 sm:col-span-4">
          <input
            type="number"
            min={0.5}
            step="any"
            value={newAmount}
            onChange={(e) => setNewAmount(Math.max(0.5, Number(e.target.value) || 0.5))}
            className="w-20 rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-2 text-center text-sm font-bold tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
          />
          <select
            aria-label="单位"
            value={newUnit}
            onChange={(e) => setNewUnit(e.target.value)}
            className="rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-2 text-xs font-semibold dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
          >
            <option value="g">g</option>
            <option value="ml">ml</option>
            <option value="个">个</option>
            <option value="根">根</option>
            <option value="把">把</option>
            <option value="份">份</option>
          </select>
          <select
            aria-label="食材类别"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as IngredientCategory)}
            className="flex-1 rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-2 text-xs font-semibold dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
          >
            {INGREDIENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-kitchen-accent py-2 text-xs font-bold text-white sm:col-span-4"
        >
          <Plus className="h-4 w-4" />
          添加到购物清单
        </button>
      </form>

      {/* Checked Action Bar */}
      {checkedCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-kitchen-herbSoft p-3.5 dark:bg-kitchen-herb/15">
          <span className="text-xs font-bold text-kitchen-herb">
            已勾选 {checkedCount} 项已购买食材
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleMoveToFridge}
              className="inline-flex items-center gap-1 rounded-xl bg-kitchen-herb px-3.5 py-1.5 text-xs font-bold text-white"
            >
              <Refrigerator className="h-3.5 w-3.5" />
              批量入库到冰箱
            </button>
            <button
              type="button"
              onClick={clearCheckedShopping}
              className="rounded-xl border border-kitchen-herb/40 px-3 py-1.5 text-xs font-semibold text-kitchen-herb"
            >
              清空已买项
            </button>
          </div>
        </div>
      )}

      {/* Grouped Shopping Items */}
      {shoppingList.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-10 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <ShoppingCart className="mx-auto h-10 w-10 text-kitchen-muted/40" />
          <p className="mt-2 text-sm font-bold">购物清单还是空的</p>
          <p className="mt-1 text-xs text-kitchen-muted">
            在任意菜谱详情页点击「加购物清单」或在冰箱匹配中点「缺啥加进清单」，相同食材会自动累加合并
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {Array.from(grouped.entries()).map(([cat, items]) => (
            <section
              key={cat}
              className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
            >
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-kitchen-muted">
                {cat}（{items.length}）
              </h2>
              <ul className="mt-2 divide-y divide-kitchen-border/60 dark:divide-kitchen-darkBorder/60">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleShoppingItem(item.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          item.checked
                            ? 'border-kitchen-herb bg-kitchen-herb text-white'
                            : 'border-kitchen-border dark:border-kitchen-darkBorder'
                        }`}
                      >
                        {item.checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`truncate text-sm font-bold ${
                            item.checked ? 'line-through opacity-50' : ''
                          }`}
                        >
                          {item.name}
                        </div>
                        <div className="truncate text-[10px] text-kitchen-muted">
                          来源：{item.fromRecipeNames.join('、')}
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <input
                        type="number"
                        aria-label={`${item.name} 数量`}
                        min={0.5}
                        step="any"
                        value={item.amount}
                        onChange={(e) => updateShoppingAmount(item.id, Number(e.target.value) || 0.5)}
                        className="w-16 rounded-lg border border-kitchen-border bg-kitchen-bg px-2 py-1 text-center text-xs font-bold tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                      />
                      <span className="w-6 text-xs font-semibold text-kitchen-muted">{item.unit}</span>
                      <button
                        type="button"
                        aria-label={`删除 ${item.name}`}
                        onClick={() => removeShoppingItem(item.id)}
                        className="rounded-lg p-1.5 text-kitchen-muted hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
