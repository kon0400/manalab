(function () {
  "use strict";

  const STYLE_ID = "manalab-reward-styles";
  let audioCtx = null;
  let soundEnabled = true;
  let rafId = null;
  let revealTimer = null;
  let currentOpts = null;

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .ml-reward-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: #030612;
        display: none;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition: opacity 0.35s ease;
        font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Yu Gothic", "Meiryo", -apple-system, sans-serif;
      }
      .ml-reward-overlay.active {
        display: flex;
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
      }
      .ml-reward-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
      }
      .ml-cinema-bar {
        position: absolute;
        left: 0;
        right: 0;
        height: 0;
        background: #000000;
        z-index: 2;
        transition: height 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ml-cinema-bar.top { top: 0; }
      .ml-cinema-bar.bottom { bottom: 0; }
      .ml-reward-overlay.active .ml-cinema-bar { height: 50px; }
      .ml-reward-bar-line {
        position: absolute;
        left: 0;
        bottom: 50px;
        height: 3px;
        width: 0%;
        z-index: 4;
        background: linear-gradient(90deg, #38BDF8, #F59E0B, #EC4899);
        box-shadow: 0 0 12px rgba(56, 189, 248, 0.9);
      }
      .ml-reward-top-ctrls {
        position: absolute;
        top: 10px;
        right: 18px;
        z-index: 5;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .ml-reward-mini-btn {
        padding: 5px 12px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.32);
        background: rgba(15, 23, 42, 0.75);
        color: #E2E8F0;
        font-size: 0.76rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
      }
      .ml-reward-mini-btn:hover { background: rgba(255, 255, 255, 0.2); color: #FFFFFF; }
      .ml-reward-stage {
        position: relative;
        z-index: 3;
        text-align: center;
        padding: 24px;
        max-width: 780px;
        pointer-events: none;
      }
      .ml-reward-kicker {
        display: inline-block;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.82rem;
        font-weight: 800;
        letter-spacing: 0.24em;
        color: #5EEAD4;
        text-shadow: 0 0 18px rgba(94, 234, 212, 0.85);
        opacity: 0;
        transform: translateY(14px) scale(0.92);
        transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .ml-reward-title {
        margin: 12px 0 10px;
        font-size: clamp(1.8rem, 5vw, 3.5rem);
        font-weight: 900;
        letter-spacing: 0.06em;
        line-height: 1.15;
        background: linear-gradient(90deg, #FDE68A 0%, #5EEAD4 35%, #38BDF8 70%, #C4B5FD 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0 0 26px rgba(56, 189, 248, 0.72));
        opacity: 0;
        transform: scale(1.22);
        transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .ml-reward-sub {
        margin: 0 auto 18px;
        font-size: clamp(0.94rem, 2.1vw, 1.18rem);
        font-weight: 700;
        color: #F8FAFC;
        text-shadow: 0 2px 14px rgba(0, 0, 0, 0.85);
        opacity: 0;
        transform: translateY(16px);
        transition: all 0.55s ease 0.15s;
      }
      .ml-reward-badges {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin-bottom: 24px;
        opacity: 0;
        transform: translateY(14px);
        transition: all 0.55s ease 0.3s;
      }
      .ml-reward-badge {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.78rem;
        font-weight: 800;
        padding: 5px 13px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.74);
        border: 1px solid rgba(147, 197, 253, 0.7);
        color: #F8FAFC;
        box-shadow: 0 0 16px rgba(56, 189, 248, 0.35);
      }
      .ml-reward-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
        opacity: 0;
        transform: translateY(16px);
        transition: all 0.5s ease 0.45s;
        pointer-events: none;
      }
      .ml-reward-overlay.active.revealed .ml-reward-actions {
        pointer-events: auto;
      }
      .ml-reward-overlay.revealed .ml-reward-kicker,
      .ml-reward-overlay.revealed .ml-reward-title,
      .ml-reward-overlay.revealed .ml-reward-sub,
      .ml-reward-overlay.revealed .ml-reward-badges,
      .ml-reward-overlay.revealed .ml-reward-actions {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      .ml-reward-go-btn {
        padding: 13px 26px;
        border-radius: 999px;
        border: 2px solid #FDE68A;
        background: linear-gradient(135deg, #0D9488 0%, #2563EB 50%, #7C3AED 100%);
        color: #FFFFFF;
        font-size: 0.98rem;
        font-weight: 900;
        letter-spacing: 0.04em;
        cursor: pointer;
        box-shadow: 0 0 28px rgba(56, 189, 248, 0.65);
        transition: transform 0.15s ease, box-shadow 0.15s ease;
        font-family: inherit;
      }
      .ml-reward-go-btn:hover { transform: scale(1.05); box-shadow: 0 0 38px rgba(253, 230, 138, 0.85); }
      .ml-reward-ghost-btn {
        padding: 11px 18px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.35);
        background: rgba(15, 23, 42, 0.68);
        color: #E2E8F0;
        font-size: 0.85rem;
        font-weight: 700;
        cursor: pointer;
        font-family: inherit;
      }
      .ml-reward-ghost-btn:hover { background: rgba(255, 255, 255, 0.16); color: #FFFFFF; }
      @media (max-width: 700px) {
        .ml-reward-overlay.active .ml-cinema-bar { height: 34px; }
        .ml-reward-bar-line { bottom: 34px; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureOverlay() {
    let el = document.getElementById("mlRewardOverlay");
    if (el) return el;
    el = document.createElement("div");
    el.id = "mlRewardOverlay";
    el.className = "ml-reward-overlay";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML = `
      <canvas id="mlRewardCanvas" class="ml-reward-canvas"></canvas>
      <div class="ml-cinema-bar top" aria-hidden="true"></div>
      <div class="ml-cinema-bar bottom" aria-hidden="true"></div>
      <div id="mlRewardBarLine" class="ml-reward-bar-line" aria-hidden="true"></div>
      <div class="ml-reward-top-ctrls">
        <button id="mlRewardSoundBtn" type="button" class="ml-reward-mini-btn">🔊 音 ON</button>
        <button id="mlRewardSkipBtn" type="button" class="ml-reward-mini-btn">✕ スキップ</button>
      </div>
      <div class="ml-reward-stage">
        <div id="mlRewardKicker" class="ml-reward-kicker"></div>
        <h2 id="mlRewardTitle" class="ml-reward-title"></h2>
        <p id="mlRewardSub" class="ml-reward-sub"></p>
        <div id="mlRewardBadges" class="ml-reward-badges"></div>
        <div class="ml-reward-actions">
          <button id="mlRewardGoBtn" type="button" class="ml-reward-go-btn"></button>
          <button id="mlRewardReplayBtn" type="button" class="ml-reward-ghost-btn">🔁 もう1回見る</button>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById("mlRewardSoundBtn").addEventListener("click", () => {
      if (!el.classList.contains("active")) return;
      soundEnabled = !soundEnabled;
      document.getElementById("mlRewardSoundBtn").textContent = soundEnabled ? "🔊 音 ON" : "🔇 音 OFF";
    });
    document.getElementById("mlRewardSkipBtn").addEventListener("click", () => {
      if (!el.classList.contains("active")) return;
      close(false);
    });
    document.getElementById("mlRewardGoBtn").addEventListener("click", () => {
      if (!el.classList.contains("active")) return;
      close(true);
    });
    document.getElementById("mlRewardReplayBtn").addEventListener("click", () => {
      if (!el.classList.contains("active")) return;
      if (currentOpts) play(currentOpts);
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.classList.contains("active")) close(false);
    });
    return el;
  }

  function playSynthFanfare() {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const ctx = audioCtx;
      const now = ctx.currentTime;

      // Riser
      const riser = ctx.createOscillator();
      const rg = ctx.createGain();
      const flt = ctx.createBiquadFilter();
      riser.type = "sawtooth";
      riser.frequency.setValueAtTime(145, now);
      riser.frequency.exponentialRampToValueAtTime(880, now + 1.0);
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(340, now);
      flt.frequency.exponentialRampToValueAtTime(3900, now + 1.0);
      rg.gain.setValueAtTime(0.001, now);
      rg.gain.linearRampToValueAtTime(0.08, now + 0.85);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
      riser.connect(flt);
      flt.connect(rg);
      rg.connect(ctx.destination);
      riser.start(now);
      riser.stop(now + 1.08);

      // Sub impact
      const boom = ctx.createOscillator();
      const bg = ctx.createGain();
      boom.type = "sine";
      boom.frequency.setValueAtTime(155, now + 1.02);
      boom.frequency.exponentialRampToValueAtTime(36, now + 1.65);
      bg.gain.setValueAtTime(0.24, now + 1.02);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 1.7);
      boom.connect(bg);
      bg.connect(ctx.destination);
      boom.start(now + 1.02);
      boom.stop(now + 1.72);

      // Victory arpeggio
      [
        { f: 523.25, t: 1.05, d: 0.45 },
        { f: 659.25, t: 1.15, d: 0.45 },
        { f: 783.99, t: 1.25, d: 0.45 },
        { f: 987.77, t: 1.35, d: 0.50 },
        { f: 1046.5, t: 1.47, d: 1.15 },
        { f: 1318.5, t: 1.60, d: 1.15 }
      ].forEach((n) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.f, now + n.t);
        g.gain.setValueAtTime(0.001, now + n.t);
        g.gain.linearRampToValueAtTime(0.11, now + n.t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, now + n.t + n.d);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.05);
      });

      // Pad chord
      [261.63, 329.63, 392.0, 587.33].forEach((freq) => {
        const pad = ctx.createOscillator();
        const pg = ctx.createGain();
        pad.type = "sine";
        pad.frequency.setValueAtTime(freq, now + 1.05);
        pg.gain.setValueAtTime(0.001, now + 1.05);
        pg.gain.linearRampToValueAtTime(0.045, now + 1.28);
        pg.gain.exponentialRampToValueAtTime(0.0008, now + 3.2);
        pad.connect(pg);
        pg.connect(ctx.destination);
        pad.start(now + 1.05);
        pad.stop(now + 3.25);
      });
    } catch (e) {}
  }

  function close(runCallback) {
    const overlay = document.getElementById("mlRewardOverlay");
    if (!overlay || !overlay.classList.contains("active")) return;
    const cb = runCallback && currentOpts && typeof currentOpts.onGo === "function" ? currentOpts.onGo : null;
    currentOpts = null;
    overlay.classList.remove("active", "revealed");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
    if (overlay._resizeHandler) {
      window.removeEventListener("resize", overlay._resizeHandler);
      overlay._resizeHandler = null;
    }
    if (cb) {
      cb();
    }
  }

  function play(opts) {
    ensureStyles();
    const overlay = ensureOverlay();
    currentOpts = opts || {};

    const palette = currentOpts.palette || ["#5EEAD4", "#38BDF8", "#FDE68A", "#C4B5FD", "#34D399", "#F472B6", "#FFFFFF"];
    const canvas = document.getElementById("mlRewardCanvas");
    const bar = document.getElementById("mlRewardBarLine");
    const ctx = canvas.getContext("2d");

    document.getElementById("mlRewardKicker").textContent =
      currentOpts.kicker || "⚡ MANALAB IGNITION • INPUT COMPLETE ⚡";
    document.getElementById("mlRewardTitle").textContent =
      currentOpts.title || "INPUT COMPLETE!!";
    document.getElementById("mlRewardSub").textContent =
      currentOpts.subtitle || "知識チャージ 100%！さあ、問題演習で一気に定着させよう！";
    document.getElementById("mlRewardGoBtn").textContent =
      currentOpts.goLabel || "🚀 いざ STEP 2：問題演習へ突入！ →";

    const badgesEl = document.getElementById("mlRewardBadges");
    badgesEl.innerHTML = "";
    (currentOpts.badges || []).forEach((txt) => {
      const sp = document.createElement("span");
      sp.className = "ml-reward-badge";
      sp.textContent = txt;
      badgesEl.appendChild(sp);
    });

    if (rafId) cancelAnimationFrame(rafId);
    if (revealTimer) clearTimeout(revealTimer);

    overlay.removeAttribute("aria-hidden");
    overlay.classList.remove("revealed");
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
    bar.style.width = "0%";

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    overlay._resizeHandler = resize;

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    const chargeParticles = Array.from({ length: 130 }, () => ({
      angle: Math.random() * Math.PI * 2,
      dist: 180 + Math.random() * Math.max(W(), H()) * 0.55,
      speed: 0.045 + Math.random() * 0.055,
      size: 1.5 + Math.random() * 2.8,
      color: palette[Math.floor(Math.random() * palette.length)]
    }));

    const stars = Array.from({ length: 110 }, () => ({
      x: (Math.random() - 0.5) * W() * 1.4,
      y: (Math.random() - 0.5) * H() * 1.4,
      z: 0.2 + Math.random() * 1.8,
      color: palette[Math.floor(Math.random() * Math.min(4, palette.length))]
    }));

    let burstParticles = [];
    let shockwaves = [];
    let burstTriggered = false;

    function triggerBurst() {
      burstTriggered = true;
      const cx = W() / 2;
      const cy = H() / 2;
      shockwaves = [
        { r: 10, maxR: Math.max(W(), H()) * 0.72, color: palette[0], width: 8, alpha: 1, speed: 24 },
        { r: 4, maxR: Math.max(W(), H()) * 0.62, color: palette[1] || palette[0], width: 6, alpha: 0.95, speed: 18 },
        { r: 0, maxR: Math.max(W(), H()) * 0.52, color: palette[2] || "#FDE68A", width: 4, alpha: 0.9, speed: 13 }
      ];
      burstParticles = Array.from({ length: 210 }, () => {
        const a = Math.random() * Math.PI * 2;
        const v = 3 + Math.random() * 16;
        return {
          x: cx,
          y: cy,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          size: 2 + Math.random() * 4.2,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          decay: 0.008 + Math.random() * 0.012,
          isStreak: Math.random() < 0.45
        };
      });
    }

    playSynthFanfare();
    const startTime = performance.now();
    const BURST_TIME = 1040;
    const BAR_DURATION = 3400;

    revealTimer = setTimeout(() => {
      overlay.classList.add("revealed");
    }, 1200);

    function frame(now) {
      const elapsed = now - startTime;
      const cx = W() / 2;
      const cy = H() / 2;

      ctx.fillStyle = elapsed < BURST_TIME ? "rgba(3, 6, 18, 0.28)" : "rgba(3, 6, 18, 0.22)";
      ctx.fillRect(0, 0, W(), H());
      bar.style.width = `${Math.min(100, (elapsed / BAR_DURATION) * 100)}%`;

      const warpSpeed = elapsed < BURST_TIME ? 0.016 : 0.032;
      stars.forEach((s) => {
        s.z -= warpSpeed;
        if (s.z <= 0.05) {
          s.x = (Math.random() - 0.5) * W() * 1.4;
          s.y = (Math.random() - 0.5) * H() * 1.4;
          s.z = 1.9;
        }
        const px = cx + s.x / s.z;
        const py = cy + s.y / s.z;
        const px2 = cx + s.x / (s.z + warpSpeed * 2.4);
        const py2 = cy + s.y / (s.z + warpSpeed * 2.4);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = Math.min(0.85, (2 - s.z) * 0.55);
        ctx.lineWidth = Math.max(1, (2 - s.z) * 1.4);
        ctx.beginPath();
        ctx.moveTo(px2, py2);
        ctx.lineTo(px, py);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      if (elapsed < BURST_TIME) {
        const t = elapsed / BURST_TIME;
        const coreR = 12 + t * 44;

        chargeParticles.forEach((p) => {
          p.angle += p.speed * (1 + t * 2.4);
          p.dist *= (1 - 0.038 - t * 0.045);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(p.angle) * p.dist, cy + Math.sin(p.angle) * p.dist, p.size, 0, Math.PI * 2);
          ctx.fill();
        });

        [palette[0], palette[1] || "#38BDF8", palette[2] || "#FDE68A"].forEach((col, i) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((i * Math.PI) / 3 + elapsed * 0.004 * (1 + t * 3));
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.shadowColor = col;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.ellipse(0, 0, 125 * (1 - t * 0.42), 42 * (1 - t * 0.42), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        });

        const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR * 2.5);
        grad.addColorStop(0, "#FFFFFF");
        grad.addColorStop(0.35, palette[0]);
        grad.addColorStop(0.7, "rgba(56, 189, 248, 0.45)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        if (!burstTriggered) triggerBurst();
        const sinceBurst = elapsed - BURST_TIME;
        if (sinceBurst < 260) {
          ctx.fillStyle = `rgba(255, 250, 235, ${Math.max(0, 1 - sinceBurst / 260) * 0.85})`;
          ctx.fillRect(0, 0, W(), H());
        }
        shockwaves.forEach((sw) => {
          sw.r += sw.speed;
          sw.speed *= 0.96;
          sw.alpha = Math.max(0, 1 - sw.r / sw.maxR);
          if (sw.alpha > 0.01) {
            ctx.save();
            ctx.strokeStyle = sw.color;
            ctx.globalAlpha = sw.alpha;
            ctx.lineWidth = sw.width;
            ctx.shadowColor = sw.color;
            ctx.shadowBlur = 22;
            ctx.beginPath();
            ctx.arc(cx, cy, sw.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        });
        burstParticles.forEach((p) => {
          const prevX = p.x;
          const prevY = p.y;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.975;
          p.vy *= 0.975;
          p.vy += 0.04;
          p.alpha -= p.decay;
          if (p.alpha <= 0) return;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          if (p.isStreak) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size * 0.7;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          } else {
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
        if (Math.random() < 0.45) {
          burstParticles.push({
            x: Math.random() * W(),
            y: H() + 10,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -(1.8 + Math.random() * 3.2),
            size: 1.5 + Math.random() * 2.5,
            color: palette[Math.floor(Math.random() * palette.length)],
            alpha: 0.9,
            decay: 0.006,
            isStreak: false
          });
        }
        if (burstParticles.length > 320) {
          burstParticles = burstParticles.filter((p) => p.alpha > 0);
        }
      }
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
  }

  window.ManalabReward = { play, close };
})();
