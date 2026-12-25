import React from 'react';
import { Bell, BookOpen, ChefHat, Home, Refrigerator, Timer, User, X } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useKitchen } from '../hooks/useKitchenStore';
import { formatCountdown } from '../services/timer/timerEngine';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: '首页', icon: Home, matchExact: true },
  { to: '/recipes', label: '菜谱库', icon: BookOpen, matchExact: false },
  { to: '/fridge', label: '冰箱', icon: Refrigerator, matchExact: false },
  { to: '/cooking', label: '烹饪台', icon: ChefHat, matchExact: false },
  { to: '/profile', label: '我的', icon: User, matchExact: false },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { activeTimers, timerAlert, dismissTimerAlert, nextStageForTimer } = useKitchen();
  const location = useLocation();
  const navigate = useNavigate();

  const runningTimers = activeTimers.filter(
    (t) => t.status === 'running' || t.status === 'waiting_confirm'
  );
  const isFullscreenCooking = location.pathname.startsWith('/cook/');

  return (
    <div className="min-h-dvh bg-kitchen-bg text-kitchen-ink dark:bg-kitchen-darkBg dark:text-kitchen-darkInk">
      {/* Global Stage-Complete Alert Modal Banner */}
      {timerAlert && (
        <div
          role="alert"
          className="fixed inset-x-3 top-3 z-50 mx-auto max-w-lg rounded-2xl border-2 border-kitchen-accent bg-kitchen-surface p-4 shadow-elevated dark:bg-kitchen-darkSurface"
          style={{ marginTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-kitchen-accent text-white">
              <Bell className="h-5 w-5 animate-bounce" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-kitchen-accent">
                  {timerAlert.timerName} · {timerAlert.stageLabel}
                </p>
                <button
                  type="button"
                  aria-label="关闭提醒"
                  onClick={dismissTimerAlert}
                  className="rounded-full p-1 text-kitchen-muted hover:bg-kitchen-surfaceAlt dark:hover:bg-kitchen-darkSurfaceAlt"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-sm font-medium text-kitchen-ink dark:text-kitchen-darkInk">
                {timerAlert.voicePrompt}
              </p>
              <p className="mt-1 text-xs text-kitchen-muted dark:text-kitchen-darkMuted">
                下一步：{timerAlert.nextActionHint}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {!timerAlert.isCompleted && (
                  <button
                    type="button"
                    onClick={() => nextStageForTimer(timerAlert.timerId)}
                    className="rounded-full bg-kitchen-accent px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-kitchen-accentHover"
                  >
                    已操作，进入下一阶段
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    dismissTimerAlert();
                    navigate('/cooking');
                  }}
                  className="rounded-full border border-kitchen-border px-3.5 py-1.5 text-xs font-medium text-kitchen-ink dark:border-kitchen-darkBorder dark:text-kitchen-darkInk"
                >
                  查看烹饪台
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className={isFullscreenCooking ? 'min-h-dvh' : 'mx-auto max-w-5xl px-4 pt-safe pb-safe-nav'}>
        {children}
      </main>

      {/* Floating Active Timer Pill (when running and not on cooking page) */}
      {!isFullscreenCooking && runningTimers.length > 0 && location.pathname !== '/cooking' && (
        <button
          type="button"
          onClick={() => navigate('/cooking')}
          style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}
          className="fixed right-4 z-30 flex items-center gap-2 rounded-full bg-kitchen-ink px-3.5 py-2 text-xs font-semibold text-white shadow-elevated transition hover:scale-[1.02] dark:bg-kitchen-accent"
        >
          <Timer className="h-4 w-4 animate-pulse text-kitchen-accent dark:text-white" />
          <span className="max-w-[9rem] truncate">{runningTimers[0].name}</span>
          <span className="rounded-full bg-white/15 px-2 py-0.5 tabular-nums">
            {runningTimers[0].status === 'waiting_confirm'
              ? '待确认'
              : formatCountdown(runningTimers[0].remainingMs)}
          </span>
          {runningTimers.length > 1 && (
            <span className="text-[10px] opacity-80">+{runningTimers.length - 1}</span>
          )}
        </button>
      )}

      {/* Bottom 5-Tab Navigation Bar with iPhone Safe Area */}
      {!isFullscreenCooking && (
        <nav
          aria-label="底部主导航"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-kitchen-border bg-kitchen-surface/95 backdrop-blur-md dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface/95"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-5 px-2 pt-1.5 pb-safe-bar">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isTimerBadge = item.to === '/cooking' && runningTimers.length > 0;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.matchExact}
                  className={({ isActive }) =>
                    `relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition ${
                      isActive
                        ? 'text-kitchen-accent'
                        : 'text-kitchen-muted hover:text-kitchen-ink dark:text-kitchen-darkMuted dark:hover:text-kitchen-darkInk'
                    }`
                  }
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" />
                    {isTimerBadge && (
                      <span className="absolute -right-1.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-kitchen-accent px-1 text-[10px] font-bold text-white tabular-nums">
                        {runningTimers.length}
                      </span>
                    )}
                  </div>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
