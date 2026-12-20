import { DungeonId, SaveData } from '../types/game';
import { TITLES } from '../data/dungeons';

const STORAGE_KEY = 'db_rpg_quest_save_v1';

export function getExpRequiredForLevel(level: number): number {
  // Smooth RPG curve: Lv1->2: 100, Lv2->3: 240, Lv3->4: 420...
  return Math.floor(100 * level + 40 * (level - 1) * (level - 1));
}

export function calculateLevelFromExp(totalExp: number): {
  level: number;
  currentLevelExp: number;
  nextLevelExp: number;
  progressPercent: number;
} {
  let level = 1;
  let remaining = totalExp;
  while (remaining >= getExpRequiredForLevel(level)) {
    remaining -= getExpRequiredForLevel(level);
    level += 1;
    if (level >= 99) break;
  }
  const needed = getExpRequiredForLevel(level);
  return {
    level,
    currentLevelExp: remaining,
    nextLevelExp: needed,
    progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
  };
}

export function createInitialSaveData(): SaveData {
  return {
    heroName: 'データゆうしゃ',
    exp: 0,
    level: 1,
    maxCombo: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    revengeClearedCount: 0,
    solvedQuestionIds: [],
    weakQuestionIds: [],
    dungeonRecords: {},
    unlockedTitles: ['apprentice'],
    equippedTitleId: 'apprentice',
    soundEnabled: true,
    lastPlayedAt: new Date().toISOString(),
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const initial = createInitialSaveData();
    const merged: SaveData = {
      ...initial,
      ...parsed,
      dungeonRecords: parsed.dungeonRecords ?? {},
      solvedQuestionIds: Array.isArray(parsed.solvedQuestionIds) ? parsed.solvedQuestionIds : [],
      weakQuestionIds: Array.isArray(parsed.weakQuestionIds) ? parsed.weakQuestionIds : [],
      unlockedTitles:
        Array.isArray(parsed.unlockedTitles) && parsed.unlockedTitles.length > 0
          ? parsed.unlockedTitles
          : ['apprentice'],
    };
    merged.level = calculateLevelFromExp(merged.exp).level;
    return merged;
  } catch {
    return createInitialSaveData();
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...data,
        lastPlayedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetSaveData(): SaveData {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createInitialSaveData();
}

export function evaluateUnlockedTitles(save: SaveData): string[] {
  const unlocked = new Set(save.unlockedTitles);
  unlocked.add('apprentice');

  const records = save.dungeonRecords;
  if (records['normalization']?.cleared) unlocked.add('norm-hero');
  if (records['views']?.cleared) unlocked.add('view-mage');
  if (records['er-diagram']?.cleared) unlocked.add('er-sage');
  if (records['higher-nf']?.cleared) unlocked.add('bcnf-paladin');
  if (records['transactions']?.cleared) unlocked.add('tx-general');
  if (records['final-castle']?.cleared) unlocked.add('db-grand-sage');

  if (save.maxCombo >= 5) unlocked.add('combo-master');
  if (save.revengeClearedCount >= 1) unlocked.add('revenge-champ');

  const coreDungeons: DungeonId[] = [
    'normalization',
    'views',
    'er-diagram',
    'higher-nf',
    'transactions',
  ];
  const allCoreCleared = coreDungeons.every((id) => records[id]?.cleared);
  if (allCoreCleared) unlocked.add('all-dungeons');

  // Filter only valid title IDs
  const validIds = new Set(TITLES.map((t) => t.id));
  return Array.from(unlocked).filter((id) => validIds.has(id));
}
