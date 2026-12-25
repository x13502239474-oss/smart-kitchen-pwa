import React from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export const PwaUpdatePrompt: React.FC = () => {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) return null;

  return (
    <div
      role="status"
      style={{ top: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}
      className="fixed inset-x-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-kitchen-border bg-kitchen-ink px-4 py-3 text-xs text-white shadow-elevated dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
    >
      <div className="flex items-center gap-2">
        {needRefresh ? (
          <RefreshCw className="h-4 w-4 shrink-0 text-kitchen-accent" />
        ) : (
          <WifiOff className="h-4 w-4 shrink-0 text-kitchen-herb" />
        )}
        <span>
          {needRefresh
            ? '发现食刻厨房新版本，刷新即可生效（本地个人数据不受影响）'
            : '全部 240 道菜谱已缓存就绪，断网也可离线使用！'}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {needRefresh && (
          <button
            type="button"
            onClick={() => void updateServiceWorker(true)}
            className="rounded-xl bg-kitchen-accent px-3 py-1.5 font-bold text-white"
          >
            立即更新
          </button>
        )}
        <button
          type="button"
          aria-label="关闭提示"
          onClick={() => {
            setOfflineReady(false);
            setNeedRefresh(false);
          }}
          className="rounded-full p-1 opacity-75 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
