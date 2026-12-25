import type { CanonicalIngredient, IngredientCategory } from '../../types';

export const CANONICAL_INGREDIENTS: CanonicalIngredient[] = [
  // 肉类
  { id: 'chicken-wing', name: '鸡翅', aliases: ['鸡翅中', '翅中', '鸡中翅', '鸡翅根', '翅根'], category: '肉类', defaultUnit: 'g', defaultAmount: 500, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['鸡腿', '鸡胸肉'], accentColor: '#D97745' },
  { id: 'chicken-leg', name: '鸡腿', aliases: ['琵琶腿', '鸡全腿', '去骨鸡腿', '鸡腿肉', '手枪腿'], category: '肉类', defaultUnit: 'g', defaultAmount: 400, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['鸡翅', '鸡胸肉'], accentColor: '#C96A39' },
  { id: 'chicken-breast', name: '鸡胸肉', aliases: ['鸡脯肉', '鸡大胸', '鸡小胸', '鸡肉', '鸡丁'], category: '肉类', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['去骨鸡腿', '猪里脊'], accentColor: '#E59C7A' },
  { id: 'pork', name: '猪肉', aliases: ['瘦肉', '梅花肉', '猪里脊', '里脊肉', '肉丝', '肉片', '前腿肉'], category: '肉类', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['鸡胸肉', '牛肉'], accentColor: '#D47B6A' },
  { id: 'pork-belly', name: '五花肉', aliases: ['猪五花', '带皮五花肉', '五花肉片'], category: '肉类', defaultUnit: 'g', defaultAmount: 350, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['梅花肉', '培根'], accentColor: '#C46458' },
  { id: 'pork-ribs', name: '排骨', aliases: ['猪小排', '肋排', '仔排', '小排'], category: '肉类', defaultUnit: 'g', defaultAmount: 500, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['鸡腿', '五花肉'], accentColor: '#B85A4B' },
  { id: 'beef', name: '牛肉', aliases: ['牛里脊', '牛腩', '牛肉片', '牛肉粒', '牛排', '肥牛', '肥牛卷', '牛肉卷'], category: '肉类', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['猪肉', '鸡胸肉'], accentColor: '#9E3D36' },
  { id: 'lamb', name: '羊肉', aliases: ['羊腿肉', '羊肉卷', '羊排', '羊肉串'], category: '肉类', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 2, defaultStorage: '冷冻', substitutes: ['牛肉', '五花肉'], accentColor: '#A6463D' },
  { id: 'minced-meat', name: '肉末', aliases: ['猪肉末', '肉馅', '牛肉末', '鸡肉末', '肉糜'], category: '肉类', defaultUnit: 'g', defaultAmount: 200, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['火腿', '香肠'], accentColor: '#C66A5A' },
  { id: 'ham', name: '火腿', aliases: ['火腿肠', '午餐肉', '火腿片', '方火腿'], category: '肉类', defaultUnit: 'g', defaultAmount: 150, defaultShelfLifeDays: 14, defaultStorage: '冷藏', substitutes: ['培根', '香肠'], accentColor: '#E07A7A' },
  { id: 'sausage', name: '香肠', aliases: ['腊肠', '广式腊肠', '烤肠', '台湾烤肠', '脆皮肠', '热狗肠'], category: '肉类', defaultUnit: '根', defaultAmount: 3, defaultShelfLifeDays: 20, defaultStorage: '冷藏', substitutes: ['培根', '火腿'], accentColor: '#C65242' },
  { id: 'bacon', name: '培根', aliases: ['烟熏培根', '培根片'], category: '肉类', defaultUnit: '片', defaultAmount: 4, defaultShelfLifeDays: 10, defaultStorage: '冷藏', substitutes: ['五花肉', '火腿'], accentColor: '#B94E43' },
  { id: 'duck', name: '鸭肉', aliases: ['鸭腿', '鸭胸肉', '鸭翅'], category: '肉类', defaultUnit: 'g', defaultAmount: 400, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['鸡腿', '鸡翅'], accentColor: '#A45344' },
  { id: 'chicken-gizzard', name: '鸡胗', aliases: ['鸡肫', '掌中宝', '鸡脆骨'], category: '肉类', defaultUnit: 'g', defaultAmount: 250, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['鸡胸肉', '猪肉'], accentColor: '#9C4D46' },

  // 海鲜
  { id: 'shrimp', name: '虾', aliases: ['大虾', '基围虾', '明虾', '虾仁', '青虾仁', '白对虾', '黑虎虾'], category: '海鲜', defaultUnit: 'g', defaultAmount: 250, defaultShelfLifeDays: 2, defaultStorage: '冷冻', substitutes: ['鱿鱼', '巴沙鱼'], accentColor: '#E86E4E' },
  { id: 'fish', name: '鱼', aliases: ['巴沙鱼', '龙利鱼', '鲈鱼', '鳕鱼', '黄花鱼', '秋刀鱼', '带鱼', '多春鱼', '鱼柳', '草鱼'], category: '海鲜', defaultUnit: 'g', defaultAmount: 350, defaultShelfLifeDays: 2, defaultStorage: '冷冻', substitutes: ['三文鱼', '虾'], accentColor: '#5B8FB9' },
  { id: 'squid', name: '鱿鱼', aliases: ['鱿鱼须', '鱿鱼圈', '小鱿鱼', '墨鱼仔'], category: '海鲜', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 2, defaultStorage: '冷冻', substitutes: ['虾', '贝类'], accentColor: '#B87B95' },
  { id: 'salmon', name: '三文鱼', aliases: ['三文鱼排', '三文鱼柳', '鲑鱼'], category: '海鲜', defaultUnit: 'g', defaultAmount: 250, defaultShelfLifeDays: 2, defaultStorage: '冷藏', substitutes: ['鳕鱼', '巴沙鱼'], accentColor: '#EF7C57' },
  { id: 'shellfish', name: '贝类', aliases: ['花甲', '蛤蜊', '生蚝', '扇贝', '青口贝', '蛏子', '鲍鱼'], category: '海鲜', defaultUnit: 'g', defaultAmount: 400, defaultShelfLifeDays: 1, defaultStorage: '冷藏', substitutes: ['虾', '鱿鱼'], accentColor: '#6E8CA0' },
  { id: 'crab-stick', name: '蟹柳', aliases: ['蟹肉棒', '鱼丸', '鱼豆腐', '虾滑'], category: '海鲜', defaultUnit: 'g', defaultAmount: 150, defaultShelfLifeDays: 7, defaultStorage: '冷冻', substitutes: ['虾', '火腿'], accentColor: '#E55A4F' },

  // 蛋奶豆制品
  { id: 'egg', name: '鸡蛋', aliases: ['土鸡蛋', '蛋', '鲜鸡蛋', '鹌鹑蛋'], category: '蛋奶豆制品', defaultUnit: '个', defaultAmount: 4, defaultShelfLifeDays: 14, defaultStorage: '冷藏', substitutes: ['豆腐'], accentColor: '#E8A838' },
  { id: 'century-egg', name: '皮蛋', aliases: ['松花蛋', '咸鸭蛋'], category: '蛋奶豆制品', defaultUnit: '个', defaultAmount: 2, defaultShelfLifeDays: 30, defaultStorage: '常温', substitutes: ['鸡蛋'], accentColor: '#6C645E' },
  { id: 'milk', name: '牛奶', aliases: ['纯牛奶', '鲜奶', '淡奶油', '酸奶'], category: '蛋奶豆制品', defaultUnit: 'ml', defaultAmount: 250, defaultShelfLifeDays: 7, defaultStorage: '冷藏', substitutes: ['豆浆'], accentColor: '#C5D8E6' },
  { id: 'cheese', name: '芝士', aliases: ['马苏里拉芝士', '芝士片', '奶酪', '芝士碎', '帕玛森芝士'], category: '蛋奶豆制品', defaultUnit: 'g', defaultAmount: 80, defaultShelfLifeDays: 21, defaultStorage: '冷藏', substitutes: ['黄油'], accentColor: '#F1BA43' },
  { id: 'tofu', name: '豆腐', aliases: ['老豆腐', '嫩豆腐', '北豆腐', '南豆腐', '内酯豆腐', '日本豆腐', '玉子豆腐', '油豆腐'], category: '蛋奶豆制品', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 3, defaultStorage: '冷藏', substitutes: ['豆干', '鸡蛋'], accentColor: '#DFD2B8' },
  { id: 'dried-tofu', name: '豆干', aliases: ['香干', '五香豆干', '千叶豆腐', '熏干'], category: '蛋奶豆制品', defaultUnit: 'g', defaultAmount: 200, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['豆腐', '豆皮'], accentColor: '#B88958' },
  { id: 'tofu-skin', name: '豆皮', aliases: ['千张', '百叶', '腐竹', '油豆皮', '素鸡'], category: '蛋奶豆制品', defaultUnit: 'g', defaultAmount: 180, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['豆干', '豆腐'], accentColor: '#D6B178' },

  // 蔬菜
  { id: 'potato', name: '土豆', aliases: ['马铃薯', '洋芋', '小土豆', '冷冻薯条', '薯条'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 350, defaultShelfLifeDays: 14, defaultStorage: '常温', substitutes: ['红薯', '山药'], accentColor: '#C89B54' },
  { id: 'tomato', name: '西红柿', aliases: ['番茄', '圣女果', '小番茄'], category: '蔬菜', defaultUnit: '个', defaultAmount: 2, defaultShelfLifeDays: 6, defaultStorage: '冷藏', substitutes: ['番茄酱'], accentColor: '#D94336' },
  { id: 'onion', name: '洋葱', aliases: ['紫洋葱', '白洋葱', '圆葱'], category: '蔬菜', defaultUnit: '个', defaultAmount: 1, defaultShelfLifeDays: 14, defaultStorage: '常温', substitutes: ['大葱'], accentColor: '#9E6884' },
  { id: 'green-pepper', name: '青椒', aliases: ['甜椒', '彩椒', '柿子椒', '螺丝椒', '虎皮青椒', '尖椒'], category: '蔬菜', defaultUnit: '个', defaultAmount: 2, defaultShelfLifeDays: 6, defaultStorage: '冷藏', substitutes: ['洋葱', '西葫芦'], accentColor: '#48914D' },
  { id: 'chili', name: '辣椒', aliases: ['小米辣', '干辣椒', '线椒', '红椒', '泡椒'], category: '蔬菜', defaultUnit: '个', defaultAmount: 3, defaultShelfLifeDays: 7, defaultStorage: '冷藏', substitutes: ['辣椒粉'], accentColor: '#D4362C' },
  { id: 'broccoli', name: '西兰花', aliases: ['绿菜花', '花椰菜', '花菜', '有机花菜', '白花菜'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['包菜', '芦笋'], accentColor: '#3A7D44' },
  { id: 'carrot', name: '胡萝卜', aliases: ['红萝卜', '小胡萝卜'], category: '蔬菜', defaultUnit: '根', defaultAmount: 1, defaultShelfLifeDays: 14, defaultStorage: '冷藏', substitutes: ['白萝卜', '玉米'], accentColor: '#E37429' },
  { id: 'chinese-cabbage', name: '白菜', aliases: ['大白菜', '娃娃菜', '小白菜', '上海青', '油菜', '生菜', '油麦菜', '菠菜', '空心菜'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 300, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['包菜', '西兰花'], accentColor: '#6EA45B' },
  { id: 'cabbage', name: '包菜', aliases: ['圆白菜', '卷心菜', '甘蓝', '手撕包菜'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 350, defaultShelfLifeDays: 10, defaultStorage: '冷藏', substitutes: ['白菜', '西葫芦'], accentColor: '#79AE63' },
  { id: 'eggplant', name: '茄子', aliases: ['长茄子', '圆茄子', '紫茄子'], category: '蔬菜', defaultUnit: '根', defaultAmount: 2, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['西葫芦', '蘑菇'], accentColor: '#6D4A7D' },
  { id: 'cucumber', name: '黄瓜', aliases: ['青瓜', '水果黄瓜', '旱黄瓜'], category: '蔬菜', defaultUnit: '根', defaultAmount: 2, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['西葫芦', '萝卜'], accentColor: '#4E9A54' },
  { id: 'corn', name: '玉米', aliases: ['甜玉米', '水果玉米', '糯玉米', '玉米粒'], category: '蔬菜', defaultUnit: '根', defaultAmount: 2, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['胡萝卜', '豌豆'], accentColor: '#EAB32E' },
  { id: 'sweet-potato', name: '红薯', aliases: ['地瓜', '蜜薯', '紫薯', '番薯'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 350, defaultShelfLifeDays: 14, defaultStorage: '常温', substitutes: ['土豆', '南瓜'], accentColor: '#C55B3D' },
  { id: 'pumpkin', name: '南瓜', aliases: ['贝贝南瓜', '板栗南瓜', '老南瓜'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 350, defaultShelfLifeDays: 14, defaultStorage: '常温', substitutes: ['红薯', '土豆'], accentColor: '#DE7F24' },
  { id: 'mushroom', name: '蘑菇', aliases: ['口蘑', '香菇', '杏鲍菇', '金针菇', '平菇', '海鲜菇', '蟹味菇', '白玉菇', '干香菇'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 200, defaultShelfLifeDays: 4, defaultStorage: '冷藏', substitutes: ['木耳', '茄子'], accentColor: '#9E856A' },
  { id: 'garlic', name: '大蒜', aliases: ['蒜', '蒜瓣', '蒜末', '蒜蓉', '蒜片'], category: '蔬菜', defaultUnit: '瓣', defaultAmount: 4, defaultShelfLifeDays: 30, defaultStorage: '常温', substitutes: ['蒜粉'], accentColor: '#D8CEBC' },
  { id: 'ginger', name: '生姜', aliases: ['姜', '姜片', '姜丝', '姜末'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 15, defaultShelfLifeDays: 20, defaultStorage: '常温', substitutes: ['料酒'], accentColor: '#D6AE5A' },
  { id: 'scallion', name: '葱', aliases: ['小葱', '大葱', '葱花', '葱段', '香葱'], category: '蔬菜', defaultUnit: '根', defaultAmount: 2, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['洋葱'], accentColor: '#569B4F' },
  { id: 'zucchini', name: '西葫芦', aliases: ['角瓜', '茭瓜'], category: '蔬菜', defaultUnit: '根', defaultAmount: 1, defaultShelfLifeDays: 6, defaultStorage: '冷藏', substitutes: ['黄瓜', '茄子'], accentColor: '#6EA757' },
  { id: 'winter-melon', name: '冬瓜', aliases: ['白萝卜', '萝卜', '莲藕', '山药', '芋头'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 350, defaultShelfLifeDays: 7, defaultStorage: '冷藏', substitutes: ['萝卜', '土豆'], accentColor: '#8FB996' },
  { id: 'green-bean', name: '四季豆', aliases: ['豆角', '长豆角', '荷兰豆', '豇豆', '毛豆', '豌豆', '蒜苔', '芦笋', '秋葵', '芹菜', '韭菜'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 250, defaultShelfLifeDays: 5, defaultStorage: '冷藏', substitutes: ['西兰花', '青椒'], accentColor: '#4E8D47' },
  { id: 'wood-ear', name: '木耳', aliases: ['黑木耳', '银耳', '海带', '紫菜', '腐竹'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 30, defaultShelfLifeDays: 90, defaultStorage: '常温', substitutes: ['蘑菇'], accentColor: '#4B443E' },
  { id: 'banana', name: '香蕉', aliases: ['苹果', '梨', '红枣', '菠萝'], category: '蔬菜', defaultUnit: '根', defaultAmount: 2, defaultShelfLifeDays: 4, defaultStorage: '常温', substitutes: ['苹果'], accentColor: '#EBC23B' },
  { id: 'peanut', name: '花生', aliases: ['花生米', '核桃', '腰果', '板栗', '栗子', '芝麻'], category: '蔬菜', defaultUnit: 'g', defaultAmount: 80, defaultShelfLifeDays: 60, defaultStorage: '常温', substitutes: ['腰果'], accentColor: '#B88450' },

  // 主食
  { id: 'rice', name: '大米', aliases: ['米', '白米', '东北米', '丝苗米', '剩米饭', '米饭', '小米', '糙米', '糯米'], category: '主食', defaultUnit: 'g', defaultAmount: 200, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['燕麦', '面条'], accentColor: '#E3DAC9' },
  { id: 'noodles', name: '面条', aliases: ['挂面', '鲜面条', '碱水面', '手擀面', '乌冬面', '拉面', '泡面', '方便面'], category: '主食', defaultUnit: 'g', defaultAmount: 150, defaultShelfLifeDays: 120, defaultStorage: '常温', substitutes: ['米粉', '意大利面'], accentColor: '#E5CFA0' },
  { id: 'pasta', name: '意大利面', aliases: ['意面', '通心粉', '螺旋意面'], category: '主食', defaultUnit: 'g', defaultAmount: 150, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['面条'], accentColor: '#DFBE6F' },
  { id: 'rice-noodle', name: '米粉', aliases: ['米线', '河粉', '干河粉', '粿条', '酸辣粉', '红薯粉'], category: '主食', defaultUnit: 'g', defaultAmount: 150, defaultShelfLifeDays: 120, defaultStorage: '常温', substitutes: ['面条', '粉丝'], accentColor: '#E6DFD1' },
  { id: 'vermicelli', name: '粉丝', aliases: ['龙口粉丝', '粉条', '宽粉', '魔芋丝'], category: '主食', defaultUnit: 'g', defaultAmount: 80, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['米粉'], accentColor: '#DDD8CE' },
  { id: 'bread', name: '面包', aliases: ['吐司', '切片吐司', '全麦吐司', '法棍', '馒头', '手抓饼', '蛋挞皮', '春卷皮', '卷饼', '饼皮'], category: '主食', defaultUnit: '片', defaultAmount: 2, defaultShelfLifeDays: 4, defaultStorage: '常温', substitutes: ['馒头', '手抓饼'], accentColor: '#D6A469' },
  { id: 'dumpling', name: '饺子', aliases: ['速冻饺子', '水饺', '馄饨', '抄手', '小笼包', '烧麦', '汤圆'], category: '主食', defaultUnit: '个', defaultAmount: 12, defaultShelfLifeDays: 60, defaultStorage: '冷冻', substitutes: ['年糕'], accentColor: '#E2D4BC' },
  { id: 'oats', name: '燕麦', aliases: ['即食燕麦', '燕麦片', '生燕麦'], category: '主食', defaultUnit: 'g', defaultAmount: 60, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['大米'], accentColor: '#CBB18A' },
  { id: 'rice-cake', name: '年糕', aliases: ['韩式年糕', '年糕条', '年糕片', '糍粑'], category: '主食', defaultUnit: 'g', defaultAmount: 200, defaultShelfLifeDays: 14, defaultStorage: '冷藏', substitutes: ['土豆', '饺子'], accentColor: '#EAE2D3' },
  { id: 'flour', name: '面粉', aliases: ['低筋面粉', '中筋面粉', '面包糠', '燕麦粉'], category: '主食', defaultUnit: 'g', defaultAmount: 100, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['淀粉'], accentColor: '#EAE4D8' },

  // 调料
  { id: 'salt', name: '盐', aliases: ['食盐', '精盐', '海盐'], category: '调料', defaultUnit: 'g', defaultAmount: 3, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['生抽'], accentColor: '#D7D5D0' },
  { id: 'sugar', name: '糖', aliases: ['白糖', '白砂糖', '冰糖', '红糖', '蜂蜜', '代糖'], category: '调料', defaultUnit: 'g', defaultAmount: 5, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['蜂蜜'], accentColor: '#E5DDD0' },
  { id: 'light-soy', name: '生抽', aliases: ['酱油', '味极鲜', '薄盐生抽', '蒸鱼豉油', '白灼汁'], category: '调料', defaultUnit: 'ml', defaultAmount: 15, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['盐'], accentColor: '#5B3926' },
  { id: 'dark-soy', name: '老抽', aliases: ['红烧酱油'], category: '调料', defaultUnit: 'ml', defaultAmount: 5, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['生抽'], accentColor: '#3A2316' },
  { id: 'oyster-sauce', name: '蚝油', aliases: ['鲜蚝油'], category: '调料', defaultUnit: 'ml', defaultAmount: 15, defaultShelfLifeDays: 180, defaultStorage: '冷藏', substitutes: ['生抽'], accentColor: '#4E3124' },
  { id: 'vinegar', name: '醋', aliases: ['陈醋', '香醋', '米醋', '白醋', '苹果醋', '柠檬汁'], category: '调料', defaultUnit: 'ml', defaultAmount: 15, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['柠檬汁'], accentColor: '#61412A' },
  { id: 'cooking-wine', name: '料酒', aliases: ['花雕酒', '黄酒', '米酒', '味淋'], category: '调料', defaultUnit: 'ml', defaultAmount: 15, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['姜片'], accentColor: '#C59A54' },
  { id: 'black-pepper', name: '黑胡椒', aliases: ['黑胡椒粉', '黑胡椒碎', '白胡椒粉', '胡椒粉', '黑椒酱'], category: '调料', defaultUnit: 'g', defaultAmount: 3, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['白胡椒粉'], accentColor: '#4C4743' },
  { id: 'chili-powder', name: '辣椒粉', aliases: ['辣椒面', '烧烤料', '辣椒油', '油泼辣子', '老干妈', '豆瓣酱', '郫县豆瓣酱', '韩式辣酱', '甜辣酱'], category: '调料', defaultUnit: 'g', defaultAmount: 5, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['小米辣'], accentColor: '#C4382B' },
  { id: 'cumin', name: '孜然粉', aliases: ['孜然粒', '孜然', '五香粉', '十三香', '椒盐', '花椒粉'], category: '调料', defaultUnit: 'g', defaultAmount: 5, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['烧烤料'], accentColor: '#9E7438' },
  { id: 'starch', name: '淀粉', aliases: ['玉米淀粉', '土豆淀粉', '生粉', '红薯淀粉'], category: '调料', defaultUnit: 'g', defaultAmount: 10, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['面粉'], accentColor: '#ECE8DF' },
  { id: 'oil', name: '食用油', aliases: ['植物油', '玉米油', '花生油', '橄榄油', '菜籽油', '香油', '芝麻油', '黄油'], category: '调料', defaultUnit: 'ml', defaultAmount: 15, defaultShelfLifeDays: 180, defaultStorage: '常温', substitutes: ['橄榄油'], accentColor: '#E3B43C' },
  { id: 'orleans-marinade', name: '奥尔良腌料', aliases: ['新奥尔良腌料', '奥尔良粉', '奥尔良烤翅料'], category: '调料', defaultUnit: 'g', defaultAmount: 35, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['生抽+蜂蜜+辣椒粉'], accentColor: '#C84C27' },
  { id: 'curry', name: '咖喱块', aliases: ['咖喱粉', '日式咖喱块', '黄咖喱'], category: '调料', defaultUnit: 'g', defaultAmount: 40, defaultShelfLifeDays: 365, defaultStorage: '常温', substitutes: ['咖喱粉'], accentColor: '#D68B1E' },
  { id: 'sesame-paste', name: '芝麻酱', aliases: ['麻酱', '花生酱', '甜面酱', '黄豆酱', '番茄酱', '沙拉酱', '照烧酱', '腐乳', '蒜蓉酱', '沙茶酱'], category: '调料', defaultUnit: 'g', defaultAmount: 20, defaultShelfLifeDays: 180, defaultStorage: '冷藏', substitutes: ['花生酱'], accentColor: '#9F7448' },
];

export const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  '肉类',
  '海鲜',
  '蛋奶豆制品',
  '蔬菜',
  '主食',
  '调料',
];

const aliasLookup = new Map<string, string>();
const byIdMap = new Map<string, CanonicalIngredient>();

for (const item of CANONICAL_INGREDIENTS) {
  byIdMap.set(item.id, item);
  aliasLookup.set(item.id.toLowerCase(), item.id);
  aliasLookup.set(item.name.toLowerCase(), item.id);
  for (const alias of item.aliases) {
    aliasLookup.set(alias.toLowerCase(), item.id);
  }
}

export function getCanonicalIngredient(id: string): CanonicalIngredient | undefined {
  return byIdMap.get(id);
}

/**
 * Resolve any ingredient name or alias (e.g. "番茄" -> "tomato", "马铃薯" -> "potato")
 * into a standardized ingredientId.
 */
export function resolveIngredientId(input: string, customIngredients: CanonicalIngredient[] = []): string | null {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return null;

  const direct = aliasLookup.get(normalized);
  if (direct) return direct;

  for (const custom of customIngredients) {
    if (
      custom.id.toLowerCase() === normalized ||
      custom.name.toLowerCase() === normalized ||
      custom.aliases.some((a) => a.toLowerCase() === normalized)
    ) {
      return custom.id;
    }
  }

  // Fuzzy substring match on canonical names & aliases (longer match wins)
  let bestId: string | null = null;
  let bestLen = 0;
  for (const [key, id] of aliasLookup.entries()) {
    if (key.length >= 2 && (normalized.includes(key) || key.includes(normalized))) {
      if (key.length > bestLen) {
        bestLen = key.length;
        bestId = id;
      }
    }
  }
  return bestId;
}

export function getAllAliasesForIngredient(ingredientId: string): string[] {
  const item = byIdMap.get(ingredientId);
  if (!item) return [];
  return [item.name, ...item.aliases];
}
