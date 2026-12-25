import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, ShieldAlert, Utensils } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  calculateMarinade,
  MARINADE_FLAVORS,
  MARINADE_PROTEINS,
} from '../../data/seasoning/marinades';
import { UNIVERSAL_SAUCES } from '../../data/seasoning/sauces';
import type { MarinadeFlavor, MarinadeProtein, UniversalSauce } from '../../types';

const SAUCE_CATS: ('全部' | UniversalSauce['category'])[] = [
  '全部',
  '烤肉腌制',
  '家常炒菜',
  '拌面凉拌',
  '盖饭焖饭',
  '蘸料沾水',
];

export const SeasoningPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'marinade' | 'sauces'>('marinade');

  // Marinade calculator state
  const [protein, setProtein] = useState<MarinadeProtein>('鸡翅');
  const [flavor, setFlavor] = useState<MarinadeFlavor>('蒜香');
  const [weightG, setWeightG] = useState<number>(500);

  // Sauce library state
  const [sauceQuery, setSauceQuery] = useState('');
  const [sauceCat, setSauceCat] = useState<'全部' | UniversalSauce['category']>('全部');
  const [sauceMultiplier, setSauceMultiplier] = useState<number>(1);

  const marinadeResult = useMemo(
    () => calculateMarinade(protein, flavor, weightG),
    [protein, flavor, weightG]
  );

  const filteredSauces = useMemo(() => {
    const q = sauceQuery.trim().toLowerCase();
    return UNIVERSAL_SAUCES.filter((s) => {
      if (sauceCat !== '全部' && s.category !== sauceCat) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.suitableFor.some((d) => d.toLowerCase().includes(q)) ||
        s.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [sauceQuery, sauceCat]);

  return (
    <div className="space-y-5 pb-4">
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
              <Utensils className="h-5 w-5 text-kitchen-amber" />
              万能调味工坊
            </h1>
            <p className="text-xs text-kitchen-muted">
              告别「适量」「少许」焦虑 · 精确到克/毫升与勺数换算
            </p>
          </div>
        </div>

        <div className="flex rounded-2xl border border-kitchen-border bg-kitchen-surface p-1 text-xs font-bold dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          <button
            type="button"
            onClick={() => setTab('marinade')}
            className={`rounded-xl px-3.5 py-1.5 ${
              tab === 'marinade' ? 'bg-kitchen-accent text-white' : 'text-kitchen-muted'
            }`}
          >
            腌制比例计算器
          </button>
          <button
            type="button"
            onClick={() => setTab('sauces')}
            className={`rounded-xl px-3.5 py-1.5 ${
              tab === 'sauces' ? 'bg-kitchen-accent text-white' : 'text-kitchen-muted'
            }`}
          >
            万能酱汁库 ({UNIVERSAL_SAUCES.length})
          </button>
        </div>
      </header>

      {tab === 'marinade' ? (
        <div className="space-y-4">
          {/* Step 1: Select Protein & Weight */}
          <section className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <h2 className="text-sm font-extrabold">1. 选择主食材与实际重量</h2>
            <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {MARINADE_PROTEINS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setProtein(p.id);
                    setWeightG(p.defaultWeightG);
                  }}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    protein === p.id
                      ? 'bg-kitchen-accent text-white shadow-sm'
                      : 'bg-kitchen-surfaceAlt text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt dark:text-kitchen-darkInk'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold">食材净重：</label>
              <input
                type="number"
                min={50}
                max={3000}
                step={50}
                value={weightG}
                onChange={(e) => setWeightG(Math.max(50, Number(e.target.value) || 50))}
                className="w-24 rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-center text-sm font-extrabold tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
              />
              <span className="text-xs font-bold">克 (g)</span>
              <div className="flex flex-wrap gap-1.5">
                {[250, 350, 500, 750, 1000].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWeightG(w)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                      weightG === w
                        ? 'bg-kitchen-ink text-white dark:bg-kitchen-accent'
                        : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                    }`}
                  >
                    {w}g
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Step 2: Select Flavor */}
          <section className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <h2 className="text-sm font-extrabold">2. 选择腌制风味（共 10 种经典口味）</h2>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {MARINADE_FLAVORS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFlavor(f.id)}
                  className={`rounded-2xl border p-2.5 text-left transition ${
                    flavor === f.id
                      ? 'border-kitchen-accent bg-kitchen-accentSoft/70 dark:bg-kitchen-accent/20'
                      : 'border-kitchen-border bg-kitchen-bg dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg'
                  }`}
                >
                  <div className="text-xs font-extrabold">{f.label}</div>
                  <div className="mt-0.5 line-clamp-1 text-[10px] text-kitchen-muted">
                    {f.tagline}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Step 3: Calculated Precision Recipe */}
          <section className="rounded-3xl border-2 border-kitchen-accent/40 bg-kitchen-surface p-5 shadow-card dark:bg-kitchen-darkSurface">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">
                  {weightG}g {marinadeResult.proteinInfo.label} · {marinadeResult.flavorInfo.label}配方
                </h2>
                <p className="text-xs text-kitchen-muted">
                  推荐冷藏腌制：{marinadeResult.proteinInfo.marinateTimeRange}
                </p>
              </div>
              <span className="rounded-full bg-kitchen-surfaceAlt px-3 py-1 text-[11px] font-semibold text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt">
                1 茶匙 ≈ 5 ml · 1 汤匙 ≈ 15 ml
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {marinadeResult.items.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-kitchen-bg px-3.5 py-2.5 dark:bg-kitchen-darkBg"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold">{item.name}</div>
                    {(item.spoonHint || item.note) && (
                      <div className="text-[11px] text-kitchen-muted">
                        {[item.spoonHint, item.note].filter(Boolean).join(' · ')}
                      </div>
                    )}
                  </div>
                  <span className="shrink-0 text-base font-black text-kitchen-accent tabular-nums">
                    {item.amount} {item.unit}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 rounded-2xl bg-kitchen-amberSoft/75 p-3.5 text-xs dark:bg-kitchen-amber/15">
              <p>
                <span className="font-bold">食材前处理：</span>
                {marinadeResult.proteinInfo.prepTip}
              </p>
              <p>
                <span className="font-bold">风味窍门：</span>
                {marinadeResult.flavorInfo.extraTip}
              </p>
              <p className="flex items-start gap-1.5 text-kitchen-amber">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{marinadeResult.proteinInfo.safetyTip}</span>
              </p>
            </div>
          </section>
        </div>
      ) : (
        /* Universal 32 Sauces Library */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-kitchen-muted" />
              <input
                type="search"
                value={sauceQuery}
                onChange={(e) => setSauceQuery(e.target.value)}
                placeholder="搜酱汁名或适用菜品，如「鱼香」「照烧」「拌面」「烤茄子」"
                className="w-full rounded-2xl border border-kitchen-border bg-kitchen-surface py-2.5 pl-10 pr-4 text-sm shadow-soft focus:border-kitchen-accent focus:outline-none dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
              />
            </div>

            <div className="flex items-center gap-1 rounded-2xl border border-kitchen-border bg-kitchen-surface p-1 text-xs font-bold dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
              {[0.5, 1, 2].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSauceMultiplier(m)}
                  className={`rounded-xl px-2.5 py-1.5 tabular-nums ${
                    sauceMultiplier === m ? 'bg-kitchen-accent text-white' : 'text-kitchen-muted'
                  }`}
                >
                  {m === 0.5 ? '半份' : m === 1 ? '标准1份' : '双倍'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {SAUCE_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSauceCat(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  sauceCat === cat
                    ? 'bg-kitchen-accent text-white'
                    : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {filteredSauces.map((sauce) => (
              <div
                key={sauce.id}
                className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-md bg-kitchen-amberSoft px-2 py-0.5 text-[10px] font-bold text-kitchen-amber dark:bg-kitchen-amber/20">
                      {sauce.category}
                    </span>
                    <h3 className="mt-1 text-base font-extrabold">{sauce.name}</h3>
                  </div>
                </div>

                <p className="mt-1 text-xs text-kitchen-muted">
                  适用：{sauce.suitableFor.join(' / ')}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-kitchen-bg p-3 text-xs dark:bg-kitchen-darkBg">
                  {sauce.ingredients.map((ing) => {
                    const amt = Math.round(ing.amount * sauceMultiplier * 10) / 10;
                    return (
                      <div key={ing.name} className="flex items-center justify-between gap-1">
                        <span className="truncate">{ing.name}</span>
                        <span className="shrink-0 font-bold text-kitchen-accent tabular-nums">
                          {amt}
                          {ing.unit}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-1 text-xs leading-relaxed text-kitchen-ink/85 dark:text-kitchen-darkInk/85">
                  <p>
                    <span className="font-bold">做法：</span>
                    {sauce.method}
                  </p>
                  <p className="text-kitchen-muted">
                    <span className="font-semibold text-kitchen-ink dark:text-kitchen-darkInk">保存：</span>
                    {sauce.storageTip}
                  </p>
                  <p className="text-[11px] text-kitchen-herb">贴士：{sauce.usageNotes}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
