import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Plus,
  Smartphone,
  Star,
  Thermometer,
  Timer,
  Volume2,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useKitchen } from '../../hooks/useKitchenStore';
import { compressImageFile, todayIso } from '../../services/database/storage';
import {
  isWakeLockSupported,
  playKitchenChime,
  speakChinese,
  unlockAudioByUserGesture,
} from '../../services/speech/speechService';
import { buildStagesFromRecipe, formatCountdown } from '../../services/timer/timerEngine';

export const CookingModePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getRecipeById,
    cookwareSettings,
    activeTimers,
    fridgeItems,
    voiceEnabled,
    addTimerTask,
    startTimer,
    pauseTimerById,
    addMinutesToTimer,
    nextStageForTimer,
    addCookingLog,
    deductFridgeIngredients,
  } = useKitchen();

  const recipe = id ? getRecipeById(id) : undefined;
  const [stepIdx, setStepIdx] = useState(0);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockMsg, setWakeLockMsg] = useState<string>('');
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const stages = useMemo(
    () => (recipe ? buildStagesFromRecipe(recipe, cookwareSettings) : []),
    [recipe, cookwareSettings]
  );

  // Find or track timer linked to this recipe
  const linkedTimer = useMemo(
    () => activeTimers.find((t) => t.recipeId === recipe?.id),
    [activeTimers, recipe?.id]
  );

  // Request screen Wake Lock while in fullscreen cooking mode
  useEffect(() => {
    let active = true;
    const acquireWakeLock = async () => {
      if (!isWakeLockSupported()) {
        setWakeLockMsg('当前浏览器不支持自动常亮，建议在系统设置中调长自动锁屏时间');
        return;
      }
      try {
        const nav = navigator as unknown as {
          wakeLock: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        const sentinel = await nav.wakeLock.request('screen');
        if (active) {
          wakeLockRef.current = sentinel;
          setWakeLockActive(true);
          setWakeLockMsg('屏幕已保持常亮');
        }
      } catch {
        setWakeLockActive(false);
        setWakeLockMsg('省电模式或系统限制未能常亮，请留意屏幕息屏');
      }
    };
    void acquireWakeLock();
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', onVisible);
      void wakeLockRef.current?.release().catch(() => {});
    };
  }, []);

  if (!recipe) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
        <p className="text-lg font-bold">未找到对应菜谱</p>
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

  const currentStep = recipe.steps[stepIdx];
  const nextStep = recipe.steps[stepIdx + 1];

  const handleToggleTimerForStep = () => {
    unlockAudioByUserGesture();
    if (!linkedTimer) {
      addTimerTask(recipe.name, stages, recipe.id, true);
      if (voiceEnabled) speakChinese(`开始${recipe.name}多阶段计时。`);
      return;
    }
    if (linkedTimer.status === 'running') {
      pauseTimerById(linkedTimer.id);
    } else if (linkedTimer.status === 'waiting_confirm') {
      nextStageForTimer(linkedTimer.id);
    } else {
      startTimer(linkedTimer.id);
    }
  };

  const handleReadStepAloud = () => {
    unlockAudioByUserGesture();
    playKitchenChime();
    speakChinese(
      `第 ${currentStep.stepNumber} 步，${currentStep.title}。${currentStep.instruction}`
    );
  };

  return (
    <div className="flex min-h-dvh flex-col bg-kitchen-bg text-kitchen-ink dark:bg-kitchen-darkBg dark:text-kitchen-darkInk">
      {/* Top Fullscreen Bar */}
      <header className="flex items-center justify-between gap-3 border-b border-kitchen-border bg-kitchen-surface px-4 pb-3 pt-safe dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 rounded-full border border-kitchen-border px-3 py-1.5 text-xs font-bold dark:border-kitchen-darkBorder"
        >
          <ArrowLeft className="h-4 w-4" />
          退出烹饪台
        </button>

        <div className="min-w-0 text-center">
          <div className="truncate text-sm font-extrabold">{recipe.name}</div>
          <div className="text-[11px] font-semibold text-kitchen-accent tabular-nums">
            第 {stepIdx + 1} 步 / 共 {recipe.steps.length} 步
          </div>
        </div>

        <button
          type="button"
          onClick={handleReadStepAloud}
          className="inline-flex items-center gap-1 rounded-full bg-kitchen-accentSoft px-3 py-1.5 text-xs font-bold text-kitchen-accent dark:bg-kitchen-accent/20"
        >
          <Volume2 className="h-3.5 w-3.5" />
          播报本步
        </button>
      </header>

      {/* Progress Bar + WakeLock Indicator */}
      <div className="h-1.5 w-full bg-kitchen-border dark:bg-kitchen-darkBorder">
        <div
          className="h-full bg-kitchen-accent transition-all duration-300"
          style={{ width: `${((stepIdx + 1) / recipe.steps.length) * 100}%` }}
        />
      </div>
      <div className="flex items-center justify-between bg-kitchen-surfaceAlt/60 px-4 py-1.5 text-[11px] text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt/50">
        <span className="inline-flex items-center gap-1">
          <Smartphone className={`h-3.5 w-3.5 ${wakeLockActive ? 'text-kitchen-herb' : 'text-kitchen-amber'}`} />
          {wakeLockMsg}
        </span>
        {recipe.airFryerParams && (
          <span className="font-bold text-kitchen-accent tabular-nums">
            参考 {recipe.airFryerParams.stage1TempC + cookwareSettings.airFryerTempOffsetC}°C
          </span>
        )}
      </div>

      {/* Main Content: Responsive Landscape & Portrait Layout */}
      <div className="mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* Left: Giant Current Step Focus */}
        <section className="flex flex-col justify-between rounded-3xl border border-kitchen-border bg-kitchen-surface p-5 shadow-card dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface lg:col-span-7 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-kitchen-accent px-3 py-1 text-xs font-extrabold text-white tabular-nums">
                STEP {currentStep.stepNumber}
              </span>
              {currentStep.temperatureC && (
                <span className="inline-flex items-center gap-1 rounded-full bg-kitchen-accentSoft px-3 py-1 text-xs font-extrabold text-kitchen-accent tabular-nums">
                  <Thermometer className="h-3.5 w-3.5" />
                  {currentStep.temperatureC + (recipe.airFryerParams ? cookwareSettings.airFryerTempOffsetC : 0)}°C
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full bg-kitchen-surfaceAlt px-3 py-1 text-xs font-bold tabular-nums dark:bg-kitchen-darkSurfaceAlt">
                <Timer className="h-3.5 w-3.5" />约 {currentStep.durationMin} 分钟
              </span>
              {currentStep.needsFlip && (
                <span className="rounded-full bg-kitchen-amber px-3 py-1 text-xs font-bold text-white">
                  记得翻面
                </span>
              )}
              {currentStep.needsStir && (
                <span className="rounded-full bg-kitchen-amber px-3 py-1 text-xs font-bold text-white">
                  注意翻拌
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-snug sm:text-3xl">
              {currentStep.title}
            </h1>

            <p className="mt-4 text-lg font-medium leading-relaxed text-kitchen-ink dark:text-kitchen-darkInk sm:text-2xl sm:leading-relaxed">
              {currentStep.instruction}
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <div className="rounded-2xl bg-kitchen-herbSoft/75 p-3.5 text-sm dark:bg-kitchen-herb/15">
              <span className="font-extrabold text-kitchen-herb">完成判断：</span>
              {currentStep.doneVisualCue}
            </div>
            <div className="rounded-2xl bg-kitchen-amberSoft/75 p-3.5 text-sm dark:bg-kitchen-amber/15">
              <span className="font-extrabold text-kitchen-amber">防翻车贴士：</span>
              {currentStep.tips}
            </div>
          </div>
        </section>

        {/* Right: Multi-Stage Live Timer + Ingredients Quick Ref + Next Step */}
        <aside className="flex flex-col gap-4 lg:col-span-5">
          {/* Embedded Multi-Stage Timer */}
          <div className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-5 shadow-card dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-kitchen-accent">多阶段智能计时器</span>
              <span className="text-[11px] text-kitchen-muted tabular-nums">
                {linkedTimer
                  ? `阶段 ${linkedTimer.currentStageIndex + 1}/${linkedTimer.stages.length}`
                  : `共 ${stages.length} 个阶段`}
              </span>
            </div>

            <div className="mt-2 text-center">
              <div className="text-5xl font-black tracking-tight tabular-nums">
                {linkedTimer
                  ? formatCountdown(linkedTimer.remainingMs)
                  : formatCountdown((stages[0]?.durationSec ?? currentStep.durationMin * 60) * 1000)}
              </div>
              <div className="mt-1 text-xs font-bold text-kitchen-muted">
                {linkedTimer
                  ? linkedTimer.stages[linkedTimer.currentStageIndex]?.label
                  : stages[0]?.label}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleTimerForStep}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-kitchen-accent py-3 text-sm font-extrabold text-white shadow-sm hover:bg-kitchen-accentHover"
              >
                {linkedTimer?.status === 'running' ? (
                  <>
                    <Pause className="h-4 w-4" /> 暂停计时
                  </>
                ) : linkedTimer?.status === 'waiting_confirm' ? (
                  <>
                    <Play className="h-4 w-4" /> 进入下一阶段
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> 开始计时
                  </>
                )}
              </button>
              {linkedTimer && (
                <>
                  <button
                    type="button"
                    onClick={() => addMinutesToTimer(linkedTimer.id, 1)}
                    className="rounded-2xl border border-kitchen-border px-3 py-3 text-xs font-extrabold tabular-nums dark:border-kitchen-darkBorder"
                  >
                    <Plus className="inline h-3 w-3" />1分
                  </button>
                  <button
                    type="button"
                    onClick={() => addMinutesToTimer(linkedTimer.id, 3)}
                    className="rounded-2xl border border-kitchen-border px-3 py-3 text-xs font-extrabold tabular-nums dark:border-kitchen-darkBorder"
                  >
                    +3分
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Quick Reference Ingredients & Seasonings */}
          <div className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <h2 className="text-xs font-extrabold text-kitchen-muted">本菜所需主料与调料速查</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recipe.ingredients.map((ing) => (
                <span
                  key={ing.ingredientId + ing.name}
                  className="rounded-lg bg-kitchen-bg px-2.5 py-1 text-xs font-semibold dark:bg-kitchen-darkBg"
                >
                  {ing.name} {ing.amount}{ing.unit}
                </span>
              ))}
              {recipe.seasonings.map((s) => (
                <span
                  key={s.ingredientId + s.name}
                  className="rounded-lg bg-kitchen-accentSoft/60 px-2.5 py-1 text-xs font-semibold text-kitchen-accent dark:bg-kitchen-accent/15"
                >
                  {s.name} {s.amount}{s.unit}
                </span>
              ))}
            </div>
          </div>

          {/* Next Step Preview */}
          <div className="rounded-3xl border border-kitchen-border bg-kitchen-surfaceAlt/60 p-4 dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurfaceAlt/50">
            <div className="text-[11px] font-bold text-kitchen-muted">下一步预告</div>
            {nextStep ? (
              <p className="mt-1 text-sm font-bold">
                第 {nextStep.stepNumber} 步：{nextStep.title}（约 {nextStep.durationMin} 分钟）
              </p>
            ) : (
              <p className="mt-1 text-sm font-bold text-kitchen-herb">
                这是最后一步！完成后点击下方「完成出锅」即可记录本次成果
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Thumb-Friendly Control Bar */}
      <footer className="sticky bottom-0 border-t border-kitchen-border bg-kitchen-surface/95 px-4 pt-3 pb-safe-bar backdrop-blur-md dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface/95">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center justify-center gap-1 rounded-2xl border border-kitchen-border px-4 py-3.5 text-sm font-bold disabled:opacity-40 dark:border-kitchen-darkBorder"
          >
            <ChevronLeft className="h-4 w-4" />
            上一步
          </button>

          {stepIdx < recipe.steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(recipe.steps.length - 1, i + 1))}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-kitchen-ink py-3.5 text-base font-extrabold text-white shadow-md dark:bg-kitchen-accent"
            >
              完成当前步，下一步
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowFinishModal(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-kitchen-herb py-3.5 text-base font-extrabold text-white shadow-md"
            >
              <CheckCircle2 className="h-5 w-5" />
              完成出锅 & 记录成果
            </button>
          )}
        </div>
      </footer>

      {/* Finish Cooking Modal: Save Log + Opt-In Fridge Deduction */}
      {showFinishModal && (
        <FinishCookingModal
          recipeName={recipe.name}
          recipeId={recipe.id}
          defaultTemp={recipe.airFryerParams?.stage1TempC}
          elapsedMin={Math.max(1, Math.round((Date.now() - startedAt) / 60000))}
          deductibleIngredients={recipe.ingredients
            .filter((ing) => fridgeItems.some((f) => f.ingredientId === ing.ingredientId))
            .map((ing) => ({
              ingredientId: ing.ingredientId,
              name: ing.name,
              amount: ing.amount,
              unit: ing.unit,
            }))}
          onClose={() => setShowFinishModal(false)}
          onSubmit={async ({ rating, notes, actualTempC, actualDurationMin, photoDataUrl, deductIds }) => {
            await addCookingLog({
              recipeId: recipe.id,
              recipeName: recipe.name,
              date: todayIso(),
              actualDurationMin,
              actualTempC,
              actualCookMin: recipe.cookTime,
              rating,
              notes,
              photoDataUrl,
            });
            if (deductIds.length > 0) {
              const deductions = recipe.ingredients
                .filter((i) => deductIds.includes(i.ingredientId))
                .map((i) => ({ ingredientId: i.ingredientId, amount: i.amount }));
              deductFridgeIngredients(deductions);
            }
            setShowFinishModal(false);
            navigate('/profile');
          }}
        />
      )}
    </div>
  );
};

const FinishCookingModal: React.FC<{
  recipeName: string;
  recipeId: string;
  defaultTemp?: number;
  elapsedMin: number;
  deductibleIngredients: { ingredientId: string; name: string; amount: number; unit: string }[];
  onClose: () => void;
  onSubmit: (payload: {
    rating: number;
    notes: string;
    actualTempC?: number;
    actualDurationMin: number;
    photoDataUrl?: string;
    deductIds: string[];
  }) => Promise<void>;
}> = ({ recipeName, defaultTemp, elapsedMin, deductibleIngredients, onClose, onSubmit }) => {
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState('');
  const [actualTempC, setActualTempC] = useState<number>(defaultTemp ?? 185);
  const [actualDurationMin, setActualDurationMin] = useState<number>(elapsedMin);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  // IMPORTANT: Opt-in unchecked by default — never silently deduct fridge inventory without user confirmation!
  const [selectedDeduct, setSelectedDeduct] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPhotoDataUrl(compressed);
    } catch {
      // ignore invalid image
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center">
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-kitchen-surface p-5 shadow-elevated dark:bg-kitchen-darkSurface">
        <h3 className="text-lg font-extrabold">恭喜出锅：{recipeName}！</h3>
        <p className="mt-1 text-xs text-kitchen-muted">保存本次做菜笔记与温度经验，照片仅存于本机 IndexedDB。</p>

        <div className="mt-4 space-y-3.5 text-xs">
          {/* Star Rating */}
          <div>
            <label className="font-bold">本次成品评分</label>
            <div className="mt-1.5 flex gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className="p-1"
                  aria-label={`${s}星`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      s <= rating ? 'fill-kitchen-amber text-kitchen-amber' : 'text-kitchen-border'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="font-bold">实际总耗时（分钟）</label>
              <input
                type="number"
                min={1}
                value={actualDurationMin}
                onChange={(e) => setActualDurationMin(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
              />
            </div>
            {defaultTemp && (
              <div>
                <label className="font-bold">实际使用温度 (°C)</label>
                <input
                  type="number"
                  value={actualTempC}
                  onChange={(e) => setActualTempC(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
            )}
          </div>

          <div>
            <label className="font-bold">烹饪心得 / 下次改进备注</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="例如：我家炸锅偏猛，下次减 2 分钟更嫩..."
              className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
            />
          </div>

          {/* Photo upload */}
          <div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-kitchen-border px-3.5 py-2 font-semibold hover:border-kitchen-accent dark:border-kitchen-darkBorder">
              <Camera className="h-4 w-4 text-kitchen-accent" />
              {photoDataUrl ? '更换成品照片' : '上传成品照片（本地保存）'}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            {photoDataUrl && (
              <img
                src={photoDataUrl}
                alt="成品预览"
                className="mt-2 h-32 w-full rounded-xl object-cover"
              />
            )}
          </div>

          {/* Opt-in Fridge Inventory Deduction */}
          {deductibleIngredients.length > 0 && (
            <div className="rounded-2xl border border-kitchen-border bg-kitchen-bg p-3 dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg">
              <div className="font-bold">可选：勾选确认从冰箱库存扣除本次已用食材</div>
              <p className="mt-0.5 text-[11px] text-kitchen-muted">未经勾选绝不会自动扣减库存</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {deductibleIngredients.map((ing) => {
                  const checked = selectedDeduct.includes(ing.ingredientId);
                  return (
                    <button
                      key={ing.ingredientId}
                      type="button"
                      onClick={() =>
                        setSelectedDeduct((prev) =>
                          prev.includes(ing.ingredientId)
                            ? prev.filter((x) => x !== ing.ingredientId)
                            : [...prev, ing.ingredientId]
                        )
                      }
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                        checked
                          ? 'border-kitchen-herb bg-kitchen-herb text-white'
                          : 'border-kitchen-border bg-kitchen-surface text-kitchen-ink dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface dark:text-kitchen-darkInk'
                      }`}
                    >
                      {checked ? '✓ 扣除 ' : '+ '}
                      {ing.name} ({ing.amount}{ing.unit})
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-kitchen-border px-4 py-2 text-xs font-semibold dark:border-kitchen-darkBorder"
          >
            稍后再记
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              setSaving(true);
              await onSubmit({
                rating,
                notes,
                actualTempC: defaultTemp ? actualTempC : undefined,
                actualDurationMin,
                photoDataUrl,
                deductIds: selectedDeduct,
              });
              setSaving(false);
            }}
            className="rounded-xl bg-kitchen-herb px-5 py-2 text-xs font-bold text-white"
          >
            {saving ? '保存中...' : '保存烹饪记录'}
          </button>
        </div>
      </div>
    </div>
  );
};
