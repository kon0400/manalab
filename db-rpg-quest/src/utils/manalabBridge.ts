export type ConfidenceLevel = 'high' | 'mid' | 'low';

export interface SrsRecordResult {
  statusTag: string;
  intervalLabel: string;
  retentionAfter: number;
  todayAnswered: number;
  goalReachedJustNow: boolean;
  card: {
    reps: number;
    lapses: number;
    intervalDays: number;
  };
}

export interface DbNoteRecord {
  key: string;
  subject: string;
  itemId: string;
  title: string;
  unit: string;
  text: string;
  errorType: string;
  updatedAt: string;
}

interface ManalabCoreApi {
  ERROR_TYPES: Array<{ id: string; label: string }>;
  recordReview: (
    subject: string,
    itemId: string,
    opts: {
      isCorrect: boolean;
      confidence: ConfidenceLevel;
      title?: string;
      unit?: string;
      hintUsed?: boolean;
    }
  ) => SrsRecordResult;
  updateLastConfidence?: (
    subject: string,
    itemId: string,
    newConfidence: ConfidenceLevel
  ) => SrsRecordResult | null;
  getDueItems: (subject?: string) => Array<{ itemId: string; retention: number }>;
  getBookmarks: (subject?: string) => Array<{ itemId: string }>;
  isBookmarked: (subject: string, itemId: string) => boolean;
  toggleBookmark: (
    subject: string,
    itemId: string,
    meta?: { title?: string; unit?: string }
  ) => boolean;
  getNote: (subject: string, itemId: string) => DbNoteRecord | null;
  saveNote: (
    subject: string,
    itemId: string,
    data: { title?: string; unit?: string; text: string; errorType?: string }
  ) => DbNoteRecord | null;
  getAllNotes: (subject?: string) => DbNoteRecord[];
}

interface ManalabSuiteApi {
  toast: (msg: string, type?: string) => void;
  openWhatsNew?: () => void;
  openCommandPalette?: () => void;
  toggleTheme?: () => void;
  openGitHubSync?: (tab?: string) => void;
  renderExamResult?: (container: HTMLElement, opts: Record<string, unknown>) => void;
  setQuizActive?: (active: boolean, opts?: { label?: string; hasAutoSave?: boolean }) => void;
}

declare global {
  interface Window {
    ManalabCore?: ManalabCoreApi;
    ManalabSuite?: ManalabSuiteApi;
    ManalabDiagrams?: {
      getDiagramHtml: (subject: string, itemId?: string, tagOrPrompt?: string) => string;
    };
  }
}

export function getCore(): ManalabCoreApi | null {
  return typeof window !== 'undefined' && window.ManalabCore ? window.ManalabCore : null;
}

export function getSuite(): ManalabSuiteApi | null {
  return typeof window !== 'undefined' && window.ManalabSuite ? window.ManalabSuite : null;
}

export function getDbDueItemIds(): string[] {
  const core = getCore();
  if (!core) return [];
  return core.getDueItems('db').map((item) => item.itemId);
}

export function getDbBookmarkedIds(): string[] {
  const core = getCore();
  if (!core) return [];
  return core.getBookmarks('db').map((item) => item.itemId);
}

export function recordDbReview(
  itemId: string,
  opts: {
    isCorrect: boolean;
    confidence: ConfidenceLevel;
    title: string;
    unit: string;
    hintUsed?: boolean;
  }
): SrsRecordResult | null {
  const core = getCore();
  if (!core) return null;
  const res = core.recordReview('db', itemId, opts);
  if (res?.goalReachedJustNow) {
    getSuite()?.toast('🎉 今日の問題演習目標を達成しました！', 'success');
  }
  return res;
}

export function updateDbLastConfidence(
  itemId: string,
  newConfidence: ConfidenceLevel
): SrsRecordResult | null {
  const core = getCore();
  if (!core || typeof core.updateLastConfidence !== 'function') return null;
  return core.updateLastConfidence('db', itemId, newConfidence);
}

export function isDbBookmarked(itemId: string): boolean {
  return getCore()?.isBookmarked('db', itemId) ?? false;
}

export function toggleDbBookmark(itemId: string, title: string, unit: string): boolean {
  const core = getCore();
  if (!core) return false;
  const active = core.toggleBookmark('db', itemId, { title, unit });
  getSuite()?.toast(
    active ? '★ 付箋（直前チェック）に登録しました' : '付箋を解除しました'
  );
  return active;
}

export function getDbNote(itemId: string): DbNoteRecord | null {
  return getCore()?.getNote('db', itemId) ?? null;
}

export function saveDbNote(
  itemId: string,
  data: { title: string; unit: string; text: string; errorType?: string }
): DbNoteRecord | null {
  const core = getCore();
  if (!core) return null;
  const res = core.saveNote('db', itemId, data);
  getSuite()?.toast('📝 冒険メモを保存しました', 'success');
  return res;
}

export function getAllDbNotes(): DbNoteRecord[] {
  return getCore()?.getAllNotes('db') ?? [];
}

export function getErrorTypes(): Array<{ id: string; label: string }> {
  return (
    getCore()?.ERROR_TYPES ?? [
      { id: 'knowledge', label: '知識・定義不足' },
      { id: 'confusion', label: '用語・公式の混同' },
      { id: 'misread', label: '問題文の読み違い' },
      { id: 'calc', label: '計算・手順ミス' },
      { id: 'trap', label: '引っかけ選択肢' },
      { id: 'recall', label: '思い出せなかった' },
    ]
  );
}
