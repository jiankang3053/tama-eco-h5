export type ViewMode = 'hatch' | 'home' | 'arcade' | 'studio' | 'poster';
export type EvolutionStage = 1 | 2 | 3;
export type IslandTheme = 'day' | 'aurora';
export type AccessorySlot = 'head' | 'eyes' | 'neck';
export type BoxStyleId = 'mint' | 'peach' | 'aurora';

export interface AccessoryItem {
  id: string;
  name: string;
  slot: AccessorySlot;
  price: number;
  tag: string;
  color: string;
  desc: string;
}

export interface DecorItem {
  id: string;
  name: string;
  price: number;
  icon: string;
  desc: string;
  position: { left: string; bottom: string; scale?: number };
}

export interface RareVisitor {
  id: string;
  name: string;
  title: string;
  rarity: 'SSR' | 'SR' | 'SP';
  habitat: string;
  image: string;
  accentColor: string;
  unlockCost: number;
  defaultUnlocked?: boolean;
  quote: string;
  ecoFact: string;
  statusTag: string;
}

export const ACCESSORIES: AccessoryItem[] = [
  {
    id: 'head-headphones',
    name: 'Y2K 汽水耳机',
    slot: 'head',
    price: 0,
    tag: '初始赠送',
    color: '#FF6B35',
    desc: '听着自然白噪音，心情立刻多云转晴'
  },
  {
    id: 'head-strawhat',
    name: '草莓夏日草帽',
    slot: 'head',
    price: 20,
    tag: '森系必备',
    color: '#F6B93B',
    desc: '编织进一缕夏风，防晒又显头小'
  },
  {
    id: 'head-crown',
    name: '云朵小皇冠',
    slot: 'head',
    price: 35,
    tag: '人气款',
    color: '#FFD32A',
    desc: '授予最温柔的低碳小岛主理人'
  },
  {
    id: 'head-ribbon',
    name: '莓果蝴蝶结',
    slot: 'head',
    price: 25,
    tag: '元气萌',
    color: '#FF5C8A',
    desc: '走起路来会一颤一颤的甜心缎带'
  },
  {
    id: 'eyes-heart',
    name: '多巴胺桃心镜',
    slot: 'eyes',
    price: 15,
    tag: '出片神器',
    color: '#FF5C8A',
    desc: '戴上它，看整个世界都自带粉红滤镜'
  },
  {
    id: 'eyes-star',
    name: '极客星芒墨镜',
    slot: 'eyes',
    price: 30,
    tag: '潮酷限定',
    color: '#00D2D3',
    desc: '酷盖芽团出街，太阳都要避让三分'
  },
  {
    id: 'eyes-round',
    name: '学霸圆框眼镜',
    slot: 'eyes',
    price: 20,
    tag: '治愈系',
    color: '#6C5CE7',
    desc: '认真记录每一朵小花盛开的时刻'
  },
  {
    id: 'neck-scarf',
    name: '暖阳小围巾',
    slot: 'neck',
    price: 0,
    tag: '初始赠送',
    color: '#FF793F',
    desc: '软乎乎针织质感，微风吹来也不冷'
  },
  {
    id: 'neck-camera',
    name: '复古胶片相机',
    slot: 'neck',
    price: 30,
    tag: '旅拍控',
    color: '#2ED573',
    desc: '咔嚓一声，把蓝天和小动物都存进相册'
  },
  {
    id: 'neck-aura',
    name: '星光彩虹环',
    slot: 'neck',
    price: 45,
    tag: '隐藏特效',
    color: '#A55EEA',
    desc: '自带微光粒子结界，盲盒出片拉满'
  }
];

export const DECOR_ITEMS: DecorItem[] = [
  {
    id: 'decor-windmill',
    name: '清风小风车',
    price: 0,
    icon: 'windmill',
    desc: '绿色风能转呀转，吹散小岛小烦恼',
    position: { left: '14%', bottom: '32%', scale: 1 }
  },
  {
    id: 'decor-mushroom',
    name: '荧光蘑菇灯',
    price: 20,
    icon: 'mushroom',
    desc: '傍晚会自动亮起的温暖生物小夜灯',
    position: { left: '80%', bottom: '20%', scale: 1 }
  },
  {
    id: 'decor-clover',
    name: '幸运四叶草丛',
    price: 15,
    icon: 'clover',
    desc: '听说凑齐四片叶子就会遇到好朋友',
    position: { left: '18%', bottom: '15%', scale: 1 }
  },
  {
    id: 'decor-rainbow',
    name: '迷你彩虹拱门',
    price: 40,
    icon: 'rainbow',
    desc: '雨后初晴限定景观，颜值直接加倍',
    position: { left: '78%', bottom: '42%', scale: 1.05 }
  }
];

export const RARE_VISITORS: RareVisitor[] = [
  {
    id: 'porpoise',
    name: '微笑江豚',
    title: '江河里的软萌微笑天使',
    rarity: 'SSR',
    habitat: '清澈淡水江湾',
    image: './assets/visitor-porpoise.jpg',
    accentColor: '#38BDF8',
    unlockCost: 0,
    defaultUnlocked: true,
    quote: '“水面清清凉凉的，今天也想对你笑一个呀~”',
    ecoFact: '长江江豚是国家一级保护野生动物，嘴角天生上扬，是衡量淡水生态系统健康的“晴雨表”。减少塑料入水与噪声干扰，就能守护它们的微笑。',
    statusTag: '淡水生态指示物种'
  },
  {
    id: 'redpanda',
    name: '小熊猫',
    title: '竹林里的肉桂糯米团',
    rarity: 'SR',
    habitat: '高山雾林竹海',
    image: './assets/visitor-redpanda.jpg',
    accentColor: '#FB923C',
    unlockCost: 25,
    quote: '“这根鲜嫩小竹笋分你一半，低碳生活一起加油！”',
    ecoFact: '小熊猫偏爱凉爽湿润的温带竹林，对气候变暖和栖息地破碎非常敏感。每一次绿色出行和节约用纸，都在悄悄为森林留住一片清凉。',
    statusTag: '森林绿肺萌友'
  },
  {
    id: 'snowleopard',
    name: '雪豹宝宝',
    title: '抱着大尾巴的雪山守望者',
    rarity: 'SSR',
    habitat: '高海拔雪线岩峰',
    image: './assets/visitor-snowleopard.jpg',
    accentColor: '#A78BFA',
    unlockCost: 40,
    quote: '“风吹过来的时候，把大尾巴借给你当围巾吧！”',
    ecoFact: '雪豹被誉为“雪山之王”，超长蓬松的尾巴既是平衡器也是暖被窝。减缓全球气候变暖、保护高寒草甸，才能让雪线不再节节后退。',
    statusTag: '高寒雪线精灵'
  },
  {
    id: 'ibis',
    name: '朱鹮',
    title: '落霞里的东方红宝石',
    rarity: 'SP',
    habitat: '生态梯田与溪畔湿地',
    image: './assets/visitor-ibis.jpg',
    accentColor: '#FB7185',
    unlockCost: 55,
    quote: '“翅膀掠过金色稻田，每一片绿意都值得被珍藏！”',
    ecoFact: '朱鹮曾一度全球仅存 7 只，经过几十年湿地修复与生态农业守护，如今种群已重焕生机——它是人类与自然温柔和解的真实奇迹。',
    statusTag: '湿地复苏传奇'
  }
];

export const PET_SPEECHES = {
  poke: [
    '哇哇好痒！头顶的小嫩芽要开花啦~ ✨',
    '软绵绵弹回去！今天也要元气满满哦！',
    '啾咪~ 感受到了来自主理人的满格电力！',
    '摸摸头就能吸收 10g 烦恼和二氧化碳！',
    '诶嘿嘿，再戳一下我就表演原地蹦高！',
    '你指尖暖暖的，像午后的小太阳一样~ ☀️'
  ],
  sun: [
    '光合作用启动！浑身都在闪闪发光~ ☀️',
    '晒得暖烘烘的，叶子绿到发亮啦！',
    '阳光是地球最棒的免费清洁能源呀！'
  ],
  water: [
    '咕嘟咕嘟~ 甘甜清露补水成功！💧',
    '头顶露珠摇呀摇，感觉又长大了一毫米！',
    '节约每一滴清水，小江豚也会开心哦~'
  ],
  music: [
    '啦啦啦~ 跟着节拍摇摆起来！🎵',
    '森林的风声加上这首歌，简直太治愈啦！',
    '一起摇晃！环保也可以这么轻松好玩~'
  ]
};

export const POSTER_MOTTOS = [
  '把地球变软一点，今天也在好好发光',
  '和掌心小精灵一起，收集世界的小确绿',
  '低碳不是克制，是和万物温柔相处的方式',
  '慢慢长大，让每片绿叶与生灵都有归处',
  '心有绿洲的人，自带多巴胺晴天滤镜'
];

export const BOX_STYLES: Record<
  BoxStyleId,
  {
    name: string;
    bgTop: string;
    bgBottom: string;
    accent: string;
    badge: string;
    rarityLabel: string;
  }
> = {
  mint: {
    name: '薄荷苏打款',
    bgTop: '#9EF7DC',
    bgBottom: '#FFF8E7',
    accent: '#0FB981',
    badge: '#FF6B35',
    rarityLabel: 'LIMITED · 2027 限定款'
  },
  peach: {
    name: '蜜桃多巴胺',
    bgTop: '#FFB7CE',
    bgBottom: '#FFF4D6',
    accent: '#FF5C8A',
    badge: '#FF9F1A',
    rarityLabel: 'SPECIAL · 元气特别款'
  },
  aurora: {
    name: '极光隐藏款',
    bgTop: '#B5A8FF',
    bgBottom: '#C7FFF0',
    accent: '#7C5CFF',
    badge: '#F9CA24',
    rarityLabel: 'SECRET · 1/144 隐藏款'
  }
};
