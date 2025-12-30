import { GameCard, PotionItem } from './types';

export const INITIAL_STATS = {
  energy: 60,
  creativity: 50,
  happiness: 50,
};

export const MAX_STAT = 100;
export const MIN_STAT = 0;

export const DIFFICULT_SCALING_RATE = 0.12; 
export const DIFFICULTY_STEP_TURNS = 5; 

const POTIONS: PotionItem[] = [
  {
    id: 'coffee',
    name: '浓缩咖啡',
    description: '立即恢复大量精力，但会略微降低快乐值。',
    icon: '☕',
    effect: { energy: 30, happiness: -5 }
  },
  {
    id: 'pill',
    name: '灵感胶囊',
    description: '瞬间获得创意，但非常消耗体力。',
    icon: '💊',
    effect: { creativity: 35, energy: -10 }
  },
  {
    id: 'cat',
    name: '撸猫券',
    description: '去猫咖放松，恢复大量快乐值。',
    icon: '🐱',
    effect: { happiness: 35, energy: 5 }
  }
];

// Track recently seen cards to avoid immediate duplicates
const RECENT_CARDS_LIMIT = 6;
let recentCardIds: string[] = [];

export const getNextCard = (turn: number): GameCard => {
  if (turn > 0 && turn % 8 === 0) {
     const potion = POTIONS[Math.floor(Math.random() * POTIONS.length)];
     return {
        id: `find_${potion.id}_${turn}`,
        type: 'potion_discovery',
        text: `你在杂乱的工位下面，居然翻到了一个还没拆封的【${potion.name}】！`,
        speakerName: '意外发现',
        character: 'box_gift',
        themeColor: 'bg-yellow-50',
        leftLabel: '据为己有',
        rightLabel: '上交老板',
        leftEffect: {},
        rightEffect: { happiness: -5, creativity: 5 },
        leftResult: `你动作麻利地把${potion.name}塞进了兜里。`,
        rightResult: "老板夸你是个好员工，但这有什么用呢？",
        loot: potion
     };
  }

  const roll = Math.random();
  const mysteryChance = 0.15;
  const timedChance = turn > 8 ? 0.20 : 0;
  const luckyChance = 0.08; 

  let selectedType: any = 'normal';
  if (roll < luckyChance) selectedType = 'lucky';
  else if (roll < luckyChance + timedChance) selectedType = 'timed';
  else if (roll < luckyChance + timedChance + mysteryChance) selectedType = 'mystery';

  const baseCard = getRandomCardWithHistory(selectedType);
  const scaledCard = JSON.parse(JSON.stringify(baseCard));
  
  const step = Math.floor(turn / 5);
  const multiplier = 1 + (step * 0.1); 

  const scaleEffect = (effect: any) => {
    if (effect.energy) effect.energy = Math.round(effect.energy * multiplier);
    if (effect.creativity) effect.creativity = Math.round(effect.creativity * multiplier);
    if (effect.happiness) effect.happiness = Math.round(effect.happiness * multiplier);
  };

  if (selectedType !== 'lucky') {
    scaleEffect(scaledCard.leftEffect);
    scaleEffect(scaledCard.rightEffect);
  }

  return scaledCard;
};

const getRandomCardWithHistory = (type: string): GameCard => {
  let pool = CARD_POOL.filter(c => c.type === type && !recentCardIds.includes(c.id));
  
  // If pool is empty because of history, fallback to full pool minus the very last one
  if (pool.length === 0) {
    pool = CARD_POOL.filter(c => c.type === type && (recentCardIds.length === 0 || c.id !== recentCardIds[recentCardIds.length - 1]));
  }
  
  // Final fallback to any normal card
  if (pool.length === 0) {
    pool = CARD_POOL.filter(c => c.type === 'normal');
  }

  const selectedCard = pool[Math.floor(Math.random() * pool.length)];
  
  // Update history
  recentCardIds.push(selectedCard.id);
  if (recentCardIds.length > RECENT_CARDS_LIMIT) {
    recentCardIds.shift();
  }

  return selectedCard;
};

const CARD_POOL: GameCard[] = [
  {
    id: 'p1',
    type: 'normal',
    text: '你的邮箱里躺着一封感谢信：“你的设计真的帮我省了不少时间。”',
    speakerName: '用户反馈',
    character: 'user_happy',
    themeColor: 'bg-emerald-50',
    leftLabel: '回复谢谢',
    rightLabel: '截图发群',
    leftEffect: { energy: 5, happiness: 8, creativity: 2 },
    rightEffect: { happiness: 6, energy: 2 },
    leftResult: "你真诚的回复让用户也很暖心。",
    rightResult: "全群都为你点赞，你感到了集体的荣誉感。",
  },
  {
    id: 'p2',
    type: 'normal',
    text: '你带的那个实习生跑来告诉你，他转正面试通过了！',
    speakerName: '实习生',
    character: 'intern_proud',
    themeColor: 'bg-blue-50',
    leftLabel: '夸奖一番',
    rightLabel: '让他请客',
    leftEffect: { happiness: 6 },
    rightEffect: { happiness: 10, energy: -5 },
    leftResult: "你露出了老父亲/老母亲般的微笑。",
    rightResult: "晚上的夜宵有着落了，你心情大好。",
  },
  {
    id: 'p3',
    type: 'normal',
    text: '设计周的一张海报突然火了，虽然不是你画的，但你贡献了关键配色。',
    speakerName: '圈内新闻',
    character: 'firework',
    themeColor: 'bg-purple-100',
    leftLabel: '低调转发',
    rightLabel: '大肆宣扬',
    leftEffect: { creativity: 12, energy: 2 },
    rightEffect: { happiness: 15, creativity: -5 },
    leftResult: "同行纷纷来询问色值，你感觉很有面子。",
    rightResult: "虽然有些虚荣，但这种被聚光灯照着的感觉真好。",
  },
  {
    id: 'p4',
    type: 'normal',
    text: '前端开发大哥居然把你那个变态的动效完美还原了！',
    speakerName: '前端大神',
    character: 'dev_lazy', 
    themeColor: 'bg-blue-50',
    leftLabel: '请喝奶茶',
    rightLabel: '疯狂点赞',
    leftEffect: { happiness: 10, energy: -5 },
    rightEffect: { happiness: 8, creativity: 5 },
    leftResult: "一杯奶茶换来了一个坚实的盟友。",
    rightResult: "你们在商业互吹中建立了深厚的友谊。",
  },
  {
    id: 'n1',
    type: 'normal',
    text: '产品经理走过来，拍着你的肩膀：“你看看能不能搞个五彩斑斓的黑？”',
    speakerName: '产品经理',
    character: 'pm_male',
    themeColor: 'bg-stone-200',
    leftLabel: '满足他',
    rightLabel: '教他做人',
    leftEffect: { energy: -10, creativity: -12, happiness: -6 },
    rightEffect: { energy: -5, creativity: 5, happiness: 8 },
    leftResult: "你用渐变加杂色糊弄了过去，但他居然觉得很专业。",
    rightResult: "你翻着白眼讲了半小时色彩理论，他听的一脸懵逼。",
  },
  {
    id: 'n2',
    type: 'normal',
    text: '老板突然推门进来：“小王啊，你现在忙不忙？先帮我修下打印机。”',
    speakerName: '老板',
    character: 'boss_angry',
    themeColor: 'bg-stone-200',
    leftLabel: '马上修',
    rightLabel: '正在输出',
    leftEffect: { energy: -12, creativity: -2, happiness: -8 },
    rightEffect: { energy: -2, creativity: 5, happiness: 5 },
    leftResult: "你的手被墨水染黑了，打印机还是卡纸了。",
    rightResult: "你指着电脑屏幕上复杂的节点，老板识趣地退了出去。",
  },
  {
    id: 'n3',
    type: 'normal',
    text: '研发大哥叹了口气：“你这个交互动画太复杂了，我写不出来。”',
    speakerName: '研发',
    character: 'dev_lazy',
    themeColor: 'bg-stone-200',
    leftLabel: '改简单点',
    rightLabel: '我帮你写',
    leftEffect: { creativity: -10, happiness: -5 },
    rightEffect: { energy: -15, creativity: 8, happiness: 4 },
    leftResult: "效果变土了，但至少能上线了。",
    rightResult: "你和他一起肝到了凌晨三点，代码跑通的一刻他看你的眼神变了。",
  },
  {
    id: 'n4',
    type: 'normal',
    text: '半夜三点，服务器挂了，所有人都要回公司应急。',
    speakerName: '夺命连环扣',
    character: 'boss_furious',
    themeColor: 'bg-red-50',
    leftLabel: '打车过去',
    rightLabel: '装睡没看',
    leftEffect: { energy: -25, happiness: -15 },
    rightEffect: { happiness: 10, energy: 10, creativity: -20 },
    leftResult: "你困得在车里都睡着了，但表现得很积极。",
    rightResult: "第二天你谎称静音了，虽然被骂但你多睡了5小时。",
  },
  {
    id: 'n5',
    type: 'normal',
    text: '运营跑来说：“这个Banner不够大气，要把LOGO放大大大大一点！”',
    speakerName: '运营',
    character: 'cat',
    themeColor: 'bg-stone-200',
    leftLabel: '听他的',
    rightLabel: '坚守审美',
    leftEffect: { happiness: -5, energy: -2 },
    rightEffect: { happiness: 5, energy: -5, creativity: -5 },
    leftResult: "LOGO大得像个补丁，但运营很满意。",
    rightResult: "你费尽口舌解释留白的重要性，心很累。",
  },
  {
    id: 'n6',
    type: 'normal',
    text: '断网了！全公司的网都断了！',
    speakerName: '基础设施',
    character: 'box_gift',
    themeColor: 'bg-gray-300',
    leftLabel: '摸鱼',
    rightLabel: '手机热点',
    leftEffect: { happiness: 15, energy: 10, creativity: -5 },
    rightEffect: { energy: -15, creativity: 5 },
    leftResult: "难得的清闲时光，你甚至补了一觉。",
    rightResult: "你连着微弱的4G信号坚持搬砖，感天动地。",
  },
  {
    id: 't1',
    type: 'timed',
    timeoutSeconds: 8,
    text: '糟了！线上出现重大Bug，老板正站在你身后盯着你的屏幕看！(8s)',
    speakerName: '紧急状况',
    character: 'boss_furious',
    themeColor: 'bg-red-200',
    leftLabel: '盲操修复',
    rightLabel: '查文档',
    leftEffect: { energy: -20, creativity: -8, happiness: 5 },
    rightEffect: { energy: -5, creativity: 10, happiness: -20 }, 
    leftResult: "你用颤抖的手指敲下代码，Bug居然奇迹般地消失了。",
    rightResult: "你越急越找不到文档，老板的呼吸声就在你耳边。",
  },
  {
    id: 't2',
    type: 'timed',
    timeoutSeconds: 6,
    text: '甲方电话打进来了，你要现在接听还是等两秒组织语言？(6s)',
    speakerName: '连环夺命呼',
    character: 'user_angry',
    themeColor: 'bg-amber-100',
    leftLabel: '秒接',
    rightLabel: '深呼吸',
    leftEffect: { energy: -10, happiness: -15, creativity: 10 },
    rightEffect: { energy: -5, happiness: 5, creativity: -10 },
    leftResult: "对方劈头盖脸一顿输出，你只能一直说对对对。",
    rightResult: "挂断后发现有三个未接，但你的心态稳如泰山。",
  }
];

export const COLORS = {
  energy: 'text-amber-500',
  creativity: 'text-cyan-400',
  happiness: 'text-rose-400',
  bg: 'bg-stone-900',
  card: 'bg-stone-200',
  textMain: 'text-slate-800',
};
