import React, { useEffect, useState } from 'react';
import {
  Atom,
  BarChart3,
  BookOpen,
  Database,
  Home,
  Music,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getDungeonById } from './data/dungeons';
import {
  QUESTIONS,
  getFinalCastleQuestions,
  getQuestionsByDungeon,
} from './data/questions';
import { DungeonDef, DungeonId, Question, SaveData } from './types/game';
import {
  calculateLevelFromExp,
  evaluateUnlockedTitles,
  loadSaveData,
  persistSaveData,
  resetSaveData,
} from './utils/storage';
import { getDbBookmarkedIds, getDbDueItemIds, getSuite } from './utils/manalabBridge';
import { soundEngine } from './utils/sound';
import { WorldMap } from './components/WorldMap';
import {
  BattleAnswerRecord,
  BattleScreen,
  BattleSummary,
} from './components/BattleScreen';
import { ResultScreen } from './components/ResultScreen';
import { AdventureLogModal } from './components/AdventureLogModal';
import { StudyLecture } from './components/StudyLecture';

type ScreenMode = 'lecture' | 'map' | 'battle' | 'result';

interface ActiveRun {
  dungeon: DungeonDef;
  questions: Question[];
  runKey: number;
  startLevel: number;
  startTitles: string[];
}

export const App: React.FC = () => {
  const [save, setSave] = useState<SaveData>(() => {
    const loaded = loadSaveData();
    soundEngine.setEnabled(loaded.soundEnabled);
    return loaded;
  });

  const [screen, setScreen] = useState<ScreenMode>(() => {
    if (typeof window !== 'undefined') {
      const mode = new URLSearchParams(window.location.search).get('mode');
      if (mode === 'lecture') return 'lecture';
      if (mode === 'practice') return 'map';
    }
    return 'map';
  });
  const [activeRun, setActiveRun] = useState<ActiveRun | null>(null);
  const [lastResult, setLastResult] = useState<{
    summary: BattleSummary;
    previousLevel: number;
    newlyUnlockedTitleIds: string[];
  } | null>(null);
  const [showLogModal, setShowLogModal] = useState(false);

  useEffect(() => {
    persistSaveData(save);
    soundEngine.setEnabled(save.soundEnabled);
  }, [save]);

  const toggleSound = () => {
    const nextEnabled = !save.soundEnabled;
    soundEngine.setEnabled(nextEnabled);
    setSave((prev) => ({ ...prev, soundEnabled: nextEnabled }));
  };

  const startDungeon = (dungeonId: DungeonId) => {
    const dungeon = getDungeonById(dungeonId);
    let questions: Question[] = [];

    if (dungeonId === 'final-castle') {
      questions = getFinalCastleQuestions(10);
    } else if (dungeonId === 'revenge') {
      const weakSet = new Set(save.weakQuestionIds);
      questions = QUESTIONS.filter((q) => weakSet.has(q.id));
      if (questions.length === 0) return;
    } else if (dungeonId === 'srs') {
      const dueIds = getDbDueItemIds();
      const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
      questions = dueIds.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q));
      if (questions.length === 0) {
        const solvedSet = new Set(save.solvedQuestionIds);
        const unseen = QUESTIONS.filter((q) => !solvedSet.has(q.id));
        const pool = unseen.length > 0 ? unseen : QUESTIONS;
        questions = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);
      }
    } else if (dungeonId === 'all') {
      questions = [...QUESTIONS];
    } else if (dungeonId === 'bookmarks') {
      const bmSet = new Set(getDbBookmarkedIds());
      questions = QUESTIONS.filter((q) => bmSet.has(q.id));
      if (questions.length === 0) return;
    } else {
      questions = getQuestionsByDungeon(dungeonId);
    }

    setActiveRun({
      dungeon,
      questions,
      runKey: Date.now(),
      startLevel: calculateLevelFromExp(save.exp).level,
      startTitles: [...save.unlockedTitles],
    });
    setScreen('battle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startSingleQuestion = (q: Question) => {
    const base = getDungeonById(q.dungeonId);
    setActiveRun({
      dungeon: { ...base, name: `ピンポイント演習：${q.tag}` },
      questions: [q],
      runKey: Date.now(),
      startLevel: calculateLevelFromExp(save.exp).level,
      startTitles: [...save.unlockedTitles],
    });
    setScreen('battle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startRetryMissed = () => {
    if (!lastResult) return;
    const missedQs = lastResult.summary.records
      .filter((r) => !r.isCorrect)
      .map((r) => r.question);
    if (missedQs.length === 0) return;
    setActiveRun({
      dungeon: {
        ...lastResult.summary.dungeon,
        name: `🔥 誤答リベンジ演習（${missedQs.length}問）`,
      },
      questions: missedQs,
      runKey: Date.now(),
      startLevel: calculateLevelFromExp(save.exp).level,
      startTitles: [...save.unlockedTitles],
    });
    setScreen('battle');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    getSuite()?.setQuizActive?.(screen === 'battle', {
      label: activeRun?.dungeon.name || '',
      hasAutoSave: false,
    });
    return () => {
      getSuite()?.setQuizActive?.(false);
    };
  }, [screen, activeRun]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const unit = params.get('unit') as DungeonId | null;
    if (unit && ['normalization', 'views', 'er-diagram', 'higher-nf', 'transactions', 'extra'].includes(unit)) {
      const timer = window.setTimeout(() => startDungeon(unit), 60);
      return () => window.clearTimeout(timer);
    }
    if (mode === 'srs' || mode === 'all' || mode === 'bookmarks') {
      const timer = window.setTimeout(() => startDungeon(mode), 80);
      return () => window.clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnswerRecorded = (record: BattleAnswerRecord) => {
    setSave((prev) => {
      const solvedSet = new Set(prev.solvedQuestionIds);
      const weakSet = new Set(prev.weakQuestionIds);

      if (record.isCorrect) {
        solvedSet.add(record.question.id);
        weakSet.delete(record.question.id);
      } else {
        weakSet.add(record.question.id);
      }

      const nextExp = prev.exp + record.expEarned;
      const nextLevel = calculateLevelFromExp(nextExp).level;

      return {
        ...prev,
        exp: nextExp,
        level: nextLevel,
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (record.isCorrect ? 1 : 0),
        solvedQuestionIds: Array.from(solvedSet),
        weakQuestionIds: Array.from(weakSet),
      };
    });
  };

  const handleBattleFinish = (summary: BattleSummary) => {
    const prevLevel = activeRun?.startLevel ?? calculateLevelFromExp(save.exp).level;
    const prevTitles = new Set(activeRun?.startTitles ?? save.unlockedTitles);

    const totalCount = summary.records.length;
    const correctCount = summary.records.filter((r) => r.isCorrect).length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const isPerfect = totalCount > 0 && correctCount === totalCount;

    const prevRecord = save.dungeonRecords[summary.dungeon.id];

    const updatedDungeonRecords = {
      ...save.dungeonRecords,
      [summary.dungeon.id]: {
        cleared: true,
        bestAccuracy: Math.max(prevRecord?.bestAccuracy ?? 0, accuracy),
        clearCount: (prevRecord?.clearCount ?? 0) + 1,
        perfectClear: (prevRecord?.perfectClear ?? false) || isPerfect,
      },
    };

    const nextRevengeCount =
      summary.dungeon.id === 'revenge' && correctCount > 0
        ? save.revengeClearedCount + 1
        : save.revengeClearedCount;

    const draftSave: SaveData = {
      ...save,
      maxCombo: Math.max(save.maxCombo, summary.maxComboInRun),
      revengeClearedCount: nextRevengeCount,
      dungeonRecords: updatedDungeonRecords,
    };

    const unlockedTitles = evaluateUnlockedTitles(draftSave);
    const newlyUnlockedTitleIds = unlockedTitles.filter((id) => !prevTitles.has(id));
    const finalSave: SaveData = {
      ...draftSave,
      unlockedTitles,
    };

    setSave(finalSave);
    setLastResult({
      summary,
      previousLevel: prevLevel,
      newlyUnlockedTitleIds,
    });
    setScreen('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEquipTitle = (titleId: string) => {
    setSave((prev) => ({ ...prev, equippedTitleId: titleId }));
  };

  const handleUpdateHeroName = (heroName: string) => {
    setSave((prev) => ({ ...prev, heroName }));
  };

  const handleResetSave = () => {
    const fresh = resetSaveData();
    setSave(fresh);
    setScreen('map');
    setActiveRun(null);
    setLastResult(null);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0F172A] flex flex-col">
      {/* 共通トップナビゲーションバー（全ページ統一） */}
      <nav
        aria-label="MANALABナビゲーション"
        className="sticky top-0 z-50 bg-[#0A1E3D] border-b border-white/15 text-slate-200 text-xs"
      >
        <div className="max-w-[1340px] mx-auto px-3.5 h-11 flex items-center justify-between gap-2 overflow-x-auto">
          <a
            href="../index.html"
            className="inline-flex items-center gap-1.5 font-extrabold text-white hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Home className="w-3.5 h-3.5 text-sky-400" />
            <span>MANALAB</span>
          </a>
          <div className="flex items-center gap-1 shrink-0">
            <a
              href="../index.html"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap font-semibold"
            >
              ホーム
            </a>
            <a
              href="../review-studio.html"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap font-semibold"
            >
              🧠 復習スタジオ
            </a>
            <a
              href="../bosc-portal/index.html"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap font-semibold"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-300" />
              <span>BoSC 参考文献</span>
            </a>
            <span
              aria-current="page"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-500/40 border border-indigo-300/60 text-white font-extrabold whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5 text-amber-300" />
              <span>DB工学問題集</span>
            </span>
            <a
              href="../dm-quiz/index.html"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap font-semibold"
            >
              <BarChart3 className="w-3.5 h-3.5 text-teal-300" />
              <span>データマイニング問題集</span>
            </a>
            <a
              href="../acoustics-exam/index.html"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap font-semibold"
            >
              <Music className="w-3.5 h-3.5 text-violet-300" />
              <span>音響工学応用</span>
            </a>
            <a
              href="../physics-10-11/index.html"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap font-semibold"
            >
              <Atom className="w-3.5 h-3.5 text-orange-300" />
              <span>物理の世界と先端技術</span>
            </a>
            <a
              href="../card-quiz/index.html"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap font-semibold"
            >
              🃏 カード名当てクイズ
            </a>
            <button
              type="button"
              onClick={() => window.ManalabSuite?.openCommandPalette?.()}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-white/25 bg-white/10 text-slate-100 hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer font-bold"
              title="クイック検索 (⌘K)"
            >
              ⌘K
            </button>
            <button
              type="button"
              onClick={() => window.ManalabSuite?.openWhatsNew?.()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-violet-300/60 bg-indigo-600/45 text-white hover:bg-indigo-500/60 transition-colors whitespace-nowrap cursor-pointer font-bold"
              title="MANALAB アップデート情報を見る"
            >
              <span>✨ 更新情報</span>
              <span className="mls-new-dot mls-whatsnew-dot" style={{ display: 'none' }} />
            </button>
            <button
              type="button"
              data-mls-theme-btn=""
              onClick={() => window.ManalabSuite?.toggleTheme?.()}
              className="inline-flex items-center justify-center px-2 py-1 rounded-md border border-white/25 bg-white/10 text-slate-100 hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer font-bold"
              title="ダークモードに切替"
              aria-label="テーマ切替"
            >
              🌙
            </button>
          </div>
        </div>
      </nav>

      {/* アカデミック・ヒーローヘッダー（dm-quiz / acoustics-exam 統一トーン） */}
      <header className="bg-gradient-to-br from-[#0A1E3D] via-[#1E1B4B] to-[#3730A3] text-white border-b-[3px] border-amber-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-300/50 flex items-center justify-center shrink-0">
              <Database className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-wide leading-tight">
                データベース工学 試験対策問題集
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100/90 mt-0.5">
                正規化・ビュー・ER図・BCNF/4NF・トランザクション・障害回復・分散DB・SQLインジェクション（第12回対応）
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/12 border border-white/25 font-mono text-xs font-extrabold">
              全 {QUESTIONS.length} 問
            </span>
            <span className="px-3 py-1 rounded-full bg-white/12 border border-white/25 font-mono text-xs font-extrabold">
              全 6 単元（EX含）
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-extrabold">
              4択＆記述解説付き
            </span>
            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-xs font-bold cursor-pointer"
              title="効果音ON/OFF"
            >
              {save.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-300" />
              )}
              <span>音 {save.soundEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2ステップ切替バー（dm-quiz / physics-10-11 / card-quiz 統一） */}
      <div className="bg-white border-b border-slate-200 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (screen === 'battle' && !window.confirm('演習の途中です。インプット講義へ切り替えますか？')) return;
                setScreen('lecture');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
                screen === 'lecture'
                  ? 'bg-indigo-700 border-indigo-700 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-indigo-700'
              }`}
            >
              STEP 1 📖 インプット講義（全5単元まとめ）
            </button>
            <span className="text-slate-400 font-bold hidden sm:inline">→</span>
            <button
              type="button"
              onClick={() => {
                if (screen === 'battle' && !window.confirm('演習の途中です。単元一覧に戻りますか？')) return;
                setScreen('map');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
                screen !== 'lecture'
                  ? 'bg-indigo-700 border-indigo-700 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-indigo-700'
              }`}
            >
              STEP 2 📝 試験対策問題集（全{QUESTIONS.length}問）
            </button>
          </div>
          <span className="text-xs font-bold text-slate-500 hidden md:inline">
            まずインプット講義で要点確認 → 問題集＆SRS復習で完全定着！
          </span>
        </div>
      </div>

      {/* メインコンテナ */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 flex-1">
        {screen === 'lecture' && (
          <StudyLecture
            onBackToMap={() => {
              setScreen('map');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartDungeon={startDungeon}
          />
        )}

        {screen === 'map' && (
          <WorldMap
            save={save}
            onSelectDungeon={startDungeon}
            onStartSingleQuestion={startSingleQuestion}
            onOpenLog={() => setShowLogModal(true)}
            onResetSave={handleResetSave}
          />
        )}

        {screen === 'battle' && activeRun && (
          <BattleScreen
            key={activeRun.runKey}
            dungeon={activeRun.dungeon}
            questions={activeRun.questions}
            heroName={save.heroName}
            heroLevel={save.level}
            onAnswerRecorded={handleAnswerRecorded}
            onExit={() => setScreen('map')}
            onFinish={handleBattleFinish}
          />
        )}

        {screen === 'result' && lastResult && (
          <ResultScreen
            summary={lastResult.summary}
            save={save}
            previousLevel={lastResult.previousLevel}
            newlyUnlockedTitleIds={lastResult.newlyUnlockedTitleIds}
            onEquipTitle={handleEquipTitle}
            onRetry={() => startDungeon(lastResult.summary.dungeon.id)}
            onRetryMissed={startRetryMissed}
            onGoRevenge={() => startDungeon('revenge')}
            onBackToMap={() => setScreen('map')}
          />
        )}
      </main>

      {/* フッター */}
      <footer className="bg-[#0A1E3D] text-slate-400 py-4 px-5 text-center text-xs border-t-[3px] border-[#1E4079] mt-8">
        <p className="m-0">
          <strong className="text-slate-200">データベース工学 試験対策問題集</strong> — 正規化・ビュー・ER図・BCNF/4NF・トランザクション・障害回復・分散DB・SQLite3・SQLi 準拠
        </p>
      </footer>

      {/* 詳細記録・メモモーダル */}
      {showLogModal && (
        <AdventureLogModal
          save={save}
          onClose={() => setShowLogModal(false)}
          onEquipTitle={handleEquipTitle}
          onUpdateHeroName={handleUpdateHeroName}
          onResetSave={handleResetSave}
        />
      )}
    </div>
  );
};

export default App;
