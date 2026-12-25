import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  ChefHat,
  Download,
  Heart,
  History,
  Leaf,
  Moon,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Star,
  Sun,
  Thermometer,
  Trash2,
  Upload,
  Utensils,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { RecipeCard } from '../../components/RecipeCard';
import { useKitchen } from '../../hooks/useKitchenStore';
import { validateBackupPayload } from '../../services/database/storage';
import type { CookwareType } from '../../types';

type ProfileTab = 'favorites' | 'logs' | 'custom' | 'settings' | 'backup';

const ALL_COOKWARE: CookwareType[] = ['空气炸锅', '电饭煲', '炒锅', '煮锅', '平底锅', '微波炉', '烤箱', '不开火'];
const FLAVOR_CHOICES = ['清淡', '香辣', '微辣', '重辣', '咸鲜', '酸甜', '蒜香', '孜然', '黑椒'];
const AVOIDANCE_CHOICES = ['不吃香菜', '不吃葱', '不吃辣', '不吃蒜', '不吃内脏', '不吃海鲜'];

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    allRecipes,
    customRecipes,
    favorites,
    cookingLogs,
    cookwareSettings,
    tastePreferences,
    themeMode,
    setThemeMode,
    updateCookwareSettings,
    updateTastePreferences,
    removeCookingLog,
    removeUserCustomRecipe,
    exportBackupData,
    importBackupData,
    resetAllData,
  } = useKitchen();

  const [activeTab, setActiveTab] = useState<ProfileTab>('favorites');
  const [favQuery, setFavQuery] = useState('');
  const [customAvoidInput, setCustomAvoidInput] = useState('');
  const [confirmClearStep, setConfirmClearStep] = useState<0 | 1>(0);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const favRecipes = useMemo(() => {
    const q = favQuery.trim().toLowerCase();
    return favorites
      .map((id) => allRecipes.find((r) => r.id === id))
      .filter((r): r is NonNullable<typeof r> => Boolean(r))
      .filter((r) => !q || r.name.toLowerCase().includes(q) || r.cookware.some((c) => c.includes(q)));
  }, [favorites, allRecipes, favQuery]);

  const showStatus = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    window.setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleExportJson = () => {
    const backup = exportBackupData();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-kitchen-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showStatus('ok', '已导出完整个人数据 JSON 备份文件');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const validated = validateBackupPayload(parsed);
      if (!validated.ok) {
        showStatus('err', `导入校验失败：${validated.error}`);
        return;
      }
      await importBackupData(validated.data);
      showStatus('ok', '备份数据校验通过并已成功恢复！');
    } catch {
      showStatus('err', '导入失败：文件不是有效的 JSON 格式');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddCustomAvoidance = (e: React.FormEvent) => {
    e.preventDefault();
    const val = customAvoidInput.trim();
    if (!val) return;
    if (!tastePreferences.customAvoidances.includes(val)) {
      updateTastePreferences({
        ...tastePreferences,
        customAvoidances: [...tastePreferences.customAvoidances, val],
      });
    }
    setCustomAvoidInput('');
  };

  return (
    <div className="space-y-5 pb-4">
      {statusMsg && (
        <div
          className={`fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl px-4 py-3 text-center text-xs font-bold text-white shadow-elevated ${
            statusMsg.type === 'ok' ? 'bg-kitchen-herb' : 'bg-red-600'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Profile Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">我的个人厨房中心</h1>
          <p className="text-xs text-kitchen-muted">
            纯本地隐私存储 · 收藏 {favorites.length} 道 · 烹饪记录 {cookingLogs.length} 次 · 专属配方 {customRecipes.length} 道
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-2xl border border-kitchen-border bg-kitchen-surface p-1 text-xs dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
          {(['light', 'dark', 'system'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setThemeMode(mode)}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold ${
                themeMode === mode ? 'bg-kitchen-accent text-white' : 'text-kitchen-muted'
              }`}
            >
              {mode === 'light' && <Sun className="h-3.5 w-3.5" />}
              {mode === 'dark' && <Moon className="h-3.5 w-3.5" />}
              {mode === 'light' ? '浅色' : mode === 'dark' ? '深色' : '跟随系统'}
            </button>
          ))}
        </div>
      </header>

      {/* Handy Sub-Tools Quick Links */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Link
          to="/shopping"
          className="flex items-center gap-2 rounded-2xl border border-kitchen-border bg-kitchen-surface px-3 py-2.5 text-xs font-bold shadow-soft hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <ShoppingCart className="h-4 w-4 text-kitchen-accent" />
          买菜清单
        </Link>
        <Link
          to="/airfryer-chart"
          className="flex items-center gap-2 rounded-2xl border border-kitchen-border bg-kitchen-surface px-3 py-2.5 text-xs font-bold shadow-soft hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <Thermometer className="h-4 w-4 text-kitchen-accent" />
          烤制速查表
        </Link>
        <Link
          to="/seasoning"
          className="flex items-center gap-2 rounded-2xl border border-kitchen-border bg-kitchen-surface px-3 py-2.5 text-xs font-bold shadow-soft hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <Utensils className="h-4 w-4 text-kitchen-amber" />
          万能调味工坊
        </Link>
        <Link
          to="/fat-loss"
          className="flex items-center gap-2 rounded-2xl border border-kitchen-border bg-kitchen-surface px-3 py-2.5 text-xs font-bold shadow-soft hover:border-kitchen-herb dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
        >
          <Leaf className="h-4 w-4 text-kitchen-herb" />
          减脂专区
        </Link>
      </div>

      {/* 5 Section Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {(
          [
            { id: 'favorites', label: `我的收藏 (${favorites.length})`, icon: Heart },
            { id: 'logs', label: `烹饪记录 (${cookingLogs.length})`, icon: History },
            { id: 'custom', label: `专属配方 (${customRecipes.length})`, icon: Bookmark },
            { id: 'settings', label: '厨具与口味', icon: Settings },
            { id: 'backup', label: '数据备份', icon: Download },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                activeTab === t.id
                  ? 'bg-kitchen-ink text-white dark:bg-kitchen-accent'
                  : 'bg-kitchen-surface border border-kitchen-border text-kitchen-muted dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Favorites */}
      {activeTab === 'favorites' && (
        <section className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-kitchen-muted" />
            <input
              type="search"
              value={favQuery}
              onChange={(e) => setFavQuery(e.target.value)}
              placeholder="在收藏中搜索菜名或厨具..."
              className="w-full rounded-2xl border border-kitchen-border bg-kitchen-surface py-2.5 pl-10 pr-4 text-sm dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
            />
          </div>
          {favRecipes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-8 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
              <p className="text-sm font-bold">还没有收藏的菜谱</p>
              <Link
                to="/recipes"
                className="mt-3 inline-block rounded-full bg-kitchen-accent px-5 py-2 text-xs font-bold text-white"
              >
                去逛 240 道菜谱库
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {favRecipes.map((r) => (
                <RecipeCard key={r.id} recipe={r} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Cooking Logs */}
      {activeTab === 'logs' && (
        <section className="space-y-3">
          {cookingLogs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-8 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
              <p className="text-sm font-bold">还没有烹饪记录</p>
              <p className="mt-1 text-xs text-kitchen-muted">
                从任意菜谱点击「开始做菜」并完成出锅后，可保存实测温度、评分和成品照片
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cookingLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/recipe/${log.recipeId}`}
                        className="text-base font-extrabold hover:text-kitchen-accent"
                      >
                        {log.recipeName}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-kitchen-muted tabular-nums">
                        <span>{log.date}</span>
                        <span>实际耗时 {log.actualDurationMin} 分钟</span>
                        {log.actualTempC && <span>实测 {log.actualTempC}°C</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-kitchen-amber">
                        <Star className="h-3.5 w-3.5 fill-kitchen-amber" /> {log.rating}
                      </span>
                      <button
                        type="button"
                        aria-label="删除记录"
                        onClick={() => void removeCookingLog(log.id)}
                        className="rounded-lg p-1 text-kitchen-muted hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {log.notes && (
                    <p className="mt-2 rounded-xl bg-kitchen-bg p-2.5 text-xs dark:bg-kitchen-darkBg">
                      {log.notes}
                    </p>
                  )}
                  {log.photoDataUrl && (
                    <img
                      src={log.photoDataUrl}
                      alt={log.recipeName}
                      className="mt-2.5 h-44 w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigate(`/cook/${log.recipeId}`)}
                      className="inline-flex items-center gap-1 rounded-xl bg-kitchen-accentSoft px-3 py-1.5 text-xs font-bold text-kitchen-accent"
                    >
                      <ChefHat className="h-3.5 w-3.5" />
                      再做一次
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Custom Personal Recipes */}
      {activeTab === 'custom' && (
        <section className="space-y-3">
          {customRecipes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-kitchen-border bg-kitchen-surface p-8 text-center dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
              <p className="text-sm font-bold">还没有保存的专属配方</p>
              <p className="mt-1 text-xs text-kitchen-muted">
                打开任意内置菜谱详情页，点击右上角「存为专属配方」即可微调温度/时间/备注并保存为个人版本，绝不覆盖原菜谱
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {customRecipes.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-kitchen-border bg-kitchen-surface p-3.5 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
                >
                  <Link to={`/recipe/${r.id}`} className="min-w-0 flex-1">
                    <div className="truncate text-sm font-extrabold">{r.name}</div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-kitchen-muted">{r.description}</p>
                  </Link>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/cook/${r.id}`)}
                      className="rounded-xl bg-kitchen-accent px-3 py-1.5 text-xs font-bold text-white"
                    >
                      开做
                    </button>
                    <button
                      type="button"
                      aria-label={`删除 ${r.name}`}
                      onClick={() => void removeUserCustomRecipe(r.id)}
                      className="rounded-xl p-1.5 text-kitchen-muted hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 4: Cookware & Taste Preferences */}
      {activeTab === 'settings' && (
        <section className="space-y-4">
          {/* My Cookware */}
          <div className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <h2 className="text-base font-extrabold">我的厨具配置</h2>
            <p className="mt-0.5 text-xs text-kitchen-muted">
              首页智能推荐会优先匹配你拥有的厨具
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALL_COOKWARE.map((cw) => {
                const owned = cookwareSettings.owned.includes(cw);
                return (
                  <button
                    key={cw}
                    type="button"
                    onClick={() => {
                      const next = owned
                        ? cookwareSettings.owned.filter((c) => c !== cw)
                        : [...cookwareSettings.owned, cw];
                      updateCookwareSettings({ ...cookwareSettings, owned: next });
                    }}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                      owned
                        ? 'border-kitchen-accent bg-kitchen-accent text-white'
                        : 'border-kitchen-border bg-kitchen-bg text-kitchen-muted dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg'
                    }`}
                  >
                    {owned ? '✓ ' : '+ '}
                    {cw}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-kitchen-border pt-4 text-xs dark:border-kitchen-darkBorder sm:grid-cols-2">
              <div>
                <label className="font-bold">空气炸锅型号备注</label>
                <input
                  type="text"
                  value={cookwareSettings.airFryerModel}
                  onChange={(e) =>
                    updateCookwareSettings({ ...cookwareSettings, airFryerModel: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div>
                <label className="font-bold">空气炸锅容量（升 L）</label>
                <input
                  type="number"
                  min={2}
                  max={15}
                  step={0.5}
                  value={cookwareSettings.airFryerCapacityL}
                  onChange={(e) =>
                    updateCookwareSettings({
                      ...cookwareSettings,
                      airFryerCapacityL: Number(e.target.value) || 4.5,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-2 text-sm tabular-nums dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
              </div>
              <div>
                <label className="font-bold">
                  个人温度校准偏移：{cookwareSettings.airFryerTempOffsetC >= 0 ? '+' : ''}
                  {cookwareSettings.airFryerTempOffsetC}°C
                </label>
                <input
                  type="range"
                  min={-20}
                  max={20}
                  step={5}
                  value={cookwareSettings.airFryerTempOffsetC}
                  onChange={(e) =>
                    updateCookwareSettings({
                      ...cookwareSettings,
                      airFryerTempOffsetC: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-kitchen-accent"
                />
              </div>
              <div>
                <label className="font-bold">
                  个人时间校准偏移：{cookwareSettings.airFryerTimeOffsetMin >= 0 ? '+' : ''}
                  {cookwareSettings.airFryerTimeOffsetMin} 分钟
                </label>
                <input
                  type="range"
                  min={-5}
                  max={10}
                  step={1}
                  value={cookwareSettings.airFryerTimeOffsetMin}
                  onChange={(e) =>
                    updateCookwareSettings({
                      ...cookwareSettings,
                      airFryerTimeOffsetMin: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-kitchen-accent"
                />
              </div>
            </div>
            <p className="mt-2 text-[11px] text-kitchen-muted">
              * 校准偏移仅作为针对自家空气炸锅火候的个人经验参考，肉类熟度请务必以实际中心检查为准。
            </p>
          </div>

          {/* Taste Preferences & Avoidances */}
          <div className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-4 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <h2 className="text-base font-extrabold">我的口味偏好与忌口</h2>
            <p className="mt-0.5 text-xs text-kitchen-muted">
              首页推荐算法会优先推送喜爱口味，并严格过滤已勾选的忌口
            </p>

            <div className="mt-3">
              <div className="text-xs font-bold text-kitchen-muted">偏爱风味</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {FLAVOR_CHOICES.map((fl) => {
                  const active = tastePreferences.preferredFlavors.includes(fl);
                  return (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? tastePreferences.preferredFlavors.filter((x) => x !== fl)
                          : [...tastePreferences.preferredFlavors, fl];
                        updateTastePreferences({ ...tastePreferences, preferredFlavors: next });
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        active
                          ? 'bg-kitchen-herb text-white'
                          : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                      }`}
                    >
                      {fl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs font-bold text-kitchen-muted">忌口过滤</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {AVOIDANCE_CHOICES.map((av) => {
                  const active = tastePreferences.avoidances.includes(av);
                  return (
                    <button
                      key={av}
                      type="button"
                      onClick={() => {
                        const next = active
                          ? tastePreferences.avoidances.filter((x) => x !== av)
                          : [...tastePreferences.avoidances, av];
                        updateTastePreferences({ ...tastePreferences, avoidances: next });
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        active
                          ? 'bg-red-600 text-white'
                          : 'bg-kitchen-surfaceAlt text-kitchen-muted dark:bg-kitchen-darkSurfaceAlt'
                      }`}
                    >
                      {av}
                    </button>
                  );
                })}
                {tastePreferences.customAvoidances.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() =>
                      updateTastePreferences({
                        ...tastePreferences,
                        customAvoidances: tastePreferences.customAvoidances.filter((x) => x !== av),
                      })
                    }
                    className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white"
                  >
                    {av} ×
                  </button>
                ))}
              </div>
              <form onSubmit={handleAddCustomAvoidance} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={customAvoidInput}
                  onChange={(e) => setCustomAvoidInput(e.target.value)}
                  placeholder="添加自定义忌口，如：不吃洋葱、不吃羊肉"
                  className="flex-1 rounded-xl border border-kitchen-border bg-kitchen-bg px-3 py-1.5 text-xs dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-xl bg-kitchen-ink px-3 py-1.5 text-xs font-bold text-white dark:bg-kitchen-accent"
                >
                  <Plus className="h-3.5 w-3.5" />
                  添加
                </button>
              </form>
            </div>
          </div>
        </section>
      )}

      {/* Tab 5: Backup, Restore & Reset */}
      {activeTab === 'backup' && (
        <section className="space-y-4">
          <div className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-5 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <h2 className="text-base font-extrabold">数据备份与恢复（纯本地 JSON）</h2>
            <p className="mt-1 text-xs leading-relaxed text-kitchen-muted">
              本应用无任何云端服务器，所有收藏、冰箱库存、购物清单、烹饪记录与成品照片均保存在当前设备。换手机或清理浏览器缓存前建议导出 JSON 备份。
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-kitchen-accent px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-kitchen-accentHover"
              >
                <Download className="h-4 w-4" />
                导出 JSON 备份文件
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-kitchen-border bg-kitchen-bg px-5 py-2.5 text-xs font-bold text-kitchen-ink hover:border-kitchen-accent dark:border-kitchen-darkBorder dark:bg-kitchen-darkBg dark:text-kitchen-darkInk"
              >
                <Upload className="h-4 w-4" />
                导入并恢复备份
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>

          <div className="rounded-3xl border border-kitchen-border bg-kitchen-surface p-5 shadow-soft dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface">
            <h2 className="text-sm font-extrabold">添加到手机主屏幕指南（PWA 离线安装）</h2>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-kitchen-muted">
              <li>• <strong>iPhone (Safari)</strong>：点击底部「分享」图标 → 选择「添加到主屏幕」→ 点击右上角「添加」，即可像原生 App 一样全屏离线运行。</li>
              <li>• <strong>Android (Chrome / Edge)</strong>：点击右上角菜单 → 选择「安装应用」或「添加到主屏幕」。</li>
              <li>• <strong>Windows / Mac 桌面</strong>：点击浏览器地址栏右侧的「安装」小图标即可独立窗口运行。</li>
            </ul>
          </div>

          {/* Two-step Confirmed Clear Personal Data */}
          <div className="rounded-3xl border border-red-200 bg-red-50/70 p-5 dark:border-red-900/40 dark:bg-red-950/20">
            <div className="flex items-center gap-2 text-sm font-extrabold text-red-700 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" />
              清除本机全部个人数据
            </div>
            <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/80">
              此操作将重置收藏、冰箱库存、购物清单、烹饪记录与专属配方（不会影响内置 240 道菜谱）。清除前建议先导出备份。
            </p>
            {confirmClearStep === 0 ? (
              <button
                type="button"
                onClick={() => setConfirmClearStep(1)}
                className="mt-3 rounded-xl border border-red-300 bg-white px-4 py-2 text-xs font-bold text-red-700 dark:border-red-800 dark:bg-transparent dark:text-red-400"
              >
                清除个人数据
              </button>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await resetAllData();
                    setConfirmClearStep(0);
                    showStatus('ok', '已安全清除全部本机个人数据');
                  }}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
                >
                  二次确认：立即永久清除
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearStep(0)}
                  className="rounded-xl border border-kitchen-border bg-white px-4 py-2 text-xs font-semibold dark:border-kitchen-darkBorder dark:bg-kitchen-darkSurface"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
