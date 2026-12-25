import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChefHat,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Thermometer,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { QUICK_ACCESS_RECIPE_IDS } from '../../data/recipes';
import { useKitchen } from '../../hooks/useKitchenStore';
import {
  isNotificationSupported,
  isSpeechSupported,
  playKitchenChime,
  requestNotificationPermission,
  speakChinese,
  unlockAudioByUserGesture,
} from '../../services/speech/speechService';
import { buildStagesFromRecipe, formatCountdown } from '../../services/timer/timerEngine';
import type { ActiveTimer } from '../../types';

export const CookingHubPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    allRecipes,
    activeTimers,
    cookwareSettings,
    voiceEnabled,
    soundEnabled,
    setVoiceEnabled,
    setSoundEnabled,
    addTimerTask,
    startTimer,
    pauseTimerById,
    addMinutesToTimer,
    nextStageForTimer,
    resetTimerById,
    removeTimerById,
  } = useKitchen();

  const [customName, setCustomName] = useState('水煮鸡蛋');
  const [customMinutes, setCustomMinutes] = useState(8);
  const [customFlipHalf, setCustomFlipHalf] = useState(false);
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    isNotificationSupported() ? Notification.permission : 'unsupported'
  );
  const [audioHint, setAudioHint] = useState<string | null>(null);

  const quickRecipes = QUICK_ACCESS_RECIPE_IDS.slice(0, 6)
    .map((id) => allRecipes.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const handleTestSound = () => {
    unlockAudioByUserGesture();
    const okChime = playKitchenChime();
    const okSpeech = voiceEnabled
      ? speakChinese('声音测试正常，第一阶段烹饪结束，请将食材翻面。')
      : false;
    setAudioHint(
      okChime
        ? okSpeech
          ? '已播放提示音与中文语音播报！'
          : '已播放提示音（当前浏览器未启用语音或语音已关闭）。'
        : '当前设备限制网页音频播放，请检查静音开关并保留屏幕常亮。'
    );
  };

  const handleEnableNotifications = async () => {
    const res = await requestNotificationPermission();
    setNotifStatus(res);
  };

  const handleCreateCustomTimer = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(1, Math.min(240, customMinutes));
    const label = customName.trim() || '自定义厨房计时';
    if (customFlipHalf && mins >= 4) {
      const half1 = Math.ceil(mins / 2);
      const half2 = mins - half1;
      addTimerTask(
        label,
        [
          {
            id: 'c-1',
            label: '第一阶段',
            durationSec: half1 * 60,
            voicePrompt: `${label}前半段结束，请翻面或搅拌。`,
            nextActionHint: '翻面后继续后半段计时',
            needsUserConfirm: true,
          },
          {
            id: 'c-2',
            label: '第二阶段',
            durationSec: half2 * 60,
            voicePrompt: `${label}烹饪完成，请检查食材是否熟透。`,
            nextActionHint: '确认熟透后即可出锅',
            needsUserConfirm: false,
          },
        ],
        undefined,
        true
      );
    } else {
      addTimerTask(
        label,
        [
          {
            id: 'c-single',
            label: `${mins} 分钟计时`,
            durationSec: mins * 60,
            voicePrompt: `${label}时间到，请检查熟度。`,
            nextActionHint: '时间已到，请及时查看',
            needsUserConfirm: false,
          },
        ],
        undefined,
        true
      );
    }
  };

  return (
    <div className="space-y-5 pb-4">
      <header className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <ChefHat className="h-6 w-6 text-kitchen-accent" />
            智能烹饪台 & 多任务计时器
          </h1>
          <p className="text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
            基于真实时间戳精准计算，支持同时运行多个独立计时器，刷新页面不丢失
          </p>
        </div>

        <Link
          to="/airfryer-chart"
          className="inline-flex items-center gap-1 rounded-full bg-kitchen-accentSoft px-3.5 py-1.5 text-xs font-bold text-kitchen-accent dark:bg-kitchen-accent/20"
        >
          <Thermometer className="h-3.5 w-3.5" />
          烤制参数速查表
        </Link>
      </header>

      {/* Honest PWA / iPhone Background Limitation & Audio Controls */}
      <section className="rounded-2xl border border-kitchen-amber/40 bg-kitchen-amberSoft/75 p-4 text-xs dark:bg-kitchen-amber/15">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-kitchen-amber" />
          <div className="space-y-1.5">
            <p className="font-bold text-kitchen-ink dark:text-kitchen-darkInk">
              手机锁屏与后台提醒说明（请先点一次「测试声音」激活音频）
            </p>
            <p className="leading-relaxed text-kitchen-ink/85 dark:text-kitchen-darkInk/85">
              PWA 网页应用在 iPhone 锁屏或切到后台一段时间后，系统可能暂停网页执行，无法像原生闹钟那样保证锁屏后台准时响铃。本应用使用真实时间戳记录结束时刻，重新点亮屏幕会立刻自动恢复并提示超时；长时间炖煮或锁屏离开时，建议开启全屏烹饪常亮并同时设一个手机系统闹钟作为双保险。
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleTestSound}
                className="inline-flex items-center gap-1 rounded-xl bg-kitchen-accent px-3 py-1.5 text-xs font-bold text-white"
              >
                <Volume2 className="h-3.5 w-3.5" />
                测试提示音与语音
              </button>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  soundEnabled
                    ? 'border-kitchen-herb bg-kitchen-herbSoft text-kitchen-herb dark:bg-kitchen-herb/20'
                    : 'border-kitchen-border bg-kitchen-surface text-kitchen-muted dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface'
                }`}
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                提示音：{soundEnabled ? '开' : '关'}
              </button>
              <button
                type="button"
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  voiceEnabled && isSpeechSupported()
                    ? 'border-kitchen-herb bg-kitchen-herbSoft text-kitchen-herb dark:bg-kitchen-herb/20'
                    : 'border-kitchen-border bg-kitchen-surface text-kitchen-muted dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface'
                }`}
              >
                中文语音：{isSpeechSupported() ? (voiceEnabled ? '开' : '关') : '浏览器不支持'}
              </button>
              {notifStatus !== 'granted' && notifStatus !== 'unsupported' && (
                <button
                  type="button"
                  onClick={handleEnableNotifications}
                  className="inline-flex items-center gap-1 rounded-xl border border-kitchen-border bg-kitchen-surface px-3 py-1.5 text-xs font-semibold dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
                >
                  <Bell className="h-3.5 w-3.5" />
                  启用浏览器通知
                </button>
              )}
            </div>
            {audioHint && <p className="font-semibold text-kitchen-herb">{audioHint}</p>}
          </div>
        </div>
      </section>

      {/* Active Multi-Task Timers Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold">
            当前运行中的计时任务（{activeTimers.length}）
          </h2>
          {activeTimers.length === 0 && (
            <span className="text-xs text-kitchen-muted">可同时启动烤鸡翅 + 焖饭 + 煮蛋</span>
          )}
        </div>

        {activeTimers.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-8 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <Timer className="mx-auto h-10 w-10 text-kitchen-muted/50" />
            <p className="mt-2 text-sm font-bold">还没有进行中的计时器</p>
            <p className="mt-1 text-xs text-kitchen-muted">
              在下方新建自定义计时，或点击菜谱一键生成「预热 → 烤制 → 翻面 → 静置」多阶段计时器
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {activeTimers.map((timer) => (
              <TimerCard
                key={timer.id}
                timer={timer}
                onStart={() => startTimer(timer.id)}
                onPause={() => pauseTimerById(timer.id)}
                onAddMin={(m) => addMinutesToTimer(timer.id, m)}
                onNextStage={() => nextStageForTimer(timer.id)}
                onReset={() => resetTimerById(timer.id)}
                onDelete={() => removeTimerById(timer.id)}
                onOpenCookMode={timer.recipeId ? () => navigate(`/cook/${timer.recipeId}`) : undefined}
              />
            ))}
          </div>
        )}
      </section>

      {/* Quick Create Custom Timer */}
      <section className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold">
          <Plus className="h-4 w-4 text-kitchen-accent" />
          快速新建独立计时器
        </h2>
        <form onSubmit={handleCreateCustomTimer} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="任务名称（如：空气炸锅鸡翅、煮鸡蛋、电饭煲焖饭）"
            className="rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2.5 text-sm sm:col-span-5 dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
          />
          <div className="flex items-center gap-2 sm:col-span-4">
            <input
              type="number"
              min={1}
              max={240}
              value={customMinutes}
              onChange={(e) => setCustomMinutes(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2.5 text-center text-sm font-bold tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
            />
            <span className="text-xs font-semibold">分钟</span>
            <label className="ml-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium">
              <input
                type="checkbox"
                checked={customFlipHalf}
                onChange={(e) => setCustomFlipHalf(e.target.checked)}
                className="h-4 w-4 accent-kitchen-accent"
              />
              中途翻面提醒
            </label>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-kitchen-accent px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-kitchen-accentHover sm:col-span-3"
          >
            立即开始计时
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { label: '溏心水煮蛋 7分', name: '溏心水煮蛋', mins: 7, flip: false },
            { label: '全熟煮蛋 11分', name: '全熟煮鸡蛋', mins: 11, flip: false },
            { label: '鸡翅 18分(中途翻面)', name: '空气炸锅鸡翅', mins: 18, flip: true },
            { label: '电饭煲焖饭 30分', name: '电饭煲焖饭', mins: 30, flip: false },
            { label: '煮面条 5分', name: '煮挂面', mins: 5, flip: false },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setCustomName(preset.name);
                setCustomMinutes(preset.mins);
                setCustomFlipHalf(preset.flip);
              }}
              className="rounded-full bg-kitchen-surfaceAlt px-3 py-1 text-xs font-medium text-kitchen-muted hover:text-kitchen-ink dark:bg-kitchen-darkSurfaceAlt"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* One-Tap Launch Multi-Stage Cooking Mode for Popular Recipes */}
      <section className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
        <h2 className="text-sm font-extrabold">热门菜谱一键进全屏烹饪模式 / 生成多阶段计时</h2>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {quickRecipes.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-kitchen-bg p-3 dark:bg-kitchen-darkBg"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-bold">{r.name}</div>
                <div className="text-[11px] text-kitchen-muted">
                  {r.cookware[0]} · {r.totalTime}分
                </div>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const stages = buildStagesFromRecipe(r, cookwareSettings);
                    addTimerTask(r.name, stages, r.id, true);
                  }}
                  className="rounded-xl bg-kitchen-accentSoft px-2.5 py-1.5 text-[11px] font-bold text-kitchen-accent dark:bg-kitchen-accent/20"
                >
                  +计时
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/cook/${r.id}`)}
                  className="rounded-xl bg-kitchen-accent px-2.5 py-1.5 text-[11px] font-bold text-white"
                >
                  全屏做
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const TimerCard: React.FC<{
  timer: ActiveTimer;
  onStart: () => void;
  onPause: () => void;
  onAddMin: (m: number) => void;
  onNextStage: () => void;
  onReset: () => void;
  onDelete: () => void;
  onOpenCookMode?: () => void;
}> = ({ timer, onStart, onPause, onAddMin, onNextStage, onReset, onDelete, onOpenCookMode }) => {
  const stage = timer.stages[timer.currentStageIndex];
  const stageTotalMs = (stage?.durationSec ?? 60) * 1000;
  const progress = Math.max(0, Math.min(1, 1 - timer.remainingMs / Math.max(1, stageTotalMs)));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div
      className={`rounded-3xl border p-4 shadow-card transition ${
        timer.status === 'waiting_confirm'
          ? 'border-kitchen-accent bg-kitchen-accentSoft/60 dark:bg-kitchen-accent/15'
          : timer.status === 'completed'
            ? 'border-kitchen-herb bg-kitchen-herbSoft/50 dark:bg-kitchen-herb/15'
            : 'border-kitchen-border bg-kitchen-surface dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-extrabold">{timer.name}</h3>
            {onOpenCookMode && (
              <button
                type="button"
                onClick={onOpenCookMode}
                className="shrink-0 rounded-full bg-kitchen-surfaceAlt px-2 py-0.5 text-[10px] font-bold text-kitchen-accent dark:bg-kitchen-darkSurfaceAlt"
              >
                全屏步骤
              </button>
            )}
          </div>
          <p className="mt-0.5 text-xs font-semibold text-kitchen-accent">
            阶段 {timer.currentStageIndex + 1}/{timer.stages.length}：{stage?.label}
          </p>
        </div>
        <button
          type="button"
          aria-label="删除计时器"
          onClick={onDelete}
          className="rounded-full p-1 text-kitchen-muted hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Ring + Countdown */}
      <div className="mt-3 flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0">
          <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90">
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              className="text-kitchen-border dark:text-kitchen-darkBorder"
            />
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={timer.status === 'completed' ? 'text-kitchen-herb' : 'text-kitchen-accent'}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-extrabold tabular-nums">
              {formatCountdown(timer.remainingMs)}
            </span>
            <span className="text-[10px] text-kitchen-muted">
              {timer.status === 'running'
                ? '计时中'
                : timer.status === 'waiting_confirm'
                  ? '待翻面'
                  : timer.status === 'completed'
                    ? '已完成'
                    : timer.status === 'paused'
                      ? '已暂停'
                      : '待开始'}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5 text-xs">
          {stage?.temperatureC && (
            <div className="font-bold text-kitchen-ink dark:text-kitchen-darkInk">
              参考温度：{stage.temperatureC}°C
            </div>
          )}
          <p className="leading-relaxed text-kitchen-muted dark:text-kitchen-darkMuted">
            下一步提醒：{stage?.nextActionHint}
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {timer.status === 'running' ? (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-kitchen-ink py-2 text-xs font-bold text-white dark:bg-kitchen-darkSurfaceAlt"
          >
            <Pause className="h-3.5 w-3.5" />
            暂停
          </button>
        ) : timer.status === 'waiting_confirm' ? (
          <button
            type="button"
            onClick={onNextStage}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-kitchen-accent py-2 text-xs font-bold text-white shadow-sm"
          >
            <Play className="h-3.5 w-3.5" />
            已翻面，继续下阶段
          </button>
        ) : timer.status !== 'completed' ? (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-kitchen-accent py-2 text-xs font-bold text-white shadow-sm"
          >
            <Play className="h-3.5 w-3.5" />
            开始 / 继续
          </button>
        ) : null}

        <button
          type="button"
          onClick={() => onAddMin(1)}
          className="rounded-xl border border-kitchen-border px-2.5 py-2 text-xs font-bold tabular-nums dark:border-kitchen-darkBorder"
        >
          +1分
        </button>
        <button
          type="button"
          onClick={() => onAddMin(3)}
          className="rounded-xl border border-kitchen-border px-2.5 py-2 text-xs font-bold tabular-nums dark:border-kitchen-darkBorder"
        >
          +3分
        </button>
        {timer.currentStageIndex < timer.stages.length - 1 && (
          <button
            type="button"
            aria-label="跳过当前阶段"
            onClick={onNextStage}
            className="rounded-xl border border-kitchen-border p-2 text-kitchen-muted hover:text-kitchen-ink dark:border-kitchen-darkBorder"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          aria-label="重置计时器"
          onClick={onReset}
          className="rounded-xl border border-kitchen-border p-2 text-kitchen-muted hover:text-kitchen-ink dark:border-kitchen-darkBorder"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
