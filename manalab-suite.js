(function (global) {
  "use strict";

  const STYLE_ID = "manalab-suite-styles";
  const TIMER_SESSION_KEY = "manalab_focus_timer_state_v1";

  function getRootPrefix() {
    try {
      const scripts = document.querySelectorAll("script[src]");
      for (const s of scripts) {
        const src = s.getAttribute("src") || "";
        if (src.includes("manalab-suite.js") || src.includes("manalab-core.js")) {
          if (src.startsWith("../")) return "../";
          return "./";
        }
      }
      const p = window.location.pathname;
      if (/\/(bosc-portal|db-quest|db-rpg-quest|dm-quiz|acoustics-exam|physics-10-11|card-quiz)\//.test(p)) {
        return "../";
      }
    } catch (e) {}
    return "./";
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      /* ===== MANALAB SUITE SCOPED STYLES (.mls-*) ===== */
      .mls-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 95000;
        background: rgba(5, 11, 28, 0.68);
        backdrop-filter: blur(5px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Yu Gothic", -apple-system, sans-serif;
      }
      .mls-modal-backdrop.open { display: flex; }
      .mls-modal {
        background: #FFFFFF;
        color: #0F172A;
        width: 100%;
        max-width: 760px;
        max-height: 88vh;
        border-radius: 16px;
        border: 1px solid #CBD5E1;
        box-shadow: 0 24px 60px rgba(7, 15, 36, 0.35);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: mlsPop 0.18s ease-out;
      }
      [data-manalab-theme="dark"] .mls-modal {
        background: #0F172A;
        color: #F1F5F9;
        border-color: #334155;
      }
      @keyframes mlsPop {
        from { opacity: 0; transform: translateY(10px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .mls-modal-head {
        background: linear-gradient(135deg, #0A1E3D 0%, #0F2C59 60%, #1D4ED8 100%);
        color: #FFFFFF;
        padding: 16px 20px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-shrink: 0;
      }
      .mls-modal-title {
        margin: 0;
        font-size: 1.08rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .mls-modal-sub {
        margin: 3px 0 0;
        font-size: 0.76rem;
        color: #CBD5E1;
      }
      .mls-close-btn {
        border: 1px solid rgba(255,255,255,0.28);
        background: rgba(255,255,255,0.12);
        color: #FFFFFF;
        width: 32px;
        height: 32px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 0.95rem;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .mls-close-btn:hover { background: rgba(255,255,255,0.24); }
      .mls-modal-body {
        padding: 18px 20px;
        overflow-y: auto;
        flex: 1;
        line-height: 1.6;
      }

      /* What's New */
      .mls-wn-filters {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 16px;
      }
      .mls-wn-chip {
        border: 1px solid #CBD5E1;
        background: #F8FAFC;
        color: #334155;
        font-size: 0.74rem;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
        cursor: pointer;
        font-family: inherit;
      }
      .mls-wn-chip.active {
        background: #0F2C59;
        border-color: #0F2C59;
        color: #FFFFFF;
      }
      [data-manalab-theme="dark"] .mls-wn-chip {
        background: #1E293B;
        border-color: #475569;
        color: #CBD5E1;
      }
      [data-manalab-theme="dark"] .mls-wn-chip.active {
        background: #2563EB;
        border-color: #60A5FA;
        color: #FFFFFF;
      }
      .mls-release {
        border: 1px solid #E2E8F0;
        border-radius: 12px;
        padding: 15px 16px;
        margin-bottom: 14px;
        background: #F8FAFC;
      }
      [data-manalab-theme="dark"] .mls-release {
        background: #1E293B;
        border-color: #334155;
      }
      .mls-release-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 6px;
      }
      .mls-ver-pill {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.76rem;
        font-weight: 800;
        padding: 2px 9px;
        border-radius: 999px;
        background: #0F2C59;
        color: #FFFFFF;
      }
      .mls-badge-major {
        background: linear-gradient(135deg, #2563EB, #7C3AED);
      }
      .mls-release-date {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.74rem;
        color: #64748B;
      }
      [data-manalab-theme="dark"] .mls-release-date { color: #94A3B8; }
      .mls-release-title {
        margin: 4px 0 6px;
        font-size: 0.98rem;
        font-weight: 800;
        color: #0F2C59;
      }
      [data-manalab-theme="dark"] .mls-release-title { color: #93C5FD; }
      .mls-release-summary {
        margin: 0 0 12px;
        font-size: 0.82rem;
        color: #475569;
      }
      [data-manalab-theme="dark"] .mls-release-summary { color: #CBD5E1; }
      .mls-hl-list {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .mls-hl-item {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-left: 3.5px solid #2563EB;
        border-radius: 9px;
        padding: 10px 12px;
      }
      [data-manalab-theme="dark"] .mls-hl-item {
        background: #0F172A;
        border-color: #334155;
        border-left-color: #38BDF8;
      }
      .mls-hl-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-bottom: 4px;
      }
      .mls-hl-cat {
        font-size: 0.68rem;
        font-weight: 800;
        padding: 2px 7px;
        border-radius: 5px;
        background: #EFF6FF;
        color: #1D4ED8;
        border: 1px solid #BFDBFE;
      }
      [data-manalab-theme="dark"] .mls-hl-cat {
        background: rgba(37,99,235,0.22);
        color: #93C5FD;
        border-color: rgba(147,197,253,0.4);
      }
      .mls-hl-title {
        font-size: 0.86rem;
        font-weight: 800;
      }
      .mls-hl-desc {
        margin: 0;
        font-size: 0.8rem;
        color: #475569;
      }
      [data-manalab-theme="dark"] .mls-hl-desc { color: #CBD5E1; }
      .mls-hl-how {
        margin-top: 6px;
        padding: 5px 8px;
        border-radius: 6px;
        background: #F0FDF4;
        border: 1px solid #BBF7D0;
        font-size: 0.74rem;
        color: #166534;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      [data-manalab-theme="dark"] .mls-hl-how {
        background: rgba(5,150,105,0.16);
        border-color: rgba(52,211,153,0.35);
        color: #A7F3D0;
      }
      .mls-try-link {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 6px;
        background: #0F2C59;
        color: #FFFFFF !important;
        font-size: 0.72rem;
        font-weight: 700;
        text-decoration: none;
        white-space: nowrap;
      }
      .mls-try-link:hover { background: #2563EB; }

      /* Command Palette */
      .mls-cmd-modal {
        max-width: 620px;
      }
      .mls-cmd-input-wrap {
        padding: 12px 16px;
        border-bottom: 1px solid #E2E8F0;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      [data-manalab-theme="dark"] .mls-cmd-input-wrap { border-color: #334155; }
      .mls-cmd-input {
        width: 100%;
        border: none;
        outline: none;
        font-size: 0.96rem;
        font-family: inherit;
        background: transparent;
        color: inherit;
      }
      .mls-cmd-list {
        max-height: 400px;
        overflow-y: auto;
        padding: 8px;
      }
      .mls-cmd-item {
        width: 100%;
        border: none;
        background: transparent;
        color: inherit;
        text-align: left;
        padding: 9px 12px;
        border-radius: 9px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        font-family: inherit;
      }
      .mls-cmd-item:hover, .mls-cmd-item.active {
        background: #EFF6FF;
        color: #0F2C59;
      }
      [data-manalab-theme="dark"] .mls-cmd-item:hover,
      [data-manalab-theme="dark"] .mls-cmd-item.active {
        background: #1E293B;
        color: #93C5FD;
      }
      .mls-cmd-cat {
        font-size: 0.68rem;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: #E2E8F0;
        color: #475569;
        white-space: nowrap;
      }
      [data-manalab-theme="dark"] .mls-cmd-cat {
        background: #334155;
        color: #CBD5E1;
      }

      /* Floating Focus / Pomodoro Timer */
      .mls-timer-dock {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 88000;
        pointer-events: none;
        font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", -apple-system, sans-serif;
      }
      .mls-timer-pill {
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 13px;
        border-radius: 999px;
        background: linear-gradient(135deg, #0A1E3D, #0F2C59);
        color: #F8FAFC;
        border: 1.5px solid rgba(147, 197, 253, 0.45);
        box-shadow: 0 8px 24px rgba(10, 30, 61, 0.32);
        cursor: pointer;
        font-size: 0.78rem;
        font-weight: 800;
        font-family: inherit;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .mls-timer-pill:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(10, 30, 61, 0.42); }
      .mls-timer-pill.running {
        border-color: #34D399;
        background: linear-gradient(135deg, #064E3B, #0F2C59);
      }
      .mls-timer-mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        letter-spacing: 0.04em;
      }
      .mls-timer-panel {
        display: none;
        width: 288px;
        background: #FFFFFF;
        color: #0F172A;
        border: 1px solid #CBD5E1;
        border-radius: 14px;
        box-shadow: 0 18px 46px rgba(10, 30, 61, 0.28);
        overflow: hidden;
        margin-bottom: 8px;
      }
      .mls-timer-panel.open { display: block; pointer-events: auto; animation: mlsPop 0.16s ease-out; }
      [data-manalab-theme="dark"] .mls-timer-panel {
        background: #0F172A;
        color: #F1F5F9;
        border-color: #334155;
      }
      .mls-timer-phead {
        background: linear-gradient(135deg, #0A1E3D, #1E4079);
        color: #FFFFFF;
        padding: 10px 13px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.8rem;
        font-weight: 800;
      }
      .mls-timer-pbody { padding: 13px; text-align: center; }
      .mls-timer-big {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 2.15rem;
        font-weight: 900;
        color: #0F2C59;
        line-height: 1.15;
        margin: 4px 0 8px;
      }
      [data-manalab-theme="dark"] .mls-timer-big { color: #38BDF8; }
      .mls-timer-presets {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
        margin-bottom: 10px;
      }
      .mls-tp-btn {
        border: 1px solid #CBD5E1;
        background: #F8FAFC;
        color: #334155;
        border-radius: 7px;
        padding: 5px 4px;
        font-size: 0.7rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
      }
      .mls-tp-btn.active { background: #EFF6FF; border-color: #2563EB; color: #1D4ED8; }
      [data-manalab-theme="dark"] .mls-tp-btn { background: #1E293B; border-color: #475569; color: #CBD5E1; }
      .mls-timer-ctrls {
        display: flex;
        gap: 6px;
        justify-content: center;
        margin-bottom: 9px;
      }
      .mls-t-btn {
        border: none;
        border-radius: 8px;
        padding: 7px 12px;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
        font-family: inherit;
      }
      .mls-t-btn.primary { background: #2563EB; color: #FFFFFF; flex: 1; }
      .mls-t-btn.secondary { background: #E2E8F0; color: #334155; }
      .mls-t-btn.success { background: #059669; color: #FFFFFF; }
      [data-manalab-theme="dark"] .mls-t-btn.secondary { background: #334155; color: #E2E8F0; }
      .mls-timer-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 0.72rem;
        color: #64748B;
        border-top: 1px dashed #E2E8F0;
        padding-top: 8px;
        margin-top: 4px;
      }
      [data-manalab-theme="dark"] .mls-timer-foot { border-color: #334155; color: #94A3B8; }

      /* Toast Stack */
      .mls-toast-stack {
        position: fixed;
        top: 56px;
        right: 16px;
        z-index: 98000;
        display: flex;
        flex-direction: column;
        gap: 8px;
        pointer-events: none;
      }
      .mls-toast {
        background: #0F172A;
        color: #F8FAFC;
        border: 1px solid rgba(147, 197, 253, 0.45);
        border-left: 4px solid #38BDF8;
        padding: 9px 14px;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: 700;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.25);
        max-width: 340px;
        animation: mlsPop 0.18s ease-out;
        font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", -apple-system, sans-serif;
      }
      .mls-toast.success { border-left-color: #10B981; }
      .mls-toast.warn { border-left-color: #F59E0B; }

      /* Active-Recall Quiz Toolkit (Inline) */
      .mls-ar-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 12px;
        margin: 10px 0 12px;
        border-radius: 10px;
        background: #F8FAFC;
        border: 1px solid #CBD5E1;
        font-size: 0.76rem;
      }
      .mls-ar-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      .mls-ar-label {
        font-weight: 800;
        color: #475569;
        margin-right: 2px;
      }
      .mls-conf-btn {
        border: 1.5px solid #CBD5E1;
        background: #FFFFFF;
        color: #334155;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
        transition: all 0.12s ease;
      }
      .mls-conf-btn:hover { border-color: #2563EB; }
      .mls-conf-btn.active[data-conf="high"] { background: #ECFDF5; border-color: #059669; color: #065F46; }
      .mls-conf-btn.active[data-conf="mid"] { background: #EFF6FF; border-color: #2563EB; color: #1E40AF; }
      .mls-conf-btn.active[data-conf="low"] { background: #FFFBEB; border-color: #D97706; color: #92400E; }
      .mls-util-btn {
        border: 1px solid #CBD5E1;
        background: #FFFFFF;
        color: #0F2C59;
        padding: 4px 10px;
        border-radius: 7px;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
      }
      .mls-util-btn:hover { background: #EFF6FF; border-color: #93C5FD; color: #1D4ED8; }
      .mls-util-btn.starred { background: #FEF3C7; border-color: #F59E0B; color: #92400E; }
      .mls-util-btn:disabled { opacity: 0.45; cursor: not-allowed; }
      .mls-hint-drawer {
        margin: 0 0 12px;
        padding: 10px 13px;
        border-radius: 10px;
        background: #FFFBEB;
        border: 1px solid #FDE68A;
        color: #92400E;
        font-size: 0.81rem;
        line-height: 1.55;
      }
      .mls-post-box {
        margin-top: 12px;
        padding: 12px 14px;
        border-radius: 10px;
        background: #F8FAFC;
        border: 1px solid #CBD5E1;
      }
      .mls-srs-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
        font-size: 0.77rem;
      }
      .mls-srs-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 999px;
        font-weight: 800;
        background: #EFF6FF;
        color: #1D4ED8;
        border: 1px solid #BFDBFE;
      }
      .mls-srs-pill.alert-lucky { background: #FEF3C7; color: #92400E; border-color: #FCD34D; }
      .mls-srs-pill.alert-overconf { background: #FEF2F2; color: #B91C1C; border-color: #FCA5A5; }
      .mls-srs-pill.alert-master { background: #ECFDF5; color: #047857; border-color: #6EE7B7; }
      .mls-err-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        margin-bottom: 8px;
      }
      .mls-err-chip {
        border: 1px solid #CBD5E1;
        background: #FFFFFF;
        color: #475569;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 0.71rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
      }
      .mls-err-chip.active {
        background: #FEF2F2;
        border-color: #EF4444;
        color: #B91C1C;
      }
      .mls-memo-row {
        display: flex;
        gap: 6px;
        align-items: stretch;
      }
      .mls-memo-input {
        flex: 1;
        border: 1.5px solid #CBD5E1;
        border-radius: 8px;
        padding: 7px 10px;
        font-size: 0.8rem;
        font-family: inherit;
        color: #0F172A;
        background: #FFFFFF;
        resize: vertical;
        min-height: 38px;
      }
      .mls-memo-input:focus { outline: none; border-color: #2563EB; }
      .mls-memo-save {
        border: none;
        border-radius: 8px;
        background: #0F2C59;
        color: #FFFFFF;
        font-weight: 800;
        font-size: 0.76rem;
        padding: 0 12px;
        cursor: pointer;
        font-family: inherit;
        white-space: nowrap;
      }
      .mls-memo-save:hover { background: #2563EB; }

      [data-manalab-theme="dark"] .mls-ar-bar,
      [data-manalab-theme="dark"] .mls-post-box {
        background: #1E293B;
        border-color: #334155;
        color: #E2E8F0;
      }
      [data-manalab-theme="dark"] .mls-ar-label { color: #CBD5E1; }
      [data-manalab-theme="dark"] .mls-conf-btn,
      [data-manalab-theme="dark"] .mls-util-btn,
      [data-manalab-theme="dark"] .mls-err-chip {
        background: #0F172A;
        border-color: #475569;
        color: #E2E8F0;
      }
      [data-manalab-theme="dark"] .mls-memo-input {
        background: #0F172A;
        border-color: #475569;
        color: #F1F5F9;
      }
      .mls-nav-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 6px;
        border: 1px solid rgba(255, 255, 255, 0.22);
        background: rgba(255, 255, 255, 0.08);
        color: #E2E8F0;
        font-family: inherit;
        font-size: 0.72rem;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
      }
      .mls-nav-pill:hover { background: rgba(255, 255, 255, 0.2); color: #FFFFFF; }
      .mls-nav-pill.wn {
        background: linear-gradient(135deg, rgba(37, 99, 235, 0.45), rgba(124, 58, 237, 0.45));
        border-color: rgba(196, 181, 253, 0.55);
        color: #FFFFFF;
      }
      /* Ensure compact topbar fit across all sub-pages */
      .hub-topbar-inner { max-width: 1340px !important; padding-left: 14px !important; padding-right: 14px !important; }
      .hub-nav-links { gap: 3px !important; }
      .hub-nav-link { padding: 4px 7px !important; font-size: 0.73rem !important; }

      /* Unread pulse dot */
      .mls-new-dot {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #F43F5E;
        box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.7);
        animation: mlsPulse 1.8s infinite;
      }
      @keyframes mlsPulse {
        0% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0.75); }
        70% { box-shadow: 0 0 0 7px rgba(244, 63, 94, 0); }
        100% { box-shadow: 0 0 0 0 rgba(244, 63, 94, 0); }
      }
      @media print {
        .mls-timer-dock, .mls-toast-stack, .mls-modal-backdrop, .mls-mobile-nav, .mls-sheet-backdrop, .mls-mobile-top-actions { display: none !important; }
      }

      /* ===== MOBILE-FIRST SHELL & SMARTPHONE ERGONOMICS (<= 768px) ===== */
      .mls-mobile-nav {
        display: none;
      }
      .mls-mobile-top-actions {
        display: none;
      }
      .mls-sheet-backdrop {
        position: fixed;
        inset: 0;
        z-index: 96000;
        background: rgba(5, 11, 28, 0.62);
        backdrop-filter: blur(4px);
        display: none;
        align-items: flex-end;
        justify-content: center;
        font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", -apple-system, sans-serif;
      }
      .mls-sheet-backdrop.open { display: flex; }
      .mls-sheet {
        width: 100%;
        max-width: 560px;
        max-height: 82dvh;
        background: #FFFFFF;
        color: #0F172A;
        border-radius: 20px 20px 0 0;
        padding: 10px 16px calc(20px + env(safe-area-inset-bottom, 0px));
        box-shadow: 0 -14px 40px rgba(7, 15, 36, 0.28);
        overflow-y: auto;
        animation: mlsSlideUp 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      [data-manalab-theme="dark"] .mls-sheet {
        background: #0F172A;
        color: #F1F5F9;
        border-top: 1px solid #334155;
      }
      @keyframes mlsSlideUp {
        from { transform: translateY(36px); opacity: 0.4; }
        to { transform: translateY(0); opacity: 1; }
      }
      .mls-sheet-handle {
        width: 40px;
        height: 4px;
        border-radius: 999px;
        background: #CBD5E1;
        margin: 2px auto 12px;
      }
      [data-manalab-theme="dark"] .mls-sheet-handle { background: #475569; }
      .mls-sheet-title {
        margin: 0 0 12px;
        font-size: 0.96rem;
        font-weight: 900;
        color: #0F2C59;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      [data-manalab-theme="dark"] .mls-sheet-title { color: #93C5FD; }
      .mls-sheet-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .mls-sheet-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        min-height: 48px;
        padding: 10px 13px;
        border-radius: 12px;
        border: 1px solid #E2E8F0;
        background: #F8FAFC;
        color: #0F172A;
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 800;
        text-align: left;
        text-decoration: none;
        cursor: pointer;
      }
      .mls-sheet-row:active { transform: scale(0.985); background: #EFF6FF; }
      [data-manalab-theme="dark"] .mls-sheet-row {
        background: #1E293B;
        border-color: #334155;
        color: #F1F5F9;
      }
      .mls-sheet-sub {
        display: block;
        font-size: 0.72rem;
        font-weight: 600;
        color: #64748B;
        margin-top: 1px;
      }
      [data-manalab-theme="dark"] .mls-sheet-sub { color: #94A3B8; }

      @media (max-width: 768px) {
        html, body {
          max-width: 100% !important;
          overflow-x: clip !important;
        }
        body {
          padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;
          -webkit-tap-highlight-color: rgba(37, 99, 235, 0.14);
        }
        /* Prevent iOS Safari auto-zoom on input focus */
        input[type="text"], input[type="search"], input[type="number"], input[type="date"], select, textarea {
          font-size: 16px !important;
        }
        /* Clean slim mobile topbar (bottom tab bar handles navigation) */
        .hub-nav-links,
        nav[aria-label="MANALABナビゲーション"] .flex.items-center.gap-1 {
          display: none !important;
        }
        .mls-mobile-top-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-left: auto;
        }
        .mls-mtop-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 5px 10px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.26);
          background: rgba(255, 255, 255, 0.12);
          color: #FFFFFF;
          font-size: 0.75rem;
          font-weight: 800;
          font-family: inherit;
          cursor: pointer;
          white-space: nowrap;
        }
        /* Bottom Tab Bar (Native App Feel) */
        .mls-mobile-nav {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 90000;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-top: 1px solid #CBD5E1;
          padding: 5px 4px calc(6px + env(safe-area-inset-bottom, 0px));
          box-shadow: 0 -4px 18px rgba(10, 30, 61, 0.08);
          font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", -apple-system, sans-serif;
        }
        [data-manalab-theme="dark"] .mls-mobile-nav {
          background: rgba(15, 23, 42, 0.96);
          border-top-color: #334155;
        }
        .mls-mnav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          min-height: 46px;
          border: none;
          background: transparent;
          color: #475569;
          text-decoration: none;
          font-family: inherit;
          font-size: 0.65rem;
          font-weight: 800;
          cursor: pointer;
          position: relative;
          border-radius: 10px;
          padding: 3px 2px;
        }
        [data-manalab-theme="dark"] .mls-mnav-item { color: #94A3B8; }
        .mls-mnav-item.active {
          color: #1D4ED8;
          background: #EFF6FF;
        }
        [data-manalab-theme="dark"] .mls-mnav-item.active {
          color: #60A5FA;
          background: rgba(37, 99, 235, 0.2);
        }
        .mls-mnav-ico {
          font-size: 1.15rem;
          line-height: 1.1;
        }
        .mls-mnav-dot {
          position: absolute;
          top: 4px;
          right: calc(50% - 14px);
        }
        /* Hide floating timer pill on mobile (integrated into Bottom Tab Bar) */
        .mls-timer-pill { display: none !important; }
        .mls-timer-dock {
          left: 12px;
          right: 12px;
          bottom: calc(68px + env(safe-area-inset-bottom, 0px));
        }
        .mls-timer-panel {
          width: 100%;
          max-width: 360px;
          margin: 0 auto;
        }
        /* Comfortable Mobile Modals */
        .mls-modal-backdrop {
          padding: 10px;
          align-items: flex-end;
        }
        .mls-modal {
          max-height: 90dvh;
          border-radius: 18px 18px 12px 12px;
        }
        .mls-modal-body { padding: 14px 15px; }
        /* Touch-friendly Active-Recall Bar & Quiz Buttons */
        .mls-ar-bar {
          padding: 10px;
          gap: 8px;
        }
        .mls-ar-group {
          width: 100%;
          justify-content: space-between;
        }
        .mls-conf-btn, .mls-util-btn {
          min-height: 36px;
          padding: 6px 10px;
          font-size: 0.76rem;
          flex: 1;
          text-align: center;
          justify-content: center;
        }
        .mls-memo-row { flex-direction: column; }
        .mls-memo-save { min-height: 40px; padding: 8px 12px; }
        .choice-btn, .ac-choice-btn, .mc-btn {
          min-height: 48px !important;
          padding: 12px 13px !important;
          font-size: 0.92rem !important;
        }
        .action-btn-group {
          width: 100%;
        }
        .action-btn-group .btn,
        .fb-footer .btn {
          width: 100%;
          justify-content: center;
          min-height: 44px;
        }
        .toast-mobile-safe, .mls-toast-stack {
          top: 52px;
          right: 10px;
          left: 10px;
          align-items: center;
        }
        .mls-toast { max-width: 100%; width: 100%; text-align: center; }
        /* Safe responsive tables, code blocks, SVGs, and step arrows */
        .step-arrow { display: none !important; }
        .reward-title {
          max-width: calc(100vw - 32px) !important;
          font-size: clamp(1.3rem, 6vw, 2.1rem) !important;
          letter-spacing: 0.04em !important;
        }
        svg { max-width: 100%; }
        pre { max-width: 100%; overflow-x: auto; }
      }

      /* ===== GLOBAL UNIFIED DARK MODE ENGINE (ALL 8 PAGES, v2.10.0) ===== */
      html[data-manalab-theme="dark"] {
        color-scheme: dark;
        --bg-page: #0B1120 !important;
        --bg-surface: #111827 !important;
        --bg-subtle: #1E293B !important;
        --text-primary: #F1F5F9 !important;
        --text-secondary: #CBD5E1 !important;
        --text-muted: #94A3B8 !important;
        --border-color: #1F2937 !important;
        --border-strong: #334155 !important;
        --blue-soft: rgba(37, 99, 235, 0.2) !important;
        --blue-border: rgba(96, 165, 250, 0.42) !important;
        --green-soft: rgba(5, 150, 105, 0.2) !important;
        --green-border: rgba(52, 211, 153, 0.42) !important;
        --red-soft: rgba(220, 38, 38, 0.2) !important;
        --red-border: rgba(248, 113, 113, 0.42) !important;
        --amber-soft: rgba(217, 119, 6, 0.2) !important;
        --amber-border: rgba(251, 191, 36, 0.42) !important;
        --teal-soft: rgba(13, 148, 136, 0.2) !important;
        --teal-border: rgba(45, 212, 191, 0.42) !important;
        --teal-main: #2DD4BF !important;
        --violet-soft: rgba(124, 58, 237, 0.22) !important;
        --violet-border: rgba(167, 139, 250, 0.45) !important;
        --violet-main: #C4B5FD !important;
        --indigo-soft: rgba(79, 70, 229, 0.22) !important;
        --indigo-border: rgba(129, 140, 248, 0.45) !important;
        --indigo-main: #A5B4FC !important;
        --accent-soft: rgba(234, 88, 12, 0.2) !important;
        --accent-border: rgba(251, 146, 60, 0.42) !important;
        --accent-main: #FB923C !important;
        --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.32) !important;
        --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.45) !important;
        --shadow-lg: 0 14px 36px rgba(0, 0, 0, 0.56) !important;
      }
      [data-manalab-theme="dark"] body {
        background-color: #0B1120 !important;
        color: #F1F5F9 !important;
      }
      /* Primary dark card surfaces */
      [data-manalab-theme="dark"] .step-bar,
      [data-manalab-theme="dark"] .step-nav-bar,
      [data-manalab-theme="dark"] .sub-nav,
      [data-manalab-theme="dark"] .breadcrumb-bar,
      [data-manalab-theme="dark"] .filter-bar,
      [data-manalab-theme="dark"] .filter-toolbar,
      [data-manalab-theme="dark"] .controls-bar,
      [data-manalab-theme="dark"] .tab-bar,
      [data-manalab-theme="dark"] .mode-bar,
      [data-manalab-theme="dark"] .toc-card,
      [data-manalab-theme="dark"] .section-card,
      [data-manalab-theme="dark"] .content-card,
      [data-manalab-theme="dark"] .paper-card,
      [data-manalab-theme="dark"] .timeline-card.highlight,
      [data-manalab-theme="dark"] .bosc-tool-card,
      [data-manalab-theme="dark"] .qa-card,
      [data-manalab-theme="dark"] .quiz-card,
      [data-manalab-theme="dark"] .quiz-setup-card,
      [data-manalab-theme="dark"] .quiz-stage-card,
      [data-manalab-theme="dark"] .question-card,
      [data-manalab-theme="dark"] .lecture-card,
      [data-manalab-theme="dark"] .lecture-banner,
      [data-manalab-theme="dark"] .lecture-cta-box,
      [data-manalab-theme="dark"] .unit-card,
      [data-manalab-theme="dark"] .stat-card,
      [data-manalab-theme="dark"] .summary-card,
      [data-manalab-theme="dark"] .sim-card,
      [data-manalab-theme="dark"] .lab-card,
      [data-manalab-theme="dark"] .formula-card,
      [data-manalab-theme="dark"] .ref-card,
      [data-manalab-theme="dark"] .card-box,
      [data-manalab-theme="dark"] .dex-card,
      [data-manalab-theme="dark"] .result-card,
      [data-manalab-theme="dark"] .mc-card,
      [data-manalab-theme="dark"] .sub-problem,
      [data-manalab-theme="dark"] .compare-card,
      [data-manalab-theme="dark"] .speed-hud,
      [data-manalab-theme="dark"] .ac-lab-card,
      [data-manalab-theme="dark"] .dm-lab-card,
      [data-manalab-theme="dark"] .ph-lab-card,
      [data-manalab-theme="dark"] .portal-card {
        background: #111827 !important;
        background-color: #111827 !important;
        border-color: #1F2937 !important;
        color: #F1F5F9 !important;
      }
      [data-manalab-theme="dark"] .ac-lab-card h3,
      [data-manalab-theme="dark"] .dm-lab-card h3,
      [data-manalab-theme="dark"] .ph-lab-card h3,
      [data-manalab-theme="dark"] .ac-lab-note,
      [data-manalab-theme="dark"] #acSimInsight,
      [data-manalab-theme="dark"] .ac-lab-card p,
      [data-manalab-theme="dark"] .dm-lab-card p,
      [data-manalab-theme="dark"] .ph-lab-card p {
        color: #E2E8F0 !important;
      }
      [data-manalab-theme="dark"] .toc-link.active {
        color: #93C5FD !important;
      }
      [data-manalab-theme="dark"] .q-progress-track {
        background: #1E293B !important;
      }
      /* Subtle inset boxes, lecture topics, question prompt boxes, formulas, feedback */
      [data-manalab-theme="dark"] .card-footer,
      [data-manalab-theme="dark"] .shortcut-panel,
      [data-manalab-theme="dark"] .lecture-topic,
      [data-manalab-theme="dark"] .q-box,
      [data-manalab-theme="dark"] .q-prompt-box,
      [data-manalab-theme="dark"] .q-extra-box,
      [data-manalab-theme="dark"] .question-stem,
      [data-manalab-theme="dark"] .stem-box,
      [data-manalab-theme="dark"] .formula-box,
      [data-manalab-theme="dark"] .formula-pill,
      [data-manalab-theme="dark"] .ref-formula,
      [data-manalab-theme="dark"] .math-block,
      [data-manalab-theme="dark"] .hint-box,
      [data-manalab-theme="dark"] .mc-hint,
      [data-manalab-theme="dark"] .explain-box,
      [data-manalab-theme="dark"] .explanation-box,
      [data-manalab-theme="dark"] .feedback-box,
      [data-manalab-theme="dark"] .feedback-panel,
      [data-manalab-theme="dark"] .wrong-reason-box,
      [data-manalab-theme="dark"] .wrong-detail-item,
      [data-manalab-theme="dark"] .wrong-why,
      [data-manalab-theme="dark"] .grade-summary,
      [data-manalab-theme="dark"] .callout,
      [data-manalab-theme="dark"] .note-box,
      [data-manalab-theme="dark"] .summary-box,
      [data-manalab-theme="dark"] .diagram-box,
      [data-manalab-theme="dark"] .svg-wrap,
      [data-manalab-theme="dark"] .qa-answer,
      [data-manalab-theme="dark"] .model-essay,
      [data-manalab-theme="dark"] .essay-model,
      [data-manalab-theme="dark"] .essay-prompt-box,
      [data-manalab-theme="dark"] .compare-col.mine,
      [data-manalab-theme="dark"] .compare-col.model,
      [data-manalab-theme="dark"] .rubric-item,
      [data-manalab-theme="dark"] .bosc-flash-box,
      [data-manalab-theme="dark"] .dm-metric-pill,
      [data-manalab-theme="dark"] .ph-metric-pill,
      [data-manalab-theme="dark"] .ac-metric-box,
      [data-manalab-theme="dark"] .browse-item,
      [data-manalab-theme="dark"] .toggle-group,
      [data-manalab-theme="dark"] .cloze-box {
        background: #1E293B !important;
        background-color: #1E293B !important;
        border-color: #334155 !important;
        color: #E2E8F0 !important;
      }
      [data-manalab-theme="dark"] .feedback-panel.correct,
      [data-manalab-theme="dark"] .rubric-item.checked,
      [data-manalab-theme="dark"] .acc-item.checked,
      [data-manalab-theme="dark"] .grade-summary.perfect {
        background: rgba(5, 150, 105, 0.2) !important;
        border-color: rgba(52, 211, 153, 0.5) !important;
        color: #D1FAE5 !important;
      }
      [data-manalab-theme="dark"] .feedback-panel.wrong {
        background: rgba(220, 38, 38, 0.18) !important;
        border-color: rgba(248, 113, 113, 0.5) !important;
        color: #FEE2E2 !important;
      }
      /* Neutral buttons, step tabs, mode buttons, redsheet toggles, and choice buttons */
      [data-manalab-theme="dark"] .step-btn:not(.active),
      [data-manalab-theme="dark"] .step-tab:not(.active),
      [data-manalab-theme="dark"] .tab-btn:not(.active),
      [data-manalab-theme="dark"] .essay-tab-btn:not(.active),
      [data-manalab-theme="dark"] .filter-btn:not(.active),
      [data-manalab-theme="dark"] .filter-pill:not(.active),
      [data-manalab-theme="dark"] .type-pill:not(.active),
      [data-manalab-theme="dark"] .mode-btn:not(.active),
      [data-manalab-theme="dark"] .redsheet-btn:not(.active),
      [data-manalab-theme="dark"] .toc-link:not(.active),
      [data-manalab-theme="dark"] .btn-secondary,
      [data-manalab-theme="dark"] .btn-outline,
      [data-manalab-theme="dark"] .btn-ghost,
      [data-manalab-theme="dark"] .bosc-btn:not(.primary),
      [data-manalab-theme="dark"] .preset-btn,
      [data-manalab-theme="dark"] .ac-preset-btn,
      [data-manalab-theme="dark"] .ph-preset-btn,
      [data-manalab-theme="dark"] .lec-tab:not(.active),
      [data-manalab-theme="dark"] .choice-btn:not(.correct):not(.wrong):not(.is-correct):not(.is-wrong),
      [data-manalab-theme="dark"] .mc-btn:not(.correct):not(.wrong) {
        background: #1E293B !important;
        background-color: #1E293B !important;
        border-color: #334155 !important;
        color: #E2E8F0 !important;
      }
      [data-manalab-theme="dark"] .mode-btn.active,
      [data-manalab-theme="dark"] .essay-tab-btn.active {
        background: rgba(225, 29, 72, 0.22) !important;
        border-color: #FB7185 !important;
        color: #FFF1F2 !important;
      }
      [data-manalab-theme="dark"] .choice-num {
        background: #0F172A !important;
        border-color: #475569 !important;
        color: #E2E8F0 !important;
      }
      [data-manalab-theme="dark"] .choice-btn:not(.correct):not(.wrong):not(.is-correct):not(.is-wrong):hover:not(:disabled),
      [data-manalab-theme="dark"] .mc-btn:not(.correct):not(.wrong):hover:not(:disabled),
      [data-manalab-theme="dark"] .step-btn:not(.active):hover,
      [data-manalab-theme="dark"] .step-tab:not(.active):hover,
      [data-manalab-theme="dark"] .mode-btn:not(.active):hover,
      [data-manalab-theme="dark"] .tab-btn:not(.active):hover,
      [data-manalab-theme="dark"] .ac-preset-btn:hover,
      [data-manalab-theme="dark"] .ph-preset-btn:hover,
      [data-manalab-theme="dark"] .toc-link:not(.active):hover {
        background: #273449 !important;
        background-color: #273449 !important;
        border-color: #60A5FA !important;
        color: #FFFFFF !important;
      }
      [data-manalab-theme="dark"] .choice-btn.correct,
      [data-manalab-theme="dark"] .mc-btn.correct {
        background: rgba(5, 150, 105, 0.25) !important;
        border-color: #34D399 !important;
        color: #A7F3D0 !important;
      }
      [data-manalab-theme="dark"] .choice-btn.wrong,
      [data-manalab-theme="dark"] .mc-btn.wrong {
        background: rgba(220, 38, 38, 0.25) !important;
        border-color: #F87171 !important;
        color: #FECACA !important;
      }
      /* Headings, labels, and accent values that previously used dark light-mode tokens */
      [data-manalab-theme="dark"] .section-title,
      [data-manalab-theme="dark"] .section-head h2,
      [data-manalab-theme="dark"] .card-title,
      [data-manalab-theme="dark"] .unit-title,
      [data-manalab-theme="dark"] .topic-title,
      [data-manalab-theme="dark"] .sub-problem-title,
      [data-manalab-theme="dark"] .lecture-banner h2,
      [data-manalab-theme="dark"] .lecture-head h3,
      [data-manalab-theme="dark"] .quiz-mode-label,
      [data-manalab-theme="dark"] .ref-term,
      [data-manalab-theme="dark"] .rubric-title,
      [data-manalab-theme="dark"] .intro-banner h2,
      [data-manalab-theme="dark"] .tl-title,
      [data-manalab-theme="dark"] .spec-head h4,
      [data-manalab-theme="dark"] .acc-q,
      [data-manalab-theme="dark"] .glossary-term,
      [data-manalab-theme="dark"] .side-title,
      [data-manalab-theme="dark"] .mode-btn strong,
      [data-manalab-theme="dark"] .custom-builder summary,
      [data-manalab-theme="dark"] .callout-label,
      [data-manalab-theme="dark"] .breadcrumb-inner .current {
        color: #F1F5F9 !important;
      }
      [data-manalab-theme="dark"] .kpi-val,
      [data-manalab-theme="dark"] .kpi-value,
      [data-manalab-theme="dark"] .info-tile-val,
      [data-manalab-theme="dark"] .result-score-big,
      [data-manalab-theme="dark"] .grade-score-big,
      [data-manalab-theme="dark"] .ac-metric-box strong,
      [data-manalab-theme="dark"] .ref-formula,
      [data-manalab-theme="dark"] .formula-pill,
      [data-manalab-theme="dark"] .math-block,
      [data-manalab-theme="dark"] .math-inline,
      [data-manalab-theme="dark"] .q-code {
        color: #93C5FD !important;
      }
      [data-manalab-theme="dark"] .callout.violet,
      [data-manalab-theme="dark"] .score-pill,
      [data-manalab-theme="dark"] .tag-pill,
      [data-manalab-theme="dark"] .tl-badge,
      [data-manalab-theme="dark"] .ref-tag {
        color: #E2E8F0 !important;
      }
      /* Inputs, selects, textareas */
      [data-manalab-theme="dark"] input[type="text"],
      [data-manalab-theme="dark"] input[type="search"],
      [data-manalab-theme="dark"] input[type="number"],
      [data-manalab-theme="dark"] input[type="date"],
      [data-manalab-theme="dark"] input[type="password"],
      [data-manalab-theme="dark"] select,
      [data-manalab-theme="dark"] textarea {
        background-color: #0F172A !important;
        border-color: #334155 !important;
        color: #F1F5F9 !important;
      }
      [data-manalab-theme="dark"] input::placeholder,
      [data-manalab-theme="dark"] textarea::placeholder {
        color: #64748B !important;
      }
      /* Tables */
      [data-manalab-theme="dark"] table th {
        background-color: #1E293B !important;
        color: #E2E8F0 !important;
        border-color: #334155 !important;
      }
      [data-manalab-theme="dark"] table td {
        border-color: #1F2937 !important;
        color: #CBD5E1 !important;
      }
      [data-manalab-theme="dark"] table tbody tr:nth-child(even) {
        background-color: rgba(30, 41, 59, 0.45);
      }
      /* Red-sheet key terms in dark mode */
      [data-manalab-theme="dark"] .key-term:not(.redsheet-hidden):not(.redsheet-revealed):not(.revealed) {
        background: rgba(239, 68, 68, 0.22) !important;
        color: #FCA5A5 !important;
        border-bottom-color: #F87171 !important;
      }
      [data-manalab-theme="dark"] .key-term.redsheet-revealed,
      [data-manalab-theme="dark"] body.redsheet-on .key-term.revealed,
      [data-manalab-theme="dark"] body.ac-redsheet .ref-formula.revealed,
      [data-manalab-theme="dark"] body.redsheet-on .dex-name.revealed {
        background: rgba(16, 185, 129, 0.24) !important;
        color: #6EE7B7 !important;
        border-bottom-color: #34D399 !important;
      }
      /* Preserve light readability inside SVG technical diagrams with dark strokes */
      [data-manalab-theme="dark"] .diagram-box svg,
      [data-manalab-theme="dark"] .svg-box svg,
      [data-manalab-theme="dark"] .svg-figure svg,
      [data-manalab-theme="dark"] .svg-diagram,
      [data-manalab-theme="dark"] .fig-svg {
        background: #F8FAFC;
        border-radius: 10px;
      }
      [data-manalab-theme="dark"] .breadcrumb-bar a,
      [data-manalab-theme="dark"] .breadcrumb-bar span {
        color: #CBD5E1;
      }
      [data-manalab-theme="dark"] .site-footer {
        background: #020617 !important;
        border-top-color: #1E293B !important;
      }

      /* ===== UNIFIED EXAM RESULT & ALL-QUESTION EXPLANATION ACCORDION (v3.0.0) ===== */
      .mls-res-shell {
        display: flex;
        flex-direction: column;
        gap: 18px;
        text-align: left;
        font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", -apple-system, sans-serif;
      }
      .mls-res-top-grid {
        display: grid;
        grid-template-columns: 1.45fr 1fr;
        gap: 14px;
        align-items: stretch;
      }
      @media (max-width: 820px) {
        .mls-res-top-grid { grid-template-columns: 1fr; }
      }
      .mls-res-card {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 14px;
        padding: 18px 20px;
        box-shadow: 0 3px 12px rgba(15, 44, 89, 0.06);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .mls-res-head-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .mls-res-title {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 900;
        color: #0F2C59;
      }
      .mls-res-score-row {
        display: flex;
        align-items: baseline;
        gap: 12px;
        flex-wrap: wrap;
      }
      .mls-res-score-big {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: clamp(1.85rem, 4vw, 2.55rem);
        font-weight: 900;
        color: #0F172A;
        line-height: 1.1;
      }
      .mls-res-pct-pill {
        display: inline-flex;
        align-items: center;
        padding: 4px 11px;
        border-radius: 999px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.86rem;
        font-weight: 900;
        background: #EFF6FF;
        color: #1D4ED8;
        border: 1px solid #BFDBFE;
      }
      .mls-res-pct-pill.perfect { background: #ECFDF5; color: #047857; border-color: #6EE7B7; }
      .mls-res-pct-pill.low { background: #FEF2F2; color: #B91C1C; border-color: #FECACA; }
      .mls-res-bar {
        height: 8px;
        border-radius: 999px;
        background: #E2E8F0;
        overflow: hidden;
      }
      .mls-res-bar-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #2563EB, #059669);
        transition: width 0.45s ease;
      }
      .mls-res-msg {
        margin: 0;
        font-size: 0.85rem;
        color: #475569;
        line-height: 1.6;
      }
      .mls-res-meta-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .mls-res-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 800;
        border: 1px solid #E2E8F0;
        background: #F8FAFC;
        color: #334155;
      }
      .mls-res-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: auto;
        padding-top: 6px;
      }
      .mls-res-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 9px 14px;
        border-radius: 9px;
        border: 1.5px solid #CBD5E1;
        background: #FFFFFF;
        color: #0F172A;
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 800;
        cursor: pointer;
        text-decoration: none;
      }
      .mls-res-btn:hover { border-color: #2563EB; background: #EFF6FF; color: #1D4ED8; }
      .mls-res-btn.primary {
        background: linear-gradient(135deg, #0F2C59, #2563EB);
        border-color: transparent;
        color: #FFFFFF;
      }
      .mls-res-btn.primary:hover { filter: brightness(1.08); color: #FFFFFF; }
      .mls-res-btn.danger {
        background: #FEF2F2;
        border-color: #FCA5A5;
        color: #B91C1C;
      }
      .mls-res-btn.danger:hover { background: #FEE2E2; }
      .mls-res-rank-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .mls-res-rank-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border-radius: 9px;
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
        font-size: 0.78rem;
      }
      .mls-res-rank-row.is-current {
        background: #EFF6FF;
        border-color: #93C5FD;
      }
      .mls-res-review-sec {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 14px;
        padding: 18px 20px;
        box-shadow: 0 3px 12px rgba(15, 44, 89, 0.05);
      }
      .mls-res-review-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 12px;
        padding-bottom: 10px;
        border-bottom: 1px solid #E2E8F0;
      }
      .mls-res-controls {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .mls-res-filter-lbl {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.82rem;
        font-weight: 800;
        color: #334155;
        cursor: pointer;
        user-select: none;
      }
      .mls-res-mini-btn {
        padding: 4px 10px;
        border-radius: 7px;
        border: 1px solid #CBD5E1;
        background: #F8FAFC;
        color: #334155;
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 700;
        cursor: pointer;
      }
      .mls-res-mini-btn:hover { border-color: #2563EB; color: #1D4ED8; }
      .mls-res-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .mls-res-item {
        border: 1px solid #E2E8F0;
        border-radius: 11px;
        background: #FFFFFF;
        overflow: hidden;
        transition: border-color 0.15s ease;
      }
      .mls-res-item.ok { border-left: 4px solid #059669; }
      .mls-res-item.ng { border-left: 4px solid #DC2626; }
      .mls-res-item > summary {
        list-style: none;
        cursor: pointer;
        padding: 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .mls-res-item > summary::-webkit-details-marker { display: none; }
      .mls-res-sum-top {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .mls-res-chev {
        display: inline-block;
        font-size: 0.72rem;
        color: #64748B;
        transition: transform 0.15s ease;
      }
      .mls-res-item[open] .mls-res-chev { transform: rotate(90deg); }
      .mls-res-status {
        font-size: 0.75rem;
        font-weight: 900;
        padding: 2px 8px;
        border-radius: 999px;
      }
      .mls-res-status.ok { background: #ECFDF5; color: #047857; border: 1px solid #A7F3D0; }
      .mls-res-status.ng { background: #FEF2F2; color: #B91C1C; border: 1px solid #FECACA; }
      .mls-res-tag {
        font-size: 0.71rem;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 6px;
        background: #F1F5F9;
        color: #475569;
      }
      .mls-res-prompt {
        font-size: 0.88rem;
        font-weight: 700;
        color: #0F172A;
        line-height: 1.55;
        white-space: pre-line;
      }
      .mls-res-detail {
        padding: 12px 14px 14px;
        border-top: 1px dashed #E2E8F0;
        background: #F8FAFC;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .mls-res-ans-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      @media (max-width: 640px) {
        .mls-res-ans-grid { grid-template-columns: 1fr; }
        .mls-res-card, .mls-res-review-sec { padding: 14px; }
        .mls-res-btn { width: 100%; }
      }
      .mls-res-ans-box {
        padding: 9px 11px;
        border-radius: 9px;
        font-size: 0.82rem;
        line-height: 1.5;
        white-space: pre-line;
      }
      .mls-res-ans-box.yours-ok { background: #ECFDF5; border: 1px solid #A7F3D0; color: #065F46; }
      .mls-res-ans-box.yours-ng { background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; }
      .mls-res-ans-box.correct { background: #ECFDF5; border: 1px solid #6EE7B7; color: #065F46; }
      .mls-res-ans-lbl {
        display: block;
        font-size: 0.72rem;
        font-weight: 900;
        margin-bottom: 3px;
      }
      .mls-res-why-wrong {
        padding: 10px 12px;
        border-radius: 9px;
        background: #FFFBEB;
        border: 1px solid #FDE68A;
        color: #92400E;
        font-size: 0.82rem;
        line-height: 1.6;
        white-space: pre-line;
      }
      .mls-res-explain {
        padding: 11px 13px;
        border-radius: 9px;
        background: #FFFFFF;
        border: 1px solid #BFDBFE;
        border-left: 3.5px solid #2563EB;
        color: #1E293B;
        font-size: 0.84rem;
        line-height: 1.7;
        white-space: pre-line;
      }
      .mls-res-kp {
        padding: 8px 11px;
        border-radius: 8px;
        background: #EFF6FF;
        border: 1px solid #BFDBFE;
        color: #1E3A8A;
        font-size: 0.79rem;
        font-weight: 700;
        line-height: 1.55;
      }
      /* Dark Mode for Unified Exam Result */
      [data-manalab-theme="dark"] .mls-res-card,
      [data-manalab-theme="dark"] .mls-res-review-sec,
      [data-manalab-theme="dark"] .mls-res-item {
        background: #111827 !important;
        border-color: #1F2937 !important;
        color: #F1F5F9 !important;
      }
      [data-manalab-theme="dark"] .mls-res-title,
      [data-manalab-theme="dark"] .mls-res-score-big,
      [data-manalab-theme="dark"] .mls-res-prompt { color: #F8FAFC !important; }
      [data-manalab-theme="dark"] .mls-res-msg,
      [data-manalab-theme="dark"] .mls-res-filter-lbl { color: #CBD5E1 !important; }
      [data-manalab-theme="dark"] .mls-res-bar { background: #1E293B !important; }
      [data-manalab-theme="dark"] .mls-res-pill,
      [data-manalab-theme="dark"] .mls-res-tag,
      [data-manalab-theme="dark"] .mls-res-mini-btn,
      [data-manalab-theme="dark"] .mls-res-rank-row,
      [data-manalab-theme="dark"] .mls-res-btn:not(.primary):not(.danger) {
        background: #1E293B !important;
        border-color: #334155 !important;
        color: #E2E8F0 !important;
      }
      [data-manalab-theme="dark"] .mls-res-rank-row.is-current {
        background: rgba(37, 99, 235, 0.22) !important;
        border-color: #60A5FA !important;
      }
      [data-manalab-theme="dark"] .mls-res-btn.danger {
        background: rgba(220, 38, 38, 0.2) !important;
        border-color: rgba(248, 113, 113, 0.5) !important;
        color: #FECACA !important;
      }
      [data-manalab-theme="dark"] .mls-res-detail {
        background: #0F172A !important;
        border-top-color: #334155 !important;
      }
      [data-manalab-theme="dark"] .mls-res-review-head { border-bottom-color: #1F2937 !important; }
      [data-manalab-theme="dark"] .mls-res-ans-box.yours-ok,
      [data-manalab-theme="dark"] .mls-res-ans-box.correct {
        background: rgba(5, 150, 105, 0.2) !important;
        border-color: rgba(52, 211, 153, 0.45) !important;
        color: #A7F3D0 !important;
      }
      [data-manalab-theme="dark"] .mls-res-ans-box.yours-ng {
        background: rgba(220, 38, 38, 0.2) !important;
        border-color: rgba(248, 113, 113, 0.45) !important;
        color: #FECACA !important;
      }
      [data-manalab-theme="dark"] .mls-res-why-wrong {
        background: rgba(217, 119, 6, 0.18) !important;
        border-color: rgba(251, 191, 36, 0.45) !important;
        color: #FDE68A !important;
      }
      [data-manalab-theme="dark"] .mls-res-explain {
        background: #1E293B !important;
        border-color: #334155 !important;
        border-left-color: #60A5FA !important;
        color: #E2E8F0 !important;
      }
      [data-manalab-theme="dark"] .mls-res-kp {
        background: rgba(37, 99, 235, 0.18) !important;
        border-color: rgba(96, 165, 250, 0.4) !important;
        color: #BFDBFE !important;
      }

      /* ===== GLOBAL CHOICE TAP ERGONOMICS & RESUME BANNER (v3.2.1) ===== */
      .choice-btn, .ac-choice-btn, .mc-btn {
        width: 100%;
        position: relative;
        touch-action: manipulation;
        -webkit-tap-highlight-color: rgba(37, 99, 235, 0.14);
      }
      .choice-btn > span:last-child,
      .ac-choice-btn > span:last-child,
      .mc-btn > span:last-child {
        flex: 1;
        min-width: 0;
        text-align: left;
      }
      @media (hover: none) {
        .choice-btn:hover, .ac-choice-btn:hover, .mc-btn:hover {
          transform: none !important;
        }
      }
      .mls-resume-banner {
        background: linear-gradient(135deg, #EFF6FF 0%, #F0FDFA 100%);
        border: 2px solid #3B82F6;
        border-radius: 14px;
        padding: 14px 18px;
        margin-bottom: 18px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        box-shadow: 0 4px 14px rgba(37, 99, 235, 0.12);
      }
      [data-manalab-theme="dark"] .mls-resume-banner {
        background: linear-gradient(135deg, rgba(30, 58, 138, 0.35), rgba(13, 148, 136, 0.22)) !important;
        border-color: #60A5FA !important;
        color: #F1F5F9 !important;
      }
      .mls-resume-title {
        font-size: 0.92rem;
        font-weight: 900;
        color: #1E3A8A;
      }
      [data-manalab-theme="dark"] .mls-resume-title { color: #93C5FD !important; }
      .mls-resume-sub {
        font-size: 0.78rem;
        color: #475569;
        margin-top: 2px;
      }
      [data-manalab-theme="dark"] .mls-resume-sub { color: #CBD5E1 !important; }
      .mls-resume-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
    `;
    document.head.appendChild(style);
  }

  /* =====================================================================
     1. Toast Notification
     ===================================================================== */
  function toast(message, type) {
    ensureStyles();
    let stack = document.getElementById("mlsToastStack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "mlsToastStack";
      stack.className = "mls-toast-stack";
      document.body.appendChild(stack);
    }
    const el = document.createElement("div");
    el.className = `mls-toast ${type || ""}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity 0.25s ease, transform 0.25s ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(-6px)";
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  /* =====================================================================
     2. What's New Modal
     ===================================================================== */
  let activeWnCategory = "ALL";

  function openWhatsNew() {
    ensureStyles();
    if (!global.ManalabChangelog) return;
    let backdrop = document.getElementById("mlsWhatsNewBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "mlsWhatsNewBackdrop";
      backdrop.className = "mls-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", "MANALAB アップデート情報");
      backdrop.innerHTML = `
        <div class="mls-modal">
          <div class="mls-modal-head">
            <div>
              <h2 class="mls-modal-title">✨ MANALAB アップデート情報 <span id="mlsWnVerTag" class="mls-ver-pill mls-badge-major" style="font-size:0.72rem;"></span></h2>
              <p class="mls-modal-sub">学習効果を高める新機能・改善履歴と使い方のガイド</p>
            </div>
            <button type="button" class="mls-close-btn" id="mlsWnCloseBtn" aria-label="閉じる">✕</button>
          </div>
          <div class="mls-modal-body" id="mlsWnBody"></div>
        </div>
      `;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeWhatsNew();
      });
      document.getElementById("mlsWnCloseBtn").addEventListener("click", closeWhatsNew);
    }

    renderWhatsNewBody();
    backdrop.classList.add("open");
    global.ManalabChangelog.markAllSeen();
    refreshUnreadBadges();
  }

  function closeWhatsNew() {
    const b = document.getElementById("mlsWhatsNewBackdrop");
    if (b) b.classList.remove("open");
  }

  function renderWhatsNewBody() {
    const body = document.getElementById("mlsWnBody");
    const verTag = document.getElementById("mlsWnVerTag");
    if (!body || !global.ManalabChangelog) return;

    const releases = global.ManalabChangelog.RELEASES;
    if (verTag) verTag.textContent = `Latest v${global.ManalabChangelog.getLatestVersion()}`;

    const categories = ["ALL"];
    releases.forEach((r) => {
      (r.highlights || []).forEach((h) => {
        if (h.category && !categories.includes(h.category)) categories.push(h.category);
      });
    });

    const root = getRootPrefix();
    const filterHtml = `
      <div class="mls-wn-filters">
        ${categories.map((cat) => `
          <button type="button" class="mls-wn-chip ${activeWnCategory === cat ? "active" : ""}" data-wn-cat="${escapeHtml(cat)}">
            ${cat === "ALL" ? "すべて表示" : escapeHtml(cat)}
          </button>
        `).join("")}
      </div>
    `;

    const releasesHtml = releases.map((r) => {
      const items = (r.highlights || []).filter((h) => activeWnCategory === "ALL" || h.category === activeWnCategory);
      if (items.length === 0) return "";
      return `
        <section class="mls-release">
          <div class="mls-release-head">
            <div style="display:flex; align-items:center; gap:7px;">
              <span class="mls-ver-pill ${r.badge === "MAJOR" ? "mls-badge-major" : ""}">v${escapeHtml(r.version)}</span>
              ${r.badge ? `<span style="font-size:0.68rem; font-weight:800; color:#2563EB;">${escapeHtml(r.badge)}</span>` : ""}
            </div>
            <span class="mls-release-date">📅 ${escapeHtml(r.date)}</span>
          </div>
          <h3 class="mls-release-title">${escapeHtml(r.title)}</h3>
          <p class="mls-release-summary">${escapeHtml(r.summary)}</p>
          <div class="mls-hl-list">
            ${items.map((h) => `
              <article class="mls-hl-item">
                <div class="mls-hl-top">
                  <span class="mls-hl-cat">${escapeHtml(h.category)}</span>
                  <span class="mls-hl-title">${escapeHtml(h.title)}</span>
                </div>
                <p class="mls-hl-desc">${escapeHtml(h.desc)}</p>
                ${(h.howToUse || h.actionHref) ? `
                  <div class="mls-hl-how">
                    <span>💡 <strong>使い方：</strong>${escapeHtml(h.howToUse || "")}</span>
                    ${h.actionHref ? `<a class="mls-try-link" href="${escapeHtml(root + h.actionHref)}">${escapeHtml(h.actionLabel || "試してみる →")}</a>` : ""}
                  </div>
                ` : ""}
              </article>
            `).join("")}
          </div>
        </section>
      `;
    }).join("");

    body.innerHTML = filterHtml + (releasesHtml || `<p style="text-align:center;color:#64748B;">該当するアップデート項目はありません。</p>`);
    body.querySelectorAll("[data-wn-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeWnCategory = btn.getAttribute("data-wn-cat");
        renderWhatsNewBody();
      });
    });
  }

  function refreshUnreadBadges() {
    const unread = global.ManalabChangelog ? global.ManalabChangelog.hasUnread() : false;
    document.querySelectorAll(".mls-whatsnew-dot").forEach((el) => {
      el.style.display = unread ? "inline-block" : "none";
    });
  }

  /* =====================================================================
     3. Global Command Palette (Cmd+K / Ctrl+K)
     ===================================================================== */
  let cmdSelectedIdx = 0;
  let cmdItemsCache = [];

  function buildCommandItems() {
    const root = getRootPrefix();
    const items = [
      { label: "🏠 MANALAB ホームへ戻る", cat: "移動", keywords: "home portal top ホーム", href: root + "index.html" },
      { label: "🧠 復習スタジオ（横断SRS・忘却曲線・印刷まとめ）", cat: "学習科学", keywords: "review studio srs 忘却曲線 分析 印刷", href: root + "review-studio.html" },
      { label: "📱 Anki (.apkg / .csv) スマホ演習エクスポート", cat: "スマホ連携", keywords: "anki apkg csv export iphone android スマホ 書き出し", action: () => openAnkiExport() },
      { label: "🐙 GitHub 連携・クラウド学習同期（Secret Gist / Pages）", cat: "クラウド同期", keywords: "github gist sync pages cloud バックアップ 同期 スマホ", action: () => openGitHubSync() },
      { label: "📲 スマホ接続 ＆ ホーム画面アプリ化ガイド", cat: "スマホ連携", keywords: "mobile smartphone pwa iphone android wifi スマホ 接続", action: () => openMobileGuide() },
      { label: "✨ アップデート情報（What's New）を開く", cat: "ツール", keywords: "update whats new changelog 更新履歴", action: () => openWhatsNew() },
      { label: "⏱ 集中ポモドーロタイマーを開閉", cat: "ツール", keywords: "timer pomodoro focus 集中 タイマー", action: () => toggleTimerPanel(true) },
      { label: "🌓 テーマ切替（ライト ⇔ ダーク）", cat: "設定", keywords: "theme dark light ダークモード テーマ", action: () => toggleTheme() },
      // Subjects & SRS direct launches
      { label: "📖 BoSC 参考文献まとめ（＋発表リハーサル）", cat: "科目", keywords: "bosc ゼミ 発表 1997 2015 2026", href: root + "bosc-portal/index.html" },
      { label: "⚔ データベース工学クエスト（マップ）", cat: "科目", keywords: "db sql 正規化 er図 トランザクション", href: root + "db-quest/index.html?from=portal" },
      { label: "⏰ DB工学：忘却の塔（SRS最適復習）", cat: "SRS復習", keywords: "db srs 復習 忘却", href: root + "db-quest/index.html?from=portal&mode=srs" },
      { label: "📊 データマイニング問題集（全43問・講義）", cat: "科目", keywords: "dm データマイニング pca svm som クラスタ", href: root + "dm-quiz/index.html" },
      { label: "⏰ データマイニング：SRS最適復習モード", cat: "SRS復習", keywords: "dm srs 復習 忘却", href: root + "dm-quiz/index.html?mode=srs" },
      { label: "🌟 データマイニング：エクストラ予想問題（未出題12問）", cat: "EX予想", keywords: "dm extra エクストラ 予想問題 尺度 iqr vif 混同行列", href: root + "dm-quiz/index.html?unit=extra" },
      { label: "🌟 DB工学：エクストラ予想問題（未出題10問）", cat: "EX予想", keywords: "db extra エクストラ 予想問題 5nf インデックス wal 分離レベル", href: root + "db-quest/index.html?from=portal&unit=extra" },
      { label: "🌟 音響工学応用：エクストラ予想問題（未出題10問）", cat: "EX予想", keywords: "acoustics extra エクストラ 予想問題 db 臨界距離 ハース効果", href: root + "acoustics-exam/index.html?unit=extra" },
      { label: "🌟 物理の世界と先端技術：エクストラ予想問題（未出題10問）", cat: "EX予想", keywords: "physics extra エクストラ 予想問題 ドブロイ led ミューオン", href: root + "physics-10-11/index.html#sec-extra" },
      { label: "🌟 BoSC：ゼミ発表 鋭い質問対策エクストラ（8問）", cat: "EX予想", keywords: "bosc extra エクストラ 質問 ゼミ null space", href: root + "bosc-portal/index.html#sec-extra" },
      { label: "🎵 音響工学応用 期末対策（記述・32問・公式）", cat: "科目", keywords: "acoustics 音響 残響 sabine eyring hrtf", href: root + "acoustics-exam/index.html" },
      { label: "⏰ 音響工学応用：SRS最適復習モード", cat: "SRS復習", keywords: "acoustics 音響 srs 復習", href: root + "acoustics-exam/index.html?tab=quiz&mode=srs" },
      { label: "⚛ 物理の世界と先端技術（第10〜12回・シミュレータ）", cat: "科目", keywords: "physics 物理 量子 半減期 ニュートリノ", href: root + "physics-10-11/index.html" },
      { label: "🃏 カード名当てクイズ（341枚図鑑＆大会対策）", cat: "科目", keywords: "card カード クイズ 早押し", href: root + "card-quiz/index.html" },
      { label: "⏰ カード名当て：SRS最適復習モード", cat: "SRS復習", keywords: "card カード srs 復習", href: root + "card-quiz/index.html?step=quiz&mode=srs" }
    ];

    if (global.ManalabCore) {
      const notes = global.ManalabCore.getAllNotes().slice(0, 12);
      notes.forEach((n) => {
        const meta = global.ManalabCore.SUBJECT_META[n.subject];
        items.push({
          label: `📝 [${meta ? meta.short : n.subject}] ${n.title} — ${n.text.slice(0, 32)}`,
          cat: "マイメモ",
          keywords: `${n.title} ${n.text} ${n.unit} note memo メモ`,
          href: root + "review-studio.html#notes"
        });
      });
    }
    return items;
  }

  function openCommandPalette() {
    ensureStyles();
    let backdrop = document.getElementById("mlsCmdBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "mlsCmdBackdrop";
      backdrop.className = "mls-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.innerHTML = `
        <div class="mls-modal mls-cmd-modal">
          <div class="mls-cmd-input-wrap">
            <span style="font-size:1.05rem;">🔍</span>
            <input id="mlsCmdInput" class="mls-cmd-input" type="text" placeholder="科目・SRS復習・メモ・機能をすばやく検索...（↑↓で選択 / Enterで実行）" autocomplete="off" />
            <span style="font-family:ui-monospace,monospace;font-size:0.7rem;color:#94A3B8;border:1px solid #CBD5E1;border-radius:5px;padding:1px 6px;">ESC</span>
          </div>
          <div id="mlsCmdList" class="mls-cmd-list"></div>
        </div>
      `;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeCommandPalette();
      });
      const inp = document.getElementById("mlsCmdInput");
      inp.addEventListener("input", () => {
        cmdSelectedIdx = 0;
        renderCommandList(inp.value);
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          cmdSelectedIdx = Math.min(cmdItemsCache.length - 1, cmdSelectedIdx + 1);
          renderCommandList(inp.value);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          cmdSelectedIdx = Math.max(0, cmdSelectedIdx - 1);
          renderCommandList(inp.value);
        } else if (e.key === "Enter" && cmdItemsCache[cmdSelectedIdx]) {
          e.preventDefault();
          executeCommandItem(cmdItemsCache[cmdSelectedIdx]);
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeCommandPalette();
        }
      });
    }
    const inp = document.getElementById("mlsCmdInput");
    inp.value = "";
    cmdSelectedIdx = 0;
    renderCommandList("");
    backdrop.classList.add("open");
    setTimeout(() => inp.focus(), 20);
  }

  function closeCommandPalette() {
    const b = document.getElementById("mlsCmdBackdrop");
    if (b) b.classList.remove("open");
  }

  function renderCommandList(query) {
    const listEl = document.getElementById("mlsCmdList");
    if (!listEl) return;
    const q = (query || "").trim().normalize("NFKC").toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const all = buildCommandItems();
    cmdItemsCache = all.filter((it) => {
      if (terms.length === 0) return true;
      const hay = `${it.label} ${it.cat} ${it.keywords || ""}`.normalize("NFKC").toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    if (cmdSelectedIdx >= cmdItemsCache.length) cmdSelectedIdx = Math.max(0, cmdItemsCache.length - 1);

    if (cmdItemsCache.length === 0) {
      listEl.innerHTML = `<div style="padding:20px;text-align:center;color:#64748B;font-size:0.84rem;">一致するコマンドやメモが見つかりませんでした</div>`;
      return;
    }

    listEl.innerHTML = cmdItemsCache.map((it, idx) => `
      <button type="button" class="mls-cmd-item ${idx === cmdSelectedIdx ? "active" : ""}" data-cmd-idx="${idx}">
        <span style="font-size:0.84rem;font-weight:700;">${escapeHtml(it.label)}</span>
        <span class="mls-cmd-cat">${escapeHtml(it.cat)}</span>
      </button>
    `).join("");

    listEl.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cmd-idx"));
        if (cmdItemsCache[idx]) executeCommandItem(cmdItemsCache[idx]);
      });
    });
  }

  function executeCommandItem(item) {
    closeCommandPalette();
    if (typeof item.action === "function") {
      item.action();
    } else if (item.href) {
      window.location.href = item.href;
    }
  }

  function syncThemeButtons() {
    const isDark =
      (global.ManalabCore && global.ManalabCore.getPrefs().theme === "dark") ||
      document.documentElement.getAttribute("data-manalab-theme") === "dark";
    document.querySelectorAll("[data-mls-theme-btn]").forEach((btn) => {
      btn.textContent = isDark ? "☀️" : "🌙";
      btn.title = isDark ? "ライトモードに切替" : "ダークモードに切替";
      btn.setAttribute("aria-label", btn.title);
    });
  }

  function toggleTheme() {
    if (!global.ManalabCore) return;
    const cur = global.ManalabCore.getPrefs().theme || "light";
    const next = cur === "dark" ? "light" : "dark";
    global.ManalabCore.updatePrefs({ theme: next });
    syncThemeButtons();
    toast(next === "dark" ? "🌙 ダークモードに切り替えました" : "☀️ ライトモードに切り替えました");
  }

  /* =====================================================================
     4. Floating Pomodoro / Focus Timer + Ambient Focus Noise
     ===================================================================== */
  let timerState = {
    mode: "work", // "work" | "break"
    presetMins: 25,
    remainingSec: 25 * 60,
    running: false,
    lastTickAt: null,
    elapsedWorkSec: 0
  };
  let timerInterval = null;
  let noiseCtx = null;
  let noiseNode = null;
  let noiseOn = false;

  function loadTimerSession() {
    try {
      const raw = sessionStorage.getItem(TIMER_SESSION_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      timerState = { ...timerState, ...saved };
      if (timerState.running && timerState.lastTickAt) {
        const diffSec = Math.max(0, Math.floor((Date.now() - timerState.lastTickAt) / 1000));
        timerState.remainingSec = Math.max(0, timerState.remainingSec - diffSec);
        if (timerState.mode === "work") timerState.elapsedWorkSec += diffSec;
        timerState.lastTickAt = Date.now();
        if (timerState.remainingSec === 0) {
          timerState.running = false;
        }
      }
    } catch (e) {}
  }

  function saveTimerSession() {
    try {
      sessionStorage.setItem(TIMER_SESSION_KEY, JSON.stringify(timerState));
    } catch (e) {}
  }

  function formatMmSs(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function playGentleChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.14);
        g.gain.setValueAtTime(0.001, now + i * 0.14);
        g.gain.linearRampToValueAtTime(0.1, now + i * 0.14 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.14 + 0.7);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.75);
      });
    } catch (e) {}
  }

  function toggleAmbientNoise() {
    const btn = document.getElementById("mlsNoiseBtn");
    if (noiseOn) {
      noiseOn = false;
      try {
        if (noiseNode) noiseNode.stop();
        if (noiseCtx) noiseCtx.close();
      } catch (e) {}
      noiseNode = null;
      noiseCtx = null;
      if (btn) btn.textContent = "🎧 集中環境音 OFF";
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      noiseCtx = new AudioCtx();
      const bufferSize = noiseCtx.sampleRate * 3;
      const buffer = noiseCtx.createBuffer(1, bufferSize, noiseCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }
      const src = noiseCtx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = noiseCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;
      const gain = noiseCtx.createGain();
      gain.gain.value = 0.09;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(noiseCtx.destination);
      src.start();
      noiseNode = src;
      noiseOn = true;
      if (btn) btn.textContent = "🎧 集中環境音 ON";
      toast("🎧 穏やかなブラウンノイズ集中音を再生中");
    } catch (e) {}
  }

  function mountTimerDock() {
    ensureStyles();
    if (document.getElementById("mlsTimerDock")) return;
    loadTimerSession();

    const dock = document.createElement("div");
    dock.id = "mlsTimerDock";
    dock.className = "mls-timer-dock";
    dock.innerHTML = `
      <div id="mlsTimerPanel" class="mls-timer-panel" aria-label="集中ポモドーロタイマー">
        <div class="mls-timer-phead">
          <span id="mlsTimerTitle">⏱ ポモドーロ集中タイマー</span>
          <button type="button" id="mlsTimerHideBtn" style="background:none;border:none;color:#CBD5E1;cursor:pointer;font-weight:800;">✕</button>
        </div>
        <div class="mls-timer-pbody">
          <div id="mlsTimerBig" class="mls-timer-big">25:00</div>
          <div class="mls-timer-presets">
            <button type="button" class="mls-tp-btn" data-mins="15" data-mode="work">15分</button>
            <button type="button" class="mls-tp-btn active" data-mins="25" data-mode="work">25分</button>
            <button type="button" class="mls-tp-btn" data-mins="50" data-mode="work">50分</button>
            <button type="button" class="mls-tp-btn" data-mins="5" data-mode="break">休憩5分</button>
          </div>
          <div class="mls-timer-ctrls">
            <button type="button" id="mlsTimerStartBtn" class="mls-t-btn primary">▶ 集中スタート</button>
            <button type="button" id="mlsTimerResetBtn" class="mls-t-btn secondary">↺</button>
            <button type="button" id="mlsTimerLogBtn" class="mls-t-btn success" title="経過した集中時間を今日のログに記録">記録</button>
          </div>
          <div class="mls-timer-foot">
            <button type="button" id="mlsNoiseBtn" style="background:none;border:none;color:inherit;cursor:pointer;font-weight:700;font-size:0.72rem;padding:0;">🎧 集中環境音 OFF</button>
            <span id="mlsTimerToday">今日: 0分</span>
          </div>
        </div>
      </div>
      <button type="button" id="mlsTimerPill" class="mls-timer-pill" title="集中タイマーを開閉">
        <span>⏱</span>
        <span id="mlsTimerPillText" class="mls-timer-mono">25:00</span>
      </button>
    `;
    document.body.appendChild(dock);

    document.getElementById("mlsTimerPill").addEventListener("click", () => toggleTimerPanel());
    document.getElementById("mlsTimerHideBtn").addEventListener("click", () => toggleTimerPanel(false));
    document.getElementById("mlsTimerStartBtn").addEventListener("click", toggleTimerRun);
    document.getElementById("mlsTimerResetBtn").addEventListener("click", resetTimer);
    document.getElementById("mlsTimerLogBtn").addEventListener("click", commitFocusLog);
    document.getElementById("mlsNoiseBtn").addEventListener("click", toggleAmbientNoise);

    dock.querySelectorAll(".mls-tp-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mins = Number(btn.getAttribute("data-mins"));
        const mode = btn.getAttribute("data-mode");
        setTimerPreset(mins, mode);
      });
    });

    if (timerState.running) startTimerInterval();
    updateTimerUI();
  }

  function toggleTimerPanel(forceState) {
    const panel = document.getElementById("mlsTimerPanel");
    if (!panel) return;
    const next = typeof forceState === "boolean" ? forceState : !panel.classList.contains("open");
    panel.classList.toggle("open", next);
    updateTimerUI();
  }

  function setTimerPreset(mins, mode) {
    timerState.running = false;
    stopTimerInterval();
    timerState.presetMins = mins;
    timerState.mode = mode || "work";
    timerState.remainingSec = mins * 60;
    timerState.lastTickAt = null;
    saveTimerSession();
    updateTimerUI();
  }

  function toggleTimerRun() {
    if (timerState.running) {
      timerState.running = false;
      stopTimerInterval();
      timerState.lastTickAt = null;
    } else {
      if (timerState.remainingSec <= 0) {
        timerState.remainingSec = timerState.presetMins * 60;
      }
      timerState.running = true;
      timerState.lastTickAt = Date.now();
      startTimerInterval();
    }
    saveTimerSession();
    updateTimerUI();
  }

  function resetTimer() {
    timerState.running = false;
    stopTimerInterval();
    timerState.remainingSec = timerState.presetMins * 60;
    timerState.lastTickAt = null;
    timerState.elapsedWorkSec = 0;
    saveTimerSession();
    updateTimerUI();
  }

  function commitFocusLog() {
    const mins = Math.max(1, Math.round(timerState.elapsedWorkSec / 60));
    if (timerState.elapsedWorkSec < 30) {
      toast("30秒以上集中すると記録できます ⏱", "warn");
      return;
    }
    if (global.ManalabCore) {
      const res = global.ManalabCore.logFocusMinutes(mins);
      timerState.elapsedWorkSec = 0;
      saveTimerSession();
      toast(`✅ 集中時間 +${mins}分 を学習ログに記録しました！`, "success");
      if (res && res.goalReachedJustNow) {
        toast("🎉 今日の集中時間目標を達成しました！", "success");
      }
    }
    updateTimerUI();
  }

  function startTimerInterval() {
    stopTimerInterval();
    timerInterval = setInterval(() => {
      if (!timerState.running) return;
      timerState.remainingSec = Math.max(0, timerState.remainingSec - 1);
      if (timerState.mode === "work") timerState.elapsedWorkSec += 1;
      timerState.lastTickAt = Date.now();
      if (timerState.remainingSec === 0) {
        timerState.running = false;
        stopTimerInterval();
        playGentleChime();
        if (timerState.mode === "work" && global.ManalabCore) {
          const mins = Math.max(1, Math.round(timerState.elapsedWorkSec / 60) || timerState.presetMins);
          const res = global.ManalabCore.logFocusMinutes(mins);
          timerState.elapsedWorkSec = 0;
          toast(`🎉 集中セッション完了！ +${mins}分 を記録しました`, "success");
          if (res && res.goalReachedJustNow) {
            toast("🏆 今日の目標集中時間を達成！", "success");
          }
        } else {
          toast("☕ 休憩終了！次の集中セッションを始めましょう");
        }
      }
      saveTimerSession();
      updateTimerUI();
    }, 1000);
  }

  function stopTimerInterval() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function updateTimerUI() {
    const big = document.getElementById("mlsTimerBig");
    const pillText = document.getElementById("mlsTimerPillText");
    const pill = document.getElementById("mlsTimerPill");
    const startBtn = document.getElementById("mlsTimerStartBtn");
    const title = document.getElementById("mlsTimerTitle");
    const todayEl = document.getElementById("mlsTimerToday");
    if (!big) return;

    const txt = formatMmSs(timerState.remainingSec);
    big.textContent = txt;
    pillText.textContent = timerState.running ? `${timerState.mode === "break" ? "休憩 " : ""}${txt}` : `集中 ${txt}`;
    pill.classList.toggle("running", timerState.running);
    startBtn.textContent = timerState.running ? "⏸ 一時停止" : "▶ 集中スタート";
    title.textContent = timerState.mode === "break" ? "☕ 休憩タイマー" : "⏱ ポモドーロ集中タイマー";

    document.querySelectorAll("#mlsTimerDock .mls-tp-btn").forEach((b) => {
      const m = Number(b.getAttribute("data-mins"));
      const md = b.getAttribute("data-mode");
      b.classList.toggle("active", m === timerState.presetMins && md === timerState.mode);
    });

    if (todayEl && global.ManalabCore) {
      const st = global.ManalabCore.getStreakInfo();
      todayEl.textContent = `今日: ${st.todayMinutes}分`;
    }

    const mTimerLabel = document.getElementById("mlsMobileTimerLabel");
    if (mTimerLabel) {
      mTimerLabel.textContent = timerState.running ? txt : "集中";
    }
  }

  /* =====================================================================
     5. Active-Recall Quiz Toolkit Helpers (Confidence, Hints, SRS, Notes)
     ===================================================================== */
  function createActiveRecallBar(opts) {
    ensureStyles();
    const o = opts || {};
    const subject = o.subject;
    const itemId = o.itemId;
    const title = o.title || String(itemId);
    const unit = o.unit || "";
    // Default = "high" (通常解答：何もしなくてOK). User only taps 曖昧 or テキトウ・勘 when unsure!
    let currentConf = o.initialConfidence || "high";
    const starred = global.ManalabCore ? global.ManalabCore.isBookmarked(subject, itemId) : false;

    const wrap = document.createElement("div");
    wrap.className = "mls-ar-bar";
    wrap.innerHTML = `
      <div class="mls-ar-group" role="group" aria-label="曖昧・テキトウ解答の任意マーク">
        <span class="mls-ar-label" title="普段は何も押さずにそのまま解答OK！迷った問題だけマークしてください">迷ったら:</span>
        <button type="button" class="mls-conf-btn ${currentConf === "mid" ? "active" : ""}" data-conf="mid" title="自信が曖昧なときだけON（もう一度押すと解除 / X）">🤔 曖昧</button>
        <button type="button" class="mls-conf-btn ${currentConf === "low" ? "active" : ""}" data-conf="low" title="テキトウ・勘で選ぶときだけON（もう一度押すと解除 / C）">🎲 テキトウ・勘</button>
      </div>
      <div class="mls-ar-group">
        ${o.onHint ? `<button type="button" class="mls-util-btn" data-ar-hint title="ショートカット: H">💡 ヒント</button>` : ""}
        ${o.onFiftyFifty ? `<button type="button" class="mls-util-btn" data-ar-5050>✂ 50/50</button>` : ""}
        <button type="button" class="mls-util-btn ${starred ? "starred" : ""}" data-ar-star title="ショートカット: B">${starred ? "★ 付箋済" : "☆ 付箋"}</button>
      </div>
    `;

    wrap.querySelectorAll(".mls-conf-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const picked = btn.getAttribute("data-conf");
        // Toggle OFF back to normal ("high") if tapped again
        currentConf = currentConf === picked ? "high" : picked;
        wrap.querySelectorAll(".mls-conf-btn").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-conf") === currentConf);
        });
        if (typeof o.onConfidenceChange === "function") o.onConfidenceChange(currentConf);
      });
    });

    const hintBtn = wrap.querySelector("[data-ar-hint]");
    if (hintBtn && o.onHint) {
      hintBtn.addEventListener("click", () => o.onHint(hintBtn));
    }

    const fiftyBtn = wrap.querySelector("[data-ar-5050]");
    if (fiftyBtn && o.onFiftyFifty) {
      fiftyBtn.addEventListener("click", () => {
        fiftyBtn.disabled = true;
        o.onFiftyFifty(fiftyBtn);
      });
    }

    const starBtn = wrap.querySelector("[data-ar-star]");
    if (starBtn && global.ManalabCore) {
      starBtn.addEventListener("click", () => {
        const active = global.ManalabCore.toggleBookmark(subject, itemId, { title, unit });
        starBtn.classList.toggle("starred", active);
        starBtn.textContent = active ? "★ 付箋済" : "☆ 付箋";
        toast(active ? "★ 付箋（直前チェック）に登録しました" : "付箋を解除しました");
        if (typeof o.onBookmarkToggle === "function") o.onBookmarkToggle(active);
      });
    }

    wrap.setConfidence = function (conf) {
      if (!["high", "mid", "low"].includes(conf)) return;
      currentConf = conf;
      wrap.querySelectorAll(".mls-conf-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-conf") === conf));
      if (typeof o.onConfidenceChange === "function") o.onConfidenceChange(currentConf);
    };
    wrap.getConfidence = function () { return currentConf; };
    wrap.triggerStar = function () { if (starBtn) starBtn.click(); };
    wrap.triggerHint = function () { if (hintBtn && !hintBtn.disabled) hintBtn.click(); };
    wrap.lockControls = function () {
      wrap.querySelectorAll(".mls-conf-btn, [data-ar-hint], [data-ar-5050]").forEach((b) => { b.disabled = true; });
    };

    return wrap;
  }

  function createPostAnswerPanel(opts) {
    ensureStyles();
    const o = opts || {};
    const subject = o.subject;
    const itemId = o.itemId;
    const title = o.title || String(itemId);
    const unit = o.unit || "";
    const srsRes = o.srsResult;
    const isCorrect = !!o.isCorrect;

    const existing = global.ManalabCore ? global.ManalabCore.getNote(subject, itemId) : null;
    let selectedErr = existing ? existing.errorType || "" : "";

    function resolveStatusUI(res) {
      if (!res) return { cls: "", msg: "" };
      if (res.statusTag === "lucky_guess") {
        return { cls: "alert-lucky", msg: "🎲 テキトウ・勘で正解 → 12時間後に再確認します" };
      }
      if (res.statusTag === "ambiguous_correct") {
        return { cls: "alert-lucky", msg: "🤔 曖昧だけど正解 → 翌日もう一度定着確認します" };
      }
      if (res.statusTag === "mastered" || isCorrect) {
        return { cls: "alert-master", msg: "✅ 正解！記憶安定度が向上しました" };
      }
      return { cls: "alert-overconf", msg: "🔁 忘却曲線キューに最優先登録されました" };
    }

    let curSrs = srsRes;
    const initUi = resolveStatusUI(curSrs);
    const curConf = curSrs && curSrs.card ? (curSrs.card.lastConfidence || "high") : "high";

    const box = document.createElement("div");
    box.className = "mls-post-box";
    const errTypes = global.ManalabCore ? global.ManalabCore.ERROR_TYPES : [];

    box.innerHTML = `
      ${curSrs ? `
        <div class="mls-srs-strip">
          <span class="mls-srs-pill ${initUi.cls}" data-post-status>${escapeHtml(initUi.msg)}</span>
          <span data-post-interval style="font-family:ui-monospace,monospace;font-weight:700;color:#475569;">
            📅 次回復習: ${escapeHtml(curSrs.intervalLabel)}（連続正解 ${curSrs.card.reps}回）
          </span>
        </div>
        ${isCorrect ? `
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;font-size:0.74rem;color:#64748B;">
            <span style="font-weight:700;">後付けマーク（迷って当たった場合だけ）:</span>
            <button type="button" class="mls-conf-btn ${curConf === "mid" ? "active" : ""}" data-retro-conf="mid">🤔 実は曖昧</button>
            <button type="button" class="mls-conf-btn ${curConf === "low" ? "active" : ""}" data-retro-conf="low">🎲 テキトウだった</button>
          </div>
        ` : ""}
      ` : ""}
      ${!isCorrect ? `
        <div style="font-size:0.73rem;font-weight:800;color:#64748B;margin-bottom:5px;">🏷 誤答原因タグ（振り返り分析に記録）：</div>
        <div class="mls-err-tags">
          ${errTypes.map((et) => `
            <button type="button" class="mls-err-chip ${selectedErr === et.id ? "active" : ""}" data-err-id="${et.id}">
              ${escapeHtml(et.label)}
            </button>
          `).join("")}
        </div>
      ` : ""}
      <div class="mls-memo-row">
        <textarea class="mls-memo-input" rows="1" placeholder="📝 自分の振り返りメモ・語呂合わせ・つまずいたポイントを残す（マイ復習ノートに自動集約）">${escapeHtml(existing ? existing.text : "")}</textarea>
        <button type="button" class="mls-memo-save">メモ保存</button>
      </div>
    `;

    // Wire post-answer retroactive 曖昧 / テキトウ toggles
    box.querySelectorAll("[data-retro-conf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!global.ManalabCore || !global.ManalabCore.updateLastConfidence) return;
        const picked = btn.getAttribute("data-retro-conf");
        const cur = curSrs && curSrs.card ? (curSrs.card.lastConfidence || "high") : "high";
        const nextConf = cur === picked ? "high" : picked;
        const updated = global.ManalabCore.updateLastConfidence(subject, itemId, nextConf);
        if (!updated) return;
        curSrs = updated;
        const ui = resolveStatusUI(updated);
        const stEl = box.querySelector("[data-post-status]");
        const intEl = box.querySelector("[data-post-interval]");
        if (stEl) {
          stEl.className = `mls-srs-pill ${ui.cls}`;
          stEl.textContent = ui.msg;
        }
        if (intEl) {
          intEl.textContent = `📅 次回復習: ${updated.intervalLabel}（連続正解 ${updated.card.reps}回）`;
        }
        box.querySelectorAll("[data-retro-conf]").forEach((b) => {
          b.classList.toggle("active", b.getAttribute("data-retro-conf") === nextConf);
        });
        toast(
          nextConf === "low"
            ? "🎲 テキトウ正解として記録（12時間後に再出題）"
            : nextConf === "mid"
              ? "🤔 曖昧正解として記録（翌日再出題）"
              : "✅ 通常正解に戻しました"
        );
      });
    });

    const textarea = box.querySelector(".mls-memo-input");
    const saveBtn = box.querySelector(".mls-memo-save");

    function persistMemo(silent) {
      if (!global.ManalabCore) return;
      global.ManalabCore.saveNote(subject, itemId, {
        title,
        unit,
        text: textarea.value,
        errorType: selectedErr
      });
      if (!silent) toast("📝 振り返りメモを保存しました", "success");
    }

    box.querySelectorAll(".mls-err-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const id = chip.getAttribute("data-err-id");
        selectedErr = selectedErr === id ? "" : id;
        box.querySelectorAll(".mls-err-chip").forEach((c) => {
          c.classList.toggle("active", c.getAttribute("data-err-id") === selectedErr);
        });
        persistMemo(true);
        toast(selectedErr ? "🏷 誤答原因タグを記録しました" : "誤答原因タグを解除しました");
      });
    });

    saveBtn.addEventListener("click", () => persistMemo(false));
    textarea.addEventListener("keydown", (e) => {
      // Prevent quiz Enter shortcut from firing while typing in memo!
      e.stopPropagation();
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        persistMemo(false);
      }
    });

    return box;
  }

  /* =====================================================================
     6. Global Keyboard Shortcuts & Initialization
     ===================================================================== */
  function injectTopbarUtilities() {
    const nav = document.querySelector(".hub-nav-links");
    if (!nav || nav.querySelector(".mls-whatsnew-dot")) return;

    const cmdBtn = document.createElement("button");
    cmdBtn.type = "button";
    cmdBtn.className = "mls-nav-pill";
    cmdBtn.title = "クイック検索 (⌘K / Ctrl+K)";
    cmdBtn.textContent = "⌘K";
    cmdBtn.addEventListener("click", openCommandPalette);

    const wnBtn = document.createElement("button");
    wnBtn.type = "button";
    wnBtn.className = "mls-nav-pill wn";
    wnBtn.title = "MANALAB アップデート情報を見る";
    wnBtn.innerHTML = `<span>✨ 更新情報</span><span class="mls-new-dot mls-whatsnew-dot" style="display:none;"></span>`;
    wnBtn.addEventListener("click", openWhatsNew);

    const themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "mls-nav-pill";
    themeBtn.setAttribute("data-mls-theme-btn", "");
    themeBtn.title = "ダークモードに切替";
    themeBtn.textContent = "🌙";
    themeBtn.addEventListener("click", toggleTheme);

    nav.appendChild(cmdBtn);
    nav.appendChild(wnBtn);
    nav.appendChild(themeBtn);
    syncThemeButtons();
  }

  /* =====================================================================
     7. Mobile-First Bottom Tab Bar, Bottom Sheets & Smartphone PWA Guide
     ===================================================================== */
  function detectCurrentSection() {
    const p = (window.location.pathname || "").toLowerCase();
    if (p.includes("review-studio")) return "studio";
    if (/\/(bosc-portal|db-quest|db-rpg-quest|dm-quiz|acoustics-exam|physics-10-11|card-quiz)\//.test(p)) {
      return "subject";
    }
    return "home";
  }

  function closeMobileSheets() {
    const b = document.getElementById("mlsSheetBackdrop");
    if (b) b.classList.remove("open");
  }

  function openBottomSheet(title, innerHtml) {
    ensureStyles();
    let backdrop = document.getElementById("mlsSheetBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "mlsSheetBackdrop";
      backdrop.className = "mls-sheet-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.innerHTML = `<div class="mls-sheet" id="mlsSheetBox"></div>`;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeMobileSheets();
      });
    }
    document.getElementById("mlsSheetBox").innerHTML = `
      <div class="mls-sheet-handle" aria-hidden="true"></div>
      <div class="mls-sheet-title">
        <span>${escapeHtml(title)}</span>
        <button type="button" onclick="ManalabSuite.closeMobileSheets()" style="border:none;background:none;color:inherit;font-size:1.05rem;font-weight:800;cursor:pointer;padding:2px 6px;">✕</button>
      </div>
      <div class="mls-sheet-list">${innerHtml}</div>
    `;
    backdrop.classList.add("open");
  }

  function openMobileSubjectsSheet() {
    const root = getRootPrefix();
    const overview = global.ManalabCore ? global.ManalabCore.getSubjectOverview() : [];
    const list = overview.length > 0 ? overview : [
      { id: "bosc", name: "BoSC 参考文献まとめ", href: "bosc-portal/index.html", color: "#2563EB", done: 0, total: 6, due: 0 },
      { id: "db", name: "データベース工学問題集", href: "db-quest/index.html?from=portal", color: "#4F46E5", done: 0, total: 35, due: 0 },
      { id: "dm", name: "データマイニング問題集", href: "dm-quiz/index.html", color: "#0D9488", done: 0, total: 43, due: 0 },
      { id: "ac", name: "音響工学応用 期末対策", href: "acoustics-exam/index.html", color: "#7C3AED", done: 0, total: 32, due: 0 },
      { id: "ph", name: "物理の世界と先端技術", href: "physics-10-11/index.html", color: "#EA580C", done: 0, total: 36, due: 0 },
      { id: "card", name: "カード名当てクイズ", href: "card-quiz/index.html", color: "#E11D48", done: 0, total: 50, due: 0 }
    ];

    const html = list.map((s) => `
      <a class="mls-sheet-row" href="${escapeHtml(root + s.href)}" style="border-left:4px solid ${s.color};">
        <div>
          <span>${escapeHtml(s.name)}</span>
          <span class="mls-sheet-sub">進捗 ${s.done}/${s.total}${s.due > 0 ? ` ・ ⏰ SRS復習 ${s.due}問` : ""}</span>
        </div>
        <span style="color:${s.color};font-size:0.86rem;">開く →</span>
      </a>
    `).join("");

    openBottomSheet("📚 科目を切り替える", html);
  }

  function openMobileToolsSheet() {
    const unread = global.ManalabChangelog && global.ManalabChangelog.hasUnread();
    const html = `
      <button type="button" class="mls-sheet-row" onclick="ManalabSuite.closeMobileSheets();ManalabSuite.openCommandPalette();">
        <div><span>🔍 クイック検索</span><span class="mls-sheet-sub">全科目・SRS復習・マイメモを横断検索</span></div>
        <span>→</span>
      </button>
      <button type="button" class="mls-sheet-row" onclick="ManalabSuite.closeMobileSheets();ManalabSuite.openAnkiExport();">
        <div><span>📱 Anki (.apkg / .csv) 書き出し</span><span class="mls-sheet-sub">iPhone / Android の Anki へワンタップ取り込み</span></div>
        <span>→</span>
      </button>
      <button type="button" class="mls-sheet-row" onclick="ManalabSuite.closeMobileSheets();ManalabSuite.openGitHubSync();">
        <div><span>🐙 GitHub 連携・クラウド同期</span><span class="mls-sheet-sub">Mac ⇔ スマホの進捗・SRS・メモをSecret Gist同期</span></div>
        <span>→</span>
      </button>
      <button type="button" class="mls-sheet-row" onclick="ManalabSuite.closeMobileSheets();ManalabSuite.openWhatsNew();">
        <div><span>✨ アップデート情報 ${unread ? '<span class="mls-new-dot" style="margin-left:4px;"></span>' : ""}</span><span class="mls-sheet-sub">最新バージョンと機能ガイドを確認</span></div>
        <span>→</span>
      </button>
      <button type="button" class="mls-sheet-row" onclick="ManalabSuite.closeMobileSheets();ManalabSuite.toggleTheme();">
        <div><span>🌓 テーマ切替（ライト ⇔ ダーク）</span><span class="mls-sheet-sub">夜間学習にやさしいダーク表示</span></div>
        <span>切替</span>
      </button>
      <button type="button" class="mls-sheet-row" onclick="ManalabSuite.closeMobileSheets();ManalabSuite.openMobileGuide();">
        <div><span>📲 スマホ接続 ＆ アプリ化ガイド</span><span class="mls-sheet-sub">同じWi-Fiのスマホから開く・ホーム画面に追加</span></div>
        <span>→</span>
      </button>
    `;
    openBottomSheet("✨ 学習ツール・メニュー", html);
  }

  function openMobileGuide() {
    ensureStyles();
    let backdrop = document.getElementById("mlsMobileGuideBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "mlsMobileGuideBackdrop";
      backdrop.className = "mls-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.innerHTML = `
        <div class="mls-modal" style="max-width:600px;">
          <div class="mls-modal-head">
            <div>
              <h2 class="mls-modal-title">📲 スマホでMANALABを使うガイド</h2>
              <p class="mls-modal-sub">Wi-Fiアクセス・ホーム画面アプリ化（PWA）・外出先オフライン演習</p>
            </div>
            <button type="button" class="mls-close-btn" id="mlsMgCloseBtn" aria-label="閉じる">✕</button>
          </div>
          <div class="mls-modal-body" id="mlsMgBody"></div>
        </div>
      `;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
      document.getElementById("mlsMgCloseBtn").addEventListener("click", () => backdrop.classList.remove("open"));
    }

    const curUrl = window.location.origin + getRootPrefix().replace("./", "/") + "index.html";
    document.getElementById("mlsMgBody").innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;font-size:0.83rem;">
        <div style="padding:12px 14px;border-radius:10px;background:#EFF6FF;border:1px solid #BFDBFE;color:#1E3A8A;">
          <strong>1. 同じWi-Fiのスマホから直接開く（自宅学習）</strong><br>
          Macの <code>/Applications/study-portal/スマホで開く.command</code> をダブルクリックすると、スマホ用URL（例：<code>http://192.168.x.x:8091/</code>）が表示されます。そのURLをiPhone/Androidで開くだけで全機能がスマホ最適化UIで動作します！
        </div>
        <div style="padding:12px 14px;border-radius:10px;background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;">
          <strong>2. ホーム画面に追加して全画面アプリ化（PWA対応）</strong><br>
          ・<strong>iPhone (Safari)</strong>：下部「共有（□↑）」→「ホーム画面に追加」<br>
          ・<strong>Android (Chrome)</strong>：右上メニュー（⋮）→「ホーム画面に追加」<br>
          画面下部のタブバー（ホーム／復習／科目／集中／メニュー）で片手操作できます。
        </div>
        <div style="padding:12px 14px;border-radius:10px;background:#FFFBEB;border:1px solid #FDE68A;color:#92400E;">
          <strong>3. 外出先・通学中のオフライン演習（Anki .apkg）</strong><br>
          Wi-Fi外の通学中は、MANALABの「📱 Anki (.apkg) 書き出し」から問題＆メモを AnkiMobile / AnkiDroid へ取り込むと完全オフラインで演習できます。
          <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" onclick="document.getElementById('mlsMobileGuideBackdrop').classList.remove('open');ManalabSuite.openAnkiExport();" style="padding:7px 13px;border-radius:8px;border:none;background:#0F2C59;color:#FFFFFF;font-weight:800;font-size:0.78rem;cursor:pointer;font-family:inherit;">📱 Anki (.apkg) 書き出し →</button>
            <button type="button" onclick="document.getElementById('mlsMobileGuideBackdrop').classList.remove('open');ManalabSuite.openGitHubSync('pages');" style="padding:7px 13px;border-radius:8px;border:none;background:#059669;color:#FFFFFF;font-weight:800;font-size:0.78rem;cursor:pointer;font-family:inherit;">🐙 GitHub Pages ＆ クラウド同期 →</button>
          </div>
        </div>
        <div style="font-size:0.74rem;color:#64748B;">現在のアクセスURL：<code>${escapeHtml(curUrl)}</code></div>
      </div>
    `;
    backdrop.classList.add("open");
  }

  function mountMobileShell() {
    ensureStyles();
    const root = getRootPrefix();
    const section = detectCurrentSection();

    // 1. Add compact mobile right-side controls to topbar (with SPA MutationObserver support)
    function attachMobileTopActions() {
      const topInner = document.querySelector(".hub-topbar-inner") ||
        document.querySelector('nav[aria-label="MANALABナビゲーション"] > div');
      if (!topInner) return false;
      if (topInner.querySelector(".mls-mobile-top-actions")) return true;
      const mActions = document.createElement("div");
      mActions.className = "mls-mobile-top-actions";
      mActions.innerHTML = `
        <button type="button" class="mls-mtop-btn" data-mls-theme-btn title="ダークモードに切替">🌙</button>
        <button type="button" class="mls-mtop-btn" data-mtop-sub>📚 科目</button>
        <button type="button" class="mls-mtop-btn" data-mtop-wn>✨ <span class="mls-new-dot mls-whatsnew-dot" style="display:none;"></span></button>
      `;
      mActions.querySelector("[data-mls-theme-btn]").addEventListener("click", toggleTheme);
      mActions.querySelector("[data-mtop-sub]").addEventListener("click", openMobileSubjectsSheet);
      mActions.querySelector("[data-mtop-wn]").addEventListener("click", openWhatsNew);
      topInner.appendChild(mActions);
      refreshUnreadBadges();
      syncThemeButtons();
      return true;
    }

    if (!attachMobileTopActions() && typeof MutationObserver !== "undefined") {
      const mo = new MutationObserver(() => {
        if (attachMobileTopActions()) mo.disconnect();
      });
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(() => mo.disconnect(), 4000);
    }

    // 2. Mount Mobile Bottom Tab Bar
    if (!document.getElementById("mlsMobileBottomNav")) {
      const nav = document.createElement("nav");
      nav.id = "mlsMobileBottomNav";
      nav.className = "mls-mobile-nav";
      nav.setAttribute("aria-label", "モバイルナビゲーション");
      nav.innerHTML = `
        <a href="${escapeHtml(root + "index.html")}" class="mls-mnav-item ${section === "home" ? "active" : ""}">
          <span class="mls-mnav-ico">🏠</span>
          <span>ホーム</span>
        </a>
        <a href="${escapeHtml(root + "review-studio.html")}" class="mls-mnav-item ${section === "studio" ? "active" : ""}">
          <span class="mls-mnav-ico">🧠</span>
          <span>復習</span>
        </a>
        <button type="button" class="mls-mnav-item ${section === "subject" ? "active" : ""}" id="mlsMnavSubjects">
          <span class="mls-mnav-ico">📚</span>
          <span>科目</span>
        </button>
        <button type="button" class="mls-mnav-item" id="mlsMnavTimer">
          <span class="mls-mnav-ico">⏱</span>
          <span id="mlsMobileTimerLabel">集中</span>
        </button>
        <button type="button" class="mls-mnav-item" id="mlsMnavTools">
          <span class="mls-mnav-ico">✨</span>
          <span>メニュー</span>
          <span class="mls-new-dot mls-whatsnew-dot mls-mnav-dot" style="display:none;"></span>
        </button>
      `;
      document.body.appendChild(nav);
      document.getElementById("mlsMnavSubjects").addEventListener("click", openMobileSubjectsSheet);
      document.getElementById("mlsMnavTimer").addEventListener("click", () => toggleTimerPanel());
      document.getElementById("mlsMnavTools").addEventListener("click", openMobileToolsSheet);
    }
  }

  let quizActiveState = { active: false, label: "", hasAutoSave: false };

  function setQuizActive(active, opts) {
    const o = opts || {};
    quizActiveState = {
      active: Boolean(active),
      label: o.label || "",
      hasAutoSave: Boolean(o.hasAutoSave)
    };
  }

  function initSuite() {
    ensureStyles();
    injectTopbarUtilities();
    mountMobileShell();
    mountTimerDock();
    refreshUnreadBadges();
    syncThemeButtons();
    window.addEventListener("manalab:theme", syncThemeButtons);

    // Guard accidental navigation taps (e.g., Home / Bottom Tab Bar) while mid-quiz
    document.addEventListener("click", (e) => {
      if (!quizActiveState.active) return;
      const link = e.target && e.target.closest
        ? e.target.closest("a.hub-nav-link, a.hub-brand, nav[aria-label='MANALABナビゲーション'] a, #mlsMobileBottomNav a, a.mls-sheet-row")
        : null;
      if (!link) return;
      const msg = quizActiveState.hasAutoSave
        ? "演習の途中です。別のページへ移動しますか？\n（途中経過は自動保存されており、戻ると続きから再開できます）"
        : "演習の途中です。別のページへ移動しますか？";
      if (!window.confirm(msg)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const b = document.getElementById("mlsCmdBackdrop");
        if (b && b.classList.contains("open")) closeCommandPalette();
        else openCommandPalette();
      } else if (e.key === "Escape") {
        closeWhatsNew();
        closeCommandPalette();
        closeMobileSheets();
        const mg = document.getElementById("mlsMobileGuideBackdrop");
        if (mg) mg.classList.remove("open");
      }
    });

    window.addEventListener("manalab:updated", () => {
      updateTimerUI();
      refreshUnreadBadges();
    });

    // Silently bootstrap GitHub auto-sync listener if user enabled it
    try {
      const ghRaw = localStorage.getItem("manalab_github_sync_v1");
      if (ghRaw) {
        const ghCfg = JSON.parse(ghRaw);
        if (ghCfg && ghCfg.autoSync && ghCfg.token) {
          loadGitHubModule();
        }
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSuite);
  } else {
    initSuite();
  }

  /* =====================================================================
     8. Unified Exam Result & All-Question Explanation Accordion (v3.0.0)
     ===================================================================== */
  function formatDurationSec(sec) {
    if (sec == null || !isFinite(sec) || sec < 0) return "";
    const s = Math.round(sec);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}分${String(rem).padStart(2, "0")}秒` : `${rem}秒`;
  }

  function formatShortDate(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch (e) {
      return "";
    }
  }

  /**
   * Renders the unified Exam Result screen (Top 2-column summary + score ranking
   * + all-question expandable explanation accordion with wrong-only filter).
   */
  function renderExamResult(container, opts) {
    ensureStyles();
    if (!container || !opts) return;

    const items = Array.isArray(opts.items) ? opts.items : [];
    const total = typeof opts.total === "number" ? opts.total : items.length;
    const correct = typeof opts.correct === "number" ? opts.correct : items.filter((i) => i.isCorrect).length;
    const wrongCount = Math.max(0, total - correct);
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const modeLabel = opts.modeLabel || "試験演習";
    const durationSec = typeof opts.durationSec === "number" ? opts.durationSec : null;

    let historyRes = null;
    if (global.ManalabCore && opts.subject && !opts.skipRecord) {
      historyRes = global.ManalabCore.recordExamAttempt(opts.subject, {
        modeLabel,
        correct,
        total,
        pct,
        durationSec
      });
    } else if (global.ManalabCore && opts.subject) {
      historyRes = {
        current: null,
        isNewBest: false,
        ranked: global.ManalabCore.getExamHistory(opts.subject, 5)
      };
    }

    const ranked = (historyRes && historyRes.ranked) || [];
    const currentId = historyRes && historyRes.current ? historyRes.current.id : null;
    const isNewBest = Boolean(historyRes && historyRes.isNewBest && ranked.length > 1);

    const masteredCnt = items.filter((r) => r.statusTag === "mastered").length;
    const ambigCnt = items.filter((r) => r.statusTag === "ambiguous_correct").length;
    const luckyCnt = items.filter((r) => r.statusTag === "lucky_guess").length;

    const defaultMsg =
      pct === 100
        ? "🎉 パーフェクト達成！全問の根拠も下の「今回の解答結果」からいつでも振り返れます。"
        : pct >= 70
          ? "👍 ナイススコア！下の「不正解・未回答のみ」にチェックを入れて解説を確認すると満点に近づきます。"
          : "📖 下の『今回の解答結果』で各問題の「なぜこの答えになるのか」解説を確認してから解き直すと一気に定着します！";

    const pctClass = pct === 100 ? "perfect" : pct < 60 ? "low" : "";
    const actions = Array.isArray(opts.actions) ? opts.actions : [];

    const rankHtml = ranked.length > 0
      ? ranked.map((r, idx) => {
          const isCur = currentId && r.id === currentId;
          const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}位`;
          return `
            <div class="mls-res-rank-row ${isCur ? "is-current" : ""}">
              <div style="min-width:0;">
                <div style="font-weight:800;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <span>${medal}</span>
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px;">${escapeHtml(r.modeLabel)}</span>
                  ${isCur ? `<span style="font-size:0.66rem;padding:1px 6px;border-radius:999px;background:#2563EB;color:#FFFFFF;">今回</span>` : ""}
                </div>
                <div style="font-size:0.7rem;color:#64748B;margin-top:1px;">
                  ${escapeHtml(formatShortDate(r.timestamp))}${r.durationSec != null ? ` ・ ⏱ ${escapeHtml(formatDurationSec(r.durationSec))}` : ""}
                </div>
              </div>
              <div style="text-align:right;font-family:ui-monospace,monospace;flex-shrink:0;">
                <div style="font-weight:900;font-size:0.86rem;">${r.pct}%</div>
                <div style="font-size:0.7rem;color:#64748B;">${r.correct}/${r.total}問</div>
              </div>
            </div>
          `;
        }).join("")
      : `<div style="font-size:0.78rem;color:#64748B;padding:8px 0;">演習を完了すると、過去のベストスコア履歴（上位5件）がここに自動記録されます。</div>`;

    const listHtml = items.map((it, idx) => {
      const num = it.number != null ? it.number : idx + 1;
      const ok = Boolean(it.isCorrect);
      const statusPill = ok
        ? `<span class="mls-res-status ok">問${escapeHtml(num)} 正解</span>`
        : `<span class="mls-res-status ng">問${escapeHtml(num)} ${it.unanswered ? "未回答" : "不正解"}</span>`;
      const metaBadge =
        it.statusTag === "lucky_guess"
          ? `<span class="mls-res-tag" style="background:#FEF2F2;color:#B91C1C;">🎲 テキトウ正解</span>`
          : it.statusTag === "ambiguous_correct"
            ? `<span class="mls-res-tag" style="background:#FEF3C7;color:#B45309;">🤔 曖昧正解</span>`
            : "";

      const ansGridHtml = ok
        ? `
          <div class="mls-res-ans-box yours-ok">
            <span class="mls-res-ans-lbl">○ あなたの解答（正解）</span>
            ${escapeHtml(it.userAnswer || it.correctAnswer || "正解")}
          </div>
        `
        : `
          <div class="mls-res-ans-grid">
            <div class="mls-res-ans-box yours-ng">
              <span class="mls-res-ans-lbl">✕ あなたの解答</span>
              ${escapeHtml(it.userAnswer || "（未回答）")}
            </div>
            <div class="mls-res-ans-box correct">
              <span class="mls-res-ans-lbl">○ 正しい答え</span>
              ${escapeHtml(it.correctAnswer || "")}
            </div>
          </div>
        `;

      const wrongWhyHtml = !ok && it.wrongReason
        ? `<div class="mls-res-why-wrong"><strong>⚠️ なぜその選択肢は間違いなのか？</strong><br>${escapeHtml(it.wrongReason)}</div>`
        : "";

      const explanationText = it.explanation && String(it.explanation).trim()
        ? it.explanation
        : "正解の定義・根拠と問題文の条件を照らし合わせて確認しましょう。";

      const diagramHtml =
        global.ManalabDiagrams && typeof global.ManalabDiagrams.getDiagramHtml === "function"
          ? global.ManalabDiagrams.getDiagramHtml(opts.subject, it.id, `${it.tag || ""} ${it.prompt || ""}`)
          : "";

      const keyPointHtml = it.keyPoint
        ? `<div class="mls-res-kp">★ 試験で押さえる重要ポイント：${escapeHtml(it.keyPoint)}</div>`
        : "";

      return `
        <details class="mls-res-item ${ok ? "ok" : "ng"}" data-mls-correct="${ok ? "1" : "0"}">
          <summary>
            <div class="mls-res-sum-top">
              <span class="mls-res-chev" aria-hidden="true">▶</span>
              ${statusPill}
              ${it.tag ? `<span class="mls-res-tag">${escapeHtml(it.tag)}</span>` : ""}
              ${diagramHtml ? `<span class="mls-res-tag" style="background:#EFF6FF;color:#1D4ED8;">🖼 図解あり</span>` : ""}
              ${it.source ? `<span style="font-size:0.71rem;color:#64748B;">出典：${escapeHtml(it.source)}</span>` : ""}
              ${metaBadge}
            </div>
            <div class="mls-res-prompt">${escapeHtml(it.prompt || "")}</div>
          </summary>
          <div class="mls-res-detail">
            ${ansGridHtml}
            ${wrongWhyHtml}
            <div class="mls-res-explain">
              <strong style="display:block;margin-bottom:3px;color:#1D4ED8;">💡 なぜこの答えになるのか（解説）</strong>
              ${escapeHtml(explanationText)}
              ${diagramHtml}
            </div>
            ${keyPointHtml}
          </div>
        </details>
      `;
    }).join("");

    container.innerHTML = `
      <div class="mls-res-shell">
        <div class="mls-res-top-grid">
          <div class="mls-res-card">
            <div class="mls-res-head-row">
              <h2 class="mls-res-title">${escapeHtml(modeLabel)} — 結果</h2>
              ${isNewBest ? `<span class="mls-res-pct-pill perfect">🏆 自己ベスト更新！</span>` : ""}
            </div>
            <div class="mls-res-score-row">
              <div class="mls-res-score-big">${correct} / ${total} <span style="font-size:0.55em;font-weight:800;">問正解</span></div>
              <span class="mls-res-pct-pill ${pctClass}">正答率 ${pct}%</span>
              ${durationSec != null ? `<span class="mls-res-pill">⏱ ${escapeHtml(formatDurationSec(durationSec))}</span>` : ""}
            </div>
            <div class="mls-res-bar"><div class="mls-res-bar-fill" style="width:${pct}%;"></div></div>
            <p class="mls-res-msg">${escapeHtml(opts.message || defaultMsg)}</p>
            ${
              (masteredCnt > 0 || ambigCnt > 0 || luckyCnt > 0)
                ? `<div class="mls-res-meta-pills">
                    <span class="mls-res-pill" style="color:#047857;">✅ 通常正解: ${masteredCnt}</span>
                    ${ambigCnt > 0 ? `<span class="mls-res-pill" style="color:#B45309;">🤔 曖昧正解: ${ambigCnt}（翌日再確認）</span>` : ""}
                    ${luckyCnt > 0 ? `<span class="mls-res-pill" style="color:#B91C1C;">🎲 テキトウ正解: ${luckyCnt}（12時間後再確認）</span>` : ""}
                  </div>`
                : ""
            }
            ${
              actions.length > 0
                ? `<div class="mls-res-actions" data-mls-res-actions>
                    ${actions.map((a, idx) => `<button type="button" class="mls-res-btn ${a.variant || ""}" data-mls-act="${idx}">${escapeHtml(a.label)}</button>`).join("")}
                  </div>`
                : ""
            }
          </div>

          <div class="mls-res-card">
            <div class="mls-res-head-row">
              <h3 class="mls-res-title" style="font-size:0.92rem;">🏆 過去の成績・ベスト履歴</h3>
              <span style="font-size:0.71rem;color:#64748B;">上位5件</span>
            </div>
            <div class="mls-res-rank-list">${rankHtml}</div>
          </div>
        </div>

        <section class="mls-res-review-sec" aria-label="今回の解答結果と全問解説">
          <div class="mls-res-review-head">
            <div>
              <h3 class="mls-res-title" style="font-size:0.98rem;">📋 今回の解答結果（全問「なぜこの答えか」解説つき）</h3>
              <div style="font-size:0.78rem;color:#64748B;margin-top:2px;">全 ${total} 問中 <strong>${correct} 問正解</strong> ／ 不正解 <strong>${wrongCount} 問</strong>（各問題をクリックすると解説が開きます）</div>
            </div>
          </div>
          <div class="mls-res-controls">
            <label class="mls-res-filter-lbl">
              <input type="checkbox" data-mls-wrong-only />
              <span>不正解・未回答のみ表示（${wrongCount}件）</span>
            </label>
            <div style="display:flex;gap:6px;margin-left:auto;">
              <button type="button" class="mls-res-mini-btn" data-mls-expand-all>▼ すべて開く</button>
              <button type="button" class="mls-res-mini-btn" data-mls-collapse-all>▶ すべて閉じる</button>
            </div>
          </div>
          <div class="mls-res-list" data-mls-res-list>${listHtml}</div>
          <div data-mls-empty-filter style="display:none;text-align:center;padding:18px;font-size:0.84rem;color:#059669;font-weight:800;">
            🎉 不正解・未回答の問題はありません！全問正解です！
          </div>
        </section>
      </div>
    `;

    // Wire action buttons
    actions.forEach((a, idx) => {
      const btn = container.querySelector(`[data-mls-act="${idx}"]`);
      if (btn && typeof a.onClick === "function") {
        btn.addEventListener("click", a.onClick);
      }
    });

    // Wire wrong-only filter & expand/collapse all
    const wrongChk = container.querySelector("[data-mls-wrong-only]");
    const listWrap = container.querySelector("[data-mls-res-list]");
    const emptyMsg = container.querySelector("[data-mls-empty-filter]");
    const expandAllBtn = container.querySelector("[data-mls-expand-all]");
    const collapseAllBtn = container.querySelector("[data-mls-collapse-all]");

    function applyFilter() {
      const onlyWrong = Boolean(wrongChk && wrongChk.checked);
      let visibleCount = 0;
      listWrap.querySelectorAll(".mls-res-item").forEach((el) => {
        const isOk = el.getAttribute("data-mls-correct") === "1";
        const hide = onlyWrong && isOk;
        el.style.display = hide ? "none" : "";
        if (!hide) visibleCount += 1;
      });
      if (emptyMsg) emptyMsg.style.display = visibleCount === 0 ? "block" : "none";
    }

    if (wrongChk) wrongChk.addEventListener("change", applyFilter);
    if (expandAllBtn) {
      expandAllBtn.addEventListener("click", () => {
        listWrap.querySelectorAll(".mls-res-item").forEach((el) => {
          if (el.style.display !== "none") el.open = true;
        });
      });
    }
    if (collapseAllBtn) {
      collapseAllBtn.addEventListener("click", () => {
        listWrap.querySelectorAll(".mls-res-item").forEach((el) => {
          el.open = false;
        });
      });
    }
  }

  function loadGitHubModule(onReady) {
    if (global.ManalabGitHub) {
      if (typeof onReady === "function") onReady();
      return;
    }
    const src = getRootPrefix() + "manalab-github.js";
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => {
      if (typeof onReady === "function") onReady();
    };
    s.onerror = () => toast("GitHub連携モジュールの読み込みに失敗しました", "warn");
    document.head.appendChild(s);
  }

  function openGitHubSync(tab) {
    loadGitHubModule(() => {
      if (global.ManalabGitHub && typeof global.ManalabGitHub.openModal === "function") {
        global.ManalabGitHub.openModal(tab);
      }
    });
  }

  function openAnkiExport(defaultSubject) {
    if (global.ManalabAnki && typeof global.ManalabAnki.openModal === "function") {
      global.ManalabAnki.openModal(defaultSubject);
      return;
    }
    const src = getRootPrefix() + "manalab-anki.js";
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => {
      if (global.ManalabAnki) global.ManalabAnki.openModal(defaultSubject);
    };
    s.onerror = () => toast("Ankiエクスポート機能の読み込みに失敗しました", "warn");
    document.head.appendChild(s);
  }

  global.ManalabSuite = {
    toast,
    openWhatsNew,
    closeWhatsNew,
    openCommandPalette,
    closeCommandPalette,
    openAnkiExport,
    openGitHubSync,
    openMobileGuide,
    openMobileSubjectsSheet,
    openMobileToolsSheet,
    closeMobileSheets,
    toggleTheme,
    toggleTimerPanel,
    refreshUnreadBadges,
    createActiveRecallBar,
    createPostAnswerPanel,
    renderExamResult,
    setQuizActive
  };
})(window);
