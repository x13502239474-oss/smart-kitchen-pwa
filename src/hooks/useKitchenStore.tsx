import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BUILTIN_RECIPES } from '../data/recipes';
import { CANONICAL_INGREDIENTS } from '../data/ingredients';
import {
  clearAllUserData,
  DEFAULT_COOKWARE_SETTINGS,
  DEFAULT_FRIDGE_ITEMS,
  DEFAULT_TASTE_PREFERENCES,
  deleteCookingLog,
  deleteCustomRecipe,
  loadActiveTimersSync,
  loadCookingLogs,
  loadCustomRecipes,
  loadKV,
  readLS,
  saveActiveTimersSync,
  saveCookingLog,
  saveCustomRecipe,
  saveKV,
  todayIso,
} from '../services/database/storage';
import { mergeShoppingItems } from '../services/matching/fridgeMatcher';
import {
  playKitchenChime,
  showBrowserNotification,
  speakChinese,
  unlockAudioByUserGesture,
} from '../services/speech/speechService';
import {
  addTimerMinutes,
  advanceToNextStage,
  createTimerTask,
  evaluateTimerAt,
  pauseTimer,
  resetTimer,
  startOrResumeTimer,
} from '../services/timer/timerEngine';
import type {
  ActiveTimer,
  CanonicalIngredient,
  CookingLog,
  CookwareSettings,
  FridgeItem,
  IngredientCategory,
  Recipe,
  ShoppingItem,
  TastePreferences,
  TimerStage,
  UserDataBackup,
} from '../types';

export interface TimerAlertBanner {
  timerId: string;
  timerName: string;
  stageLabel: string;
  voicePrompt: string;
  nextActionHint: string;
  isCompleted: boolean;
}

interface KitchenContextValue {
  allRecipes: Recipe[];
  customRecipes: Recipe[];
  favorites: string[];
  fridgeItems: FridgeItem[];
  customIngredients: CanonicalIngredient[];
  allCanonicalIngredients: CanonicalIngredient[];
  shoppingList: ShoppingItem[];
  cookingLogs: CookingLog[];
  cookwareSettings: CookwareSettings;
  tastePreferences: TastePreferences;
  recentCookedIds: string[];
  activeTimers: ActiveTimer[];
  voiceEnabled: boolean;
  soundEnabled: boolean;
  themeMode: 'system' | 'light' | 'dark';
  timerAlert: TimerAlertBanner | null;
  dismissTimerAlert: () => void;

  getRecipeById: (id: string) => Recipe | undefined;
  toggleFavorite: (recipeId: string) => void;
  setThemeMode: (mode: 'system' | 'light' | 'dark') => void;
  setVoiceEnabled: (enabled: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;

  // Fridge actions
  upsertFridgeItem: (item: FridgeItem) => void;
  quickToggleFridgeIngredient: (ingredient: CanonicalIngredient) => void;
  removeFridgeItem: (id: string) => void;
  addCustomIngredient: (name: string, category: IngredientCategory, unit?: string) => CanonicalIngredient;
  deductFridgeIngredients: (deductions: { ingredientId: string; amount: number }[]) => void;

  // Shopping actions
  addToShoppingList: (items: Omit<ShoppingItem, 'id' | 'checked'>[]) => void;
  toggleShoppingItem: (id: string) => void;
  updateShoppingAmount: (id: string, amount: number) => void;
  removeShoppingItem: (id: string) => void;
  clearCheckedShopping: () => void;
  moveCheckedShoppingToFridge: () => number;

  // Cooking logs & custom recipes
  addCookingLog: (log: Omit<CookingLog, 'id'>) => Promise<void>;
  removeCookingLog: (id: string) => Promise<void>;
  saveUserCustomRecipe: (recipe: Recipe) => Promise<void>;
  removeUserCustomRecipe: (id: string) => Promise<void>;

  // Settings
  updateCookwareSettings: (next: CookwareSettings) => void;
  updateTastePreferences: (next: TastePreferences) => void;

  // Timers
  addTimerTask: (name: string, stages: TimerStage[], recipeId?: string, autoStart?: boolean) => string;
  startTimer: (id: string) => void;
  pauseTimerById: (id: string) => void;
  addMinutesToTimer: (id: string, minutes: number) => void;
  nextStageForTimer: (id: string) => void;
  resetTimerById: (id: string) => void;
  removeTimerById: (id: string) => void;

  // Backup / restore
  exportBackupData: () => UserDataBackup;
  importBackupData: (backup: UserDataBackup) => Promise<void>;
  resetAllData: () => Promise<void>;
}

const KitchenContext = createContext<KitchenContextValue | null>(null);

export const KitchenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<string[]>(() => readLS('favorites', ['af-meat-01', 'rc-rice-01', 'sf-01']));
  const [fridgeItems, setFridgeItems] = useState<FridgeItem[]>(() => readLS('fridgeItems', DEFAULT_FRIDGE_ITEMS));
  const [customIngredients, setCustomIngredients] = useState<CanonicalIngredient[]>(() => readLS('customIngredients', []));
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(() => readLS('shoppingList', []));
  const [cookingLogs, setCookingLogs] = useState<CookingLog[]>([]);
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>([]);
  const [cookwareSettings, setCookwareSettings] = useState<CookwareSettings>(() =>
    readLS('cookwareSettings', DEFAULT_COOKWARE_SETTINGS)
  );
  const [tastePreferences, setTastePreferences] = useState<TastePreferences>(() =>
    readLS('tastePreferences', DEFAULT_TASTE_PREFERENCES)
  );
  const [recentCookedIds, setRecentCookedIds] = useState<string[]>(() => readLS('recentCookedIds', []));
  const [activeTimers, setActiveTimers] = useState<ActiveTimer[]>(() => loadActiveTimersSync());
  const [voiceEnabled, setVoiceEnabledState] = useState<boolean>(() => readLS('voiceEnabled', true));
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => readLS('soundEnabled', true));
  const [themeMode, setThemeModeState] = useState<'system' | 'light' | 'dark'>(() => readLS('themeMode', 'system'));
  const [timerAlert, setTimerAlert] = useState<TimerAlertBanner | null>(null);

  const voiceRef = useRef(voiceEnabled);
  const soundRef = useRef(soundEnabled);
  voiceRef.current = voiceEnabled;
  soundRef.current = soundEnabled;

  // Hydrate async IndexedDB stores on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [logs, customs, favs, fridge, shop, cw, tp, recent] = await Promise.all([
        loadCookingLogs(),
        loadCustomRecipes(),
        loadKV<string[]>('favorites', ['af-meat-01', 'rc-rice-01', 'sf-01']),
        loadKV<FridgeItem[]>('fridgeItems', DEFAULT_FRIDGE_ITEMS),
        loadKV<ShoppingItem[]>('shoppingList', []),
        loadKV<CookwareSettings>('cookwareSettings', DEFAULT_COOKWARE_SETTINGS),
        loadKV<TastePreferences>('tastePreferences', DEFAULT_TASTE_PREFERENCES),
        loadKV<string[]>('recentCookedIds', []),
      ]);
      if (!mounted) return;
      setCookingLogs(logs);
      setCustomRecipes(customs);
      setFavorites(favs);
      setFridgeItems(fridge);
      setShoppingList(shop);
      setCookwareSettings(cw);
      setTastePreferences(tp);
      setRecentCookedIds(recent);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Theme application
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      const shouldDark = themeMode === 'dark' || (themeMode === 'system' && prefersDark);
      root.classList.toggle('dark', shouldDark);
    };
    apply();
    const mql = window.matchMedia?.('(prefers-color-scheme: dark)');
    mql?.addEventListener?.('change', apply);
    return () => mql?.removeEventListener?.('change', apply);
  }, [themeMode]);

  // Timestamp-based timer tick & visibility recovery
  const tickTimers = useCallback(() => {
    const now = Date.now();
    setActiveTimers((prev) => {
      let changed = false;
      let alertPayload: TimerAlertBanner | null = null;
      const next = prev.map((t) => {
        if (t.status !== 'running') return t;
        const { timer: updated, stageJustFinished, finishedStage } = evaluateTimerAt(t, now);
        if (updated.remainingMs !== t.remainingMs || updated.status !== t.status) {
          changed = true;
        }
        if (stageJustFinished && finishedStage) {
          alertPayload = {
            timerId: updated.id,
            timerName: updated.name,
            stageLabel: finishedStage.label,
            voicePrompt: finishedStage.voicePrompt,
            nextActionHint: finishedStage.nextActionHint,
            isCompleted: updated.status === 'completed',
          };
        }
        return updated;
      });
      if (changed) {
        saveActiveTimersSync(next);
      }
      if (alertPayload) {
        const alert: TimerAlertBanner = alertPayload;
        setTimerAlert(alert);
        if (soundRef.current) playKitchenChime();
        if (voiceRef.current) speakChinese(alert.voicePrompt);
        showBrowserNotification(`食刻厨房 · ${alert.timerName}`, alert.voicePrompt);
      }
      return changed ? next : prev;
    });
  }, []);

  useEffect(() => {
    tickTimers();
    const interval = window.setInterval(tickTimers, 500);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        tickTimers();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', tickTimers);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', tickTimers);
    };
  }, [tickTimers]);

  const allRecipes = useMemo(() => [...customRecipes, ...BUILTIN_RECIPES], [customRecipes]);
  const allCanonicalIngredients = useMemo(
    () => [...CANONICAL_INGREDIENTS, ...customIngredients],
    [customIngredients]
  );

  const getRecipeById = useCallback(
    (id: string) => allRecipes.find((r) => r.id === id),
    [allRecipes]
  );

  const toggleFavorite = useCallback((recipeId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [recipeId, ...prev];
      void saveKV('favorites', next);
      return next;
    });
  }, []);

  const setThemeMode = useCallback((mode: 'system' | 'light' | 'dark') => {
    setThemeModeState(mode);
    void saveKV('themeMode', mode);
  }, []);

  const setVoiceEnabled = useCallback((enabled: boolean) => {
    setVoiceEnabledState(enabled);
    void saveKV('voiceEnabled', enabled);
  }, []);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    void saveKV('soundEnabled', enabled);
  }, []);

  const upsertFridgeItem = useCallback((item: FridgeItem) => {
    setFridgeItems((prev) => {
      const idx = prev.findIndex((f) => f.id === item.id || f.ingredientId === item.ingredientId);
      const next =
        idx >= 0 ? prev.map((f, i) => (i === idx ? item : f)) : [item, ...prev];
      void saveKV('fridgeItems', next);
      return next;
    });
  }, []);

  const quickToggleFridgeIngredient = useCallback((ingredient: CanonicalIngredient) => {
    setFridgeItems((prev) => {
      const exists = prev.find((f) => f.ingredientId === ingredient.id);
      const next = exists
        ? prev.filter((f) => f.ingredientId !== ingredient.id)
        : [
            {
              id: `fr-${ingredient.id}-${Date.now()}`,
              ingredientId: ingredient.id,
              name: ingredient.name,
              category: ingredient.category,
              quantity: ingredient.defaultAmount,
              unit: ingredient.defaultUnit,
              purchaseDate: todayIso(),
              shelfLifeDays: ingredient.defaultShelfLifeDays,
              storage: ingredient.defaultStorage,
            },
            ...prev,
          ];
      void saveKV('fridgeItems', next);
      return next;
    });
  }, []);

  const removeFridgeItem = useCallback((id: string) => {
    setFridgeItems((prev) => {
      const next = prev.filter((f) => f.id !== id);
      void saveKV('fridgeItems', next);
      return next;
    });
  }, []);

  const addCustomIngredient = useCallback(
    (name: string, category: IngredientCategory, unit = 'g'): CanonicalIngredient => {
      const id = `custom-ing-${Date.now()}`;
      const newIng: CanonicalIngredient = {
        id,
        name: name.trim(),
        aliases: [],
        category,
        defaultUnit: unit,
        defaultAmount: unit === 'g' ? 200 : 2,
        defaultShelfLifeDays: 5,
        defaultStorage: category === '调料' || category === '主食' ? '常温' : '冷藏',
        substitutes: [],
        accentColor: '#E25822',
      };
      setCustomIngredients((prev) => {
        const next = [newIng, ...prev];
        void saveKV('customIngredients', next);
        return next;
      });
      return newIng;
    },
    []
  );

  const deductFridgeIngredients = useCallback(
    (deductions: { ingredientId: string; amount: number }[]) => {
      setFridgeItems((prev) => {
        const next = prev
          .map((item) => {
            const d = deductions.find((x) => x.ingredientId === item.ingredientId);
            if (!d) return item;
            const remaining = Math.max(0, Math.round((item.quantity - d.amount) * 10) / 10);
            return { ...item, quantity: remaining };
          })
          .filter((item) => item.quantity > 0);
        void saveKV('fridgeItems', next);
        return next;
      });
    },
    []
  );

  const addToShoppingList = useCallback((items: Omit<ShoppingItem, 'id' | 'checked'>[]) => {
    setShoppingList((prev) => {
      const next = mergeShoppingItems(prev, items);
      void saveKV('shoppingList', next);
      return next;
    });
  }, []);

  const toggleShoppingItem = useCallback((id: string) => {
    setShoppingList((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );
      void saveKV('shoppingList', next);
      return next;
    });
  }, []);

  const updateShoppingAmount = useCallback((id: string, amount: number) => {
    setShoppingList((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, amount: Math.max(0.5, amount) } : item
      );
      void saveKV('shoppingList', next);
      return next;
    });
  }, []);

  const removeShoppingItem = useCallback((id: string) => {
    setShoppingList((prev) => {
      const next = prev.filter((item) => item.id !== id);
      void saveKV('shoppingList', next);
      return next;
    });
  }, []);

  const clearCheckedShopping = useCallback(() => {
    setShoppingList((prev) => {
      const next = prev.filter((item) => !item.checked);
      void saveKV('shoppingList', next);
      return next;
    });
  }, []);

  const moveCheckedShoppingToFridge = useCallback((): number => {
    const checkedItems = shoppingList.filter((i) => i.checked);
    if (checkedItems.length === 0) return 0;

    setFridgeItems((prev) => {
      const next = [...prev];
      for (const s of checkedItems) {
        const canonical = allCanonicalIngredients.find((c) => c.id === s.ingredientId);
        const existingIdx = next.findIndex((f) => f.ingredientId === s.ingredientId);
        if (existingIdx >= 0 && next[existingIdx].unit === s.unit) {
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: Math.round((next[existingIdx].quantity + s.amount) * 10) / 10,
            purchaseDate: todayIso(),
          };
        } else {
          next.unshift({
            id: `fr-shop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            ingredientId: s.ingredientId,
            name: s.name,
            category: s.category,
            quantity: s.amount,
            unit: s.unit,
            purchaseDate: todayIso(),
            shelfLifeDays: canonical?.defaultShelfLifeDays ?? 7,
            storage: canonical?.defaultStorage ?? '冷藏',
          });
        }
      }
      void saveKV('fridgeItems', next);
      return next;
    });

    setShoppingList((prev) => {
      const next = prev.filter((i) => !i.checked);
      void saveKV('shoppingList', next);
      return next;
    });

    return checkedItems.length;
  }, [shoppingList, allCanonicalIngredients]);

  const addCookingLog = useCallback(async (logData: Omit<CookingLog, 'id'>) => {
    const fullLog: CookingLog = {
      ...logData,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    await saveCookingLog(fullLog);
    setCookingLogs((prev) => [fullLog, ...prev]);
    setRecentCookedIds((prev) => {
      const next = [logData.recipeId, ...prev.filter((id) => id !== logData.recipeId)].slice(0, 20);
      void saveKV('recentCookedIds', next);
      return next;
    });
  }, []);

  const removeCookingLog = useCallback(async (id: string) => {
    await deleteCookingLog(id);
    setCookingLogs((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const saveUserCustomRecipe = useCallback(async (recipe: Recipe) => {
    const normalized: Recipe = { ...recipe, isCustom: true };
    await saveCustomRecipe(normalized);
    setCustomRecipes((prev) => [normalized, ...prev.filter((r) => r.id !== normalized.id)]);
  }, []);

  const removeUserCustomRecipe = useCallback(async (id: string) => {
    await deleteCustomRecipe(id);
    setCustomRecipes((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const updateCookwareSettings = useCallback((next: CookwareSettings) => {
    setCookwareSettings(next);
    void saveKV('cookwareSettings', next);
  }, []);

  const updateTastePreferences = useCallback((next: TastePreferences) => {
    setTastePreferences(next);
    void saveKV('tastePreferences', next);
  }, []);

  const addTimerTask = useCallback(
    (name: string, stages: TimerStage[], recipeId?: string, autoStart = false): string => {
      if (autoStart) unlockAudioByUserGesture();
      const task = createTimerTask(name, stages, recipeId, autoStart);
      setActiveTimers((prev) => {
        const next = [task, ...prev];
        saveActiveTimersSync(next);
        return next;
      });
      return task.id;
    },
    []
  );

  const startTimer = useCallback((id: string) => {
    unlockAudioByUserGesture();
    setActiveTimers((prev) => {
      const next = prev.map((t) => (t.id === id ? startOrResumeTimer(t) : t));
      saveActiveTimersSync(next);
      return next;
    });
  }, []);

  const pauseTimerById = useCallback((id: string) => {
    setActiveTimers((prev) => {
      const next = prev.map((t) => (t.id === id ? pauseTimer(t) : t));
      saveActiveTimersSync(next);
      return next;
    });
  }, []);

  const addMinutesToTimer = useCallback((id: string, minutes: number) => {
    setActiveTimers((prev) => {
      const next = prev.map((t) => (t.id === id ? addTimerMinutes(t, minutes) : t));
      saveActiveTimersSync(next);
      return next;
    });
  }, []);

  const nextStageForTimer = useCallback((id: string) => {
    unlockAudioByUserGesture();
    setActiveTimers((prev) => {
      const next = prev.map((t) => (t.id === id ? advanceToNextStage(t, true) : t));
      saveActiveTimersSync(next);
      return next;
    });
    setTimerAlert((curr) => (curr?.timerId === id ? null : curr));
  }, []);

  const resetTimerById = useCallback((id: string) => {
    setActiveTimers((prev) => {
      const next = prev.map((t) => (t.id === id ? resetTimer(t) : t));
      saveActiveTimersSync(next);
      return next;
    });
  }, []);

  const removeTimerById = useCallback((id: string) => {
    setActiveTimers((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveActiveTimersSync(next);
      return next;
    });
    setTimerAlert((curr) => (curr?.timerId === id ? null : curr));
  }, []);

  const exportBackupData = useCallback((): UserDataBackup => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      favorites,
      fridgeItems,
      customIngredients,
      shoppingList,
      cookingLogs,
      customRecipes,
      cookwareSettings,
      tastePreferences,
      recentCookedIds,
      themeMode,
    };
  }, [
    favorites,
    fridgeItems,
    customIngredients,
    shoppingList,
    cookingLogs,
    customRecipes,
    cookwareSettings,
    tastePreferences,
    recentCookedIds,
    themeMode,
  ]);

  const importBackupData = useCallback(async (backup: UserDataBackup) => {
    setFavorites(backup.favorites);
    setFridgeItems(backup.fridgeItems);
    setCustomIngredients(backup.customIngredients);
    setShoppingList(backup.shoppingList);
    setCookwareSettings(backup.cookwareSettings);
    setTastePreferences(backup.tastePreferences);
    setRecentCookedIds(backup.recentCookedIds);
    setThemeModeState(backup.themeMode);

    await Promise.all([
      saveKV('favorites', backup.favorites),
      saveKV('fridgeItems', backup.fridgeItems),
      saveKV('customIngredients', backup.customIngredients),
      saveKV('shoppingList', backup.shoppingList),
      saveKV('cookwareSettings', backup.cookwareSettings),
      saveKV('tastePreferences', backup.tastePreferences),
      saveKV('recentCookedIds', backup.recentCookedIds),
      saveKV('themeMode', backup.themeMode),
    ]);

    for (const log of backup.cookingLogs) {
      await saveCookingLog(log);
    }
    for (const cr of backup.customRecipes) {
      await saveCustomRecipe(cr);
    }
    setCookingLogs(backup.cookingLogs);
    setCustomRecipes(backup.customRecipes);
  }, []);

  const resetAllData = useCallback(async () => {
    await clearAllUserData();
    setFavorites([]);
    setFridgeItems(DEFAULT_FRIDGE_ITEMS);
    setCustomIngredients([]);
    setShoppingList([]);
    setCookingLogs([]);
    setCustomRecipes([]);
    setCookwareSettings(DEFAULT_COOKWARE_SETTINGS);
    setTastePreferences(DEFAULT_TASTE_PREFERENCES);
    setRecentCookedIds([]);
    setActiveTimers([]);
  }, []);

  const value: KitchenContextValue = {
    allRecipes,
    customRecipes,
    favorites,
    fridgeItems,
    customIngredients,
    allCanonicalIngredients,
    shoppingList,
    cookingLogs,
    cookwareSettings,
    tastePreferences,
    recentCookedIds,
    activeTimers,
    voiceEnabled,
    soundEnabled,
    themeMode,
    timerAlert,
    dismissTimerAlert: () => setTimerAlert(null),
    getRecipeById,
    toggleFavorite,
    setThemeMode,
    setVoiceEnabled,
    setSoundEnabled,
    upsertFridgeItem,
    quickToggleFridgeIngredient,
    removeFridgeItem,
    addCustomIngredient,
    deductFridgeIngredients,
    addToShoppingList,
    toggleShoppingItem,
    updateShoppingAmount,
    removeShoppingItem,
    clearCheckedShopping,
    moveCheckedShoppingToFridge,
    addCookingLog,
    removeCookingLog,
    saveUserCustomRecipe,
    removeUserCustomRecipe,
    updateCookwareSettings,
    updateTastePreferences,
    addTimerTask,
    startTimer,
    pauseTimerById,
    addMinutesToTimer,
    nextStageForTimer,
    resetTimerById,
    removeTimerById,
    exportBackupData,
    importBackupData,
    resetAllData,
  };

  return <KitchenContext.Provider value={value}>{children}</KitchenContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useKitchen(): KitchenContextValue {
  const ctx = useContext(KitchenContext);
  if (!ctx) throw new Error('useKitchen must be used inside KitchenProvider');
  return ctx;
}
