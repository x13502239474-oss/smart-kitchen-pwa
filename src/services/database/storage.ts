import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  ActiveTimer,
  CanonicalIngredient,
  CookingLog,
  CookwareSettings,
  FridgeItem,
  Recipe,
  ShoppingItem,
  TastePreferences,
  UserDataBackup,
} from '../../types';

interface KitchenDBSchema extends DBSchema {
  kv: {
    key: string;
    value: unknown;
  };
  cookingLogs: {
    key: string;
    value: CookingLog;
  };
  customRecipes: {
    key: string;
    value: Recipe;
  };
}

const DB_NAME = 'smart-kitchen-pwa-db';
const DB_VERSION = 1;
const LS_PREFIX = 'sk_pwa_v1_';

export const DEFAULT_COOKWARE_SETTINGS: CookwareSettings = {
  owned: ['空气炸锅', '电饭煲', '炒锅', '煮锅', '平底锅', '不开火'],
  airFryerCapacityL: 4.5,
  airFryerModel: '家用空气炸锅',
  airFryerTempOffsetC: 0,
  airFryerTimeOffsetMin: 0,
};

export const DEFAULT_TASTE_PREFERENCES: TastePreferences = {
  preferredFlavors: ['蒜香', '咸鲜', '黑椒'],
  avoidances: [],
  customAvoidances: [],
  defaultServings: 2,
  preferFatLoss: false,
  maxWeekdayTimeMin: 30,
};

export const DEFAULT_FRIDGE_ITEMS: FridgeItem[] = [
  { id: 'init-egg', ingredientId: 'egg', name: '鸡蛋', category: '蛋奶豆制品', quantity: 6, unit: '个', purchaseDate: todayIso(), shelfLifeDays: 14, storage: '冷藏' },
  { id: 'init-tomato', ingredientId: 'tomato', name: '西红柿', category: '蔬菜', quantity: 3, unit: '个', purchaseDate: todayIso(), shelfLifeDays: 5, storage: '冷藏' },
  { id: 'init-potato', ingredientId: 'potato', name: '土豆', category: '蔬菜', quantity: 500, unit: 'g', purchaseDate: todayIso(), shelfLifeDays: 14, storage: '常温' },
  { id: 'init-wing', ingredientId: 'chicken-wing', name: '鸡翅', category: '肉类', quantity: 500, unit: 'g', purchaseDate: todayIso(), shelfLifeDays: 2, storage: '冷藏' },
  { id: 'init-rice', ingredientId: 'rice', name: '大米', category: '主食', quantity: 2000, unit: 'g', purchaseDate: todayIso(), shelfLifeDays: 180, storage: '常温' },
  { id: 'init-garlic', ingredientId: 'garlic', name: '大蒜', category: '蔬菜', quantity: 10, unit: '瓣', purchaseDate: todayIso(), shelfLifeDays: 30, storage: '常温' },
  { id: 'init-scallion', ingredientId: 'scallion', name: '葱', category: '蔬菜', quantity: 3, unit: '根', purchaseDate: todayIso(), shelfLifeDays: 5, storage: '冷藏' },
  { id: 'init-soy', ingredientId: 'light-soy', name: '生抽', category: '调料', quantity: 500, unit: 'ml', purchaseDate: todayIso(), shelfLifeDays: 180, storage: '常温' },
  { id: 'init-oyster', ingredientId: 'oyster-sauce', name: '蚝油', category: '调料', quantity: 300, unit: 'ml', purchaseDate: todayIso(), shelfLifeDays: 180, storage: '冷藏' },
  { id: 'init-salt', ingredientId: 'salt', name: '盐', category: '调料', quantity: 400, unit: 'g', purchaseDate: todayIso(), shelfLifeDays: 365, storage: '常温' },
  { id: 'init-sugar', ingredientId: 'sugar', name: '糖', category: '调料', quantity: 400, unit: 'g', purchaseDate: todayIso(), shelfLifeDays: 365, storage: '常温' },
  { id: 'init-oil', ingredientId: 'oil', name: '食用油', category: '调料', quantity: 1000, unit: 'ml', purchaseDate: todayIso(), shelfLifeDays: 180, storage: '常温' },
  { id: 'init-pepper', ingredientId: 'black-pepper', name: '黑胡椒', category: '调料', quantity: 50, unit: 'g', purchaseDate: todayIso(), shelfLifeDays: 365, storage: '常温' },
];

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

let dbPromise: Promise<IDBPDatabase<KitchenDBSchema>> | null = null;

function canUseIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function getDB(): Promise<IDBPDatabase<KitchenDBSchema>> | null {
  if (!canUseIndexedDB()) return null;
  if (!dbPromise) {
    dbPromise = openDB<KitchenDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
        if (!db.objectStoreNames.contains('cookingLogs')) {
          db.createObjectStore('cookingLogs', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('customRecipes')) {
          db.createObjectStore('customRecipes', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export function readLS<T>(key: string, fallback: T): T {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(LS_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLS<T>(key: string, value: T): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota or private-mode fallback: IndexedDB still handles large payloads
  }
}

export async function saveKV<T>(key: string, value: T): Promise<void> {
  writeLS(key, value);
  try {
    const db = await getDB();
    if (db) {
      await db.put('kv', value, key);
    }
  } catch {
    // Graceful degradation to localStorage
  }
}

export async function loadKV<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await getDB();
    if (db) {
      const val = await db.get('kv', key);
      if (val !== undefined) return val as T;
    }
  } catch {
    // Fallback to localStorage
  }
  return readLS<T>(key, fallback);
}

export async function loadCookingLogs(): Promise<CookingLog[]> {
  try {
    const db = await getDB();
    if (db) {
      const all = await db.getAll('cookingLogs');
      return all.sort((a, b) => b.date.localeCompare(a.date));
    }
  } catch {
    // fallback
  }
  return readLS<CookingLog[]>('cookingLogs', []);
}

export async function saveCookingLog(log: CookingLog): Promise<void> {
  try {
    const db = await getDB();
    if (db) {
      await db.put('cookingLogs', log);
      return;
    }
  } catch {
    // fallback
  }
  const existing = readLS<CookingLog[]>('cookingLogs', []);
  writeLS('cookingLogs', [log, ...existing.filter((l) => l.id !== log.id)]);
}

export async function deleteCookingLog(id: string): Promise<void> {
  try {
    const db = await getDB();
    if (db) {
      await db.delete('cookingLogs', id);
      return;
    }
  } catch {
    // fallback
  }
  const existing = readLS<CookingLog[]>('cookingLogs', []);
  writeLS('cookingLogs', existing.filter((l) => l.id !== id));
}

export async function loadCustomRecipes(): Promise<Recipe[]> {
  try {
    const db = await getDB();
    if (db) {
      return await db.getAll('customRecipes');
    }
  } catch {
    // fallback
  }
  return readLS<Recipe[]>('customRecipes', []);
}

export async function saveCustomRecipe(recipe: Recipe): Promise<void> {
  try {
    const db = await getDB();
    if (db) {
      await db.put('customRecipes', recipe);
      return;
    }
  } catch {
    // fallback
  }
  const existing = readLS<Recipe[]>('customRecipes', []);
  writeLS('customRecipes', [recipe, ...existing.filter((r) => r.id !== recipe.id)]);
}

export async function deleteCustomRecipe(id: string): Promise<void> {
  try {
    const db = await getDB();
    if (db) {
      await db.delete('customRecipes', id);
      return;
    }
  } catch {
    // fallback
  }
  const existing = readLS<Recipe[]>('customRecipes', []);
  writeLS('customRecipes', existing.filter((r) => r.id !== id));
}

export function loadActiveTimersSync(): ActiveTimer[] {
  return readLS<ActiveTimer[]>('activeTimers', []);
}

export function saveActiveTimersSync(timers: ActiveTimer[]): void {
  writeLS('activeTimers', timers);
}

export async function clearAllUserData(): Promise<void> {
  try {
    if (typeof localStorage !== 'undefined') {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(LS_PREFIX)) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    }
  } catch {
    // ignore
  }
  try {
    const db = await getDB();
    if (db) {
      await db.clear('kv');
      await db.clear('cookingLogs');
      await db.clear('customRecipes');
    }
  } catch {
    // ignore
  }
}

export function validateBackupPayload(raw: unknown): { ok: true; data: UserDataBackup } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: '文件内容不是合法的 JSON 对象。' };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.version !== 'number' || obj.version < 1) {
    return { ok: false, error: '缺少有效的备份版本号（version）。' };
  }
  if (!Array.isArray(obj.favorites) || !Array.isArray(obj.fridgeItems) || !Array.isArray(obj.shoppingList)) {
    return { ok: false, error: '备份数据结构不完整（缺少 favorites / fridgeItems / shoppingList 数组）。' };
  }
  if (!Array.isArray(obj.cookingLogs) || !Array.isArray(obj.customRecipes)) {
    return { ok: false, error: '备份数据结构不完整（缺少 cookingLogs / customRecipes 数组）。' };
  }
  const backup: UserDataBackup = {
    version: obj.version,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    favorites: obj.favorites.filter((x): x is string => typeof x === 'string'),
    fridgeItems: obj.fridgeItems as FridgeItem[],
    customIngredients: Array.isArray(obj.customIngredients)
      ? (obj.customIngredients as CanonicalIngredient[])
      : [],
    shoppingList: obj.shoppingList as ShoppingItem[],
    cookingLogs: obj.cookingLogs as CookingLog[],
    customRecipes: obj.customRecipes as Recipe[],
    cookwareSettings:
      obj.cookwareSettings && typeof obj.cookwareSettings === 'object'
        ? { ...DEFAULT_COOKWARE_SETTINGS, ...(obj.cookwareSettings as Partial<CookwareSettings>) }
        : DEFAULT_COOKWARE_SETTINGS,
    tastePreferences:
      obj.tastePreferences && typeof obj.tastePreferences === 'object'
        ? { ...DEFAULT_TASTE_PREFERENCES, ...(obj.tastePreferences as Partial<TastePreferences>) }
        : DEFAULT_TASTE_PREFERENCES,
    recentCookedIds: Array.isArray(obj.recentCookedIds)
      ? obj.recentCookedIds.filter((x): x is string => typeof x === 'string')
      : [],
    themeMode: obj.themeMode === 'light' || obj.themeMode === 'dark' ? obj.themeMode : 'system',
  };
  return { ok: true, data: backup };
}

export async function compressImageFile(file: File, maxWidth = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('解析图片失败'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/webp', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
