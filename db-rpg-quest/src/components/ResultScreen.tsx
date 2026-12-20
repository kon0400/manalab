import React, { useEffect, useRef } from 'react';
import { SaveData } from '../types/game';
import { soundEngine } from '../utils/sound';
import { BattleSummary } from './BattleScreen';

interface ResultScreenProps {
  summary: BattleSummary;
  save: SaveData;
  previousLevel: number;
  newlyUnlockedTitleIds: string[];
  onEquipTitle: (titleId: string) => void;
  onRetry: () => void;
  onRetryMissed: () => void;
  onGoRevenge: () => void;
  onBackToMap: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  summary,
  onRetry,
  onRetryMissed,
  onBackToMap,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const recordedRef = useRef(false);

  const totalCount = summary.records.length;
  const correctCount = summary.records.filter((r) => r.isCorrect).length;
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const missedRecords = summary.records.filter((r) => !r.isCorrect);

  useEffect(() => {
    soundEngine.playVictory();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !window.ManalabSuite?.renderExamResult) return;

    const actions: Array<{ label: string; variant?: string; onClick: () => void }> = [];
    if (missedRecords.length > 0) {
      actions.push({
        label: `🔥 間違えた ${missedRecords.length} 問だけ解き直す`,
        variant: 'danger',
        onClick: onRetryMissed,
      });
    }
    actions.push({
      label: '🔄 もう一度挑戦する',
      variant: 'primary',
      onClick: onRetry,
    });
    actions.push({
      label: '🏠 単元一覧に戻る',
      onClick: onBackToMap,
    });

    const items = summary.records.map((rec, idx) => {
      const q = rec.question;
      let userAnswer = rec.isCorrect ? '○ 理解・正解' : '✕ 要復習';
      let correctAnswer = '';
      if (q.format === 'choice' && q.choices && q.correctIndex !== undefined) {
        userAnswer =
          rec.selectedChoiceIndex !== undefined
            ? `(${rec.selectedChoiceIndex + 1}) ${q.choices[rec.selectedChoiceIndex]}`
            : '（未回答）';
        correctAnswer = `(${q.correctIndex + 1}) ${q.choices[q.correctIndex]}`;
      } else if (q.format === 'descriptive' && q.modelAnswer) {
        correctAnswer = q.modelAnswer.join('\n');
      }

      const wrongReason =
        !rec.isCorrect && rec.selectedChoiceIndex !== undefined && q.wrongReasons
          ? q.wrongReasons[rec.selectedChoiceIndex] || ''
          : '';

      return {
        id: q.id,
        number: idx + 1,
        isCorrect: rec.isCorrect,
        tag: q.tag,
        source: q.format === 'choice' ? '4択問題' : '記述チェック',
        statusTag: rec.statusTag,
        prompt: q.prompt,
        userAnswer,
        correctAnswer,
        wrongReason,
        explanation: q.explanation,
      };
    });

    const shouldSkip = recordedRef.current;
    recordedRef.current = true;

    window.ManalabSuite.renderExamResult(el, {
      subject: 'db',
      modeLabel: summary.dungeon.name,
      total: totalCount,
      correct: correctCount,
      skipRecord: shouldSkip,
      message:
        accuracy === 100
          ? '🎉 パーフェクト達成！全問の根拠も下の『今回の解答結果』からいつでも振り返れます。'
          : accuracy >= 70
            ? '👍 ナイススコア！「不正解・未回答のみ」にチェックを入れて解説を確認して満点を目指しましょう。'
            : '📖 下の『今回の解答結果』で各問題の「なぜこの答えになるのか」解説を確認してから解き直すと一気に定着します！',
      actions,
      items,
    });
  }, [summary, accuracy, correctCount, totalCount, missedRecords.length, onRetry, onRetryMissed, onBackToMap]);

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div ref={containerRef} />
    </div>
  );
};
