export type DungeonId =
  | 'normalization'
  | 'views'
  | 'er-diagram'
  | 'higher-nf'
  | 'transactions'
  | 'extra'
  | 'final-castle'
  | 'revenge'
  | 'srs'
  | 'all'
  | 'bookmarks';

export type QuestionFormat = 'choice' | 'descriptive';

export type MonsterSpriteId =
  | 'slime'
  | 'ghost'
  | 'golem'
  | 'hydra'
  | 'mimic'
  | 'mirror'
  | 'loop'
  | 'sphinx'
  | 'knight'
  | 'crystal'
  | 'gargoyle'
  | 'demonLord';

export interface TableSnippet {
  title?: string;
  headers: string[];
  /** Indexes of primary key columns (underlined in UI) */
  pkColumns?: number[];
  rows: string[][];
}

export interface Question {
  id: string;
  dungeonId: Exclude<DungeonId, 'final-castle' | 'revenge' | 'srs' | 'all' | 'bookmarks'>;
  format: QuestionFormat;
  /** Monster name displayed in battle */
  monsterName: string;
  /** Sprite artwork identifier */
  monsterSprite: MonsterSpriteId;
  /** Optional boss flag for higher HP and special visual aura */
  isBoss?: boolean;
  /** Topic tag shown on battle badge */
  tag: string;
  /** Main question prompt */
  prompt: string;
  /** Optional code block (SQL, relational schema, FD list, etc.) */
  codeBlock?: string;
  /** Optional tabular data snippet */
  table?: TableSnippet;
  /** 4-choice options (required when format === 'choice') */
  choices?: [string, string, string, string];
  /** 0-based correct choice index (required when format === 'choice') */
  correctIndex?: number;
  /** Optional per-choice explanation for why a specific wrong choice is incorrect */
  wrongReasons?: Record<number, string>;
  /** Hint for descriptive/thinking problems */
  hint?: string;
  /** Model answer lines for descriptive/thinking problems */
  modelAnswer?: string[];
  /** Clear explanation displayed right after answering */
  explanation: string;
  /** Base EXP awarded on correct answer */
  expReward: number;
}

export interface DungeonDef {
  id: DungeonId;
  name: string;
  subtitle: string;
  description: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  accentColor: string;
  bgGradient: string;
  bossSprite: MonsterSpriteId;
  bossName: string;
  clearTitleId?: string;
  /** Recommended badge text */
  badge: string;
}

export interface TitleDef {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface DungeonRecord {
  cleared: boolean;
  bestAccuracy: number; // 0-100
  clearCount: number;
  perfectClear: boolean;
}

export interface SaveData {
  heroName: string;
  exp: number;
  level: number;
  maxCombo: number;
  totalAnswered: number;
  totalCorrect: number;
  revengeClearedCount: number;
  solvedQuestionIds: string[];
  weakQuestionIds: string[];
  dungeonRecords: Partial<Record<DungeonId, DungeonRecord>>;
  unlockedTitles: string[];
  equippedTitleId: string;
  soundEnabled: boolean;
  lastPlayedAt: string;
}
