/**
 * MANALAB Visual Explanation Diagram Library (v3.2.0)
 * Provides crisp, responsive, Light/Dark-mode-ready instructional SVG diagrams
 * for concept-heavy explanations across all 5 academic subjects:
 *   - Data Mining (dm): 8 diagrams
 *   - Database Engineering (db): 6 diagrams
 *   - Applied Acoustics (ac): 5 diagrams
 *   - Physics & Frontier Tech (ph): 5 diagrams
 *   - BoSC Seminar Reference (bosc): 3 diagrams
 */
(function (global) {
  "use strict";

  const STYLE_ID = "manalab-diagrams-styles";

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .mld-fig {
        margin: 10px 0 6px;
        padding: 10px 12px;
        border-radius: 10px;
        background: #F8FAFC;
        border: 1px solid #CBD5E1;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .mld-fig-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.72rem;
        font-weight: 800;
        color: #1E40AF;
        letter-spacing: 0.02em;
      }
      .mld-svg-box {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 8px;
        padding: 6px;
        overflow: hidden;
      }
      .mld-svg-box svg {
        width: 100%;
        height: auto;
        display: block;
        max-height: 245px;
      }
      .mld-cap {
        font-size: 0.74rem;
        color: #475569;
        line-height: 1.5;
      }
      [data-manalab-theme="dark"] .mld-fig {
        background: #0F172A !important;
        border-color: #334155 !important;
      }
      [data-manalab-theme="dark"] .mld-fig-head {
        color: #93C5FD !important;
      }
      [data-manalab-theme="dark"] .mld-svg-box {
        background: #F8FAFC !important;
        border-color: #475569 !important;
      }
      [data-manalab-theme="dark"] .mld-cap {
        color: #CBD5E1 !important;
      }
    `;
    document.head.appendChild(style);
  }

  /* =====================================================================
     SVG Diagram Definitions (27 high-clarity conceptual schematics)
     ===================================================================== */
  const DIAGRAMS = {
    /* -------------------- 1. DATA MINING (8 diagrams) -------------------- */
    dm_boxplot_iqr: {
      title: "📊 図解：箱ひげ図と 1.5×IQR 外れ値判定フェンス",
      caption: "箱の幅が IQR = Q3 − Q1（中央50%）。Q1 − 1.5×IQR 未満、または Q3 + 1.5×IQR 超のデータが「外れ値（●）」として独立プロットされます。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <line x1="30" y1="115" x2="530" y2="115" stroke="#94A3B8" stroke-width="1.5"/>
        <!-- Lower fence -->
        <line x1="95" y1="45" x2="95" y2="95" stroke="#0F766E" stroke-width="2.5"/>
        <line x1="95" y1="70" x2="185" y2="70" stroke="#0F766E" stroke-width="2"/>
        <!-- Box Q1..Q3 -->
        <rect x="185" y="42" width="150" height="56" rx="5" fill="#CCFBF1" stroke="#0D9488" stroke-width="2.5"/>
        <!-- Median Q2 -->
        <line x1="275" y1="42" x2="275" y2="98" stroke="#0F2C59" stroke-width="3.5"/>
        <!-- Upper whisker -->
        <line x1="335" y1="70" x2="435" y2="70" stroke="#0F766E" stroke-width="2"/>
        <line x1="435" y1="45" x2="435" y2="95" stroke="#0F766E" stroke-width="2.5"/>
        <!-- Outlier -->
        <circle cx="495" cy="70" r="6" fill="#DC2626"/>
        <text x="495" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="#DC2626">外れ値</text>
        <!-- IQR brace -->
        <line x1="185" y1="26" x2="335" y2="26" stroke="#2563EB" stroke-width="2"/>
        <line x1="185" y1="20" x2="185" y2="32" stroke="#2563EB" stroke-width="2"/>
        <line x1="335" y1="20" x2="335" y2="32" stroke="#2563EB" stroke-width="2"/>
        <text x="260" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#1D4ED8">IQR = Q3 − Q1（中央50%）</text>
        <!-- Labels -->
        <text x="95" y="135" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">Q1 − 1.5×IQR</text>
        <text x="185" y="135" text-anchor="middle" font-size="11" font-weight="800" fill="#0F766E">Q1 (25%)</text>
        <text x="275" y="135" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">中央値 Q2</text>
        <text x="335" y="135" text-anchor="middle" font-size="11" font-weight="800" fill="#0F766E">Q3 (75%)</text>
        <text x="435" y="135" text-anchor="middle" font-size="10.5" font-weight="700" fill="#DC2626">Q3 + 1.5×IQR</text>
      </svg>`
    },

    dm_pareto_ppm: {
      title: "📈 図解：パレート図（ABC分析）＆ PPMマトリクス",
      caption: "左：パレート図は「降順の棒グラフ」＋「累積構成比の折れ線」（上位項目で全体の約80%を占める）。右：PPMは成長率×市場シェアの4象限。",
      svg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: Pareto -->
        <text x="135" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">パレート図（降順棒＋累積折れ線）</text>
        <line x1="32" y1="138" x2="245" y2="138" stroke="#64748B" stroke-width="1.5"/>
        <line x1="32" y1="28" x2="32" y2="138" stroke="#64748B" stroke-width="1.5"/>
        <line x1="245" y1="28" x2="245" y2="138" stroke="#94A3B8" stroke-width="1" stroke-dasharray="3,3"/>
        <rect x="44" y="54" width="32" height="84" fill="#0D9488"/>
        <rect x="84" y="84" width="32" height="54" fill="#14B8A6"/>
        <rect x="124" y="108" width="32" height="30" fill="#5EEAD4"/>
        <rect x="164" y="122" width="32" height="16" fill="#99F6E4"/>
        <rect x="204" y="129" width="32" height="9" fill="#CCFBF1"/>
        <polyline points="60,82 100,52 140,39 180,33 220,30" fill="none" stroke="#DC2626" stroke-width="2.5"/>
        <circle cx="60" cy="82" r="3.5" fill="#DC2626"/><circle cx="100" cy="52" r="3.5" fill="#DC2626"/>
        <circle cx="140" cy="39" r="3.5" fill="#DC2626"/><circle cx="220" cy="30" r="3.5" fill="#DC2626"/>
        <text x="108" y="47" font-size="10" font-weight="800" fill="#DC2626">累積80%ライン(A群)</text>
        <text x="60" y="152" text-anchor="middle" font-size="10" fill="#475569">A1</text>
        <text x="100" y="152" text-anchor="middle" font-size="10" fill="#475569">A2</text>
        <text x="140" y="152" text-anchor="middle" font-size="10" fill="#475569">B</text>
        <text x="180" y="152" text-anchor="middle" font-size="10" fill="#475569">C1</text>
        <text x="220" y="152" text-anchor="middle" font-size="10" fill="#475569">C2</text>
        <!-- Right: PPM 2x2 -->
        <text x="415" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">PPM 4象限（成長率 × 市場シェア）</text>
        <rect x="310" y="28" width="105" height="54" fill="#FEF3C7" stroke="#D97706" stroke-width="1.5"/>
        <rect x="415" y="28" width="105" height="54" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.5"/>
        <rect x="310" y="82" width="105" height="54" fill="#ECFDF5" stroke="#059669" stroke-width="1.5"/>
        <rect x="415" y="82" width="105" height="54" fill="#F1F5F9" stroke="#64748B" stroke-width="1.5"/>
        <text x="362" y="51" text-anchor="middle" font-size="11" font-weight="800" fill="#B45309">⭐ 花形</text>
        <text x="362" y="68" text-anchor="middle" font-size="9.5" fill="#78350F">成長高・シェア高</text>
        <text x="467" y="51" text-anchor="middle" font-size="11" font-weight="800" fill="#1D4ED8">❓ 問題児</text>
        <text x="467" y="68" text-anchor="middle" font-size="9.5" fill="#1E3A8A">成長高・シェア低</text>
        <text x="362" y="105" text-anchor="middle" font-size="11" font-weight="800" fill="#047857">💰 金のなる木</text>
        <text x="362" y="122" text-anchor="middle" font-size="9.5" fill="#065F46">成長低・シェア高</text>
        <text x="467" y="105" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">🐕 負け犬</text>
        <text x="467" y="122" text-anchor="middle" font-size="9.5" fill="#64748B">成長低・シェア低</text>
        <text x="362" y="152" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">← シェア高</text>
        <text x="467" y="152" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">シェア低 →</text>
      </svg>`
    },

    dm_control_3sigma: {
      title: "🔔 図解：正規分布の3σルール（68%・95%・99.7%）とX管理図",
      caption: "平均 μ を中心線（CL）、μ ± 3σ を上方/下方管理限界線（UCL/LCL）とします。±3σ の外に出る確率は約0.3%のため、はみ出せば工程異常とみなします。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <line x1="35" y1="122" x2="525" y2="122" stroke="#64748B" stroke-width="1.5"/>
        <!-- Bell curve filled regions -->
        <path d="M 60,122 C 120,121 155,112 185,82 C 215,52 245,25 280,25 C 315,25 345,52 375,82 C 405,112 440,121 500,122 Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.5"/>
        <path d="M 155,122 L 155,103 C 195,75 235,25 280,25 C 325,25 365,75 405,103 L 405,122 Z" fill="#BFDBFE" opacity="0.65"/>
        <path d="M 218,122 L 218,54 C 242,33 260,25 280,25 C 300,25 318,33 342,54 L 342,122 Z" fill="#60A5FA" opacity="0.55"/>
        <!-- Mean CL -->
        <line x1="280" y1="20" x2="280" y2="122" stroke="#0F2C59" stroke-width="2" stroke-dasharray="4,3"/>
        <!-- LCL / UCL -->
        <line x1="92" y1="30" x2="92" y2="122" stroke="#DC2626" stroke-width="2" stroke-dasharray="5,3"/>
        <line x1="468" y1="30" x2="468" y2="122" stroke="#DC2626" stroke-width="2" stroke-dasharray="5,3"/>
        <text x="92" y="24" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">LCL = μ−3σ</text>
        <text x="468" y="24" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">UCL = μ+3σ</text>
        <text x="280" y="76" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0F2C59">±1σ: 68.3%</text>
        <text x="280" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="#1E40AF">±2σ: 95.4%</text>
        <text x="280" y="114" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1D4ED8">±3σ: 99.7%（管理限界内）</text>
        <text x="92" y="140" text-anchor="middle" font-size="10" fill="#DC2626">μ−3σ</text>
        <text x="155" y="140" text-anchor="middle" font-size="10" fill="#475569">μ−2σ</text>
        <text x="218" y="140" text-anchor="middle" font-size="10" fill="#475569">μ−1σ</text>
        <text x="280" y="140" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">CL = μ</text>
        <text x="342" y="140" text-anchor="middle" font-size="10" fill="#475569">μ+1σ</text>
        <text x="405" y="140" text-anchor="middle" font-size="10" fill="#475569">μ+2σ</text>
        <text x="468" y="140" text-anchor="middle" font-size="10" fill="#DC2626">μ+3σ</text>
      </svg>`
    },

    dm_distance_metrics: {
      title: "📐 図解：L1（マンハッタン）・L2（ユークリッド）・L∞（チェビシェフ）距離 ＆ コサイン類似度",
      caption: "左：2点 P(1,1)→Q(4,5) の距離は L2=5（斜め直線）、L1=3+4=7（直角の道のり）、L∞=max(3,4)=4。右：コサイン類似度はベクトルの「長さ」ではなく「向き（なす角 θ）」だけを見ます。",
      svg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: L1, L2, Linf -->
        <text x="140" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">距離の定義比較：P(1,1) → Q(4,5)</text>
        <line x1="40" y1="140" x2="245" y2="140" stroke="#94A3B8" stroke-width="1.5"/>
        <line x1="40" y1="26" x2="40" y2="140" stroke="#94A3B8" stroke-width="1.5"/>
        <!-- L1 Manhattan -->
        <polyline points="75,120 195,120 195,40" fill="none" stroke="#D97706" stroke-width="3" stroke-dasharray="6,3"/>
        <!-- L2 Euclidean -->
        <line x1="75" y1="120" x2="195" y2="40" stroke="#2563EB" stroke-width="3"/>
        <circle cx="75" cy="120" r="5" fill="#0F2C59"/>
        <circle cx="195" cy="40" r="5" fill="#0F2C59"/>
        <text x="66" y="135" font-size="10.5" font-weight="800" fill="#0F2C59">P(1,1)</text>
        <text x="202" y="42" font-size="10.5" font-weight="800" fill="#0F2C59">Q(4,5)</text>
        <text x="122" y="72" font-size="11" font-weight="800" fill="#1D4ED8">L2 = √(3²+4²) = 5</text>
        <text x="135" y="134" text-anchor="middle" font-size="10.5" font-weight="800" fill="#B45309">Δx = 3</text>
        <text x="220" y="84" font-size="10.5" font-weight="800" fill="#B45309">Δy = 4</text>
        <text x="140" y="156" text-anchor="middle" font-size="10" font-weight="700" fill="#B45309">L1 = 3+4 = 7 ／ L∞ = max(3,4) = 4</text>
        <!-- Right: Cosine Similarity -->
        <text x="420" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">コサイン類似度（角度 θ で類似判定）</text>
        <line x1="330" y1="138" x2="520" y2="138" stroke="#94A3B8" stroke-width="1.5"/>
        <line x1="330" y1="28" x2="330" y2="138" stroke="#94A3B8" stroke-width="1.5"/>
        <line x1="330" y1="138" x2="495" y2="90" stroke="#0D9488" stroke-width="3"/>
        <line x1="330" y1="138" x2="440" y2="42" stroke="#7C3AED" stroke-width="3"/>
        <path d="M 382,122 A 54,54 0 0,0 368,104" fill="none" stroke="#DC2626" stroke-width="2.2"/>
        <text x="387" y="109" font-size="12" font-weight="900" fill="#DC2626">θ</text>
        <text x="450" y="42" font-size="11" font-weight="800" fill="#6D28D9">ベクトル A</text>
        <text x="498" y="88" font-size="11" font-weight="800" fill="#0F766E">ベクトル B</text>
        <text x="425" y="156" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">cosθ = (A・B)/(|A||B|)  θ=0°→1, 90°→0</text>
      </svg>`
    },

    dm_svm_margin: {
      title: "⚔️ 図解：SVM（サポートベクターマシン）のマージン最大化とサポートベクトル",
      caption: "決定境界（超平面）から最も近いデータ点（丸枠＝サポートベクトル）までの余白（マージン）を最大にすることで、未知データへの汎化性能を高めます。",
      svg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Margin band -->
        <polygon points="150,150 320,15 390,15 220,150" fill="#DBEAFE" opacity="0.65"/>
        <!-- Decision boundary -->
        <line x1="185" y1="150" x2="355" y2="15" stroke="#1D4ED8" stroke-width="3"/>
        <!-- Margin boundaries -->
        <line x1="150" y1="150" x2="320" y2="15" stroke="#64748B" stroke-width="1.5" stroke-dasharray="5,4"/>
        <line x1="220" y1="150" x2="390" y2="15" stroke="#64748B" stroke-width="1.5" stroke-dasharray="5,4"/>
        <!-- Class A (Blue circles) -->
        <circle cx="95" cy="48" r="6" fill="#2563EB"/><circle cx="135" cy="82" r="6" fill="#2563EB"/>
        <circle cx="155" cy="42" r="6" fill="#2563EB"/><circle cx="115" cy="118" r="6" fill="#2563EB"/>
        <!-- Support Vector A -->
        <circle cx="235" cy="82" r="10" fill="none" stroke="#DC2626" stroke-width="2.5"/>
        <circle cx="235" cy="82" r="6" fill="#2563EB"/>
        <!-- Class B (Amber squares) -->
        <rect x="380" y="95" width="12" height="12" fill="#D97706"/><rect x="425" y="65" width="12" height="12" fill="#D97706"/>
        <rect x="455" y="118" width="12" height="12" fill="#D97706"/><rect x="360" y="128" width="12" height="12" fill="#D97706"/>
        <!-- Support Vector B -->
        <circle cx="315" cy="75" r="10" fill="none" stroke="#DC2626" stroke-width="2.5"/>
        <rect x="309" y="69" width="12" height="12" fill="#D97706"/>
        <!-- Margin arrow -->
        <line x1="242" y1="77" x2="305" y2="77" stroke="#059669" stroke-width="2.5"/>
        <text x="274" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#047857">マージン最大化</text>
        <text x="365" y="26" font-size="11" font-weight="800" fill="#1D4ED8">決定境界（超平面）</text>
        <text x="465" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">赤枠＝サポートベクトル</text>
        <text x="465" y="56" text-anchor="middle" font-size="9.5" fill="#475569">（境界を決める最重要点）</text>
      </svg>`
    },

    dm_confusion_cv: {
      title: "🎯 図解：混同行列（Precision vs Recall）＆ k-分割交差検証（5-Fold CV）",
      caption: "左：適合率(Precision)は「予測が陽性の列」、再現率(Recall)は「実際が陽性の行」を分母にします。右：5分割して検証用をローテーションし汎化性能を安定推定。",
      svg: `<svg viewBox="0 0 560 165" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: Confusion Matrix -->
        <text x="135" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">混同行列（TP / FP / FN / TN）</text>
        <text x="115" y="34" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">予測：陽性</text>
        <text x="200" y="34" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">予測：陰性</text>
        <text x="36" y="68" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">実際陽</text>
        <text x="36" y="114" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">実際陰</text>
        <rect x="72" y="40" width="84" height="44" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
        <rect x="158" y="40" width="84" height="44" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
        <rect x="72" y="86" width="84" height="44" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
        <rect x="158" y="86" width="84" height="44" fill="#F1F5F9" stroke="#64748B" stroke-width="1.5"/>
        <text x="114" y="60" text-anchor="middle" font-size="11" font-weight="900" fill="#047857">TP (的中)</text>
        <text x="114" y="74" text-anchor="middle" font-size="9.5" fill="#065F46">真陽性</text>
        <text x="200" y="60" text-anchor="middle" font-size="11" font-weight="900" fill="#B91C1C">FN (見逃し)</text>
        <text x="200" y="74" text-anchor="middle" font-size="9.5" fill="#991B1B">偽陰性</text>
        <text x="114" y="106" text-anchor="middle" font-size="11" font-weight="900" fill="#B45309">FP (誤報)</text>
        <text x="114" y="120" text-anchor="middle" font-size="9.5" fill="#92400E">偽陽性</text>
        <text x="200" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">TN</text>
        <text x="200" y="120" text-anchor="middle" font-size="9.5" fill="#64748B">真陰性</text>
        <text x="155" y="148" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1D4ED8">Precision=TP/(TP+FP)  Recall=TP/(TP+FN)</text>
        <!-- Right: 5-Fold CV -->
        <text x="425" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">5-分割交差検証（検証用を順番に交替）</text>
        <g font-size="9.5" font-weight="700">
          <text x="305" y="47" fill="#475569">1回目</text>
          <rect x="338" y="34" width="36" height="17" rx="3" fill="#2563EB"/><rect x="378" y="34" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="418" y="34" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="458" y="34" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="498" y="34" width="36" height="17" rx="3" fill="#CBD5E1"/>
          <text x="305" y="71" fill="#475569">2回目</text>
          <rect x="338" y="58" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="378" y="58" width="36" height="17" rx="3" fill="#2563EB"/><rect x="418" y="58" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="458" y="58" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="498" y="58" width="36" height="17" rx="3" fill="#CBD5E1"/>
          <text x="305" y="95" fill="#475569">3回目</text>
          <rect x="338" y="82" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="378" y="82" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="418" y="82" width="36" height="17" rx="3" fill="#2563EB"/><rect x="458" y="82" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="498" y="82" width="36" height="17" rx="3" fill="#CBD5E1"/>
          <text x="305" y="119" fill="#475569">5回目</text>
          <rect x="338" y="106" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="378" y="106" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="418" y="106" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="458" y="106" width="36" height="17" rx="3" fill="#CBD5E1"/><rect x="498" y="106" width="36" height="17" rx="3" fill="#2563EB"/>
        </g>
        <rect x="338" y="134" width="14" height="12" rx="2" fill="#2563EB"/><text x="356" y="144" font-size="10" font-weight="700" fill="#1D4ED8">検証用</text>
        <rect x="400" y="134" width="14" height="12" rx="2" fill="#CBD5E1"/><text x="418" y="144" font-size="10" font-weight="700" fill="#475569">学習用 → 5回の平均スコア</text>
      </svg>`
    },

    dm_errors_overfit: {
      title: "📉 図解：第1種過誤(α)と第2種過誤(β) ＆ 過学習カーブ",
      caption: "左：棄却域ラインを右へ動かすと第1種過誤(α)は減るが第2種過誤(β)が増えるトレードオフ。右：モデルを複雑にしすぎると学習誤差は下がっても検証誤差が跳ね上がります（過学習）。",
      svg: `<svg viewBox="0 0 560 160" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: Alpha & Beta -->
        <text x="140" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">第1種過誤(α) vs 第2種過誤(β)</text>
        <line x1="20" y1="128" x2="265" y2="128" stroke="#64748B" stroke-width="1.5"/>
        <path d="M 28,128 C 60,126 78,36 108,36 C 138,36 156,126 196,128" fill="none" stroke="#2563EB" stroke-width="2.5"/>
        <path d="M 102,128 C 134,126 154,36 184,36 C 214,36 232,126 260,128" fill="none" stroke="#059669" stroke-width="2.5"/>
        <line x1="146" y1="26" x2="146" y2="128" stroke="#DC2626" stroke-width="2" stroke-dasharray="4,3"/>
        <text x="95" y="31" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1D4ED8">H₀(差なし)</text>
        <text x="195" y="31" text-anchor="middle" font-size="10.5" font-weight="800" fill="#047857">H₁(差あり)</text>
        <text x="166" y="118" font-size="11" font-weight="900" fill="#DC2626">α</text>
        <text x="128" y="118" font-size="11" font-weight="900" fill="#D97706">β</text>
        <text x="142" y="148" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">α: 偽陽性(あわてもの) / β: 偽陰性(見逃し)</text>
        <!-- Right: Overfitting U-curve -->
        <text x="420" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">過学習（モデルの複雑さ vs 誤差）</text>
        <line x1="310" y1="128" x2="535" y2="128" stroke="#64748B" stroke-width="1.5"/>
        <line x1="310" y1="28" x2="310" y2="128" stroke="#64748B" stroke-width="1.5"/>
        <!-- Train error -->
        <path d="M 322,42 Q 395,95 520,118" fill="none" stroke="#2563EB" stroke-width="2.5"/>
        <!-- Val error -->
        <path d="M 322,38 Q 415,112 520,44" fill="none" stroke="#DC2626" stroke-width="2.5"/>
        <line x1="418" y1="28" x2="418" y2="128" stroke="#059669" stroke-width="1.8" stroke-dasharray="4,3"/>
        <text x="418" y="144" text-anchor="middle" font-size="10" font-weight="800" fill="#047857">最適点（AIC最小）</text>
        <text x="495" y="112" font-size="10" font-weight="800" fill="#1D4ED8">学習誤差</text>
        <text x="490" y="40" font-size="10" font-weight="800" fill="#DC2626">検証誤差(過学習!)</text>
      </svg>`
    },

    dm_ensemble_som: {
      title: "🌳 図解：バギング（並列）vs ブースティング（逐次）＆ SOM近傍更新",
      caption: "バギング（ランダムフォレスト）は複数木を並列学習して多数決。ブースティングは前の木の誤差を次の木が逐次修正。SOMは勝者ノード(BMU)と周囲を同時更新します。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Bagging -->
        <text x="105" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F766E">バギング（並列・独立）</text>
        <rect x="20" y="28" width="48" height="24" rx="5" fill="#CCFBF1" stroke="#0D9488"/><text x="44" y="44" text-anchor="middle" font-size="10" font-weight="700" fill="#0F766E">木 1</text>
        <rect x="80" y="28" width="48" height="24" rx="5" fill="#CCFBF1" stroke="#0D9488"/><text x="104" y="44" text-anchor="middle" font-size="10" font-weight="700" fill="#0F766E">木 2</text>
        <rect x="140" y="28" width="48" height="24" rx="5" fill="#CCFBF1" stroke="#0D9488"/><text x="164" y="44" text-anchor="middle" font-size="10" font-weight="700" fill="#0F766E">木 3</text>
        <line x1="44" y1="52" x2="104" y2="82" stroke="#0D9488" stroke-width="1.5"/>
        <line x1="104" y1="52" x2="104" y2="82" stroke="#0D9488" stroke-width="1.5"/>
        <line x1="164" y1="52" x2="104" y2="82" stroke="#0D9488" stroke-width="1.5"/>
        <rect x="52" y="82" width="104" height="28" rx="6" fill="#0D9488"/><text x="104" y="100" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFF">多数決 / 平均</text>
        <text x="104" y="132" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">過学習(バリアンス)低減</text>
        <!-- Boosting -->
        <text x="305" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#B45309">ブースティング（逐次修正）</text>
        <rect x="215" y="48" width="46" height="28" rx="5" fill="#FEF3C7" stroke="#D97706"/><text x="238" y="66" text-anchor="middle" font-size="10" font-weight="700" fill="#92400E">木 1</text>
        <text x="272" y="66" font-size="12" font-weight="900" fill="#D97706">→</text>
        <rect x="285" y="48" width="46" height="28" rx="5" fill="#FDE68A" stroke="#D97706"/><text x="308" y="66" text-anchor="middle" font-size="10" font-weight="700" fill="#92400E">木 2</text>
        <text x="342" y="66" font-size="12" font-weight="900" fill="#D97706">→</text>
        <rect x="355" y="48" width="46" height="28" rx="5" fill="#F59E0B" stroke="#B45309"/><text x="378" y="66" text-anchor="middle" font-size="10" font-weight="800" fill="#FFF">木 3</text>
        <text x="305" y="96" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B45309">前の誤答・残差を重視</text>
        <text x="305" y="132" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">精度UP(バイアス低減)</text>
        <!-- SOM Grid -->
        <text x="485" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#1D4ED8">SOM（勝者＋近傍更新）</text>
        <g transform="translate(432,30)">
          <circle cx="18" cy="18" r="10" fill="#E2E8F0"/><circle cx="52" cy="18" r="10" fill="#93C5FD"/><circle cx="86" cy="18" r="10" fill="#E2E8F0"/>
          <circle cx="18" cy="52" r="10" fill="#93C5FD"/><circle cx="52" cy="52" r="12" fill="#2563EB"/><circle cx="86" cy="52" r="10" fill="#93C5FD"/>
          <circle cx="18" cy="86" r="10" fill="#E2E8F0"/><circle cx="52" cy="86" r="10" fill="#93C5FD"/><circle cx="86" cy="86" r="10" fill="#E2E8F0"/>
          <text x="52" y="55" text-anchor="middle" font-size="8.5" font-weight="900" fill="#FFF">BMU</text>
        </g>
        <text x="485" y="140" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1D4ED8">似たデータが近くに配置</text>
      </svg>`
    },

    /* -------------------- 2. DATABASE ENGINEERING (6 diagrams) -------------------- */
    db_norm_fd: {
      title: "🗂 図解：正規化ステップ（1NF → 2NF → 3NF → BCNF → 4NF/5NF）",
      caption: "部分関数従属を切れば2NF、推移関数従属を切れば3NF、すべての決定項をスーパーキーにすればBCNFになります。",
      svg: `<svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <g font-weight="800">
          <rect x="12" y="22" width="94" height="58" rx="8" fill="#EEF2FF" stroke="#4F46E5" stroke-width="2"/>
          <text x="59" y="45" text-anchor="middle" font-size="12" fill="#312E81">1NF</text>
          <text x="59" y="64" text-anchor="middle" font-size="9.5" fill="#475569">繰返し排除</text>
          <text x="116" y="55" text-anchor="middle" font-size="14" fill="#6366F1">→</text>

          <rect x="126" y="22" width="94" height="58" rx="8" fill="#EEF2FF" stroke="#4F46E5" stroke-width="2"/>
          <text x="173" y="45" text-anchor="middle" font-size="12" fill="#312E81">2NF</text>
          <text x="173" y="64" text-anchor="middle" font-size="9.5" fill="#475569">部分従属排除</text>
          <text x="230" y="55" text-anchor="middle" font-size="14" fill="#6366F1">→</text>

          <rect x="240" y="22" width="94" height="58" rx="8" fill="#E0E7FF" stroke="#4338CA" stroke-width="2"/>
          <text x="287" y="45" text-anchor="middle" font-size="12" fill="#312E81">3NF</text>
          <text x="287" y="64" text-anchor="middle" font-size="9.5" fill="#475569">推移従属排除</text>
          <text x="344" y="55" text-anchor="middle" font-size="14" fill="#4338CA">→</text>

          <rect x="354" y="22" width="94" height="58" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/>
          <text x="401" y="45" text-anchor="middle" font-size="12" fill="#92400E">BCNF</text>
          <text x="401" y="64" text-anchor="middle" font-size="9.5" fill="#78350F">決定項=超キー</text>
          <text x="458" y="55" text-anchor="middle" font-size="14" fill="#D97706">→</text>

          <rect x="468" y="22" width="80" height="58" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
          <text x="508" y="45" text-anchor="middle" font-size="11.5" fill="#065F46">4NF/5NF</text>
          <text x="508" y="64" text-anchor="middle" font-size="9" fill="#047857">MVD / JD排除</text>
        </g>
        <!-- Bottom FD arrow hint -->
        <rect x="22" y="96" width="516" height="38" rx="7" fill="#F8FAFC" stroke="#CBD5E1"/>
        <text x="280" y="119" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1E293B">
          部分従属：(主キーA, B)のうち A→C だけ ／ 推移従属：主キー→X→Y ／ 結合従属(5NF)：3表以上の無損失分解
        </text>
      </svg>`
    },

    db_er_m2m: {
      title: "🔗 図解：ER図の多対多(M:N)→中間テーブル変換 ＆ 冗長ループ判定",
      caption: "RDBでは多対多を直接表現できないため「中間テーブル（交差エンティティ）」を挟んで 1:N と N:1 に分解します。",
      svg: `<svg viewBox="0 0 560 145" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: M:N conversion -->
        <text x="155" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">多対多(M:N) → 中間テーブルへの変換</text>
        <rect x="18" y="28" width="70" height="30" rx="5" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8"/><text x="53" y="47" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E40AF">学生</text>
        <line x1="88" y1="43" x2="195" y2="43" stroke="#DC2626" stroke-width="2" stroke-dasharray="4,3"/>
        <text x="142" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626">多 ─── 多 (NG)</text>
        <rect x="195" y="28" width="70" height="30" rx="5" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8"/><text x="230" y="47" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E40AF">講義</text>

        <text x="142" y="76" text-anchor="middle" font-size="13" font-weight="900" fill="#059669">⬇ 分解</text>

        <rect x="12" y="88" width="66" height="34" rx="5" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/><text x="45" y="109" text-anchor="middle" font-size="10.5" font-weight="800" fill="#065F46">学生</text>
        <line x1="78" y1="105" x2="108" y2="105" stroke="#059669" stroke-width="2"/><text x="93" y="99" text-anchor="middle" font-size="9.5" font-weight="800" fill="#059669">1:N</text>
        <rect x="108" y="84" width="84" height="42" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="2.2"/><text x="150" y="102" text-anchor="middle" font-size="10.5" font-weight="900" fill="#92400E">履修(中間表)</text><text x="150" y="118" text-anchor="middle" font-size="8.5" fill="#78350F">PK:学生ID+講義ID</text>
        <line x1="192" y1="105" x2="222" y2="105" stroke="#059669" stroke-width="2"/><text x="207" y="99" text-anchor="middle" font-size="9.5" font-weight="800" fill="#059669">N:1</text>
        <rect x="222" y="88" width="66" height="34" rx="5" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/><text x="255" y="109" text-anchor="middle" font-size="10.5" font-weight="800" fill="#065F46">講義</text>

        <!-- Right: Loop check -->
        <text x="430" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">ER図のループ判定ポイント</text>
        <rect x="385" y="28" width="90" height="26" rx="5" fill="#F1F5F9" stroke="#475569"/><text x="430" y="45" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A">部署</text>
        <rect x="330" y="96" width="76" height="26" rx="5" fill="#F1F5F9" stroke="#475569"/><text x="368" y="113" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A">社員</text>
        <rect x="454" y="96" width="76" height="26" rx="5" fill="#F1F5F9" stroke="#475569"/><text x="492" y="113" text-anchor="middle" font-size="10" font-weight="800" fill="#0F172A">売上伝票</text>
        <line x1="410" y1="54" x2="368" y2="96" stroke="#2563EB" stroke-width="2"/>
        <line x1="406" y1="109" x2="454" y2="109" stroke="#2563EB" stroke-width="2"/>
        <line x1="450" y1="54" x2="492" y2="96" stroke="#DC2626" stroke-width="2" stroke-dasharray="4,3"/>
        <text x="495" y="72" font-size="9.5" font-weight="800" fill="#DC2626">別経路で導出可</text>
        <text x="495" y="84" font-size="9" fill="#B91C1C">→ 冗長ループ!</text>
      </svg>`
    },

    db_btree_like: {
      title: "🌲 図解：B+木インデックスと LIKE 前方一致 vs 中間一致",
      caption: "B+木は辞書順にソートされているため「佐藤%（前方一致）」は O(log N) で即到達できますが、「%佐藤%（中間一致）」は先頭が決まらず全件走査になります。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Root -->
        <rect x="210" y="12" width="140" height="28" rx="6" fill="#312E81"/><text x="280" y="30" text-anchor="middle" font-size="11" font-weight="800" fill="#FFF">ルート: [ 佐藤 | 田中 ]</text>
        <line x1="235" y1="40" x2="115" y2="66" stroke="#6366F1" stroke-width="2"/>
        <line x1="280" y1="40" x2="280" y2="66" stroke="#059669" stroke-width="3"/>
        <line x1="325" y1="40" x2="445" y2="66" stroke="#6366F1" stroke-width="2"/>
        <!-- Leaf nodes linked list -->
        <rect x="35" y="66" width="150" height="32" rx="6" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.5"/>
        <text x="110" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">青木 | 伊藤 | 加藤</text>
        <text x="195" y="86" text-anchor="middle" font-size="12" font-weight="900" fill="#6366F1">⇄</text>
        <rect x="205" y="66" width="150" height="32" rx="6" fill="#ECFDF5" stroke="#059669" stroke-width="2.5"/>
        <text x="280" y="86" text-anchor="middle" font-size="10.5" font-weight="800" fill="#065F46">佐藤一 | 佐藤花 | 鈴木</text>
        <text x="365" y="86" text-anchor="middle" font-size="12" font-weight="900" fill="#6366F1">⇄</text>
        <rect x="375" y="66" width="150" height="32" rx="6" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.5"/>
        <text x="450" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">田中 | 高橋 | 渡辺</text>
        <!-- Comparison pills -->
        <rect x="25" y="112" width="248" height="32" rx="7" fill="#ECFDF5" stroke="#34D399"/>
        <text x="149" y="132" text-anchor="middle" font-size="10.5" font-weight="800" fill="#065F46">✅ LIKE '佐藤%' → 木を辿って即ヒット!</text>
        <rect x="287" y="112" width="248" height="32" rx="7" fill="#FEF2F2" stroke="#FCA5A5"/>
        <text x="411" y="132" text-anchor="middle" font-size="10.5" font-weight="800" fill="#B91C1C">❌ LIKE '%佐藤%' → 全葉フルスキャン</text>
      </svg>`
    },

    db_join_venn: {
      title: "⭕ 図解：INNER JOIN vs LEFT OUTER JOIN（結果行数の違い）",
      caption: "INNER JOIN は両方に一致する行のみ。LEFT OUTER JOIN は左テーブルの全行を残し、右に一致しない行は NULL で埋めます。",
      svg: `<svg viewBox="0 0 560 148" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- INNER JOIN -->
        <text x="135" y="18" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">INNER JOIN（一致行のみ）</text>
        <circle cx="108" cy="76" r="42" fill="#E2E8F0" fill-opacity="0.5" stroke="#475569" stroke-width="1.8"/>
        <circle cx="162" cy="76" r="42" fill="#E2E8F0" fill-opacity="0.5" stroke="#475569" stroke-width="1.8"/>
        <path d="M 135,43 A 42,42 0 0,1 135,109 A 42,42 0 0,1 135,43 Z" fill="#4F46E5" fill-opacity="0.72"/>
        <text x="88" y="80" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">学生</text>
        <text x="182" y="80" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">履修</text>
        <text x="135" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="#4338CA">履修済み4人の7行のみ（未履修1人は除外）</text>
        <!-- LEFT OUTER JOIN -->
        <text x="415" y="18" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F2C59">LEFT OUTER JOIN（左を全件保持）</text>
        <circle cx="388" cy="76" r="42" fill="#059669" fill-opacity="0.65" stroke="#047857" stroke-width="2"/>
        <circle cx="442" cy="76" r="42" fill="#E2E8F0" fill-opacity="0.45" stroke="#475569" stroke-width="1.8"/>
        <text x="372" y="80" text-anchor="middle" font-size="10.5" font-weight="800" fill="#FFFFFF">学生(全)</text>
        <text x="462" y="80" text-anchor="middle" font-size="10.5" font-weight="700" fill="#334155">履修</text>
        <text x="415" y="136" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">7行 ＋ 未履修1人(右側NULL) ＝ 合計 8行!</text>
      </svg>`
    },

    db_lock_deadlock: {
      title: "🔒 図解：共有(S)／排他(X)ロック互換性 ＆ デッドロック循環待ち",
      caption: "読み取り同士（S×S）のみ両立可能。2つのトランザクションが互いに相手の保持するロックを待ち合うと循環待ち（デッドロック）が発生します。",
      svg: `<svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: Compatibility table -->
        <text x="125" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">ロック互換マトリクス</text>
        <rect x="28" y="28" width="194" height="92" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
        <line x1="28" y1="58" x2="222" y2="58" stroke="#CBD5E1"/><line x1="28" y1="89" x2="222" y2="89" stroke="#CBD5E1"/>
        <line x1="94" y1="28" x2="94" y2="120" stroke="#CBD5E1"/><line x1="158" y1="28" x2="158" y2="120" stroke="#CBD5E1"/>
        <text x="61" y="47" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">保持＼要求</text>
        <text x="126" y="47" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1D4ED8">共有(S)</text>
        <text x="190" y="47" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">排他(X)</text>
        <text x="61" y="78" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1D4ED8">共有(S)</text>
        <text x="126" y="79" text-anchor="middle" font-size="12" font-weight="900" fill="#059669">○ 両立</text>
        <text x="190" y="79" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">✕ 待ち</text>
        <text x="61" y="109" text-anchor="middle" font-size="10.5" font-weight="800" fill="#DC2626">排他(X)</text>
        <text x="126" y="110" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">✕ 待ち</text>
        <text x="190" y="110" text-anchor="middle" font-size="12" font-weight="900" fill="#DC2626">✕ 待ち</text>
        <text x="125" y="138" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">2PL＝ロック取得期→解放期の2相</text>
        <!-- Right: Deadlock cycle -->
        <text x="405" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#B91C1C">デッドロック（循環待ちグラフ）</text>
        <rect x="285" y="54" width="84" height="36" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/><text x="327" y="76" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E40AF">Tx 1</text>
        <rect x="445" y="54" width="84" height="36" rx="8" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/><text x="487" y="76" text-anchor="middle" font-size="11.5" font-weight="900" fill="#991B1B">Tx 2</text>
        <path d="M 369,62 Q 407,34 443,60" fill="none" stroke="#DC2626" stroke-width="2.2"/>
        <text x="407" y="42" text-anchor="middle" font-size="9.5" font-weight="800" fill="#DC2626">資源Bを待つ →</text>
        <path d="M 445,84 Q 407,112 371,86" fill="none" stroke="#DC2626" stroke-width="2.2"/>
        <text x="407" y="114" text-anchor="middle" font-size="9.5" font-weight="800" fill="#DC2626">← 資源Aを待つ</text>
        <text x="405" y="138" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">対策：ロック取得順序統一 / タイムアウト強制中断</text>
      </svg>`
    },

    db_wal_recovery: {
      title: "💾 図解：障害回復タイムライン（チェックポイント・REDO・UNDO）",
      caption: "障害発生時点で COMMIT 済み（T1）はログから「REDO（ロールフォワード）」、未完了（T2）は変更前値へ「UNDO（ロールバック）」して整合性を回復します。",
      svg: `<svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Time axis -->
        <line x1="30" y1="120" x2="525" y2="120" stroke="#64748B" stroke-width="2"/>
        <text x="530" y="124" font-size="10" font-weight="700" fill="#64748B">時間</text>
        <!-- Checkpoint -->
        <line x1="150" y1="22" x2="150" y2="124" stroke="#059669" stroke-width="2.2" stroke-dasharray="5,3"/>
        <text x="150" y="16" text-anchor="middle" font-size="10.5" font-weight="800" fill="#047857">チェックポイント</text>
        <!-- Crash -->
        <line x1="410" y1="22" x2="410" y2="124" stroke="#DC2626" stroke-width="2.5"/>
        <text x="410" y="16" text-anchor="middle" font-size="11" font-weight="900" fill="#DC2626">⚡ システム障害</text>
        <!-- T0 (done before CP) -->
        <rect x="45" y="34" width="88" height="18" rx="4" fill="#CBD5E1"/><text x="89" y="47" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">T0 (確定済)</text>
        <text x="468" y="47" font-size="9.5" font-weight="700" fill="#64748B">回復不要</text>
        <!-- T1 (COMMIT before crash -> REDO) -->
        <rect x="175" y="60" width="185" height="20" rx="4" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.8"/>
        <text x="267" y="74" text-anchor="middle" font-size="10" font-weight="800" fill="#1E40AF">T1 (BEGIN → COMMIT済)</text>
        <text x="480" y="74" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1D4ED8">→ REDO (再実行)</text>
        <!-- T2 (Uncommitted at crash -> UNDO) -->
        <rect x="245" y="88" width="165" height="20" rx="4" fill="#FEE2E2" stroke="#DC2626" stroke-width="1.8"/>
        <text x="327" y="102" text-anchor="middle" font-size="10" font-weight="800" fill="#991B1B">T2 (未コミットのまま障害)</text>
        <text x="480" y="102" text-anchor="middle" font-size="10.5" font-weight="900" fill="#DC2626">→ UNDO (取消)</text>
        <text x="280" y="140" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">WALの鉄則：データ本体より先にログをディスクへ書き出す（先行ログ書込）</text>
      </svg>`
    },

    /* -------------------- 3. APPLIED ACOUSTICS (5 diagrams) -------------------- */
    ac_reverb_rc: {
      title: "🔊 図解：残響減衰（RT60: −60 dB）と 臨界距離 r_c（直接音 vs 残響音）",
      caption: "左：音源停止後にエネルギーが 1/10⁶（−60 dB）減衰する時間が残響時間 RT60。右：直接音（−6 dB/距離2倍）と拡散残響音の交点が臨界距離 r_c です。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: RT60 -->
        <text x="135" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">残響時間 RT60（−60 dB減衰）</text>
        <line x1="35" y1="128" x2="245" y2="128" stroke="#64748B" stroke-width="1.5"/>
        <line x1="35" y1="28" x2="35" y2="128" stroke="#64748B" stroke-width="1.5"/>
        <line x1="35" y1="38" x2="215" y2="118" stroke="#7C3AED" stroke-width="3"/>
        <line x1="35" y1="118" x2="215" y2="118" stroke="#94A3B8" stroke-dasharray="4,3"/>
        <line x1="215" y1="118" x2="215" y2="128" stroke="#7C3AED" stroke-width="2"/>
        <text x="26" y="42" text-anchor="end" font-size="9.5" fill="#475569">0dB</text>
        <text x="26" y="121" text-anchor="end" font-size="9.5" fill="#475569">-60</text>
        <text x="215" y="143" text-anchor="middle" font-size="10.5" font-weight="800" fill="#6D28D9">RT60</text>
        <text x="135" y="72" font-size="10" font-weight="700" fill="#6D28D9">Sabine: T = 0.161V/A</text>
        <!-- Right: Critical distance -->
        <text x="415" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">臨界距離 r_c（直接音 ＝ 残響音）</text>
        <line x1="305" y1="128" x2="530" y2="128" stroke="#64748B" stroke-width="1.5"/>
        <line x1="305" y1="28" x2="305" y2="128" stroke="#64748B" stroke-width="1.5"/>
        <!-- Direct sound -->
        <line x1="315" y1="34" x2="515" y2="120" stroke="#2563EB" stroke-width="2.8"/>
        <!-- Reverberant sound -->
        <line x1="310" y1="78" x2="520" y2="78" stroke="#D97706" stroke-width="2.5" stroke-dasharray="6,3"/>
        <!-- Intersection r_c -->
        <circle cx="417" cy="78" r="5.5" fill="#DC2626"/>
        <line x1="417" y1="78" x2="417" y2="128" stroke="#DC2626" stroke-width="1.8" stroke-dasharray="3,3"/>
        <text x="417" y="143" text-anchor="middle" font-size="11" font-weight="900" fill="#DC2626">臨界距離 r_c</text>
        <text x="355" y="50" font-size="10" font-weight="800" fill="#1D4ED8">直接音優位</text>
        <text x="475" y="70" font-size="10" font-weight="800" fill="#B45309">残響音優位</text>
      </svg>`
    },

    ac_absorber_tl: {
      title: "🧱 図解：吸音材3種の周波数特性 ＆ 遮音質量則＋コインシデンス効果",
      caption: "左：多孔質型（中高音）・板振動型（低音）・共鳴器型（特定帯域）を組み合わせて残響を平坦化。右：質量則は +6 dB/oct で上昇するが臨界周波数でディップ発生。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: 3 Absorbers -->
        <text x="138" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">吸音構造3タイプの吸音率特性</text>
        <line x1="30" y1="126" x2="250" y2="126" stroke="#64748B" stroke-width="1.5"/>
        <line x1="30" y1="28" x2="30" y2="126" stroke="#64748B" stroke-width="1.5"/>
        <!-- Porous (Mid-High) -->
        <path d="M 35,118 Q 115,102 160,55 T 242,40" fill="none" stroke="#2563EB" stroke-width="2.5"/>
        <!-- Panel (Low) -->
        <path d="M 35,108 Q 72,42 108,95 T 242,118" fill="none" stroke="#059669" stroke-width="2.5"/>
        <!-- Resonator (Peak) -->
        <path d="M 35,120 L 105,116 Q 138,34 170,116 L 242,120" fill="none" stroke="#D97706" stroke-width="2.5"/>
        <text x="72" y="44" text-anchor="middle" font-size="9.5" font-weight="800" fill="#047857">板振動(低)</text>
        <text x="142" y="42" text-anchor="middle" font-size="9.5" font-weight="800" fill="#B45309">共鳴器</text>
        <text x="215" y="36" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1D4ED8">多孔質(高)</text>
        <text x="140" y="143" text-anchor="middle" font-size="9.5" fill="#475569">低音 ──── 周波数 f ──── 高音</text>
        <!-- Right: Mass Law + Coincidence Dip -->
        <text x="415" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">遮音：質量則とコインシデンス効果</text>
        <line x1="305" y1="126" x2="530" y2="126" stroke="#64748B" stroke-width="1.5"/>
        <line x1="305" y1="28" x2="305" y2="126" stroke="#64748B" stroke-width="1.5"/>
        <!-- Ideal Mass Law -->
        <line x1="315" y1="110" x2="520" y2="36" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="5,4"/>
        <!-- Real TL with dip -->
        <path d="M 315,110 L 420,72 Q 445,108 465,78 L 520,38" fill="none" stroke="#7C3AED" stroke-width="2.8"/>
        <text x="362" y="62" font-size="9.5" font-weight="800" fill="#475569">質量則(+5〜6dB/倍)</text>
        <text x="456" y="114" text-anchor="middle" font-size="9.5" font-weight="900" fill="#DC2626">コインシデンス落ち込み!</text>
        <text x="415" y="143" text-anchor="middle" font-size="9.5" fill="#475569">周波数 f (対数軸)</text>
      </svg>`
    },

    ac_hall_echo: {
      title: "🏛 図解：フラッターエコー（平行反射）＆ 凹面フォーカシング障害",
      caption: "平行な硬い壁同士では音が高速往復（フラッターエコー）、凹面壁やドーム天井では特定点に音が集中（フォーカシング）。傾斜・拡散・吸音で防止します。",
      svg: `<svg viewBox="0 0 560 145" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: Flutter Echo -->
        <text x="135" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">フラッターエコー（平行硬壁）</text>
        <rect x="42" y="30" width="12" height="86" fill="#475569"/>
        <rect x="216" y="30" width="12" height="86" fill="#475569"/>
        <polyline points="54,48 216,58 54,68 216,78 54,88 216,98" fill="none" stroke="#DC2626" stroke-width="2.2"/>
        <text x="135" y="132" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B91C1C">対策：壁を数度傾ける／片面吸音・拡散</text>
        <!-- Right: Concave Focusing -->
        <text x="415" y="18" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">フォーカシング（凹面反射の集中）</text>
        <path d="M 320,108 Q 415,12 510,108" fill="none" stroke="#475569" stroke-width="5"/>
        <line x1="355" y1="68" x2="415" y2="96" stroke="#7C3AED" stroke-width="2"/>
        <line x1="415" y1="42" x2="415" y2="96" stroke="#7C3AED" stroke-width="2"/>
        <line x1="475" y1="68" x2="415" y2="96" stroke="#7C3AED" stroke-width="2"/>
        <circle cx="415" cy="96" r="7" fill="#DC2626"/>
        <text x="415" y="114" text-anchor="middle" font-size="10" font-weight="900" fill="#DC2626">焦点（音が異常集中!）</text>
        <text x="415" y="132" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">対策：凸面拡散パネル・吸音処理</text>
      </svg>`
    },

    ac_cone_dynamic: {
      title: "🎧 図解：コーン状の混同（ITD/ILD同一）と 頭部回転（動的キュー）による前後判別",
      caption: "静止状態では正面と真後ろで ITD=0 ですが、頭を右へ回すと「前方音源→左耳寄り」「後方音源→右耳寄り」と ITD の変化方向が真逆になり即座に判別できます。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: Cone of confusion -->
        <text x="135" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#4C1D95">コーン状の混同（静止時）</text>
        <circle cx="110" cy="84" r="22" fill="#EDE9FE" stroke="#7C3AED" stroke-width="2"/>
        <text x="110" y="88" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4C1D95">頭部</text>
        <polygon points="132,84 225,38 225,130" fill="#DDD6FE" opacity="0.55" stroke="#7C3AED" stroke-width="1.5" stroke-dasharray="4,3"/>
        <circle cx="205" cy="52" r="5" fill="#DC2626"/><text x="215" y="54" font-size="9.5" font-weight="700" fill="#DC2626">前上</text>
        <circle cx="205" cy="116" r="5" fill="#DC2626"/><text x="215" y="120" font-size="9.5" font-weight="700" fill="#DC2626">後下</text>
        <text x="135" y="144" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">円錐上はITD/ILDが同じ→前後・上下誤判定</text>
        <!-- Right: Dynamic Cue (Head Rotation) -->
        <text x="415" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F766E">動的キュー：頭を右へ回すと…</text>
        <circle cx="415" cy="82" r="22" fill="#CCFBF1" stroke="#0D9488" stroke-width="2"/>
        <line x1="415" y1="82" x2="432" y2="66" stroke="#0F766E" stroke-width="2.5"/>
        <text x="454" y="64" font-size="9.5" font-weight="800" fill="#0F766E">右へ回転 ↻</text>
        <circle cx="415" cy="30" r="6" fill="#2563EB"/><text x="426" y="34" font-size="10" font-weight="800" fill="#1D4ED8">前方音源 → 左耳に近く!</text>
        <circle cx="415" cy="130" r="6" fill="#D97706"/><text x="426" y="134" font-size="10" font-weight="800" fill="#B45309">後方音源 → 右耳に近く!</text>
        <text x="415" y="150" text-anchor="middle" font-size="9.5" font-weight="700" fill="#047857">ITDの変化方向が真逆 → 前後を一意に判別!</text>
      </svg>`
    },

    ac_binaural_pipeline: {
      title: "🎚 図解：両耳入力信号リアルタイム合成ブロック図（期末大問1）",
      caption: "時間領域の畳み込み y(t)=s*rir*hrir*g は、周波数領域では単純乗算 Y(ω)=S(ω)・RTF(ω)・HRTF(ω)・G(ω) となり FFT 高速畳み込みでリアルタイム処理できます。",
      svg: `<svg viewBox="0 0 560 135" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <g font-weight="800">
          <rect x="10" y="30" width="96" height="54" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
          <text x="58" y="51" text-anchor="middle" font-size="10.5" fill="#1E40AF">① ドライ音源</text>
          <text x="58" y="69" text-anchor="middle" font-size="10" fill="#2563EB">s(t) / S(ω)</text>
          <text x="116" y="61" text-anchor="middle" font-size="14" fill="#475569">∗</text>

          <rect x="126" y="30" width="106" height="54" rx="8" fill="#F5F3FF" stroke="#7C3AED" stroke-width="2"/>
          <text x="179" y="51" text-anchor="middle" font-size="10.5" fill="#4C1D95">② 空間応答</text>
          <text x="179" y="69" text-anchor="middle" font-size="10" fill="#7C3AED">rir(t) / RTF(ω)</text>
          <text x="242" y="61" text-anchor="middle" font-size="14" fill="#475569">∗</text>

          <rect x="252" y="30" width="112" height="54" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
          <text x="308" y="51" text-anchor="middle" font-size="10.5" fill="#065F46">③ 個人化HRTF</text>
          <text x="308" y="69" text-anchor="middle" font-size="10" fill="#059669">hrir(t) / HRTF(ω)</text>
          <text x="374" y="61" text-anchor="middle" font-size="14" fill="#475569">∗</text>

          <rect x="384" y="30" width="100" height="54" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
          <text x="434" y="51" text-anchor="middle" font-size="10.5" fill="#92400E">④ HP逆補正</text>
          <text x="434" y="69" text-anchor="middle" font-size="10" fill="#B45309">g(t) / G(ω)</text>
          <text x="494" y="61" text-anchor="middle" font-size="14" fill="#475569">→</text>

          <rect x="504" y="34" width="46" height="46" rx="10" fill="#0F2C59"/>
          <text x="527" y="62" text-anchor="middle" font-size="18" fill="#FFF">🎧</text>
        </g>
        <text x="280" y="114" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">★ 各反射音の到来方向（虚像法・近接4点法）ごとに受聴者個人のHRTFを畳み込み！</text>
      </svg>`
    },

    /* -------------------- 4. PHYSICS & FRONTIER TECH (5 diagrams) -------------------- */
    ph_double_slit_tunnel: {
      title: "🌊 図解：量子トンネル効果（ポテンシャル障壁と確率振幅の減衰）",
      caption: "古典粒子はエネルギー不足で跳ね返されますが、波の性質を持つ量子は障壁内部で指数関数的に減衰しつつ反対側へわずかに透過します（太陽核融合の原動力）。",
      svg: `<svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Barrier -->
        <rect x="235" y="24" width="90" height="96" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
        <text x="280" y="42" text-anchor="middle" font-size="10.5" font-weight="800" fill="#B91C1C">ポテンシャル障壁</text>
        <text x="280" y="56" text-anchor="middle" font-size="9.5" fill="#991B1B">(クーロン斥力)</text>
        <!-- Axis -->
        <line x1="25" y1="88" x2="535" y2="88" stroke="#94A3B8" stroke-width="1.2" stroke-dasharray="4,3"/>
        <!-- Incident wave -->
        <path d="M 30,88 Q 48,46 66,88 T 102,88 T 138,88 T 174,88 T 210,88 L 235,64" fill="none" stroke="#2563EB" stroke-width="2.8"/>
        <!-- Exponential decay inside barrier -->
        <path d="M 235,64 Q 275,78 325,82" fill="none" stroke="#EA580C" stroke-width="2.8" stroke-dasharray="5,3"/>
        <!-- Transmitted wave (smaller amplitude) -->
        <path d="M 325,82 Q 343,75 361,88 T 397,88 T 433,88 T 469,88 T 505,88" fill="none" stroke="#059669" stroke-width="2.8"/>
        <text x="120" y="34" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1D4ED8">入射波（確率振幅 大）</text>
        <text x="435" y="56" text-anchor="middle" font-size="10.5" font-weight="800" fill="#047857">透過波（振幅は小だが0でない!）</text>
        <text x="280" y="138" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">障壁を抜けて 1 fm まで近づくと「核力（強い引力）」が勝って核融合が起きる！</text>
      </svg>`
    },

    ph_pn_led: {
      title: "💡 図解：半導体 pn接合と LED の発光（バンドギャップ E_g = hc/λ）",
      caption: "順方向電圧をかけると空乏層が狭まり、n型の自由電子とp型のホール（正孔）が再結合して、バンドギャップ E_g に応じた色（波長 λ）の光を放ちます。",
      svg: `<svg viewBox="0 0 560 148" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- p-type / depletion / n-type -->
        <rect x="40" y="34" width="150" height="72" rx="6" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
        <rect x="190" y="34" width="60" height="72" fill="#FEF3C7" stroke="#D97706" stroke-width="2" stroke-dasharray="4,3"/>
        <rect x="250" y="34" width="150" height="72" rx="6" fill="#DBEAFE" stroke="#2563EB" stroke-width="2"/>
        <text x="115" y="54" text-anchor="middle" font-size="11.5" font-weight="900" fill="#B91C1C">p型（ホウ素添加）</text>
        <text x="115" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991B1B">⊕ ホール(正孔) →</text>
        <text x="220" y="74" text-anchor="middle" font-size="10" font-weight="900" fill="#92400E">空乏層</text>
        <text x="325" y="54" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E40AF">n型（リン添加）</text>
        <text x="325" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1D4ED8">← ⊖ 自由電子</text>
        <!-- Photon emission -->
        <text x="220" y="24" text-anchor="middle" font-size="11.5" font-weight="900" fill="#059669">✨ 再結合で発光 (hν = E_g)</text>
        <!-- Band gap color bar -->
        <rect x="424" y="30" width="118" height="80" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
        <text x="483" y="47" text-anchor="middle" font-size="10" font-weight="800" fill="#0F2C59">E_g の大きさ → 色</text>
        <text x="483" y="66" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626">小：赤 (λ長い)</text>
        <text x="483" y="83" text-anchor="middle" font-size="10" font-weight="800" fill="#059669">中：緑</text>
        <text x="483" y="100" text-anchor="middle" font-size="10" font-weight="800" fill="#2563EB">大：青 (GaN・λ短い)</text>
        <text x="220" y="130" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">＋ 順方向バイアスで電流が流れ発光（逆方向は空乏層が広がり不通） −</text>
      </svg>`
    },

    ph_radiation_shield: {
      title: "☢️ 図解：4種類の放射線の正体・透過力・遮蔽材",
      caption: "透過力と電離作用はほぼ逆の関係。α線は紙1枚で止まり、β線はアルミ板、γ線は厚い鉛、中性子線は水素を多く含む水・コンクリートで遮蔽します。",
      svg: `<svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Shields -->
        <rect x="195" y="18" width="12" height="114" fill="#F8FAFC" stroke="#64748B" stroke-width="1.5"/><text x="201" y="146" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">紙</text>
        <rect x="285" y="18" width="18" height="114" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/><text x="294" y="146" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">アルミ板</text>
        <rect x="380" y="18" width="28" height="114" fill="#475569" stroke="#1E293B" stroke-width="1.5"/><text x="394" y="146" text-anchor="middle" font-size="10" font-weight="800" fill="#334155">厚い鉛</text>
        <rect x="480" y="18" width="38" height="114" fill="#BFDBFE" stroke="#2563EB" stroke-width="1.5"/><text x="499" y="146" text-anchor="middle" font-size="10" font-weight="800" fill="#1E40AF">水・コンク</text>
        <!-- Rays -->
        <text x="18" y="40" font-size="10.5" font-weight="800" fill="#DC2626">α線 (He原子核)</text>
        <line x1="125" y1="36" x2="195" y2="36" stroke="#DC2626" stroke-width="3.5"/><circle cx="195" cy="36" r="4" fill="#DC2626"/>

        <text x="18" y="68" font-size="10.5" font-weight="800" fill="#D97706">β線 (高速電子)</text>
        <line x1="125" y1="64" x2="285" y2="64" stroke="#D97706" stroke-width="3"/><circle cx="285" cy="64" r="4" fill="#D97706"/>

        <text x="18" y="96" font-size="10.5" font-weight="800" fill="#7C3AED">γ線 (電磁波)</text>
        <line x1="125" y1="92" x2="394" y2="92" stroke="#7C3AED" stroke-width="2.5" stroke-dasharray="6,3"/><circle cx="394" cy="92" r="4" fill="#7C3AED"/>

        <text x="18" y="124" font-size="10.5" font-weight="800" fill="#059669">中性子線 (電荷0)</text>
        <line x1="125" y1="120" x2="498" y2="120" stroke="#059669" stroke-width="2.5"/><circle cx="498" cy="120" r="4" fill="#059669"/>
      </svg>`
    },

    ph_nucleosynthesis: {
      title: "🌟 図解：宇宙の元素合成ストーリー（鉄の壁・s過程 vs r過程）",
      caption: "核融合は最も安定な鉄（⁵⁶Fe）で止まります。鉄より重い金・ウランは電荷を持たない中性子を捕獲する s過程（赤色巨星）と r過程（中性子星合体）で作られます。",
      svg: `<svg viewBox="0 0 560 142" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <g font-weight="800">
          <rect x="12" y="26" width="114" height="62" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
          <text x="69" y="48" text-anchor="middle" font-size="10.5" fill="#1E40AF">① ビッグバン</text>
          <text x="69" y="66" text-anchor="middle" font-size="9.5" fill="#334155">H, He, 微量Li</text>
          <text x="69" y="80" text-anchor="middle" font-size="8.5" fill="#64748B">(開始3分間)</text>
          <text x="136" y="61" text-anchor="middle" font-size="14" fill="#64748B">→</text>

          <rect x="146" y="26" width="136" height="62" rx="8" fill="#FFF7ED" stroke="#EA580C" stroke-width="2"/>
          <text x="214" y="48" text-anchor="middle" font-size="10.5" fill="#9A3412">② 恒星内部の核融合</text>
          <text x="214" y="66" text-anchor="middle" font-size="9.5" fill="#334155">C(ホイル状態)→O→…→Fe</text>
          <text x="214" y="80" text-anchor="middle" font-size="8.5" fill="#C2410C">★鉄(⁵⁶Fe)が最も安定で停止</text>
          <text x="292" y="61" text-anchor="middle" font-size="14" fill="#64748B">→</text>

          <rect x="302" y="16" width="246" height="36" rx="7" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>
          <text x="425" y="38" text-anchor="middle" font-size="10" fill="#065F46">③ s過程(slow): 赤色巨星でゆっくり中性子捕獲</text>

          <rect x="302" y="62" width="246" height="36" rx="7" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
          <text x="425" y="84" text-anchor="middle" font-size="10" fill="#92400E">④ r過程(rapid): 中性子星合体で金(Au)・ウラン生成!</text>
        </g>
        <text x="280" y="124" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">※ 質量数 A=5, 8 の壁はヘリウム3個が共鳴する「ホイル状態」で突破し炭素(¹²C)が誕生！</text>
      </svg>`
    },

    ph_quantum_crypto: {
      title: "🔐 図解：量子暗号（QKD）vs 耐量子計算機暗号（PQC）の違い",
      caption: "ショアのアルゴリズムによるRSA解読に備える2つのアプローチ。物理法則で盗聴検知するのが量子暗号、数学的困難性で現行PCでも動くのが耐量子暗号です。",
      svg: `<svg viewBox="0 0 560 148" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- QKD -->
        <rect x="16" y="18" width="254" height="114" rx="10" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
        <text x="143" y="38" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1E40AF">📡 量子暗号（QKD / BB84）</text>
        <text x="143" y="60" text-anchor="middle" font-size="10" font-weight="700" fill="#1E3A8A">根拠：物理法則（観測すると状態が変化）</text>
        <text x="143" y="80" text-anchor="middle" font-size="10" fill="#334155">・盗聴者が光子を見ると必ず痕跡が残る</text>
        <text x="143" y="98" text-anchor="middle" font-size="10" fill="#334155">・原理的に安全な鍵配送が可能</text>
        <text x="143" y="118" text-anchor="middle" font-size="9.5" font-weight="800" fill="#DC2626">課題：専用の光ファイバ・単一光子装置が必要</text>
        <!-- PQC -->
        <rect x="290" y="18" width="254" height="114" rx="10" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
        <text x="417" y="38" text-anchor="middle" font-size="11.5" font-weight="900" fill="#065F46">💻 耐量子計算機暗号（PQC）</text>
        <text x="417" y="60" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">根拠：数学的困難性（格子問題など）</text>
        <text x="417" y="80" text-anchor="middle" font-size="10" fill="#334155">・量子コンピュータでも高速に解けない</text>
        <text x="417" y="98" text-anchor="middle" font-size="10" fill="#334155">・現行のスマホ／PC／HTTPSへ導入可能</text>
        <text x="417" y="118" text-anchor="middle" font-size="9.5" font-weight="800" fill="#059669">強み：ソフト更新だけで既存ネットに移行可</text>
      </svg>`
    },

    /* -------------------- 5. BoSC SEMINAR REFERENCE (3 diagrams) -------------------- */
    bosc_kh_eigen: {
      title: "🌐 図解：BoSC 境界閉曲面・固有周波数回避 ＆ 空間エイリアシング上限",
      caption: "境界上だけでなく内部にもマイクを置くことで閉領域の固有周波数問題を回避。80chフラーレン（d≈8cm）では f_max = c/(2d) ≈ 2.1 kHz が空間サンプリング上限です。",
      svg: `<svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: BoSC boundary + internal mic -->
        <text x="145" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">BoSC 境界閉曲面と固有周波数対策</text>
        <circle cx="145" cy="82" r="52" fill="none" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4,3"/>
        <circle cx="145" cy="82" r="32" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.2"/>
        <!-- Boundary mics -->
        <circle cx="145" cy="50" r="3.5" fill="#2563EB"/><circle cx="177" cy="82" r="3.5" fill="#2563EB"/>
        <circle cx="145" cy="114" r="3.5" fill="#2563EB"/><circle cx="113" cy="82" r="3.5" fill="#2563EB"/>
        <!-- Internal mic -->
        <circle cx="145" cy="82" r="5" fill="#DC2626"/>
        <text x="145" y="74" text-anchor="middle" font-size="8.5" font-weight="900" fill="#DC2626">内部点</text>
        <text x="145" y="144" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1E40AF">境界マイク＋内部点で固有モード発散を回避</text>
        <!-- Right: Spatial Aliasing -->
        <text x="415" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">空間サンプリング定理（d &lt; λ/2）</text>
        <path d="M 310,76 Q 345,36 380,76 T 450,76 T 520,76" fill="none" stroke="#0D9488" stroke-width="2.8"/>
        <circle cx="345" cy="56" r="5" fill="#0F2C59"/><circle cx="415" cy="96" r="5" fill="#0F2C59"/>
        <line x1="345" y1="112" x2="415" y2="112" stroke="#D97706" stroke-width="2.5"/>
        <text x="380" y="107" text-anchor="middle" font-size="10.5" font-weight="800" fill="#B45309">間隔 d ≈ 8 cm</text>
        <text x="415" y="138" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1D4ED8">f_max = 343 / (2×0.08) ≈ 2.1 kHz</text>
      </svg>`
    },

    bosc_delay_reg: {
      title: "⏱ 図解：前方シフトによる因果律確保 ＆ 正則化(βI)トレードオフ",
      caption: "理想逆フィルタの非因果成分（t < 0）をモデリング遅延で t ≧ 0 側へシフトすることでリアルタイム計算が可能になります。",
      svg: `<svg viewBox="0 0 560 145" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: Forward Shift Causality -->
        <text x="145" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">前方シフト（非因果 → 因果的フィルタ）</text>
        <line x1="25" y1="102" x2="275" y2="102" stroke="#64748B" stroke-width="1.5"/>
        <line x1="115" y1="30" x2="115" y2="108" stroke="#DC2626" stroke-width="2" stroke-dasharray="4,3"/>
        <text x="115" y="122" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626">t = 0（現在）</text>
        <!-- Non-causal lobe -->
        <path d="M 75,102 Q 115,34 155,102" fill="#FEE2E2" fill-opacity="0.7" stroke="#DC2626" stroke-width="2"/>
        <!-- Shifted causal lobe -->
        <path d="M 135,102 Q 185,34 235,102" fill="#DBEAFE" fill-opacity="0.75" stroke="#2563EB" stroke-width="2.5"/>
        <text x="150" y="54" font-size="10.5" font-weight="900" fill="#1D4ED8">遅延シフト →</text>
        <text x="195" y="136" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1E40AF">t ≧ 0 に収まりリアルタイム実行OK!</text>
        <!-- Right: Regularization tradeoff -->
        <text x="425" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="#0F2C59">Tikhonov正則化 (GᴴG + βI)⁻¹Gᴴ</text>
        <rect x="305" y="34" width="240" height="86" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
        <text x="425" y="56" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626">β が小さすぎ → 逆行列が発散・ノイズ増幅</text>
        <text x="425" y="80" text-anchor="middle" font-size="10.5" font-weight="900" fill="#059669">★ 最適な β → 安定性と高精度再現を両立</text>
        <text x="425" y="104" text-anchor="middle" font-size="10" font-weight="800" fill="#D97706">β が大きすぎ → 再現精度が鈍化</text>
      </svg>`
    },

    bosc_nullspace: {
      title: "🛡️ 図解：2015年フィードバック課題 vs 2026年 Null Space法（16.3 dB抑圧）",
      caption: "96chスピーカの空間自由度を活かし、壁面1.45 m 離れた楽音マイク位置への回り込みがゼロとなる零空間（Null Space）へ逆システムを直交射影します。",
      svg: `<svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif">
        <!-- Left: 2015 problem -->
        <rect x="14" y="18" width="250" height="118" rx="10" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="1.8"/>
        <text x="139" y="38" text-anchor="middle" font-size="11" font-weight="900" fill="#B91C1C">従来 [2015]：音響フィードバック課題</text>
        <rect x="30" y="54" width="70" height="32" rx="6" fill="#475569"/><text x="65" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFF">96chスピーカ</text>
        <rect x="178" y="54" width="72" height="32" rx="6" fill="#FFFFFF" stroke="#DC2626" stroke-width="1.8"/><text x="214" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#991B1B">楽音マイク</text>
        <path d="M 102,65 Q 140,42 176,65" fill="none" stroke="#DC2626" stroke-width="2.5"/>
        <text x="140" y="50" text-anchor="middle" font-size="9" font-weight="900" fill="#DC2626">回り込み大!</text>
        <text x="139" y="106" text-anchor="middle" font-size="9.5" fill="#7F1D1D">近接マイク必須／4 kHz帯誤差が残る</text>
        <text x="139" y="122" text-anchor="middle" font-size="9" fill="#991B1B">（自然な生演奏の妨げ）</text>
        <!-- Right: 2026 Null Space -->
        <rect x="290" y="18" width="256" height="118" rx="10" fill="#ECFDF5" stroke="#34D399" stroke-width="2"/>
        <text x="418" y="38" text-anchor="middle" font-size="11" font-weight="900" fill="#065F46">2026年論文：Null Space法（零空間射影）</text>
        <rect x="306" y="54" width="78" height="32" rx="6" fill="#059669"/><text x="345" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFF">96ch + Null射影</text>
        <rect x="454" y="54" width="78" height="32" rx="6" fill="#FFFFFF" stroke="#059669" stroke-width="2"/><text x="493" y="74" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065F46">壁面1.45mマイク</text>
        <line x1="386" y1="70" x2="452" y2="70" stroke="#059669" stroke-width="2" stroke-dasharray="4,4"/>
        <text x="419" y="64" text-anchor="middle" font-size="9.5" font-weight="900" fill="#047857">音圧 ≈ 0!</text>
        <text x="418" y="106" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065F46">★ 計算負荷を増やさず 16.3 dB 抑圧</text>
        <text x="418" y="122" text-anchor="middle" font-size="9" fill="#047857">自由な生演奏 × 高精度3D音場再現を両立</text>
      </svg>`
    }
  };

  /* =====================================================================
     Exact Question ID -> Diagram Key Mapping + Tag Fallback Rules
     ===================================================================== */
  const ID_MAP = {
    // Data Mining
    "dm-02": "dm_pareto_ppm", "dm-03": "dm_pareto_ppm",
    "dm-04": "dm_control_3sigma", "dm-16": "dm_control_3sigma",
    "dm-05": "dm_boxplot_iqr", "dm-ex02": "dm_boxplot_iqr",
    "dm-08": "dm_distance_metrics", "dm-38": "dm_distance_metrics", "dm-39": "dm_distance_metrics",
    "dm-23": "dm_errors_overfit", "dm-33": "dm_errors_overfit", "dm-ex05": "dm_errors_overfit", "dm-ex10": "dm_errors_overfit",
    "dm-31": "dm_ensemble_som", "dm-40": "dm_ensemble_som", "dm-41": "dm_ensemble_som", "dm-42": "dm_ensemble_som", "dm-ex12": "dm_ensemble_som",
    "dm-34": "dm_svm_margin", "dm-35": "dm_svm_margin", "dm-36": "dm_svm_margin",
    "dm-ex08": "dm_confusion_cv", "dm-ex09": "dm_confusion_cv",

    // Database Engineering
    "norm-1": "db_norm_fd", "norm-2": "db_norm_fd", "norm-3": "db_norm_fd", "norm-4": "db_norm_fd", "norm-5": "db_norm_fd", "norm-6": "db_norm_fd",
    "hnf-1": "db_norm_fd", "hnf-2": "db_norm_fd", "hnf-3": "db_norm_fd", "hnf-4": "db_norm_fd", "hnf-5": "db_norm_fd",
    "ex-01": "db_norm_fd", "ex-02": "db_norm_fd", "ex-03": "db_norm_fd",
    "er-1": "db_er_m2m", "er-2": "db_er_m2m", "er-3": "db_er_m2m", "er-4": "db_er_m2m", "er-5": "db_er_m2m", "er-6": "db_er_m2m",
    "ex-04": "db_btree_like",
    "ex-06": "db_join_venn",
    "tx-2": "db_lock_deadlock", "tx-3": "db_lock_deadlock", "tx-4": "db_lock_deadlock", "tx-5": "db_lock_deadlock", "tx-6": "db_lock_deadlock", "ex-07": "db_lock_deadlock",
    "tx-7": "db_wal_recovery", "tx-8": "db_wal_recovery", "tx-9": "db_wal_recovery", "tx-10": "db_wal_recovery", "ex-08": "db_wal_recovery", "ex-09": "db_wal_recovery",

    // Applied Acoustics
    "ac-01": "ac_reverb_rc", "ac-02": "ac_reverb_rc", "ac-03": "ac_reverb_rc", "ac-04": "ac_reverb_rc", "ac-19": "ac_reverb_rc", "ac-ex02": "ac_reverb_rc",
    "ac-06": "ac_absorber_tl", "ac-ex03": "ac_absorber_tl", "ac-ex04": "ac_absorber_tl",
    "ac-10": "ac_hall_echo", "ac-11": "ac_hall_echo", "ac-12": "ac_hall_echo", "ac-ex05": "ac_hall_echo", "ac-ex06": "ac_hall_echo",
    "ac-22": "ac_cone_dynamic", "ac-23": "ac_cone_dynamic", "ac-24": "ac_cone_dynamic", "ac-25": "ac_cone_dynamic", "ac-26": "ac_cone_dynamic", "ac-ex09": "ac_cone_dynamic",
    "ac-29": "ac_binaural_pipeline", "ac-30": "ac_binaural_pipeline", "ac-31": "ac_binaural_pipeline", "ac-32": "ac_binaural_pipeline", "ac-ex08": "ac_binaural_pipeline", "ac-ex10": "ac_binaural_pipeline",

    // Physics & Frontier Tech
    "mc1": "ph_double_slit_tunnel", "mc2": "ph_double_slit_tunnel", "ph-ex01": "ph_double_slit_tunnel", "ph-ex02": "ph_double_slit_tunnel", "ph-ex03": "ph_double_slit_tunnel",
    "ph-ex04": "ph_pn_led",
    "mc3": "ph_radiation_shield", "mc4": "ph_radiation_shield", "ph-ex05": "ph_radiation_shield", "ph-ex06": "ph_radiation_shield", "ph-ex07": "ph_radiation_shield",
    "ph-ex08": "ph_nucleosynthesis",
    "mc5": "ph_quantum_crypto", "mc6": "ph_quantum_crypto", "ph-ex09": "ph_quantum_crypto", "ph-ex10": "ph_quantum_crypto",

    // BoSC
    "bosc-ex01": "bosc_kh_eigen", "bosc-ex02": "bosc_kh_eigen", "bosc-ex03": "bosc_kh_eigen",
    "bosc-ex04": "bosc_delay_reg", "bosc-ex05": "bosc_delay_reg",
    "bosc-ex06": "bosc_nullspace", "bosc-ex07": "bosc_nullspace", "bosc-ex08": "bosc_nullspace"
  };

  function resolveDiagramKey(subject, itemId, tagOrPrompt) {
    if (itemId && ID_MAP[String(itemId)]) return ID_MAP[String(itemId)];
    const txt = String(tagOrPrompt || "");
    if (subject === "dm") {
      if (/箱ひげ|IQR|外れ値/.test(txt)) return "dm_boxplot_iqr";
      if (/パレート|PPM/.test(txt)) return "dm_pareto_ppm";
      if (/3シグマ|管理図|中心極限定理/.test(txt)) return "dm_control_3sigma";
      if (/距離|コサイン/.test(txt)) return "dm_distance_metrics";
      if (/SVM|マージン|サポートベクトル/.test(txt)) return "dm_svm_margin";
      if (/混同行列|交差検証/.test(txt)) return "dm_confusion_cv";
      if (/過誤|過学習|エルボー/.test(txt)) return "dm_errors_overfit";
      if (/バギング|ブースティング|SOM|ランダムフォレスト/.test(txt)) return "dm_ensemble_som";
    } else if (subject === "db") {
      if (/正規形|BCNF|閉包|従属/.test(txt)) return "db_norm_fd";
      if (/ER図|ループ|多対多/.test(txt)) return "db_er_m2m";
      if (/インデックス|B\+木/.test(txt)) return "db_btree_like";
      if (/JOIN|結合/.test(txt)) return "db_join_venn";
      if (/ロック|デッドロック|分離レベル/.test(txt)) return "db_lock_deadlock";
      if (/WAL|障害回復|チェックポイント|2相コミット/.test(txt)) return "db_wal_recovery";
    } else if (subject === "ac") {
      if (/残響|臨界距離|Sabine|Eyring/.test(txt)) return "ac_reverb_rc";
      if (/吸音|質量則|コインシデンス|透過損失/.test(txt)) return "ac_absorber_tl";
      if (/フラッター|フォーカシング|ホール|ハース/.test(txt)) return "ac_hall_echo";
      if (/コーン|ITD|ILD|動的キュー|HRTF/.test(txt)) return "ac_cone_dynamic";
      if (/合成式|ヘッドホン補正|クロストーク|畳み込み/.test(txt)) return "ac_binaural_pipeline";
    } else if (subject === "ph") {
      if (/トンネル|二重スリット|ド・ブロイ|核力|原子/.test(txt)) return "ph_double_slit_tunnel";
      if (/LED|pn接合|空乏層|半導体/.test(txt)) return "ph_pn_led";
      if (/放射線|遮蔽|ミューオン|半減期|年代測定/.test(txt)) return "ph_radiation_shield";
      if (/元素合成|s過程|r過程|ホイル|鉄/.test(txt)) return "ph_nucleosynthesis";
      if (/量子暗号|耐量子|ショア|グローバー|ニュートリノ/.test(txt)) return "ph_quantum_crypto";
    } else if (subject === "bosc") {
      if (/積分|固有周波数|エイリアシング|フラーレン/.test(txt)) return "bosc_kh_eigen";
      if (/遅延|前方シフト|正則化/.test(txt)) return "bosc_delay_reg";
      if (/Null Space|フィードバック|系譜/.test(txt)) return "bosc_nullspace";
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getDiagramHtml(subject, itemId, tagOrPrompt) {
    ensureStyles();
    const key = resolveDiagramKey(subject, itemId, tagOrPrompt);
    if (!key || !DIAGRAMS[key]) return "";
    const d = DIAGRAMS[key];
    return `
      <figure class="mld-fig" data-mld-key="${escapeHtml(key)}">
        <div class="mld-fig-head">
          <span>${escapeHtml(d.title)}</span>
          <span style="font-size:0.66rem;opacity:0.78;white-space:nowrap;flex-shrink:0;">イメージ図解</span>
        </div>
        <div class="mld-svg-box">${d.svg}</div>
        <figcaption class="mld-cap">${escapeHtml(d.caption)}</figcaption>
      </figure>
    `;
  }

  global.ManalabDiagrams = {
    DIAGRAMS,
    ID_MAP,
    resolveDiagramKey,
    getDiagramHtml
  };
})(window);
