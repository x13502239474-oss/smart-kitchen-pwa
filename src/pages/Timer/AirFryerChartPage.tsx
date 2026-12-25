import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, ShieldAlert, Thermometer, Timer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AIR_FRYER_QUICK_PARAMS } from '../../data/cooking-parameters/airFryerChart';
import { useKitchen } from '../../hooks/useKitchenStore';
import { buildStagesFromQuickParam } from '../../services/timer/timerEngine';
import type { AirFryerQuickParam } from '../../types';

const CATEGORIES: ('全部' | AirFryerQuickParam['category'])[] = [
  '全部',
  '肉类',
  '海鲜',
  '蔬菜',
  '蛋奶豆制品',
  '冷冻食品',
  '主食小吃',
];

export const AirFryerChartPage: React.FC = () => {
  const navigate = useNavigate();
  const { cookwareSettings, addTimerTask } = useKitchen();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'全部' | AirFryerQuickParam['category']>('全部');
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AIR_FRYER_QUICK_PARAMS.filter((p) => {
      if (category !== '全部' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.ingredientName.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const handleSendToTimer = (param: AirFryerQuickParam) => {
    const stages = buildStagesFromQuickParam(param, cookwareSettings);
    addTimerTask(`${param.ingredientName}（${param.state}）`, stages, undefined, true);
    setToast(`已启动「${param.ingredientName}」计时器！`);
    window.setTimeout(() => {
      setToast(null);
      navigate('/cooking');
    }, 650);
  };

  return (
    <div className="space-y-4 pb-4">
      {toast && (
        <div className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl bg-kitchen-accent px-4 py-3 text-center text-xs font-bold text-white shadow-elevated">
          {toast}
        </div>
      )}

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
            <Thermometer className="h-5 w-5 text-kitchen-accent" />
            空气炸锅烤制参数速查表
          </h1>
          <p className="text-xs text-kitchen-muted">
            覆盖 {AIR_FRYER_QUICK_PARAMS.length} 种常见食材与冷鲜状态 · 点按钮一键发送到计时器
          </p>
        </div>
      </header>

      <div className="rounded-2xl border border-kitchen-amber/40 bg-kitchen-amberSoft/70 p-3 text-xs leading-relaxed dark:bg-kitchen-amber/15">
        <div className="flex items-center gap-1.5 font-bold text-kitchen-amber">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          安全与温差须知
        </div>
        <p className="mt-1 text-kitchen-ink/85 dark:text-kitchen-darkInk/85">
          不同品牌空气炸锅实际温度差异可达 ±10°C；冷冻与解冻食材不可共用同一时间。肉类请结合中心状态与食物温度计检查（禽肉中心达 74°C），时间仅作为起始参考。
        </p>
      </div>

      {/* Search & Category */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-kitchen-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索食材或状态，如「鸡翅」「冷冻」「红薯」「三文鱼」"
          className="w-full rounded-2xl border border-kitchen-border bg-kitchen-surface py-2.5 pl-10 pr-4 text-sm shadow-soft focus:border-kitchen-accent focus:outline-none dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              category === cat
                ? 'bg-kitchen-accent text-white'
                : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className="text-xs text-kitchen-muted tabular-nums">共匹配 {filtered.length} 条速查参数</p>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-extrabold">{item.ingredientName}</h2>
                    <span className="rounded-md bg-kitchen-surfaceAlt px-2 py-0.5 text-[11px] font-semibold text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt">
                      {item.state}
                    </span>
                  </div>
                  <span className="text-[11px] text-kitchen-muted">{item.category}</span>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-base font-black text-kitchen-accent">
                    {item.tempC + cookwareSettings.airFryerTempOffsetC}°C
                  </div>
                  <div className="text-xs font-bold">{item.timeRange}</div>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 rounded-xl bg-kitchen-bg p-3 text-xs dark:bg-kitchen-darkBg">
                <p>
                  <span className="font-bold">翻面：</span>
                  {item.needsFlip ? `是（${item.flipNote}）` : `免翻面（${item.flipNote}）`}
                </p>
                <p>
                  <span className="font-bold">份量/厚度：</span>
                  {item.weightThicknessNote}
                </p>
                <p>
                  <span className="font-bold text-kitchen-herb">熟度判断：</span>
                  {item.donenessNote}
                </p>
                <p className="text-kitchen-muted">
                  <span className="font-semibold text-kitchen-ink dark:text-kitchen-darkInk">刷油：</span>
                  {item.oilTip}
                </p>
                <p className="text-[11px] text-kitchen-amber">{item.safetyTip}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSendToTimer(item)}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-kitchen-accentSoft py-2.5 text-xs font-extrabold text-kitchen-accent transition hover:bg-kitchen-accent hover:text-white dark:bg-kitchen-accent/20"
            >
              <Timer className="h-3.5 w-3.5" />
              一键发送到计时器（{item.tempC + cookwareSettings.airFryerTempOffsetC}°C · {item.timeMin}分）
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
