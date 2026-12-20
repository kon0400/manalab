import React, { useCallback, useEffect, useState } from 'react';
import { DungeonDef, Question } from '../types/game';
import { soundEngine } from '../utils/sound';
import {
  ConfidenceLevel,
  SrsRecordResult,
  getDbNote,
  getErrorTypes,
  getSuite,
  isDbBookmarked,
  recordDbReview,
  saveDbNote,
  toggleDbBookmark,
  updateDbLastConfidence,
} from '../utils/manalabBridge';

export interface BattleAnswerRecord {
  question: Question;
  isCorrect: boolean;
  wasCritical: boolean;
  expEarned: number;
  selectedChoiceIndex?: number;
  confidence?: ConfidenceLevel;
  statusTag?: string;
}

export interface BattleSummary {
  dungeon: DungeonDef;
  records: BattleAnswerRecord[];
  totalExpEarned: number;
  maxComboInRun: number;
  reviveCount: number;
}

interface BattleScreenProps {
  dungeon: DungeonDef;
  questions: Question[];
  heroName: string;
  heroLevel: number;
  onAnswerRecorded?: (record: BattleAnswerRecord) => void;
  onExit: () => void;
  onFinish: (summary: BattleSummary) => void;
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  dungeon,
  questions,
  onAnswerRecorded,
  onExit,
  onFinish,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxComboInRun, setMaxComboInRun] = useState(0);
  const [records, setRecords] = useState<BattleAnswerRecord[]>([]);

  // Per-question state
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [answerRevealed, setAnswerRevealed] = useState(false);
  const [answeredState, setAnsweredState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('high');
  const [eliminatedChoices, setEliminatedChoices] = useState<number[]>([]);
  const [bookmarked, setBookmarked] = useState(false);
  const [srsResult, setSrsResult] = useState<SrsRecordResult | null>(null);
  const [memoText, setMemoText] = useState('');
  const [errorType, setErrorType] = useState('');

  const currentQuestion = questions[currentIndex];

  useEffect(() => {
    if (!currentQuestion) return;
    setSelectedChoice(null);
    setShowHint(false);
    setAnswerRevealed(false);
    setAnsweredState('idle');
    setConfidence('high');
    setEliminatedChoices([]);
    setBookmarked(isDbBookmarked(currentQuestion.id));
    setSrsResult(null);
    const existingNote = getDbNote(currentQuestion.id);
    setMemoText(existingNote?.text ?? '');
    setErrorType(existingNote?.errorType ?? '');
  }, [currentIndex, currentQuestion]);

  const handleUseFiftyFifty = useCallback(() => {
    if (!currentQuestion || answeredState !== 'idle' || eliminatedChoices.length > 0) return;
    if (
      currentQuestion.format !== 'choice' ||
      !currentQuestion.choices ||
      currentQuestion.correctIndex === undefined
    ) {
      return;
    }
    const wrongs = currentQuestion.choices
      .map((_, i) => i)
      .filter((i) => i !== currentQuestion.correctIndex);
    const shuffled = [...wrongs].sort(() => Math.random() - 0.5);
    setEliminatedChoices(shuffled.slice(0, 2));
  }, [answeredState, currentQuestion, eliminatedChoices.length]);

  const handleToggleStar = useCallback(() => {
    if (!currentQuestion) return;
    const next = toggleDbBookmark(
      currentQuestion.id,
      currentQuestion.tag,
      currentQuestion.dungeonId
    );
    setBookmarked(next);
  }, [currentQuestion]);

  const handleSaveMemo = useCallback(
    (overrideErr?: string) => {
      if (!currentQuestion) return;
      const errVal = overrideErr !== undefined ? overrideErr : errorType;
      saveDbNote(currentQuestion.id, {
        title: currentQuestion.tag,
        unit: currentQuestion.dungeonId,
        text: memoText,
        errorType: errVal,
      });
    },
    [currentQuestion, errorType, memoText]
  );

  const resolveAnswer = useCallback(
    (isCorrect: boolean, chosenIdx?: number) => {
      if (!currentQuestion || answeredState !== 'idle') return;

      const nextCombo = isCorrect ? combo + 1 : 0;
      const isCritical = isCorrect && nextCombo >= 3;
      const expEarned = isCorrect
        ? currentQuestion.expReward + (isCritical ? Math.round(currentQuestion.expReward * 0.3) : 0)
        : 5;

      setCombo(nextCombo);
      if (isCorrect) {
        setMaxComboInRun((prev) => Math.max(prev, nextCombo));
        soundEngine.playAttack();
      } else {
        soundEngine.playDamage();
      }
      setAnsweredState(isCorrect ? 'correct' : 'wrong');

      const srs = recordDbReview(currentQuestion.id, {
        isCorrect,
        confidence,
        title: currentQuestion.tag,
        unit: currentQuestion.dungeonId,
        hintUsed: showHint || eliminatedChoices.length > 0,
      });
      setSrsResult(srs);

      const record: BattleAnswerRecord = {
        question: currentQuestion,
        isCorrect,
        wasCritical: isCritical,
        expEarned,
        selectedChoiceIndex: chosenIdx,
        confidence,
        statusTag: srs ? srs.statusTag : isCorrect ? 'solid' : 'weak',
      };
      setRecords((prev) => [...prev, record]);
      onAnswerRecorded?.(record);
    },
    [
      answeredState,
      combo,
      confidence,
      currentQuestion,
      eliminatedChoices.length,
      onAnswerRecorded,
      showHint,
    ]
  );

  const handleSelectChoice = useCallback(
    (idx: number) => {
      if (!currentQuestion || answeredState !== 'idle') return;
      if (eliminatedChoices.includes(idx)) return;
      setSelectedChoice(idx);
      const isCorrect = idx === currentQuestion.correctIndex;
      resolveAnswer(isCorrect, idx);
    },
    [answeredState, currentQuestion, eliminatedChoices, resolveAnswer]
  );

  const handleAdvance = useCallback(() => {
    if (answeredState === 'idle') return;
    if (currentIndex + 1 >= questions.length) {
      const totalExpEarned = records.reduce((acc, r) => acc + r.expEarned, 0);
      onFinish({
        dungeon,
        records,
        totalExpEarned,
        maxComboInRun,
        reviveCount: 0,
      });
    } else {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [answeredState, currentIndex, dungeon, maxComboInRun, onFinish, questions.length, records]);

  // Keyboard shortcuts matching dm-quiz / acoustics-exam
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName?.toLowerCase() ?? '';
      if (targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select') return;
      if (!currentQuestion) return;

      const lower = e.key.toLowerCase();
      if (lower === 'b') {
        e.preventDefault();
        handleToggleStar();
        return;
      }

      if (answeredState !== 'idle') {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleAdvance();
        }
        return;
      }

      if (lower === 'z') {
        setConfidence('high');
        return;
      }
      if (lower === 'x') {
        setConfidence('mid');
        return;
      }
      if (lower === 'c') {
        setConfidence('low');
        return;
      }
      if (lower === 'h') {
        setShowHint(true);
        return;
      }

      if (currentQuestion.format === 'choice' && currentQuestion.choices) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < currentQuestion.choices.length && !eliminatedChoices.includes(idx)) {
            e.preventDefault();
            handleSelectChoice(idx);
          }
        }
      } else if (currentQuestion.format === 'descriptive') {
        if (!answerRevealed && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          setAnswerRevealed(true);
        } else if (answerRevealed) {
          if (e.key === '1') {
            e.preventDefault();
            resolveAnswer(true);
          } else if (e.key === '2') {
            e.preventDefault();
            resolveAnswer(false);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    answerRevealed,
    answeredState,
    currentQuestion,
    eliminatedChoices,
    handleAdvance,
    handleSelectChoice,
    handleToggleStar,
    resolveAnswer,
  ]);

  if (!currentQuestion) return null;

  const progressPct = Math.round(
    ((currentIndex + (answeredState !== 'idle' ? 1 : 0)) / questions.length) * 100
  );

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">
      {/* Quiz Topbar (matching dm-quiz / acoustics-exam) */}
      <div className="ac-card p-3.5 sm:p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-extrabold cursor-pointer"
          >
            ← 単元一覧に戻る
          </button>
          <span className="text-sm font-extrabold text-indigo-900 truncate">
            {dungeon.name}
          </span>
          <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <article className="ac-card p-5 sm:p-6 border-t-4 border-t-indigo-600 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {currentQuestion.tag}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                currentQuestion.format === 'choice'
                  ? 'bg-sky-50 text-sky-700 border-sky-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {currentQuestion.format === 'choice' ? '4択問題' : '記述・思考チェック'}
            </span>
          </div>
          {combo >= 2 && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
              🔥 {combo} 連続正解
            </span>
          )}
        </div>

        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-relaxed whitespace-pre-line">
          {currentQuestion.prompt}
        </h2>

        {/* Optional SQL / Schema Code Block */}
        {currentQuestion.codeBlock && (
          <pre className="p-3.5 rounded-xl bg-slate-900 text-indigo-100 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
            {currentQuestion.codeBlock}
          </pre>
        )}

        {/* Optional Relation Table Snippet */}
        {currentQuestion.table && (
          <div className="space-y-1.5">
            {currentQuestion.table.title && (
              <div className="text-xs font-extrabold text-indigo-900">
                ■ {currentQuestion.table.title}
              </div>
            )}
            <div className="overflow-x-auto border border-slate-300 rounded-xl">
              <table className="w-full text-xs sm:text-sm border-collapse bg-white">
                <thead>
                  <tr className="bg-indigo-50 text-indigo-950">
                    {currentQuestion.table.headers.map((header, idx) => {
                      const isPk = currentQuestion.table?.pkColumns?.includes(idx);
                      return (
                        <th
                          key={header}
                          className="border border-slate-200 px-3 py-2 text-left whitespace-nowrap font-extrabold"
                        >
                          <span className={isPk ? 'underline decoration-2 decoration-indigo-600 underline-offset-4' : ''}>
                            {header}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {currentQuestion.table.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="odd:bg-white even:bg-slate-50">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="border border-slate-200 px-3 py-1.5 text-slate-800 whitespace-nowrap"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Active-Recall Bar (Opt-in 曖昧 / テキトウ・勘 only) */}
        <div className="mls-ar-bar">
          <div className="mls-ar-group" role="group" aria-label="曖昧・テキトウ解答の任意マーク">
            <span
              className="mls-ar-label"
              title="普段は何も押さずにそのまま解答OK！迷った問題だけマークしてください"
            >
              迷ったら:
            </span>
            {(
              [
                { id: 'mid', label: '🤔 曖昧' },
                { id: 'low', label: '🎲 テキトウ・勘' },
              ] as const
            ).map((c) => (
              <button
                key={c.id}
                type="button"
                disabled={answeredState !== 'idle'}
                data-conf={c.id}
                onClick={() => setConfidence((prev) => (prev === c.id ? 'high' : c.id))}
                className={`mls-conf-btn ${confidence === c.id ? 'active' : ''}`}
                title={
                  c.id === 'mid'
                    ? '自信が曖昧なときだけON（再タップで解除 / X）'
                    : 'テキトウ・勘で選ぶときだけON（再タップで解除 / C）'
                }
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="mls-ar-group">
            <button
              type="button"
              disabled={answeredState !== 'idle' || showHint}
              onClick={() => setShowHint(true)}
              className="mls-util-btn"
              title="ショートカット: H"
            >
              💡 ヒント
            </button>
            {currentQuestion.format === 'choice' && (
              <button
                type="button"
                disabled={answeredState !== 'idle' || eliminatedChoices.length > 0}
                onClick={handleUseFiftyFifty}
                className="mls-util-btn"
              >
                ✂ 50/50
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleStar}
              className={`mls-util-btn ${bookmarked ? 'starred' : ''}`}
              title="ショートカット: B"
            >
              {bookmarked ? '★ 付箋済' : '☆ 付箋'}
            </button>
          </div>
        </div>

        {/* Progressive Hint Drawer */}
        {showHint && (
          <div className="mls-hint-drawer">
            <strong>💡 ヒント：</strong>
            {currentQuestion.hint
              ? currentQuestion.hint
              : `論点「${currentQuestion.tag}」の定義・成立条件を思い出しながら選択肢を絞り込もう！`}
          </div>
        )}

        {/* Choice OR Descriptive Input */}
        {currentQuestion.format === 'choice' && currentQuestion.choices ? (
          <div className="space-y-2.5">
            {currentQuestion.choices.map((choiceText, idx) => {
              const isSelected = selectedChoice === idx;
              const isCorrectOption = idx === currentQuestion.correctIndex;
              const isEliminated = eliminatedChoices.includes(idx);

              let cls = 'ac-choice-btn';
              if (answeredState !== 'idle') {
                if (isCorrectOption) cls += ' is-correct';
                else if (isSelected && !isCorrectOption) cls += ' is-wrong';
                else cls += ' is-dimmed';
              } else if (isEliminated) {
                cls += ' is-eliminated';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={answeredState !== 'idle' || isEliminated}
                  onClick={() => handleSelectChoice(idx)}
                  className={cls}
                >
                  <span className="ac-choice-num">{idx + 1}</span>
                  <span className="flex-1">{choiceText}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {!answerRevealed ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs sm:text-sm text-indigo-950">
                  頭の中で答えや正規化・SQLの手順を組み立ててみましょう（メモしながらでもOK）。準備ができたら「解答を見る」で答え合わせして自己判定してください。
                </div>
                <button
                  type="button"
                  onClick={() => setAnswerRevealed(true)}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm sm:text-base cursor-pointer shadow-xs"
                >
                  👁 模範解答を見る（Enter）
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-1.5">
                  <div className="text-xs sm:text-sm font-extrabold text-emerald-800">
                    ✨ 【模範解答・思考ステップ】
                  </div>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-emerald-950 leading-relaxed">
                    {currentQuestion.modelAnswer?.map((line, i) => (
                      <li key={i} className="whitespace-pre-line">
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>

                {answeredState === 'idle' && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-600">
                      自分の答えと比べて自己判定してください（1 / 2 キーでも選択可）：
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => resolveAnswer(true)}
                        className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm cursor-pointer"
                      >
                        1. ✅ 完璧に答えられた！
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveAnswer(false)}
                        className="py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm cursor-pointer"
                      >
                        2. ✕ まだ不安（弱点リスト登録）
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </article>

      {/* Immediate Feedback Panel (matching dm-quiz / acoustics-exam) */}
      {answeredState !== 'idle' && (
        <section
          aria-live="polite"
          className={`ac-card p-5 sm:p-6 border-l-4 space-y-3.5 ${
            answeredState === 'correct' ? 'border-l-emerald-600' : 'border-l-red-600'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className={`text-base sm:text-lg font-extrabold ${
                answeredState === 'correct' ? 'text-emerald-800' : 'text-red-700'
              }`}
            >
              {answeredState === 'correct'
                ? '✅ 正解！よく理解できています！'
                : '❌ 不正解… 誤答ポイントを確認して定着させよう！'}
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                answeredState === 'correct'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {answeredState === 'correct' ? '習得済みに記録' : '弱点リストへ自動登録'}
            </span>
          </div>

          {/* Wrong Answer Comparison & Pinpoint Reason */}
          {answeredState === 'wrong' &&
            currentQuestion.format === 'choice' &&
            currentQuestion.choices &&
            currentQuestion.correctIndex !== undefined && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                  {selectedChoice !== null && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-950">
                      <span className="font-extrabold text-red-700 block mb-1">
                        ✕ あなたが選んだ回答
                      </span>
                      <span>
                        ({selectedChoice + 1}) {currentQuestion.choices[selectedChoice]}
                      </span>
                    </div>
                  )}
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                    <span className="font-extrabold text-emerald-700 block mb-1">
                      ○ 正しい答え
                    </span>
                    <span>
                      ({currentQuestion.correctIndex + 1}){' '}
                      {currentQuestion.choices[currentQuestion.correctIndex]}
                    </span>
                  </div>
                </div>

                {selectedChoice !== null && currentQuestion.wrongReasons?.[selectedChoice] && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 leading-relaxed">
                    <strong className="text-amber-800 block mb-1">
                      💡 なぜその選択肢は間違いなのか？（誤答ポイント）
                    </strong>
                    {currentQuestion.wrongReasons[selectedChoice]}
                  </div>
                )}
              </div>
            )}

          {/* Detailed Explanation + Visual Concept Diagram */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
            <strong className="text-indigo-900 block mb-1">📖 わかりやすい解説</strong>
            {currentQuestion.explanation}
            {(() => {
              const diagHtml = window.ManalabDiagrams?.getDiagramHtml(
                'db',
                currentQuestion.id,
                currentQuestion.tag
              );
              return diagHtml ? (
                <div
                  className="mt-2 whitespace-normal"
                  dangerouslySetInnerHTML={{ __html: diagHtml }}
                />
              ) : null;
            })()}
          </div>

          {/* SRS Schedule + Mistake Cause Tag + Personal Memo (matching .mls-post-box) */}
          <div className="mls-post-box">
            {srsResult && (
              <>
                <div className="mls-srs-strip">
                  <span
                    className={`mls-srs-pill ${
                      srsResult.statusTag === 'lucky_guess' || srsResult.statusTag === 'ambiguous_correct'
                        ? 'alert-lucky'
                        : srsResult.statusTag === 'mastered' || answeredState === 'correct'
                          ? 'alert-master'
                          : 'alert-overconf'
                    }`}
                  >
                    {srsResult.statusTag === 'lucky_guess'
                      ? '🎲 テキトウ・勘で正解 → 12時間後に再確認します'
                      : srsResult.statusTag === 'ambiguous_correct'
                        ? '🤔 曖昧だけど正解 → 翌日もう一度定着確認します'
                        : answeredState === 'correct'
                          ? '✅ 正解！記憶安定度が向上しました'
                          : '🔁 忘却曲線キューに最優先登録されました'}
                  </span>
                  <span className="font-mono font-bold text-slate-600">
                    📅 次回復習: {srsResult.intervalLabel}（連続正解 {srsResult.card.reps}回）
                  </span>
                </div>
                {answeredState === 'correct' && (
                  <div className="flex items-center gap-1.5 flex-wrap mb-2 text-xs text-slate-500">
                    <span className="font-bold">後付けマーク（迷って当たった場合だけ）:</span>
                    {(
                      [
                        { id: 'mid', label: '🤔 実は曖昧' },
                        { id: 'low', label: '🎲 テキトウだった' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          const next: ConfidenceLevel = confidence === opt.id ? 'high' : opt.id;
                          const updated = updateDbLastConfidence(currentQuestion.id, next);
                          setConfidence(next);
                          if (updated) {
                            setSrsResult(updated);
                            getSuite()?.toast(
                              next === 'low'
                                ? '🎲 テキトウ正解として記録（12時間後に再出題）'
                                : next === 'mid'
                                  ? '🤔 曖昧正解として記録（翌日再出題）'
                                  : '✅ 通常正解に戻しました'
                            );
                          }
                        }}
                        className={`mls-conf-btn ${confidence === opt.id ? 'active' : ''}`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {answeredState === 'wrong' && (
              <>
                <div className="text-xs font-extrabold text-slate-500 mb-1.5">
                  🏷 誤答原因タグ（振り返り分析に記録）：
                </div>
                <div className="mls-err-tags">
                  {getErrorTypes().map((et) => (
                    <button
                      key={et.id}
                      type="button"
                      onClick={() => {
                        const next = errorType === et.id ? '' : et.id;
                        setErrorType(next);
                        handleSaveMemo(next);
                      }}
                      className={`mls-err-chip ${errorType === et.id ? 'active' : ''}`}
                    >
                      {et.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="mls-memo-row">
              <textarea
                value={memoText}
                onChange={(e) => setMemoText(e.target.value)}
                rows={1}
                placeholder="📝 自分の振り返りメモ・語呂合わせ・つまずいたポイントを残す（マイ復習ノートに自動集約）"
                className="mls-memo-input"
              />
              <button
                type="button"
                onClick={() => handleSaveMemo()}
                className="mls-memo-save"
              >
                メモ保存
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleAdvance}
              className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#312E81] to-[#4F46E5] hover:brightness-110 text-white font-extrabold text-sm cursor-pointer shadow-xs"
            >
              {currentIndex + 1 >= questions.length
                ? '結果と復習まとめを見る →（Enter）'
                : '次の問題へ →（Enter）'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
