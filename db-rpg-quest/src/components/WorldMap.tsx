import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DUNGEONS } from '../data/dungeons';
import { QUESTIONS, getQuestionsByDungeon } from '../data/questions';
import { DungeonId, Question, SaveData } from '../types/game';
import { getDbBookmarkedIds, getDbDueItemIds } from '../utils/manalabBridge';

interface WorldMapProps {
  save: SaveData;
  onSelectDungeon: (dungeonId: DungeonId) => void;
  onStartSingleQuestion: (question: Question) => void;
  onOpenLog: () => void;
  onResetSave: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  save,
  onSelectDungeon,
  onStartSingleQuestion,
  onOpenLog,
  onResetSave,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const solvedSet = useMemo(() => new Set(save.solvedQuestionIds), [save.solvedQuestionIds]);
  const weakSet = useMemo(() => new Set(save.weakQuestionIds), [save.weakQuestionIds]);
  const dueIds = getDbDueItemIds();
  const dueSet = useMemo(() => new Set(dueIds), [dueIds]);
  const bookmarkedIds = getDbBookmarkedIds();

  const coreUnits = useMemo(
    () => DUNGEONS.filter((d) => d.id !== 'final-castle'),
    []
  );

  const totalQ = QUESTIONS.length;
  const solvedCount = solvedSet.size;
  const solvedPct = Math.round((solvedCount / totalQ) * 100);
  const accPct =
    save.totalAnswered > 0
      ? Math.round((save.totalCorrect / save.totalAnswered) * 100)
      : null;

  const unitsDone = coreUnits.filter((u) => {
    const qs = getQuestionsByDungeon(u.id as Question['dungeonId']);
    return qs.length > 0 && qs.every((q) => solvedSet.has(q.id));
  }).length;

  const srsDueCount = QUESTIONS.filter((q) => dueSet.has(q.id)).length;
  const bmCount = QUESTIONS.filter((q) => bookmarkedIds.includes(q.id)).length;

  const filteredQuestions = useMemo(() => {
    const qStr = searchQuery.trim().normalize('NFKC').toLowerCase();
    if (!qStr) return QUESTIONS;
    const terms = qStr.split(/\s+/).filter(Boolean);
    return QUESTIONS.filter((q) => {
      const hay = `${q.tag} ${q.prompt} ${q.codeBlock ?? ''} ${q.explanation}`
        .normalize('NFKC')
        .toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [searchQuery]);

  const handleConfirmReset = () => {
    if (!window.confirm('データベース工学の学習履歴（進捗・正答率・弱点リスト）をリセットしますか？')) return;
    onResetSave();
  };

  return (
    <div className="space-y-6 pb-10">
      {/* 4-Column KPI Summary Strip (matching dm-quiz / acoustics-exam) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5" aria-label="学習進捗サマリー">
        <div className="ac-card p-4">
          <div className="text-xs font-bold text-slate-500">習得済み問題数</div>
          <div className="text-2xl font-black text-indigo-700 font-mono mt-1">
            {solvedCount} / {totalQ}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">達成率 {solvedPct}%</div>
        </div>

        <div className="ac-card p-4">
          <div className="text-xs font-bold text-slate-500">累計正答率</div>
          <div className="text-2xl font-black text-slate-900 font-mono mt-1">
            {accPct !== null ? `${accPct} %` : '-- %'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">解答回数 {save.totalAnswered} 回</div>
        </div>

        <div className="ac-card p-4">
          <div className="text-xs font-bold text-slate-500">弱点（要復習）</div>
          <div className="text-2xl font-black text-red-600 font-mono mt-1">
            {weakSet.size} 問
          </div>
          <div className="text-xs text-slate-500 mt-0.5">誤答・苦戦問題を自動記録</div>
        </div>

        <div className="ac-card p-4">
          <div className="text-xs font-bold text-slate-500">完全制覇単元</div>
          <div className="text-2xl font-black text-amber-600 font-mono mt-1">
            {unitsDone} / {coreUnits.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">全問正解で単元クリア</div>
        </div>
      </section>

      {/* Quick Action Bar */}
      <section className="ac-card p-4 flex flex-wrap items-center justify-between gap-3" aria-label="クイック演習">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectDungeon('srs')}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#0F2C59] to-[#2563EB] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-xs"
          >
            {srsDueCount > 0
              ? `⏰ 忘却曲線SRS復習（${srsDueCount}問）`
              : '⏰ 忘却曲線SRS復習（未解答から優先）'}
          </button>

          <button
            type="button"
            onClick={() => onSelectDungeon('extra')}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#B45309] to-[#D97706] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-xs"
          >
            🌟 エクストラ予想問題（未出題10問）
          </button>

          <button
            type="button"
            onClick={() => onSelectDungeon('final-castle')}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#312E81] to-[#4F46E5] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold cursor-pointer shadow-xs"
          >
            🎯 全範囲ランダム模試（10問）
          </button>

          <button
            type="button"
            onClick={() => onSelectDungeon('all')}
            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-slate-800 text-xs sm:text-sm font-bold cursor-pointer"
          >
            📚 全{totalQ}問を通しで解く
          </button>

          <button
            type="button"
            disabled={weakSet.size === 0}
            onClick={() => onSelectDungeon('revenge')}
            className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-bold ${
              weakSet.size > 0
                ? 'bg-red-50 border-red-300 text-red-700 hover:bg-red-100 cursor-pointer'
                : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            🔥 弱点だけ集中復習（{weakSet.size}問）
          </button>

          <button
            type="button"
            disabled={bmCount === 0}
            onClick={() => onSelectDungeon('bookmarks')}
            className={`px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-bold ${
              bmCount > 0
                ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100 cursor-pointer'
                : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            ★ 付箋問題（{bmCount}問）
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLog}
            className="px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-indigo-50 text-slate-700 text-xs font-bold cursor-pointer"
          >
            📊 詳細記録・メモ
          </button>
          <button
            type="button"
            onClick={handleConfirmReset}
            className="px-2.5 py-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
          >
            学習履歴をリセット
          </button>
        </div>
      </section>

      {/* 2-Column Unit Grid (matching dm-quiz / acoustics-exam) */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 pl-3 border-l-4 border-indigo-600">
          単元を選んで演習する（全{coreUnits.length}単元）
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {coreUnits.map((unit) => {
            const qs = getQuestionsByDungeon(unit.id as Question['dungeonId']);
            const uSolved = qs.filter((q) => solvedSet.has(q.id)).length;
            const uPct = qs.length > 0 ? Math.round((uSolved / qs.length) * 100) : 0;
            const isDone = qs.length > 0 && uSolved === qs.length;
            const uDue = qs.filter((q) => dueSet.has(q.id)).length;

            return (
              <article
                key={unit.id}
                className="ac-card ac-card-hover p-5 flex flex-col gap-3 border-t-4"
                style={{ borderTopColor: unit.accentColor }}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                    {unit.name}
                  </h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {uDue > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-red-50 text-red-600 border border-red-200">
                        ⏰ SRS {uDue}
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                        isDone
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      }`}
                    >
                      {isDone ? '✓ 制覇' : `${qs.length} 問`}
                    </span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {unit.description}
                </p>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                    <span>習得進捗</span>
                    <span className="font-mono">
                      {uSolved} / {qs.length} ({uPct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${uPct}%`, backgroundColor: unit.accentColor }}
                    />
                  </div>
                </div>

                <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">{unit.badge}</span>
                  <button
                    type="button"
                    onClick={() => onSelectDungeon(unit.id)}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                  >
                    演習スタート →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Keyword Searchable Question Browser (matching dm-quiz) */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 pl-3 border-l-4 border-indigo-600">
          キーワードから問題を探す
        </h2>
        <div className="ac-card p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="用語・SQL・論点で検索（例：BCNF、無損失分解、VIEW、CAP定理、SQLite3、インジェクション…）"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none text-sm text-slate-900"
              />
            </div>
            <span className="text-xs font-bold text-slate-500 font-mono">
              {filteredQuestions.length} / {totalQ} 問表示中
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
            {filteredQuestions.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                該当する問題が見つかりませんでした。
              </div>
            ) : (
              filteredQuestions.map((q) => {
                const isWeak = weakSet.has(q.id);
                const isSolved = solvedSet.has(q.id);
                const statusLabel = isWeak ? '要復習' : isSolved ? '習得済' : '未解答';
                const statusCls = isWeak
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : isSolved
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200';
                return (
                  <div
                    key={q.id}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-lg"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${statusCls}`}>
                          {statusLabel}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {q.tag}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {q.format === 'choice' ? '4択' : '記述チェック'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-800 font-medium line-clamp-2">
                        {q.prompt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartSingleQuestion(q)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 hover:border-indigo-400 text-indigo-700 text-xs font-extrabold cursor-pointer shrink-0"
                    >
                      解く
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
