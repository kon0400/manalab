import { DungeonDef, TitleDef } from '../types/game';

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'normalization',
    name: 'Unit 1. 正規化（1NF〜3NF・候補キー・無損失分解）',
    subtitle: '第1〜第3正規形・部分従属・推移従属・無損失分解',
    description:
      '非正規形から第3正規形までの正規化手順、候補キーの求め方、部分関数従属・推移関数従属の見抜き方、無損失分解の記述ステップを演習します。',
    difficulty: 2,
    accentColor: '#4F46E5',
    bgGradient: 'from-indigo-50 to-white',
    bossSprite: 'hydra',
    bossName: '1NF〜3NF',
    clearTitleId: 'norm-hero',
    badge: '1NF〜3NF',
  },
  {
    id: 'views',
    name: 'Unit 2. ビューとSQL（CREATE VIEW・質問合成）',
    subtitle: '仮想表の仕組み・実テーブル判別・質問合成・更新制約',
    description:
      '仮想表であるビューの定義と仕組み、実テーブルとの違い、質問合成（ビュー展開）のメカニズムと更新不可条件を整理します。',
    difficulty: 2,
    accentColor: '#7C3AED',
    bgGradient: 'from-violet-50 to-white',
    bossSprite: 'mirror',
    bossName: 'VIEW / SQL',
    clearTitleId: 'view-mage',
    badge: 'VIEW / SQL',
  },
  {
    id: 'er-diagram',
    name: 'Unit 3. ER図と論理設計（多重度・冗長ループ判定）',
    subtitle: 'エンティティ抽出・1対多/多対多変換・冗長ループの見分け方',
    description:
      '業務要件からのエンティティ・関連の抽出、1対多と多対多の中間テーブル変換、ER図に潜む冗長ループと正当なループの判定を攻略します。',
    difficulty: 3,
    accentColor: '#059669',
    bgGradient: 'from-emerald-50 to-white',
    bossSprite: 'loop',
    bossName: '概念・論理設計',
    clearTitleId: 'er-sage',
    badge: '概念・論理設計',
  },
  {
    id: 'higher-nf',
    name: 'Unit 4. 高次正規形（BCNF・第4/第5正規形）',
    subtitle: 'ボイス・コッド正規形・多値従属・結合従属',
    description:
      '第3正規形では防げない異常を断つBCNFの定義、決定項がスーパーキーかの判定、多値従属と4NF・5NFの識別を徹底演習します。',
    difficulty: 4,
    accentColor: '#D97706',
    bgGradient: 'from-amber-50 to-white',
    bossSprite: 'knight',
    bossName: 'BCNF / 4NF',
    clearTitleId: 'bcnf-paladin',
    badge: 'BCNF / 4NF',
  },
  {
    id: 'transactions',
    name: 'Unit 5. トランザクション・障害回復・分散DB・SQLi',
    subtitle: 'ACID・ロック・ロールフォワード/バック・CAP定理・2相コミット・SQLite3',
    description:
      'ACID特性・共有/排他ロック・デッドロックに加え、第12回の障害回復・チェックポイント・CAP定理・2相コミット・Python SQLite3・SQLインジェクション対策まで完全網羅。',
    difficulty: 4,
    accentColor: '#DC2626',
    bgGradient: 'from-rose-50 to-white',
    bossSprite: 'gargoyle',
    bossName: '第12回 完全対応',
    clearTitleId: 'tx-general',
    badge: '第12回 完全対応',
  },
  {
    id: 'extra',
    name: '🌟 Unit EX. エクストラステージ：未出題範囲 予想問題（全10問）',
    subtitle: '5NF・アームストロング公理・B+木インデックス・SQL評価順・分離レベル・WAL・シャーディング',
    description:
      '講義資料で扱われたものの課題・小テストでまだ出題されていない重要論点（5NF結合従属、閉包計算、非正規化、インデックス、JOIN/NULL3値論理、分離レベル、WAL、2PCブロッキング等）を厳選した予想問題です。',
    difficulty: 5,
    accentColor: '#D97706',
    bgGradient: 'from-amber-50 to-white',
    bossSprite: 'sphinx',
    bossName: 'EX 予想問題',
    badge: '未出題 予想10問',
  },
  {
    id: 'final-castle',
    name: '🎯 全範囲ランダム模試（10問）',
    subtitle: '全5単元からランダム出題・期末試験シミュレーション',
    description:
      '全5単元からランダムに10問が出題される総仕上げ模試です。本番形式の4択＋記述チェックで総合力を確認しましょう。',
    difficulty: 5,
    accentColor: '#312E81',
    bgGradient: 'from-indigo-50 to-white',
    bossSprite: 'demonLord',
    bossName: '全範囲10問',
    clearTitleId: 'db-grand-sage',
    badge: '全範囲ランダム10問',
  },
];

export const REVENGE_DUNGEON: DungeonDef = {
  id: 'revenge',
  name: '🔥 弱点集中復習モード',
  subtitle: '誤答・要復習問題のみ再演習',
  description:
    '過去に間違えた問題や、記述チェックで「まだ不安」を選んだ問題だけを抽出して集中復習します。',
  difficulty: 3,
  accentColor: '#DC2626',
  bgGradient: 'from-rose-50 to-white',
  bossSprite: 'demonLord',
  bossName: '弱点克服',
  clearTitleId: 'revenge-champ',
  badge: '弱点克服',
};

export const SRS_DUNGEON: DungeonDef = {
  id: 'srs',
  name: '⏰ 忘却曲線SRS復習モード',
  subtitle: '記憶保持率 R(t) に基づく最適タイミング復習',
  description:
    '過去の確信度と経過時間から記憶が薄れ始めた問題・思い込み誤答・まぐれ正解を優先順に自動出題します。',
  difficulty: 3,
  accentColor: '#2563EB',
  bgGradient: 'from-blue-50 to-white',
  bossSprite: 'sphinx',
  bossName: '忘却曲線SRS',
  badge: '忘却曲線SRS',
};

export const ALL_DUNGEON: DungeonDef = {
  id: 'all',
  name: '📚 全45問 通し演習（EX含）',
  subtitle: '全単元＋エクストラ予想問題をすべて順番に演習',
  description: 'データベース工学の全45問を1問目から通しで総点検します。',
  difficulty: 4,
  accentColor: '#4F46E5',
  bgGradient: 'from-indigo-50 to-white',
  bossSprite: 'crystal',
  bossName: '全45問',
  badge: '全45問',
};

export const BOOKMARKS_DUNGEON: DungeonDef = {
  id: 'bookmarks',
  name: '★ 付箋問題 集中演習',
  subtitle: '★マークを付けた直前チェック問題のみ出題',
  description: '演習中に付箋（★）を付けた重要問題・見直したい問題だけをまとめて演習します。',
  difficulty: 3,
  accentColor: '#D97706',
  bgGradient: 'from-amber-50 to-white',
  bossSprite: 'crystal',
  bossName: '付箋問題',
  badge: '付箋(★)',
};

export const TITLES: TitleDef[] = [
  { id: 'apprentice', name: '基礎学習スタート', description: 'データベース工学の学習を開始した', color: '#64748B' },
  { id: 'norm-hero', name: '正規化マスター', description: 'Unit 1（1NF〜3NF）を完了した', color: '#2563EB' },
  { id: 'view-mage', name: 'ビュー＆SQLマスター', description: 'Unit 2（ビュー・質問合成）を完了した', color: '#7C3AED' },
  { id: 'er-sage', name: 'ER図設計マスター', description: 'Unit 3（ER図・論理設計）を完了した', color: '#059669' },
  { id: 'bcnf-paladin', name: '高次正規形マスター', description: 'Unit 4（BCNF/4NF）を完了した', color: '#D97706' },
  { id: 'tx-general', name: 'トランザクションマスター', description: 'Unit 5（ACID・障害回復・分散DB・SQLi）を完了した', color: '#DC2626' },
  { id: 'combo-master', name: '5連続正解達成', description: '5問連続で正解した', color: '#B45309' },
  { id: 'revenge-champ', name: '弱点克服達成', description: '弱点集中復習モードをクリアした', color: '#EA580C' },
  { id: 'all-dungeons', name: '全5単元コンプリート', description: '全5つの単元をすべて完了した', color: '#0D9488' },
  { id: 'db-grand-sage', name: '全範囲ランダム模試クリア', description: '全範囲ランダム模試（10問）を完了した', color: '#4F46E5' },
];

export function getDungeonById(id: string): DungeonDef {
  if (id === 'revenge') return REVENGE_DUNGEON;
  if (id === 'srs') return SRS_DUNGEON;
  if (id === 'all') return ALL_DUNGEON;
  if (id === 'bookmarks') return BOOKMARKS_DUNGEON;
  return DUNGEONS.find((d) => d.id === id) ?? DUNGEONS[0];
}

export function getTitleById(id: string): TitleDef {
  return TITLES.find((t) => t.id === id) ?? TITLES[0];
}
