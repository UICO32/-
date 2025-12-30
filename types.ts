export type StatType = 'energy' | 'creativity' | 'happiness';

export type CardType = 'normal' | 'mystery' | 'timed' | 'lucky' | 'potion_discovery' | 'potion_use';

export interface Effect {
  energy?: number;
  creativity?: number;
  happiness?: number;
}

export interface PotionItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  effect: Effect;
}

export interface GameCard {
  id: string;
  text: string;
  type: CardType;
  leftLabel: string;
  rightLabel: string;
  leftEffect: Effect;
  rightEffect: Effect;
  leftResult?: string; 
  rightResult?: string;
  timeoutSeconds?: number;
  character?: string;
  speakerName?: string;
  loot?: PotionItem;
  themeColor?: string;
}

export interface GameLog {
  turn: number;
  event: string;
  choice: string;
  resultText: string;
  statsChanged: Effect;
}

export interface GameState {
  stats: Record<StatType, number>;
  dangerStats: StatType[];
  turnCount: number;
  isGameOver: boolean;
  gameOverReason: string;
  history: GameLog[];
  currentCardIndex: number; 
  lastFeedback: string | null;
  difficultyLevel: number;
  inventory: PotionItem[];
}

export interface TitleConfig {
  turn: number;
  title: string;
  color: string;
  decorationLeft: string;
  decorationRight: string;
}

export const TITLES: TitleConfig[] = [
  { turn: 0, title: "实习生", color: "text-stone-400", decorationLeft: "🍼", decorationRight: "🐣" },
  { turn: 8, title: "绘图员", color: "text-emerald-400", decorationLeft: "✏️", decorationRight: "📐" },
  { turn: 20, title: "网页美工", color: "text-blue-400", decorationLeft: "🎨", decorationRight: "🖌️" },
  { turn: 40, title: "UI设计师", color: "text-purple-400", decorationLeft: "💎", decorationRight: "✨" },
  { turn: 70, title: "设计专家", color: "text-yellow-400", decorationLeft: "🏆", decorationRight: "🦁" },
  { turn: 100, title: "首席体验官", color: "text-red-500", decorationLeft: "👑", decorationRight: "🔥" },
  { turn: 150, title: "设计之神", color: "text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]", decorationLeft: "🪐", decorationRight: "🌟" },
];
