import React, { useMemo, useState } from 'react';
import { ArrowLeft, Info, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RecipeCard } from '../../components/RecipeCard';
import { useKitchen } from '../../hooks/useKitchenStore';

type CalRange = 'all' | 'under300' | '300to500' | '500to700' | 'custom';

const QUICK_TAGS = ['高蛋白', '低油', '低热量', '一人食', '晚餐快手', '健身餐', '饱腹感强'];

export const FatLossPage: React.FC = () => {
  const navigate = useNavigate();
  const { allRecipes } = useKitchen();

  const [calRange, setCalRange] = useState<CalRange>('all');
  const [customMaxCal, setCustomMaxCal] = useState<number>(400);
  const [minProtein, setMinProtein] = useState<number>(0);
  const [selectedTag, setSelectedTag] = useState<string>('全部');

  const filtered = useMemo(() => {
    return allRecipes
      .filter((r) => {
        const cal = r.nutrition.calories;
        if (calRange === 'under300' && cal > 300) return false;
        if (calRange === '300to500' && (cal < 300 || cal > 500)) return false;
        if (calRange === '500to700' && (cal < 500 || cal > 700)) return false;
        if (calRange === 'custom' && cal > customMaxCal) return false;
        if (minProtein > 0 && r.nutrition.protein < minProtein) return false;
        if (selectedTag === '低热量' && cal > 320) return false;
        if (selectedTag !== '全部' && selectedTag !== '低热量') {
          if (selectedTag === '高蛋白' && r.nutrition.protein < 22 && !r.tags.includes('高蛋白')) {
            return false;
          } else if (selectedTag === '低油' && r.nutrition.fat > 12 && !r.tags.includes('低油')) {
            return false;
          } else if (selectedTag !== '高蛋白' && selectedTag !== '低油' && !r.tags.includes(selectedTag)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.nutrition.protein - a.nutrition.protein || a.nutrition.calories - b.nutrition.calories);
  }, [allRecipes, calRange, customMaxCal, minProtein, selectedTag]);

  return (
    <div className="space-y-4 pb-4">
      <header className="flex items-center gap-3 pt-1">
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
            <Leaf className="h-5 w-5 text-kitchen-herb" />
            减脂与健康饮食专区
          </h1>
          <p className="text-xs text-kitchen-muted">
            按每份估算热量与蛋白质含量精准筛选 · 每道菜均附低油与营养搭配建议
          </p>
        </div>
      </header>

      <div className="flex items-start gap-2.5 rounded-2xl border border-kitchen-herb/30 bg-kitchen-herbSoft/75 p-3.5 text-xs dark:bg-kitchen-herb/15">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-kitchen-herb" />
        <p className="leading-relaxed text-kitchen-ink/90 dark:text-kitchen-darkInk/90">
          <strong>科学减脂提醒：</strong>低热量不等于营养均衡，切勿采取极端节食。建议每餐兼顾优质蛋白质、复合碳水与足量蔬菜，所有热量数值均为每份估算参考值。
        </p>
      </div>

      {/* Filters Card */}
      <section className="space-y-3 rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <div>
          <div className="text-xs font-bold text-kitchen-muted">主题快捷标签</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['全部', ...QUICK_TAGS].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedTag === tag
                    ? 'bg-kitchen-herb text-white'
                    : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-kitchen-border pt-3 dark:border-kitchen-darkBorder sm:grid-cols-2">
          <div>
            <div className="text-xs font-bold text-kitchen-muted">每份估算热量区间</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: '不限' },
                  { id: 'under300', label: '300 kcal 以下' },
                  { id: '300to500', label: '300～500 kcal' },
                  { id: '500to700', label: '500～700 kcal' },
                  { id: 'custom', label: '自定义上限' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setCalRange(opt.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                    calRange === opt.id
                      ? 'bg-kitchen-accent text-white'
                      : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {calRange === 'custom' && (
              <div className="mt-2 flex items-center gap-2 text-xs">
                <span>每份不超过：</span>
                <input
                  type="number"
                  min={100}
                  max={1000}
                  step={50}
                  value={customMaxCal}
                  onChange={(e) => setCustomMaxCal(Math.max(100, Number(e.target.value) || 350))}
                  className="w-20 rounded-xl border border-kitchen-border bg-kitchen-bg px-2.5 py-1 text-center font-bold tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
                <span>kcal</span>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-kitchen-muted">
              <span>最低蛋白质含量</span>
              <span className="text-kitchen-herb tabular-nums">
                {minProtein === 0 ? '不限' : `≥ ${minProtein}g / 份`}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={5}
              value={minProtein}
              onChange={(e) => setMinProtein(Number(e.target.value))}
              className="mt-3 w-full accent-kitchen-herb"
            />
            <div className="flex justify-between text-[10px] text-kitchen-muted tabular-nums">
              <span>0g</span>
              <span>15g</span>
              <span>25g</span>
              <span>40g</span>
            </div>
          </div>
        </div>
      </section>

      <div className="text-xs font-semibold text-kitchen-muted tabular-nums">
        共筛选出 {filtered.length} 道菜谱（按蛋白质含量由高到低排序）
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.slice(0, 36).map((r) => (
          <RecipeCard
            key={r.id}
            recipe={r}
            reason={`每份约 ${r.nutrition.calories} kcal · 蛋白 ${r.nutrition.protein}g · 脂肪 ${r.nutrition.fat}g`}
          />
        ))}
      </div>
    </div>
  );
};
