import type { ActiveTimer, AirFryerQuickParam, CookwareSettings, Recipe, TimerStage } from '../../types';

export function buildStagesFromRecipe(
  recipe: Recipe,
  cookwareSettings?: CookwareSettings
): TimerStage[] {
  const tempOffset = cookwareSettings?.airFryerTempOffsetC ?? 0;
  const timeOffset = cookwareSettings?.airFryerTimeOffsetMin ?? 0;

  if (recipe.airFryerParams) {
    const p = recipe.airFryerParams;
    const stages: TimerStage[] = [];
    const s1Temp = Math.max(120, Math.min(220, p.stage1TempC + tempOffset));
    const s2Temp = Math.max(120, Math.min(220, p.stage2TempC + tempOffset));
    const s1Min = Math.max(2, p.stage1Min + Math.round(timeOffset / 2));
    const s2Min = Math.max(0, p.stage2Min + Math.floor(timeOffset / 2));

    if (p.needsPreheat && p.preheatMin > 0) {
      stages.push({
        id: 'preheat',
        label: `预热 ${p.preheatTempC + tempOffset}°C`,
        durationSec: p.preheatMin * 60,
        temperatureC: p.preheatTempC + tempOffset,
        voicePrompt: `${recipe.name}预热完成，请单层放入食材开始第一阶段烤制。`,
        nextActionHint: '单层摆放食材，避免重叠',
        needsUserConfirm: true,
      });
    }

    stages.push({
      id: 'stage-1',
      label: `第一阶段烤制 ${s1Temp}°C`,
      durationSec: s1Min * 60,
      temperatureC: s1Temp,
      voicePrompt:
        s2Min > 0
          ? `${recipe.name}第一阶段烹饪结束，请打开炸篮将食材翻面${p.needsSauceBrush ? '并刷酱' : ''}。`
          : `${recipe.name}烤制时间到，请检查食材是否熟透。`,
      nextActionHint:
        s2Min > 0
          ? `翻面${p.needsSauceBrush ? '并刷酱' : ''}，准备进入第二阶段 ${s2Temp}°C`
          : '检查中心是否熟透',
      needsUserConfirm: true,
    });

    if (s2Min > 0) {
      stages.push({
        id: 'stage-2',
        label: `翻面后第二阶段 ${s2Temp}°C`,
        durationSec: s2Min * 60,
        temperatureC: s2Temp,
        voicePrompt: `${recipe.name}第二阶段结束，请检查食材是否彻底熟透。`,
        nextActionHint: p.needsRest ? `确认熟透后静置 ${p.restMin} 分钟锁汁` : '确认熟透后即可出锅',
        needsUserConfirm: true,
      });
    }

    if (p.needsRest && p.restMin > 0) {
      stages.push({
        id: 'rest',
        label: '出锅静置锁汁',
        durationSec: p.restMin * 60,
        voicePrompt: `${recipe.name}静置完成，烹饪完成，可以出锅享用了。`,
        nextActionHint: '装盘享用，注意防烫',
        needsUserConfirm: false,
      });
    }

    return stages;
  }

  // Non-air-fryer recipes: extract timed steps
  const timedSteps = recipe.steps.filter((s) => s.needsTimer && s.durationMin > 0);
  if (timedSteps.length > 0) {
    return timedSteps.map((s, idx) => ({
      id: `step-${s.stepNumber}`,
      label: `步骤 ${s.stepNumber}：${s.title}`,
      durationSec: Math.max(60, Math.round(s.durationMin * 60)),
      temperatureC: s.temperatureC,
      voicePrompt:
        idx === timedSteps.length - 1
          ? `${recipe.name}最后一步完成，请检查熟度，可以出锅了。`
          : `${recipe.name}${s.title}计时结束，准备进入下一步。`,
      nextActionHint: s.doneVisualCue,
      needsUserConfirm: idx < timedSteps.length - 1,
    }));
  }

  return [
    {
      id: 'main-cook',
      label: `${recipe.name} 烹饪计时`,
      durationSec: Math.max(60, recipe.cookTime * 60),
      voicePrompt: `${recipe.name}烹饪时间到，请检查食材是否熟透。`,
      nextActionHint: recipe.donenessCriteria,
      needsUserConfirm: false,
    },
  ];
}

export function buildStagesFromQuickParam(
  param: AirFryerQuickParam,
  cookwareSettings?: CookwareSettings
): TimerStage[] {
  const tempOffset = cookwareSettings?.airFryerTempOffsetC ?? 0;
  const timeOffset = cookwareSettings?.airFryerTimeOffsetMin ?? 0;
  const temp = Math.max(120, Math.min(220, param.tempC + tempOffset));
  const totalMin = Math.max(2, param.timeMin + timeOffset);

  if (param.needsFlip && totalMin >= 6) {
    const first = Math.ceil(totalMin / 2);
    const second = totalMin - first;
    return [
      {
        id: 'qp-1',
        label: `第一阶段 ${temp}°C`,
        durationSec: first * 60,
        temperatureC: temp,
        voicePrompt: `${param.ingredientName}第一阶段结束，请翻面或摇晃均匀。`,
        nextActionHint: param.flipNote,
        needsUserConfirm: true,
      },
      {
        id: 'qp-2',
        label: `第二阶段 ${temp}°C`,
        durationSec: second * 60,
        temperatureC: temp,
        voicePrompt: `${param.ingredientName}烤制完成，请检查是否熟透。`,
        nextActionHint: param.donenessNote,
        needsUserConfirm: false,
      },
    ];
  }

  return [
    {
      id: 'qp-single',
      label: `烤制 ${temp}°C`,
      durationSec: totalMin * 60,
      temperatureC: temp,
      voicePrompt: `${param.ingredientName}烤制完成，请检查是否熟透。`,
      nextActionHint: param.donenessNote,
      needsUserConfirm: false,
    },
  ];
}

export function createTimerTask(
  name: string,
  stages: TimerStage[],
  recipeId?: string,
  autoStart = false,
  now = Date.now()
): ActiveTimer {
  const firstDurationMs = (stages[0]?.durationSec ?? 60) * 1000;
  return {
    id: `timer-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    recipeId,
    stages,
    currentStageIndex: 0,
    status: autoStart ? 'running' : 'idle',
    remainingMs: firstDurationMs,
    endsAt: autoStart ? now + firstDurationMs : null,
    createdAt: now,
  };
}

/**
 * Pure timestamp tick function. Computes remaining time from wall-clock `endsAt`
 * so page refresh or background suspension is accurately recovered.
 */
export function evaluateTimerAt(
  timer: ActiveTimer,
  now: number = Date.now()
): { timer: ActiveTimer; stageJustFinished: boolean; finishedStage?: TimerStage } {
  if (timer.status !== 'running' || timer.endsAt === null) {
    return { timer, stageJustFinished: false };
  }

  const remainingMs = timer.endsAt - now;
  if (remainingMs > 0) {
    return {
      timer: { ...timer, remainingMs },
      stageJustFinished: false,
    };
  }

  const finishedStage = timer.stages[timer.currentStageIndex];
  const isLastStage = timer.currentStageIndex >= timer.stages.length - 1;

  return {
    timer: {
      ...timer,
      remainingMs: 0,
      endsAt: null,
      status: isLastStage ? 'completed' : 'waiting_confirm',
    },
    stageJustFinished: true,
    finishedStage,
  };
}

export function startOrResumeTimer(timer: ActiveTimer, now = Date.now()): ActiveTimer {
  if (timer.status === 'completed') return timer;
  if (timer.status === 'waiting_confirm') {
    return advanceToNextStage(timer, true, now);
  }
  const ms = Math.max(1000, timer.remainingMs);
  return {
    ...timer,
    status: 'running',
    remainingMs: ms,
    endsAt: now + ms,
  };
}

export function pauseTimer(timer: ActiveTimer, now = Date.now()): ActiveTimer {
  if (timer.status !== 'running' || timer.endsAt === null) return timer;
  return {
    ...timer,
    status: 'paused',
    remainingMs: Math.max(0, timer.endsAt - now),
    endsAt: null,
  };
}

export function addTimerMinutes(timer: ActiveTimer, minutes: number, now = Date.now()): ActiveTimer {
  const deltaMs = minutes * 60 * 1000;
  if (timer.status === 'running' && timer.endsAt !== null) {
    const nextEndsAt = Math.max(now + 1000, timer.endsAt + deltaMs);
    return {
      ...timer,
      endsAt: nextEndsAt,
      remainingMs: nextEndsAt - now,
    };
  }
  const nextRem = Math.max(0, timer.remainingMs + deltaMs);
  return {
    ...timer,
    remainingMs: nextRem,
    status: timer.status === 'completed' ? 'paused' : timer.status,
  };
}

export function advanceToNextStage(
  timer: ActiveTimer,
  autoStart = true,
  now = Date.now()
): ActiveTimer {
  const nextIndex = timer.currentStageIndex + 1;
  if (nextIndex >= timer.stages.length) {
    return {
      ...timer,
      status: 'completed',
      remainingMs: 0,
      endsAt: null,
    };
  }
  const durMs = timer.stages[nextIndex].durationSec * 1000;
  return {
    ...timer,
    currentStageIndex: nextIndex,
    remainingMs: durMs,
    status: autoStart ? 'running' : 'idle',
    endsAt: autoStart ? now + durMs : null,
  };
}

export function resetTimer(timer: ActiveTimer): ActiveTimer {
  const firstMs = (timer.stages[0]?.durationSec ?? 60) * 1000;
  return {
    ...timer,
    currentStageIndex: 0,
    status: 'idle',
    remainingMs: firstMs,
    endsAt: null,
  };
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  if (hours > 0) return `${hours}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}
