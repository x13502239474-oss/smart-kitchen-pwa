import type { Recipe, RecipeCategory } from '../../types';
import { AIRFRYER_BREAKFAST_SNACK_RECIPES } from './airfryerBreakfastSnack';
import { AIRFRYER_EGG_TOFU_RECIPES } from './airfryerEggTofu';
import { AIRFRYER_MEAT_RECIPES } from './airfryerMeat';
import { AIRFRYER_SEAFOOD_RECIPES } from './airfryerSeafood';
import { AIRFRYER_VEG_RECIPES } from './airfryerVeg';
import { LAZY_STAPLE_NOODLE_RECIPES } from './lazyStapleNoodle';
import { QUICK_STIRFRY_RECIPES } from './quickStirfry';
import { RICECOOKER_BRAISED_RICE_RECIPES } from './ricecookerBraisedRice';
import { RICECOOKER_OTHER_RECIPES } from './ricecookerOther';
import { RICECOOKER_STEW_SOUP_RECIPES } from './ricecookerStewSoup';

export const RECIPE_CATEGORIES: {
  id: RecipeCategory;
  name: string;
  shortName: string;
  group: '空气炸锅' | '电饭煲' | '家常快手';
  expectedCount: number;
}[] = [
  { id: 'airfryer-meat', name: '空气炸锅肉类', shortName: '炸锅肉类', group: '空气炸锅', expectedCount: 35 },
  { id: 'airfryer-egg-tofu', name: '空气炸锅鸡蛋与豆制品', shortName: '蛋与豆制品', group: '空气炸锅', expectedCount: 15 },
  { id: 'airfryer-veg', name: '空气炸锅蔬菜', shortName: '炸锅蔬菜', group: '空气炸锅', expectedCount: 25 },
  { id: 'airfryer-seafood', name: '空气炸锅海鲜', shortName: '炸锅海鲜', group: '空气炸锅', expectedCount: 20 },
  { id: 'airfryer-breakfast-snack', name: '空气炸锅早餐与小吃', shortName: '早餐小吃', group: '空气炸锅', expectedCount: 25 },
  { id: 'ricecooker-braised-rice', name: '电饭煲焖饭', shortName: '电饭煲焖饭', group: '电饭煲', expectedCount: 25 },
  { id: 'ricecooker-stew-soup', name: '电饭煲炖菜与汤品', shortName: '炖菜汤品', group: '电饭煲', expectedCount: 20 },
  { id: 'ricecooker-other', name: '电饭煲其他料理', shortName: '粥与蒸煮', group: '电饭煲', expectedCount: 15 },
  { id: 'quick-stirfry', name: '快手家常炒菜', shortName: '快手炒菜', group: '家常快手', expectedCount: 35 },
  { id: 'lazy-staple-noodle', name: '懒人主食与面食', shortName: '主食面点', group: '家常快手', expectedCount: 25 },
];

export const BUILTIN_RECIPES: Recipe[] = [
  ...AIRFRYER_MEAT_RECIPES,
  ...AIRFRYER_EGG_TOFU_RECIPES,
  ...AIRFRYER_VEG_RECIPES,
  ...AIRFRYER_SEAFOOD_RECIPES,
  ...AIRFRYER_BREAKFAST_SNACK_RECIPES,
  ...RICECOOKER_BRAISED_RICE_RECIPES,
  ...RICECOOKER_STEW_SOUP_RECIPES,
  ...RICECOOKER_OTHER_RECIPES,
  ...QUICK_STIRFRY_RECIPES,
  ...LAZY_STAPLE_NOODLE_RECIPES,
];

export const RECIPE_CATEGORY_LABELS: Record<RecipeCategory, string> = Object.fromEntries(
  RECIPE_CATEGORIES.map((c) => [c.id, c.name])
) as Record<RecipeCategory, string>;

export const QUICK_ACCESS_RECIPE_IDS = [
  'af-meat-01', // 奥尔良烤鸡翅
  'af-meat-07', // 香辣脆皮鸡腿
  'af-veg-01', // 蒜香椒盐烤土豆块
  'rc-rice-01', // 网红一整颗番茄焖饭
  'sf-01', // 家常番茄炒蛋
  'sf-14', // 焦边流心煎鸡蛋
  'af-meat-10', // 无油低脂烤鸡胸肉
  'lz-10', // 灵魂升级版懒人泡面
];
