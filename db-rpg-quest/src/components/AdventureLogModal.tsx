import React, { useState } from 'react';
import { DUNGEONS, TITLES } from '../data/dungeons';
import { QUESTIONS, getQuestionsByDungeon } from '../data/questions';
import { Question, SaveData } from '../types/game';
import { getAllDbNotes } from '../utils/manalabBridge';

interface AdventureLogModalProps {
  save: SaveData;
  onClose: () => void;
  onEquipTitle: (titleId: string) => void;
  onUpdateHeroName: (name: string) => void;
  onResetSave: () => void;
}

export const AdventureLogModal: React.FC<AdventureLogModalProps> = ({
  save,
  onClose,
  onResetSave,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const dbNotes = getAllDbNotes();
  const accuracy =
    save.totalAnswered > 0 ? Math.round((save.totalCorrect / save.totalAnswered) * 100) : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white text-slate-900 w-full max-w-2xl max-h-[88vh] rounded-2xl border border-slate-300 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#0A1E3D] via-[#1E1B4B] to-[#3730A3] text-white flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold">
              📊 データベース工学 学習記録 ＆ 振り返りメモ
            </h2>
            <p className="text-xs text-indigo-200 mt-0.5">
              単元別マスタリー・達成バッジ・保存した振り返りメモの一覧
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold cursor-pointer"
            aria-label="閉じる"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Summary KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-bold text-slate-500">習得問題数</div>
              <div className="font-mono text-lg font-black text-indigo-700 mt-0.5">
                {save.solvedQuestionIds.length}/{QUESTIONS.length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-bold text-slate-500">累計正答率</div>
              <div className="font-mono text-lg font-black text-slate-900 mt-0.5">
                {accuracy !== null ? `${accuracy}%` : '--%'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-bold text-slate-500">最大連続正解</div>
              <div className="font-mono text-lg font-black text-amber-600 mt-0.5">
                {save.maxCombo}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs font-bold text-slate-500">弱点問題</div>
              <div className="font-mono text-lg font-black text-red-600 mt-0.5">
                {save.weakQuestionIds.length}問
              </div>
            </div>
          </div>

          {/* Unit Mastery Bars */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900">単元別マスタリー</h3>
            <div className="space-y-2">
              {DUNGEONS.filter((d) => d.id !== 'final-castle').map((d) => {
                const qs = getQuestionsByDungeon(d.id as Question['dungeonId']);
                const solved = qs.filter((q) => save.solvedQuestionIds.includes(q.id)).length;
                const weak = qs.filter((q) => save.weakQuestionIds.includes(q.id)).length;
                const pct = qs.length > 0 ? Math.round((solved / qs.length) * 100) : 0;
                return (
                  <div key={d.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-900">{d.name}</span>
                      <span className="font-mono text-slate-600">
                        {solved}/{qs.length} ({pct}%)
                        {weak > 0 && <span className="text-red-600 ml-1.5">・弱点 {weak}</span>}
                      </span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: d.accentColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personal Study Notes */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900">
              📝 保存した振り返りメモ（{dbNotes.length}件）
            </h3>
            {dbNotes.length === 0 ? (
              <p className="text-xs text-slate-500">
                まだメモがありません。演習後の解説画面から「メモ保存」するとここに集約されます。
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {dbNotes.map((n) => (
                  <div
                    key={n.key}
                    className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-200 text-xs"
                  >
                    <div className="font-extrabold text-indigo-900">{n.title}</div>
                    <div className="text-slate-700 mt-1 whitespace-pre-wrap">
                      {n.text || '（誤答原因タグのみ記録）'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Achievement Badges */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">達成バッジ</h3>
              <span className="text-xs font-mono text-slate-500">
                {save.unlockedTitles.length} / {TITLES.length} 獲得
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TITLES.map((t) => {
                const unlocked = save.unlockedTitles.includes(t.id);
                return (
                  <span
                    key={t.id}
                    title={t.description}
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                      unlocked
                        ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                        : 'bg-slate-100 border-slate-200 text-slate-400'
                    }`}
                  >
                    {unlocked ? `✓ ${t.name}` : `🔒 ${t.name}`}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Reset Save */}
          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-500">
              ※学習履歴は localStorage（db_rpg_quest_save_v1）に自動保存されます。
            </span>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="px-3 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer"
              >
                学習履歴を初期化
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-red-600">本当に初期化しますか？</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetSave();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="px-3 py-1 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  はい
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  やめる
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
