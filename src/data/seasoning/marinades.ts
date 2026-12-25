import type { MarinadeFlavor, MarinadeItem, MarinadeProtein } from '../../types';

export const MARINADE_PROTEINS: {
  id: MarinadeProtein;
  label: string;
  defaultWeightG: number;
  marinateTimeRange: string;
  prepTip: string;
  safetyTip: string;
  intensityMultiplier: number; // Seafood absorbs salt faster than ribs
}[] = [
  { id: '鸡翅', label: '鸡翅', defaultWeightG: 500, marinateTimeRange: '30分钟～2小时（冷藏）', prepTip: '正反面各划 2 刀，厨房纸吸干血水再腌制。', safetyTip: '烤制中心温度须达 74°C；生腌汁不可直接刷熟鸡翅。', intensityMultiplier: 1.0 },
  { id: '鸡腿', label: '鸡腿', defaultWeightG: 500, marinateTimeRange: '1～4小时（冷藏）', prepTip: '贴骨划深刀或去骨摊平，肉厚处用叉子扎孔助入味。', safetyTip: '带骨关节最慢熟，需彻底无血水再食用。', intensityMultiplier: 1.05 },
  { id: '鸡胸肉', label: '鸡胸肉', defaultWeightG: 400, marinateTimeRange: '20～40分钟（冷藏）', prepTip: '片成 1.5cm 均匀薄片或切 2cm 块，腌料加少量淀粉和油锁水。', safetyTip: '中心变全白且温度达 74°C 即熟，烤过头会变柴。', intensityMultiplier: 0.92 },
  { id: '牛肉', label: '牛肉', defaultWeightG: 400, marinateTimeRange: '20～30分钟（冷藏）', prepTip: '逆纹切片/切丁，先抓揉少量清水或蛋清，最后拌食用油封水分。', safetyTip: '调理腌制牛肉建议彻底烤熟；生熟砧板严格分开。', intensityMultiplier: 0.95 },
  { id: '猪肉', label: '猪肉', defaultWeightG: 400, marinateTimeRange: '25～60分钟（冷藏）', prepTip: '猪里脊切片或五花肉切 0.8cm 厚片，提前吸干表面水分。', safetyTip: '猪肉务必彻底熟透，切开无粉红血水。', intensityMultiplier: 1.0 },
  { id: '排骨', label: '排骨', defaultWeightG: 500, marinateTimeRange: '1～4小时（冷藏）', prepTip: '冷水浸泡 20 分钟去血水后擦干，带骨需适当延长腌制时间。', safetyTip: '排骨骨缝处最难熟，建议两段烤或先锡纸焖烤再上色。', intensityMultiplier: 1.1 },
  { id: '虾', label: '虾', defaultWeightG: 350, marinateTimeRange: '10～15分钟（冷藏）', prepTip: '剪须开背去虾线，吸干水分，腌制时间切忌过长以免肉质发紧。', safetyTip: '虾肉全白紧实即熟，避免过度腌咸。', intensityMultiplier: 0.78 },
  { id: '鱼', label: '鱼', defaultWeightG: 400, marinateTimeRange: '15～25分钟（冷藏）', prepTip: '鱼身划斜刀、擦干水分，内腹和表面均匀抹匀调料。', safetyTip: '鱼肉呈雪白片状自然分离即熟。', intensityMultiplier: 0.82 },
];

export const MARINADE_FLAVORS: {
  id: MarinadeFlavor;
  label: string;
  tagline: string;
  items: MarinadeItem[];
  extraTip: string;
}[] = [
  {
    id: '奥尔良',
    label: '经典奥尔良',
    tagline: '微甜焦香 · 老少皆宜',
    items: [
      { name: '新奥尔良腌料粉', per500gAmount: 35, unit: 'g', note: '按包装说明约 7% 肉重' },
      { name: '清水', per500gAmount: 30, unit: 'ml', spoonHint: '2 汤匙', note: '先化开腌料再抓匀' },
      { name: '生抽', per500gAmount: 10, unit: 'ml', spoonHint: '2 茶匙' },
      { name: '蜂蜜（出锅前刷）', per500gAmount: 10, unit: 'g', note: '留到最后 3 分钟刷面防焦' },
      { name: '食用油', per500gAmount: 8, unit: 'ml', spoonHint: '约 1.5 茶匙' },
    ],
    extraTip: '奥尔良腌料已含盐分，切勿额外再加盐，否则容易过咸。',
  },
  {
    id: '蒜香',
    label: '浓郁蒜香',
    tagline: '咸鲜蒜香 · 零失误万能款',
    items: [
      { name: '蒜末', per500gAmount: 25, unit: 'g', note: '约 5～6 瓣大蒜切细末' },
      { name: '生抽', per500gAmount: 20, unit: 'ml', spoonHint: '1 汤匙 + 1 茶匙' },
      { name: '蚝油', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '料酒', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '盐', per500gAmount: 2, unit: 'g', note: '约 1/3 茶匙（克数勿与毫升等同）' },
      { name: '黑胡椒碎', per500gAmount: 3, unit: 'g' },
      { name: '食用油', per500gAmount: 10, unit: 'ml', spoonHint: '2 茶匙' },
    ],
    extraTip: '进空气炸锅前可稍微拨掉表面大片蒜末防烤焦发苦，或表面薄喷油护住蒜蓉。',
  },
  {
    id: '黑椒',
    label: '现磨黑椒',
    tagline: '微辛醇厚 · 西式牛排/鸡胸首选',
    items: [
      { name: '黑胡椒碎', per500gAmount: 5, unit: 'g', note: '粗粒现磨香气最足' },
      { name: '生抽', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '蚝油', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '料酒', per500gAmount: 10, unit: 'ml', spoonHint: '2 茶匙' },
      { name: '盐', per500gAmount: 2.5, unit: 'g' },
      { name: '玉米淀粉', per500gAmount: 8, unit: 'g', note: '锁汁增嫩' },
      { name: '食用油', per500gAmount: 10, unit: 'ml', spoonHint: '2 茶匙' },
    ],
    extraTip: '搭配洋葱丝一同腌制 20 分钟，风味接近铁板黑椒牛柳。',
  },
  {
    id: '孜然',
    label: '夜市孜然烧烤',
    tagline: '烟火焦香 · 烤串与五花肉绝配',
    items: [
      { name: '孜然粉', per500gAmount: 8, unit: 'g', note: '一半腌制，一半翻面后撒' },
      { name: '辣椒粉', per500gAmount: 4, unit: 'g', note: '不吃辣可省略或减半' },
      { name: '生抽', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '料酒', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '盐', per500gAmount: 3, unit: 'g' },
      { name: '白芝麻', per500gAmount: 5, unit: 'g', note: '出锅前 2 分钟撒香' },
      { name: '食用油', per500gAmount: 10, unit: 'ml', spoonHint: '2 茶匙' },
    ],
    extraTip: '孜然粒+孜然粉按 1:1 混合，比纯粉末更有炭烤香气。',
  },
  {
    id: '蜜汁',
    label: '琥珀蜜汁',
    tagline: '甜润亮泽 · 鸡翅排骨最吸睛',
    items: [
      { name: '生抽', per500gAmount: 20, unit: 'ml', spoonHint: '1 汤匙 + 1 茶匙' },
      { name: '老抽', per500gAmount: 5, unit: 'ml', spoonHint: '1 茶匙', note: '提色用' },
      { name: '蚝油', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '料酒', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '蜂蜜', per500gAmount: 25, unit: 'g', note: '15g 参与腌制，10g 最后 3 分钟刷面' },
      { name: '蒜末', per500gAmount: 10, unit: 'g' },
    ],
    extraTip: '蜂蜜耐高温性差，后半段刷蜜后请将温度降至 170-175°C 上色，避免发黑发苦。',
  },
  {
    id: '香辣',
    label: '川味香辣',
    tagline: '过瘾微麻 · 下饭下酒',
    items: [
      { name: '粗细混合辣椒粉', per500gAmount: 8, unit: 'g' },
      { name: '花椒粉', per500gAmount: 2, unit: 'g' },
      { name: '生抽', per500gAmount: 20, unit: 'ml', spoonHint: '1 汤匙 + 1 茶匙' },
      { name: '蚝油', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '料酒', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '白糖', per500gAmount: 4, unit: 'g', note: '提鲜中和辣度' },
      { name: '蒜末与姜末', per500gAmount: 15, unit: 'g' },
      { name: '食用油', per500gAmount: 12, unit: 'ml' },
    ],
    extraTip: '辣椒粉先用少许油润湿再抹到肉上，空气炸锅高温下不易焦苦。',
  },
  {
    id: '酱香',
    label: '浓香酱烤',
    tagline: '酱色红亮 · 家常百搭',
    items: [
      { name: '黄豆酱或甜面酱', per500gAmount: 20, unit: 'g' },
      { name: '生抽', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '老抽', per500gAmount: 5, unit: 'ml', spoonHint: '1 茶匙' },
      { name: '料酒', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '白糖', per500gAmount: 6, unit: 'g' },
      { name: '姜末', per500gAmount: 8, unit: 'g' },
      { name: '食用油', per500gAmount: 8, unit: 'ml' },
    ],
    extraTip: '酱料较浓稠，建议垫烘焙纸防粘烤篮，烤温控制在 180°C 左右。',
  },
  {
    id: '咖喱',
    label: '南洋香浓咖喱',
    tagline: '金黄辛香 · 鸡腿鸡胸超搭',
    items: [
      { name: '黄咖喱粉', per500gAmount: 10, unit: 'g' },
      { name: '生抽', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '料酒', per500gAmount: 10, unit: 'ml', spoonHint: '2 茶匙' },
      { name: '盐', per500gAmount: 3, unit: 'g' },
      { name: '白糖', per500gAmount: 4, unit: 'g' },
      { name: '纯牛奶或无糖酸奶', per500gAmount: 30, unit: 'ml', spoonHint: '2 汤匙', note: '软化肉质更嫩滑' },
      { name: '食用油', per500gAmount: 8, unit: 'ml' },
    ],
    extraTip: '酸奶或牛奶能让鸡胸肉异常嫩滑，烤前把表面多余汁液稍微甩干即可。',
  },
  {
    id: '韩式甜辣',
    label: '韩式甜辣',
    tagline: '红亮微辣回甜 · 炸鸡/五花绝配',
    items: [
      { name: '韩式辣椒酱', per500gAmount: 25, unit: 'g' },
      { name: '生抽', per500gAmount: 10, unit: 'ml', spoonHint: '2 茶匙' },
      { name: '蜂蜜或雪碧/糖浆', per500gAmount: 15, unit: 'g' },
      { name: '蒜末', per500gAmount: 15, unit: 'g' },
      { name: '香油', per500gAmount: 5, unit: 'ml', spoonHint: '1 茶匙' },
      { name: '熟白芝麻', per500gAmount: 5, unit: 'g' },
    ],
    extraTip: '韩式辣酱含糖较高，烤制时先用 175°C 熟透，最后 3 分钟 185°C 收香。',
  },
  {
    id: '清淡低油',
    label: '减脂清淡低油',
    tagline: '高蛋白低负担 · 凸显食材原香',
    items: [
      { name: '薄盐生抽', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '料酒或柠檬汁', per500gAmount: 15, unit: 'ml', spoonHint: '1 汤匙' },
      { name: '黑胡椒碎', per500gAmount: 3, unit: 'g' },
      { name: '盐', per500gAmount: 2, unit: 'g' },
      { name: '蒜末与姜丝', per500gAmount: 12, unit: 'g' },
      { name: '橄榄油（喷雾）', per500gAmount: 4, unit: 'ml', note: '约喷 3 下锁水' },
    ],
    extraTip: '用柠檬汁替代部分料酒去腥增鲜，几乎零热量，适合减脂鸡胸肉与鱼虾。',
  },
];

export function calculateMarinade(protein: MarinadeProtein, flavor: MarinadeFlavor, weightG: number) {
  const proteinInfo = MARINADE_PROTEINS.find((p) => p.id === protein) ?? MARINADE_PROTEINS[0];
  const flavorInfo = MARINADE_FLAVORS.find((f) => f.id === flavor) ?? MARINADE_FLAVORS[0];
  const ratio = Math.max(50, weightG) / 500;

  const calculated = flavorInfo.items.map((item) => {
    // Only scale salty/intense seasonings slightly by protein multiplier; keep liquids/oil proportional to weight
    const isSalty = /盐|生抽|蚝油|老抽|酱|腌料/.test(item.name);
    const mult = isSalty ? ratio * proteinInfo.intensityMultiplier : ratio;
    const raw = item.per500gAmount * mult;
    const rounded = raw < 10 ? Math.round(raw * 2) / 2 : Math.round(raw);
    return {
      ...item,
      amount: Math.max(0.5, rounded),
    };
  });

  return {
    proteinInfo,
    flavorInfo,
    weightG,
    items: calculated,
  };
}
