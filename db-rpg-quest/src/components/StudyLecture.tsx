import React, { useState } from 'react';
import { DungeonId } from '../types/game';
import { soundEngine } from '../utils/sound';

declare global {
  interface Window {
    ManalabReward?: {
      play: (opts: {
        kicker?: string;
        title?: string;
        subtitle?: string;
        badges?: string[];
        palette?: string[];
        goLabel?: string;
        onGo?: () => void;
      }) => void;
    };
  }
}

interface LectureSegment {
  text: string;
  key?: boolean;
}

interface LectureChapter {
  dungeonId: Exclude<DungeonId, 'final-castle' | 'revenge' | 'srs' | 'all' | 'bookmarks'>;
  title: string;
  badge: string;
  points: LectureSegment[][];
  formula?: string;
}

const CHAPTERS: LectureChapter[] = [
  {
    dungeonId: 'normalization',
    title: 'Unit 1. 正規化（1NF〜3NF・候補キー・無損失分解）',
    badge: '1NF〜3NF',
    points: [
      [
        { text: '正規化の目的は冗長性をなくし、挿入・更新・削除時の' },
        { text: '更新時異常', key: true },
        { text: 'を防ぐこと。' },
      ],
      [
        { text: '第1正規形（1NF）', key: true },
        { text: '：1セルに複数値が入る繰り返し項目（多値属性）を排除し、すべての属性を単一値（原子値）にする。' },
      ],
      [
        { text: '第2正規形（2NF）', key: true },
        { text: '：複合候補キーの一部だけで非キー属性が決まる' },
        { text: '部分関数従属', key: true },
        { text: 'を排除する（単一主キーなら自動的に2NFを満たす）。' },
      ],
      [
        { text: '第3正規形（3NF）', key: true },
        { text: '：キー → 非キーA → 非キーB のような' },
        { text: '推移関数従属', key: true },
        { text: 'を排除する。' },
      ],
      [
        { text: '候補キー', key: true },
        { text: '＝全属性を決定できる「極小の」属性集合。分解後に元の表を自然結合で完全復元できる' },
        { text: '無損失分解', key: true },
        { text: 'の十分条件は「共通属性がどちらかの関係のスーパーキーであること」。' },
      ],
    ],
    formula: '非正規形 →(繰り返し排除)→ 1NF →(部分従属排除)→ 2NF →(推移従属排除)→ 3NF',
  },
  {
    dungeonId: 'views',
    title: 'Unit 2. ビューとSQL（CREATE VIEW・質問合成）',
    badge: 'VIEW / SQL',
    points: [
      [
        { text: 'ビュー（VIEW）', key: true },
        { text: 'とは、SELECT文の定義だけを保存しデータ実体を持たない' },
        { text: '仮想表', key: true },
        { text: '（実テーブルを更新するとビューの表示結果も自動で最新化される）。' },
      ],
      [
        { text: 'ビューへの問い合わせ（SELECT）は、DBMS内部でビュー定義のSELECT文と統合・書き換えられて実テーブルへ実行される。これを' },
        { text: '質問合成（ビュー展開）', key: true },
        { text: 'という。' },
      ],
      [
        { text: 'セキュリティ（見せたい列・行だけ公開）や複雑なJOINの隠蔽に役立つ。一方、GROUP BY・集約関数・DISTINCT・複数表結合を含むビューは原則として' },
        { text: '更新不可', key: true },
        { text: '。' },
      ],
    ],
    formula: 'CREATE VIEW ビュー名 AS SELECT 列名 FROM 実テーブル WHERE 条件;',
  },
  {
    dungeonId: 'er-diagram',
    title: 'Unit 3. ER図と論理設計（多重度・冗長ループ判定）',
    badge: '概念・論理設計',
    points: [
      [
        { text: '管理対象の実体を' },
        { text: 'エンティティ（実体）', key: true },
        { text: '、エンティティ間の結びつきを' },
        { text: 'リレーションシップ（関連）', key: true },
        { text: 'と呼ぶ。' },
      ],
      [
        { text: '1対多（1:N）', key: true },
        { text: 'は「多」側のテーブルに「1」側の主キーを' },
        { text: '外部キー', key: true },
        { text: 'として持たせる。' },
      ],
      [
        { text: '多対多（M:N）', key: true },
        { text: 'はRDBで直接表現できないため、両方の主キーを外部キー兼複合主キーとする' },
        { text: '中間テーブル（関連エンティティ）', key: true },
        { text: 'に分解する。' },
      ],
      [
        { text: 'ER図に他の経路から一意に導出できる' },
        { text: '冗長なループ', key: true },
        { text: 'があるとデータ矛盾の原因になるため削除する（独立した意味を持つ正当なループと見分けるのが試験の要！）。' },
      ],
    ],
  },
  {
    dungeonId: 'higher-nf',
    title: 'Unit 4. 高次正規形（BCNF・多値従属・4NF/5NF）',
    badge: 'BCNF / 4NF',
    points: [
      [
        { text: 'ボイス・コッド正規形（BCNF）', key: true },
        { text: '：すべての非自明な関数従属性 X → Y において、決定項 X が必ず' },
        { text: 'スーパーキー（候補キーを含む）', key: true },
        { text: 'であること。' },
      ],
      [
        { text: '3NFは「右辺がキー属性（候補キーの一部）」なら許してしまうため、候補キーが重複・複数存在するときに3NFを満たしつつBCNF違反（更新異常）が起こり得る。' },
      ],
      [
        { text: '第4正規形（4NF）', key: true },
        { text: '：1つのキーに対して2つ以上の独立した多値属性が同居する非自明な' },
        { text: '多値従属（X ↠ Y）', key: true },
        { text: 'を分解して排除した正規形。さらに非自明な' },
        { text: '結合従属（JD）', key: true },
        { text: 'の左辺がすべてスーパーキーなら' },
        { text: '第5正規形（5NF）', key: true },
        { text: 'を満たす。' },
      ],
    ],
    formula: 'BCNF判定：「すべての X → Y で、左辺 X は候補キー（スーパーキー）か？」',
  },
  {
    dungeonId: 'transactions',
    title: 'Unit 5. トランザクション・障害回復・分散DB・SQLite3・SQLi',
    badge: '第12回 完全対応',
    points: [
      [
        { text: 'ACID特性', key: true },
        { text: '：' },
        { text: '原子性（Atomicity：全実行か全取消）', key: true },
        { text: '・' },
        { text: '一貫性（Consistency）', key: true },
        { text: '・' },
        { text: '独立性（Isolation）', key: true },
        { text: '・' },
        { text: '耐久性（Durability）', key: true },
        { text: '。' },
      ],
      [
        { text: '共有ロック（Sロック）', key: true },
        { text: 'は読み取り同士なら両立するが書き込み不可。' },
        { text: '排他（専有）ロック（Xロック）', key: true },
        { text: 'は他の共有・排他ロックをすべてブロックする。互いに相手のロック解放を待ち合うのが' },
        { text: 'デッドロック', key: true },
        { text: '（DBMSが検知し片方を強制ロールバックして解除）。' },
      ],
      [
        { text: '障害回復（リカバリ）には更新前後の記録である' },
        { text: 'ログファイル', key: true },
        { text: 'を使う。コミット済みの処理をバックアップ＋ログで進め直すのが' },
        { text: 'ロールフォワード', key: true },
        { text: '、未コミット処理を取り消して開始前に戻すのが' },
        { text: 'ロールバック', key: true },
        { text: '。更新をディスクに書き込む時点を' },
        { text: 'チェックポイント', key: true },
        { text: 'という。' },
      ],
      [
        { text: '分散データベース', key: true },
        { text: 'は複数DBMSを1つのDBのように扱う' },
        { text: '透過性', key: true },
        { text: 'が重要。' },
        { text: 'CAP定理', key: true },
        { text: '（一貫性C・可用性A・分断耐性P）は同時に最大2つまでしか満たせない。複数DBMSの確定を揃える仕組みが' },
        { text: '2相コミット', key: true },
        { text: '（第1相：調停者が要求→1つでもNGなら全ロールバック／第2相：全OKでコミット）。' },
      ],
      [
        { text: 'Python sqlite3', key: true },
        { text: 'では変更保存に ' },
        { text: 'con.commit()', key: true },
        { text: '、取消に ' },
        { text: 'con.rollback()', key: true },
        { text: ' を呼ぶ（一度 commit() で確定した変更は、後から rollback() しても戻らない！）。カラム名アクセスは ' },
        { text: 'con.row_factory = sqlite3.Row', key: true },
        { text: '。' },
      ],
      [
        { text: 'f文字列等で外部入力を直接SQLに埋め込むと' },
        { text: 'SQLインジェクション攻撃', key: true },
        { text: '（例：\' OR \'A\' = \'A で全件漏洩）を受ける。対策は ' },
        { text: 'Prepared Statement（? によるパラメータ化）', key: true },
        { text: ' を使い、第2引数にタプル（1要素は (user_id,)）で渡すこと！' },
      ],
    ],
    formula: "安全SQL：cur.execute('SELECT * FROM user WHERE id=?', (user_id,))",
  },
];

interface StudyLectureProps {
  onBackToMap: () => void;
  onStartDungeon: (id: DungeonId) => void;
}

export const StudyLecture: React.FC<StudyLectureProps> = ({
  onBackToMap,
  onStartDungeon,
}) => {
  const [redSheet, setRedSheet] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const toggleReveal = (keyId: string) => {
    if (!redSheet) return;
    setRevealedKeys((prev) => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  const handleToggleRedSheet = () => {
    setRedSheet((prev) => {
      if (prev) setRevealedKeys({});
      return !prev;
    });
  };

  const handlePlayReward = () => {
    soundEngine.playLevelUp();
    if (window.ManalabReward) {
      window.ManalabReward.play({
        kicker: '⚡ DATABASE ENGINEERING • INPUT COMPLETE ⚡',
        title: 'DB MASTERED!!',
        subtitle: '全5単元の知識チャージ完了！さあ全45問の期末試験対策問題集へ突入しよう！',
        badges: ['✓ 正規化 1NF〜5NF・BCNF', '✓ ビュー・ER図・質問合成', '✓ トランザクション・障害回復・分散DB・SQLi'],
        palette: ['#818CF8', '#4F46E5', '#FBBF24', '#38BDF8', '#34D399', '#FFFFFF'],
        goLabel: '🚀 いざ STEP 2：全45問の問題集へ！ →',
        onGo: onBackToMap,
      });
    } else {
      onBackToMap();
    }
  };

  return (
    <div className="space-y-5 pb-10">
      {/* Lecture Intro & Red Sheet Bar */}
      <section className="ac-card p-5 border-l-4 border-l-indigo-600 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-extrabold tracking-wider text-indigo-600 font-mono">
            STEP 1 • INPUT LECTURE（全5単元・第12回対応）
          </div>
          <h2 className="text-lg font-extrabold text-slate-900">
            データベース工学 試験直前インプット講義（要点まとめ）
          </h2>
          <p className="text-sm text-slate-600">
            問題演習に入る前に、正規化・ビュー・ER図・高次正規形・トランザクション・障害回復・分散DB・SQLインジェクションの要点を一気に確認できます。赤い重要語句は「赤シート」で隠して暗記チェックが可能です。
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleRedSheet}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 text-xs sm:text-sm font-extrabold cursor-pointer transition-colors ${
            redSheet
              ? 'bg-red-600 border-red-600 text-white'
              : 'bg-white border-red-600 text-red-700 hover:bg-red-50'
          }`}
        >
          <span>
            {redSheet
              ? '🔴 赤シート：ON（赤い語句をタップして確認！）'
              : '🔴 赤シート（重要語句を隠す）：OFF'}
          </span>
        </button>
      </section>

      {/* 2-Column Lecture Cards Grid (matching dm-quiz) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {CHAPTERS.map((ch, cIdx) => (
          <article
            key={ch.dungeonId}
            className={`ac-card p-5 border-t-4 border-t-indigo-600 flex flex-col gap-3 ${
              cIdx === CHAPTERS.length - 1 ? 'lg:col-span-2' : ''
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-slate-200">
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {ch.badge}
                </span>
                <h3 className="text-base font-extrabold text-slate-900">{ch.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => onStartDungeon(ch.dungeonId)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-indigo-50 hover:border-indigo-400 text-indigo-800 text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                この単元を解く →
              </button>
            </div>

            <ul className="space-y-2 text-sm text-slate-700 leading-relaxed pl-5 list-disc">
              {ch.points.map((segs, pIdx) => (
                <li key={pIdx}>
                  {segs.map((seg, sIdx) => {
                    if (!seg.key) return <React.Fragment key={sIdx}>{seg.text}</React.Fragment>;
                    const kId = `${cIdx}-${pIdx}-${sIdx}`;
                    const isRev = !!revealedKeys[kId];
                    const cls = redSheet
                      ? isRev
                        ? 'key-term redsheet-revealed'
                        : 'key-term redsheet-hidden'
                      : 'key-term';
                    return (
                      <span
                        key={sIdx}
                        onClick={() => toggleReveal(kId)}
                        className={cls}
                        title={redSheet ? 'タップして表示/非表示を切替' : undefined}
                      >
                        {seg.text}
                      </span>
                    );
                  })}
                </li>
              ))}
            </ul>

            {ch.formula && (
              <div className="mt-auto px-3.5 py-2.5 rounded-lg bg-slate-900 text-indigo-100 font-mono text-xs overflow-x-auto">
                {ch.formula}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Reward Movie CTA (matching dm-quiz / acoustics-exam) */}
      <section className="rounded-2xl p-6 bg-gradient-to-r from-[#0A1E3D] via-[#1E1B4B] to-[#3730A3] text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-extrabold">
            🎉 全5単元インプット完了！ご褒美ムービーを見て問題演習へ突入しよう！
          </h3>
          <p className="text-sm text-indigo-100 mt-1">
            エフェクトムービーでテンションを上げてから全35問の試験対策問題集に挑戦しましょう！
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handlePlayReward}
            className="px-5 py-2.5 rounded-lg border-2 border-amber-300 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm cursor-pointer shadow-sm"
          >
            🎬 インプット完了！ご褒美ムービーを再生 →
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            className="px-4 py-2.5 rounded-lg border border-white/35 bg-white/10 hover:bg-white/20 text-white font-bold text-sm cursor-pointer"
          >
            すぐ問題集へ
          </button>
        </div>
      </section>
    </div>
  );
};
