(function (global) {
  "use strict";

  const CORE_KEY = "manalab_core_v1";
  const LEGACY_KEYS = {
    bosc: "bosc_portal_qa_checked_v2",
    db: "db_rpg_quest_save_v1",
    dm: "dm_quiz_progress_v1",
    ac: "acoustics_exam_progress_v1",
    ph: "physics_10_11_progress_v1",
    card: "card_quiz_progress_v1"
  };

  const SUBJECT_META = {
    bosc: {
      id: "bosc",
      name: "BoSC 参考文献",
      short: "BoSC",
      color: "#2563EB",
      softBg: "#EFF6FF",
      href: "bosc-portal/index.html",
      srsHref: "bosc-portal/index.html?mode=rehearsal",
      totalItems: 14
    },
    db: {
      id: "db",
      name: "データベース工学問題集",
      short: "DB工学",
      color: "#4F46E5",
      softBg: "#EEF2FF",
      href: "db-quest/index.html?from=portal",
      srsHref: "db-quest/index.html?from=portal&mode=srs",
      totalItems: 45
    },
    dm: {
      id: "dm",
      name: "データマイニング問題集",
      short: "DM",
      color: "#0D9488",
      softBg: "#F0FDFA",
      href: "dm-quiz/index.html",
      srsHref: "dm-quiz/index.html?mode=srs",
      totalItems: 55
    },
    ac: {
      id: "ac",
      name: "音響工学応用 期末対策",
      short: "音響",
      color: "#7C3AED",
      softBg: "#F5F3FF",
      href: "acoustics-exam/index.html",
      srsHref: "acoustics-exam/index.html?tab=quiz&mode=srs",
      totalItems: 42
    },
    ph: {
      id: "ph",
      name: "物理の世界と先端技術",
      short: "物理",
      color: "#EA580C",
      softBg: "#FFF7ED",
      href: "physics-10-11/index.html",
      srsHref: "physics-10-11/index.html?step=practice#sec-extra",
      totalItems: 46
    },
    card: {
      id: "card",
      name: "カード名当てクイズ",
      short: "カード",
      color: "#E11D48",
      softBg: "#FFF1F2",
      href: "card-quiz/index.html",
      srsHref: "card-quiz/index.html?step=quiz&mode=srs",
      totalItems: 50
    }
  };

  const ERROR_TYPES = [
    { id: "knowledge", label: "知識・定義不足" },
    { id: "confusion", label: "用語・公式の混同" },
    { id: "misread", label: "問題文の読み違い" },
    { id: "calc", label: "計算・手順ミス" },
    { id: "trap", label: "引っかけ選択肢" },
    { id: "recall", label: "思い出せなかった" }
  ];

  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  function toDateKey(date) {
    const d = date instanceof Date ? date : new Date(date || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function makeItemKey(subject, itemId) {
    return `${subject}:${itemId}`;
  }

  function createDefaultState() {
    return {
      version: 1,
      srs: {},
      notes: {},
      bookmarks: {},
      dailyLog: {},
      goals: {
        dailyQuestions: 15,
        dailyMinutes: 25
      },
      exams: {},
      prefs: {
        theme: "light",
        soundEnabled: true,
        confidenceEnabled: true,
        pomodoroWork: 25,
        pomodoroBreak: 5,
        lastSeenVersion: null
      },
      metaStats: {
        highCorrect: 0,
        midCorrect: 0,
        lowCorrect: 0,
        highWrong: 0,
        midWrong: 0,
        lowWrong: 0
      },
      records: {
        cardSpeedBest60: 0,
        cardSprintBest10Ms: null
      },
      examHistory: {},
      updatedAt: new Date().toISOString()
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(CORE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        srs: parsed.srs && typeof parsed.srs === "object" ? parsed.srs : {},
        notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {},
        bookmarks: parsed.bookmarks && typeof parsed.bookmarks === "object" ? parsed.bookmarks : {},
        dailyLog: parsed.dailyLog && typeof parsed.dailyLog === "object" ? parsed.dailyLog : {},
        goals: { ...def.goals, ...(parsed.goals || {}) },
        exams: parsed.exams && typeof parsed.exams === "object" ? parsed.exams : {},
        prefs: { ...def.prefs, ...(parsed.prefs || {}) },
        metaStats: { ...def.metaStats, ...(parsed.metaStats || {}) },
        records: { ...def.records, ...(parsed.records || {}) }
      };
    } catch (e) {
      return createDefaultState();
    }
  }

  function saveState(state) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(CORE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage quota fallback
    }
    try {
      global.dispatchEvent(new CustomEvent("manalab:updated", { detail: { updatedAt: state.updatedAt } }));
    } catch (e) {}
    return state;
  }

  function getTodayBucket(state, dateKey) {
    const k = dateKey || toDateKey(new Date());
    if (!state.dailyLog[k]) {
      state.dailyLog[k] = { answered: 0, correct: 0, focusMinutes: 0, subjects: {} };
    }
    if (!state.dailyLog[k].subjects) {
      state.dailyLog[k].subjects = {};
    }
    return state.dailyLog[k];
  }

  /**
   * Predicted memory retention R(t) = exp(-t / S) in range 0..100
   * Using Ebbinghaus / FSRS-inspired stability curve where R(interval) ~= 85%
   */
  function getRetention(card, nowMs) {
    if (!card || !card.lastReviewedAt) return 0;
    const now = typeof nowMs === "number" ? nowMs : Date.now();
    const elapsedDays = Math.max(0, (now - card.lastReviewedAt) / MS_PER_DAY);
    const stability = Math.max(0.25, card.stability || Math.max(0.5, (card.intervalDays || 1) * 1.4));
    const r = Math.exp((-elapsedDays * 0.25) / stability);
    return Math.max(0, Math.min(100, Math.round(r * 100)));
  }

  /**
   * Confidence-Weighted SM-2 + Stability Scheduler
   */
  function recordReview(subject, itemId, opts) {
    const o = opts || {};
    const isCorrect = !!o.isCorrect;
    const confidence = ["high", "mid", "low"].includes(o.confidence) ? o.confidence : "high";
    const now = Date.now();
    const key = makeItemKey(subject, itemId);
    const state = loadState();

    const prev = state.srs[key] || {
      key,
      subject,
      itemId: String(itemId),
      title: o.title || String(itemId),
      unit: o.unit || "",
      reps: 0,
      lapses: 0,
      easeFactor: 2.5,
      intervalDays: 0,
      stability: 0.6,
      totalAttempts: 0,
      totalCorrect: 0,
      lastReviewedAt: null,
      nextReviewAt: now,
      lastConfidence: confidence,
      lastCorrect: isCorrect,
      flags: []
    };

    // Map (isCorrect, confidence, hintUsed) -> SM-2 quality 0..5
    let quality = 3;
    let statusTag = "mastered";
    const flags = new Set(Array.isArray(prev.flags) ? prev.flags : []);
    flags.delete("lucky_guess");
    flags.delete("ambiguous_correct");
    flags.delete("overconfident_error");

    if (isCorrect) {
      if (confidence === "low") {
        quality = 3;
        statusTag = "lucky_guess";
        flags.add("lucky_guess");
      } else if (confidence === "mid") {
        quality = 3;
        statusTag = "ambiguous_correct";
        flags.add("ambiguous_correct");
      } else if (o.hintUsed) {
        quality = 4;
        statusTag = "hint_correct";
      } else {
        quality = 5;
        statusTag = "mastered";
      }
    } else {
      quality = 1;
      statusTag = confidence === "low" ? "guess_wrong" : confidence === "mid" ? "ambiguous_wrong" : "normal_wrong";
    }

    let reps = prev.reps || 0;
    let lapses = prev.lapses || 0;
    let ef = prev.easeFactor || 2.5;
    let intervalDays = prev.intervalDays || 0;
    let stability = prev.stability || 0.6;

    if (quality < 3) {
      reps = 0;
      lapses += 1;
      intervalDays = 0.25; // 6 hours priority review for wrong answers
      stability = Math.max(0.25, stability * 0.45);
      ef = Math.max(1.3, ef - 0.2);
    } else {
      reps += 1;
      if (statusTag === "lucky_guess") {
        // Random/lucky guess: short 12-hour confirmation interval
        intervalDays = 0.5;
        stability = Math.max(0.6, Math.min(stability * 1.05, 1.0));
      } else if (statusTag === "ambiguous_correct") {
        // Ambiguous correct: 1-day confirmation interval
        intervalDays = 1;
        stability = Math.max(0.9, Math.min(stability * 1.2, 1.8));
      } else if (reps === 1) {
        intervalDays = quality === 5 ? 2 : 1;
        stability = quality === 5 ? 2.2 : 1.3;
      } else if (reps === 2) {
        intervalDays = quality === 5 ? 5 : 3;
        stability = quality === 5 ? 5.5 : 3.4;
      } else {
        const mult = quality === 5 ? ef * 1.15 : quality === 4 ? ef : ef * 0.85;
        intervalDays = Math.min(90, Math.max(1, Math.round(intervalDays * mult)));
        stability = Math.min(120, Number((stability * (quality === 5 ? 2.1 : quality === 4 ? 1.7 : 1.3)).toFixed(2)));
      }
      ef = Math.max(1.3, Math.min(3.0, Number((ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))));
    }

    const nextReviewAt = now + Math.round(intervalDays * MS_PER_DAY);
    const updatedCard = {
      ...prev,
      title: o.title || prev.title,
      unit: o.unit !== undefined ? o.unit : prev.unit,
      reps,
      lapses,
      easeFactor: ef,
      intervalDays,
      stability,
      totalAttempts: (prev.totalAttempts || 0) + 1,
      totalCorrect: (prev.totalCorrect || 0) + (isCorrect ? 1 : 0),
      lastReviewedAt: now,
      nextReviewAt,
      lastConfidence: confidence,
      lastCorrect: isCorrect,
      lastStatus: statusTag,
      flags: Array.from(flags)
    };

    state.srs[key] = updatedCard;

    // Update metacognition counters
    const metaKey = `${confidence}${isCorrect ? "Correct" : "Wrong"}`;
    if (typeof state.metaStats[metaKey] === "number") {
      state.metaStats[metaKey] += 1;
    }

    // Update daily log
    const bucket = getTodayBucket(state);
    bucket.answered += 1;
    if (isCorrect) bucket.correct += 1;
    bucket.subjects[subject] = (bucket.subjects[subject] || 0) + 1;

    saveState(state);

    return {
      card: updatedCard,
      statusTag,
      intervalLabel: formatInterval(intervalDays),
      retentionAfter: getRetention(updatedCard, now),
      todayAnswered: bucket.answered,
      goalReachedJustNow: bucket.answered === state.goals.dailyQuestions
    };
  }

  function updateLastConfidence(subject, itemId, newConfidence) {
    if (!["high", "mid", "low"].includes(newConfidence)) return null;
    const state = loadState();
    const key = makeItemKey(subject, itemId);
    const card = state.srs[key];
    if (!card) return null;

    const oldConf = card.lastConfidence || "high";
    if (oldConf === newConfidence) {
      return { card, statusTag: card.lastStatus, intervalLabel: formatInterval(card.intervalDays) };
    }

    const suffix = card.lastCorrect ? "Correct" : "Wrong";
    const oldMeta = `${oldConf}${suffix}`;
    const newMeta = `${newConfidence}${suffix}`;
    if (typeof state.metaStats[oldMeta] === "number" && state.metaStats[oldMeta] > 0) {
      state.metaStats[oldMeta] -= 1;
    }
    if (typeof state.metaStats[newMeta] === "number") {
      state.metaStats[newMeta] += 1;
    }

    const flags = new Set(Array.isArray(card.flags) ? card.flags : []);
    flags.delete("lucky_guess");
    flags.delete("ambiguous_correct");
    flags.delete("overconfident_error");

    const now = Date.now();
    let statusTag = card.lastStatus || "mastered";
    let intervalDays = card.intervalDays || 1;

    if (card.lastCorrect) {
      if (newConfidence === "low") {
        statusTag = "lucky_guess";
        flags.add("lucky_guess");
        intervalDays = 0.5;
      } else if (newConfidence === "mid") {
        statusTag = "ambiguous_correct";
        flags.add("ambiguous_correct");
        intervalDays = 1;
      } else {
        statusTag = "mastered";
        intervalDays = Math.max(2, card.intervalDays || 2);
      }
    } else {
      statusTag = newConfidence === "low" ? "guess_wrong" : newConfidence === "mid" ? "ambiguous_wrong" : "normal_wrong";
    }

    const updatedCard = {
      ...card,
      lastConfidence: newConfidence,
      lastStatus: statusTag,
      intervalDays,
      nextReviewAt: now + Math.round(intervalDays * MS_PER_DAY),
      flags: Array.from(flags)
    };
    state.srs[key] = updatedCard;
    saveState(state);

    return {
      card: updatedCard,
      statusTag,
      intervalLabel: formatInterval(intervalDays)
    };
  }

  function formatInterval(days) {
    if (days < 0.25) return "3時間後";
    if (days < 0.9) return "12時間後";
    if (days < 1.5) return "明日（1日後）";
    if (days < 30) return `${Math.round(days)}日後`;
    const months = Math.round(days / 30);
    return `約${months}ヶ月後`;
  }

  function logFocusMinutes(minutes, subject) {
    const mins = Math.max(0, Math.round(Number(minutes) || 0));
    if (mins <= 0) return null;
    const state = loadState();
    const bucket = getTodayBucket(state);
    const prevMins = bucket.focusMinutes || 0;
    bucket.focusMinutes = prevMins + mins;
    if (subject) {
      bucket.subjects[subject] = (bucket.subjects[subject] || 0);
    }
    saveState(state);
    return {
      todayMinutes: bucket.focusMinutes,
      goalReachedJustNow: prevMins < state.goals.dailyMinutes && bucket.focusMinutes >= state.goals.dailyMinutes
    };
  }

  function getDueItems(subject, limit) {
    const state = loadState();
    const now = Date.now();
    const items = Object.values(state.srs)
      .filter((c) => !subject || c.subject === subject)
      .map((c) => ({
        ...c,
        retention: getRetention(c, now),
        isDue: (c.nextReviewAt || 0) <= now || !c.lastCorrect || (c.flags && c.flags.length > 0)
      }))
      .filter((c) => c.isDue)
      .sort((a, b) => {
        // Priority: overconfident_error > lastCorrect=false > lucky_guess > lowest retention > oldest due
        const score = (x) => {
          let s = 0;
          if (x.flags && x.flags.includes("overconfident_error")) s -= 1000;
          if (!x.lastCorrect) s -= 500;
          if (x.flags && x.flags.includes("lucky_guess")) s -= 250;
          s += x.retention;
          return s;
        };
        const diff = score(a) - score(b);
        if (diff !== 0) return diff;
        return (a.nextReviewAt || 0) - (b.nextReviewAt || 0);
      });
    return typeof limit === "number" ? items.slice(0, limit) : items;
  }

  function getAllSrsItems(subject) {
    const state = loadState();
    const now = Date.now();
    return Object.values(state.srs)
      .filter((c) => !subject || c.subject === subject)
      .map((c) => ({
        ...c,
        retention: getRetention(c, now),
        isDue: (c.nextReviewAt || 0) <= now || !c.lastCorrect
      }));
  }

  function getUpcomingForecast(days) {
    const n = days || 7;
    const state = loadState();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const result = [];
    for (let i = 0; i < n; i++) {
      const dayStart = startOfToday + i * MS_PER_DAY;
      const dayEnd = dayStart + MS_PER_DAY;
      const d = new Date(dayStart);
      let count = 0;
      Object.values(state.srs).forEach((c) => {
        const next = c.nextReviewAt || 0;
        if (i === 0) {
          if (next < dayEnd || !c.lastCorrect) count++;
        } else {
          if (next >= dayStart && next < dayEnd) count++;
        }
      });
      result.push({
        dateKey: toDateKey(d),
        label: i === 0 ? "今日" : `${d.getMonth() + 1}/${d.getDate()}`,
        weekday: ["日", "月", "火", "水", "木", "金", "土"][d.getDay()],
        count
      });
    }
    return result;
  }

  function getStreakInfo() {
    const state = loadState();
    const today = new Date();
    const todayKey = toDateKey(today);
    const todayLog = state.dailyLog[todayKey] || { answered: 0, correct: 0, focusMinutes: 0, subjects: {} };

    const isActiveDay = (log) => log && ((log.answered || 0) > 0 || (log.focusMinutes || 0) > 0);

    // Current streak (includes today if active, or yesterday if today not yet studied)
    let current = 0;
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!isActiveDay(state.dailyLog[toDateKey(cursor)])) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (isActiveDay(state.dailyLog[toDateKey(cursor)])) {
      current += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Longest streak across all recorded dates
    const activeDates = Object.keys(state.dailyLog)
      .filter((k) => isActiveDay(state.dailyLog[k]))
      .sort();
    let longest = 0;
    let run = 0;
    let prevTime = null;
    activeDates.forEach((k) => {
      const [y, m, d] = k.split("-").map(Number);
      const t = new Date(y, m - 1, d).getTime();
      if (prevTime !== null && Math.round((t - prevTime) / MS_PER_DAY) === 1) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > longest) longest = run;
      prevTime = t;
    });

    const totalDaysStudied = activeDates.length;
    const totalAnsweredAllTime = Object.values(state.dailyLog).reduce((acc, d) => acc + (d.answered || 0), 0);
    const totalFocusMinutesAllTime = Object.values(state.dailyLog).reduce((acc, d) => acc + (d.focusMinutes || 0), 0);

    return {
      current,
      longest: Math.max(longest, current),
      todayKey,
      todayAnswered: todayLog.answered || 0,
      todayCorrect: todayLog.correct || 0,
      todayMinutes: todayLog.focusMinutes || 0,
      dailyQuestionGoal: state.goals.dailyQuestions,
      dailyMinuteGoal: state.goals.dailyMinutes,
      totalDaysStudied,
      totalAnsweredAllTime,
      totalFocusMinutesAllTime
    };
  }

  function getHeatmapDays(numDays) {
    const count = numDays || 84; // 12 weeks
    const state = loadState();
    const today = new Date();
    const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const days = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(base.getTime() - i * MS_PER_DAY);
      const key = toDateKey(d);
      const log = state.dailyLog[key] || { answered: 0, correct: 0, focusMinutes: 0 };
      const score = (log.answered || 0) + Math.floor((log.focusMinutes || 0) / 5);
      const level = score === 0 ? 0 : score < 5 ? 1 : score < 15 ? 2 : score < 30 ? 3 : 4;
      days.push({
        dateKey: key,
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        weekday: d.getDay(),
        answered: log.answered || 0,
        correct: log.correct || 0,
        focusMinutes: log.focusMinutes || 0,
        level
      });
    }
    return days;
  }

  // Notes & Error Reflection
  function getNote(subject, itemId) {
    const state = loadState();
    return state.notes[makeItemKey(subject, itemId)] || null;
  }

  function saveNote(subject, itemId, data) {
    const state = loadState();
    const key = makeItemKey(subject, itemId);
    const text = (data.text || "").trim();
    const errorType = data.errorType || "";
    if (!text && !errorType) {
      delete state.notes[key];
    } else {
      state.notes[key] = {
        key,
        subject,
        itemId: String(itemId),
        title: data.title || String(itemId),
        unit: data.unit || "",
        text,
        errorType,
        updatedAt: new Date().toISOString()
      };
    }
    saveState(state);
    return state.notes[key] || null;
  }

  function getAllNotes(subject) {
    const state = loadState();
    return Object.values(state.notes)
      .filter((n) => !subject || n.subject === subject)
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  }

  // Bookmarks / Starred Items
  function isBookmarked(subject, itemId) {
    const state = loadState();
    return !!state.bookmarks[makeItemKey(subject, itemId)];
  }

  function toggleBookmark(subject, itemId, meta) {
    const state = loadState();
    const key = makeItemKey(subject, itemId);
    let active = false;
    if (state.bookmarks[key]) {
      delete state.bookmarks[key];
      active = false;
    } else {
      state.bookmarks[key] = {
        key,
        subject,
        itemId: String(itemId),
        title: (meta && meta.title) || String(itemId),
        unit: (meta && meta.unit) || "",
        createdAt: new Date().toISOString()
      };
      active = true;
    }
    saveState(state);
    return active;
  }

  function getBookmarks(subject) {
    const state = loadState();
    return Object.values(state.bookmarks)
      .filter((b) => !subject || b.subject === subject)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }

  // Goals, Exams, Preferences
  function setGoals(dailyQuestions, dailyMinutes) {
    const state = loadState();
    state.goals.dailyQuestions = Math.max(1, Math.min(200, Number(dailyQuestions) || 15));
    state.goals.dailyMinutes = Math.max(5, Math.min(480, Number(dailyMinutes) || 25));
    saveState(state);
    return state.goals;
  }

  function setExamDate(subjectId, dateStr, label) {
    const state = loadState();
    if (!dateStr) {
      delete state.exams[subjectId];
    } else {
      state.exams[subjectId] = {
        subjectId,
        label: label || (SUBJECT_META[subjectId] ? SUBJECT_META[subjectId].name : subjectId),
        date: dateStr
      };
    }
    saveState(state);
    return state.exams;
  }

  function getPrefs() {
    return loadState().prefs;
  }

  function updatePrefs(patch) {
    const state = loadState();
    state.prefs = { ...state.prefs, ...(patch || {}) };
    saveState(state);
    applyTheme(state.prefs.theme);
    return state.prefs;
  }

  function updateRecords(patch) {
    const state = loadState();
    state.records = { ...state.records, ...(patch || {}) };
    saveState(state);
    return state.records;
  }

  function recordExamAttempt(subject, entry) {
    const state = loadState();
    if (!state.examHistory || typeof state.examHistory !== "object") {
      state.examHistory = {};
    }
    const list = Array.isArray(state.examHistory[subject]) ? state.examHistory[subject] : [];
    const total = Math.max(1, Number(entry.total) || 1);
    const correct = Math.max(0, Number(entry.correct) || 0);
    const pct = typeof entry.pct === "number" ? entry.pct : Math.round((correct / total) * 100);
    const prevBestPct = list.reduce((m, x) => Math.max(m, Number(x.pct) || 0), -1);
    const item = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      modeLabel: String(entry.modeLabel || "試験演習"),
      correct,
      total,
      pct,
      durationSec: typeof entry.durationSec === "number" && entry.durationSec >= 0 ? Math.round(entry.durationSec) : null,
      timestamp: new Date().toISOString()
    };
    const nextList = [item, ...list].slice(0, 30);
    state.examHistory[subject] = nextList;
    saveState(state);
    return {
      current: item,
      isNewBest: list.length === 0 || pct > prevBestPct,
      ranked: getExamHistory(subject)
    };
  }

  function getExamHistory(subject, limit) {
    const state = loadState();
    const list = (state.examHistory && Array.isArray(state.examHistory[subject])) ? state.examHistory[subject] : [];
    const sorted = [...list].sort((a, b) => {
      if ((b.pct || 0) !== (a.pct || 0)) return (b.pct || 0) - (a.pct || 0);
      if ((b.correct || 0) !== (a.correct || 0)) return (b.correct || 0) - (a.correct || 0);
      const aDur = a.durationSec != null ? a.durationSec : 999999;
      const bDur = b.durationSec != null ? b.durationSec : 999999;
      if (aDur !== bDur) return aDur - bDur;
      return new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime();
    });
    return sorted.slice(0, limit || 5);
  }

  function applyTheme(theme) {
    const t = theme || loadState().prefs.theme || "light";
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.setAttribute("data-manalab-theme", t);
      document.documentElement.style.colorScheme = t === "dark" ? "dark" : "light";
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", t === "dark" ? "#020617" : "#0A1E3D");
    }
    try {
      if (typeof window !== "undefined" && typeof CustomEvent === "function") {
        window.dispatchEvent(new CustomEvent("manalab:theme", { detail: { theme: t } }));
      }
    } catch (e) {}
    return t;
  }

  /**
   * Read live progress from all 6 legacy subject keys + merge SRS due/bookmark/note counts
   */
  function getSubjectOverview() {
    const state = loadState();
    const now = Date.now();
    const readJson = (k) => {
      try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    };

    const srsList = Object.values(state.srs);
    const countFor = (subId) => {
      const subCards = srsList.filter((c) => c.subject === subId);
      const due = subCards.filter((c) => (c.nextReviewAt || 0) <= now || !c.lastCorrect || (c.flags && c.flags.length > 0)).length;
      const avgRet = subCards.length > 0
        ? Math.round(subCards.reduce((a, c) => a + getRetention(c, now), 0) / subCards.length)
        : null;
      const notesCount = Object.values(state.notes).filter((n) => n.subject === subId).length;
      const bookmarksCount = Object.values(state.bookmarks).filter((b) => b.subject === subId).length;
      return { tracked: subCards.length, due, avgRetention: avgRet, notesCount, bookmarksCount };
    };

    // 1. BoSC
    const boscRaw = readJson(LEGACY_KEYS.bosc) || {};
    const boscDone = Object.values(boscRaw).filter(Boolean).length;

    // 2. DB Quest
    const dbRaw = readJson(LEGACY_KEYS.db) || {};
    const dbSolved = Array.isArray(dbRaw.solvedQuestionIds) ? dbRaw.solvedQuestionIds.length : 0;
    const dbWeak = Array.isArray(dbRaw.weakQuestionIds) ? dbRaw.weakQuestionIds.length : 0;
    const dbAcc = dbRaw.totalAnswered > 0 ? Math.round((dbRaw.totalCorrect / dbRaw.totalAnswered) * 100) : null;

    // 3. DM Quiz
    const dmRaw = readJson(LEGACY_KEYS.dm) || {};
    const dmSolved = Array.isArray(dmRaw.solvedIds) ? dmRaw.solvedIds.length : 0;
    const dmWeak = Array.isArray(dmRaw.weakIds) ? dmRaw.weakIds.length : 0;
    const dmAcc = dmRaw.totalAnswered > 0 ? Math.round((dmRaw.totalCorrect / dmRaw.totalAnswered) * 100) : null;

    // 4. Acoustics
    const acRaw = readJson(LEGACY_KEYS.ac) || {};
    const acSolved = Array.isArray(acRaw.solvedIds) ? acRaw.solvedIds.length : 0;
    const acWeak = Array.isArray(acRaw.weakIds) ? acRaw.weakIds.length : 0;
    const acAcc = acRaw.totalAnswered > 0 ? Math.round((acRaw.totalCorrect / acRaw.totalAnswered) * 100) : null;

    // 5. Physics
    const phRaw = readJson(LEGACY_KEYS.ph) || {};
    const phDone =
      (typeof phRaw.mainBest === "number" ? phRaw.mainBest : 0) +
      (typeof phRaw.extraBest === "number" ? phRaw.extraBest : 0) +
      (Array.isArray(phRaw.mcSolved) ? phRaw.mcSolved.length : 0) +
      (Array.isArray(phRaw.extraSolved) ? phRaw.extraSolved.length : 0) +
      (Array.isArray(phRaw.essaysCompleted) ? phRaw.essaysCompleted.length : 0);

    // 6. Card Quiz
    const cqRaw = readJson(LEGACY_KEYS.card) || {};
    const cqSolved = Array.isArray(cqRaw.solvedCurated) ? cqRaw.solvedCurated.length : 0;
    const cqWeak = Array.isArray(cqRaw.weakNames) ? cqRaw.weakNames.length : 0;
    const cqAcc = cqRaw.totalAnswered > 0 ? Math.round((cqRaw.totalCorrect / cqRaw.totalAnswered) * 100) : null;

    const list = [
      { ...SUBJECT_META.bosc, done: boscDone, total: 14, weak: 0, accuracy: null, ...countFor("bosc") },
      { ...SUBJECT_META.db, done: dbSolved, total: 45, weak: dbWeak, accuracy: dbAcc, ...countFor("db") },
      { ...SUBJECT_META.dm, done: dmSolved, total: 55, weak: dmWeak, accuracy: dmAcc, ...countFor("dm") },
      { ...SUBJECT_META.ac, done: acSolved, total: 42, weak: acWeak, accuracy: acAcc, ...countFor("ac") },
      { ...SUBJECT_META.ph, done: phDone, total: 46, weak: 0, accuracy: null, ...countFor("ph") },
      { ...SUBJECT_META.card, done: cqSolved, total: 50, weak: cqWeak, accuracy: cqAcc, ...countFor("card") }
    ];

    return list.map((item) => ({
      ...item,
      pct: Math.min(100, Math.round((item.done / item.total) * 100)),
      exam: state.exams[item.id] || null
    }));
  }

  function getMetacognitionStats() {
    const state = loadState();
    const m = state.metaStats;
    const total = m.highCorrect + m.midCorrect + m.lowCorrect + m.highWrong + m.midWrong + m.lowWrong;
    const cards = Object.values(state.srs);
    const luckyGuesses = cards.filter((c) => c.flags && c.flags.includes("lucky_guess"));
    const overconfidentErrors = cards.filter((c) => c.flags && c.flags.includes("overconfident_error"));
    return {
      ...m,
      total,
      luckyGuesses,
      overconfidentErrors
    };
  }

  // Full Backup / Restore (including all 6 legacy keys + manalab_core_v1)
  function exportBackupJson() {
    const bundle = {
      format: "manalab-backup-v2",
      exportedAt: new Date().toISOString(),
      core: loadState(),
      subjects: {}
    };
    Object.entries(LEGACY_KEYS).forEach(([sub, k]) => {
      try {
        const raw = localStorage.getItem(k);
        if (raw) bundle.subjects[k] = JSON.parse(raw);
      } catch (e) {}
    });
    return JSON.stringify(bundle, null, 2);
  }

  function importBackupJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || parsed.format !== "manalab-backup-v2" || typeof parsed.core !== "object") {
      throw new Error("MANALAB のバックアップJSON形式ではありません。");
    }
    const def = createDefaultState();
    const mergedCore = {
      ...def,
      ...parsed.core,
      goals: { ...def.goals, ...(parsed.core.goals || {}) },
      prefs: { ...def.prefs, ...(parsed.core.prefs || {}) },
      metaStats: { ...def.metaStats, ...(parsed.core.metaStats || {}) },
      records: { ...def.records, ...(parsed.core.records || {}) }
    };
    saveState(mergedCore);
    if (parsed.subjects && typeof parsed.subjects === "object") {
      const allowedKeys = new Set(Object.values(LEGACY_KEYS));
      Object.entries(parsed.subjects).forEach(([k, val]) => {
        if (allowedKeys.has(k) && val !== undefined) {
          try {
            localStorage.setItem(k, JSON.stringify(val));
          } catch (e) {}
        }
      });
    }
    return true;
  }

  function unionArray(a, b) {
    const set = new Set(Array.isArray(a) ? a : []);
    if (Array.isArray(b)) b.forEach((x) => set.add(x));
    return Array.from(set);
  }

  function mergeSubjectData(key, localObj, remoteObj) {
    if (!localObj) return remoteObj;
    if (!remoteObj) return localObj;
    if (Array.isArray(localObj) && Array.isArray(remoteObj)) {
      return unionArray(localObj, remoteObj);
    }
    if (typeof localObj !== "object" || typeof remoteObj !== "object") {
      return remoteObj;
    }

    if (key === LEGACY_KEYS.bosc) {
      const out = { ...localObj };
      Object.entries(remoteObj).forEach(([k, v]) => {
        if (v) out[k] = true;
      });
      return out;
    }

    const out = { ...localObj, ...remoteObj };
    const arrayFields = [
      "clearedDungeons",
      "solvedIds",
      "weakIds",
      "mcSolved",
      "extraSolved",
      "essaysCompleted",
      "solvedCurated",
      "weakNames",
      "badges"
    ];
    arrayFields.forEach((f) => {
      if (Array.isArray(localObj[f]) || Array.isArray(remoteObj[f])) {
        out[f] = unionArray(localObj[f], remoteObj[f]);
      }
    });
    const maxFields = [
      "level",
      "xp",
      "totalAnswered",
      "totalCorrect",
      "bestCombo",
      "mainBest",
      "extraBest",
      "streak",
      "bestStreak"
    ];
    maxFields.forEach((f) => {
      if (typeof localObj[f] === "number" || typeof remoteObj[f] === "number") {
        out[f] = Math.max(Number(localObj[f]) || 0, Number(remoteObj[f]) || 0);
      }
    });
    return out;
  }

  /**
   * Smart non-destructive merge of remote backup JSON into local storage.
   * Safe for repeated cross-device sync (Mac <-> Smartphone).
   */
  function mergeBackupJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || parsed.format !== "manalab-backup-v2" || typeof parsed.core !== "object") {
      throw new Error("MANALAB の同期データ形式ではありません。");
    }

    const local = loadState();
    const remote = parsed.core || {};
    const def = createDefaultState();

    // 1. Merge SRS cards by latest lastReviewedAt
    const mergedSrs = { ...(local.srs || {}) };
    Object.entries(remote.srs || {}).forEach(([k, rCard]) => {
      const lCard = mergedSrs[k];
      if (!lCard) {
        mergedSrs[k] = rCard;
        return;
      }
      const lTime = lCard.lastReviewedAt ? new Date(lCard.lastReviewedAt).getTime() : 0;
      const rTime = rCard.lastReviewedAt ? new Date(rCard.lastReviewedAt).getTime() : 0;
      if (rTime >= lTime) mergedSrs[k] = rCard;
    });

    // 2. Merge dailyLog (idempotent max per day + subject union)
    const mergedLog = { ...(local.dailyLog || {}) };
    Object.entries(remote.dailyLog || {}).forEach(([day, rDay]) => {
      const lDay = mergedLog[day];
      if (!lDay) {
        mergedLog[day] = rDay;
        return;
      }
      mergedLog[day] = {
        questions: Math.max(lDay.questions || 0, rDay.questions || 0),
        correct: Math.max(lDay.correct || 0, rDay.correct || 0),
        focusMinutes: Math.max(lDay.focusMinutes || 0, rDay.focusMinutes || 0),
        subjects: unionArray(lDay.subjects, rDay.subjects)
      };
    });

    // 3. Merge notes by latest updatedAt
    const mergedNotes = { ...(local.notes || {}) };
    Object.entries(remote.notes || {}).forEach(([k, rNote]) => {
      const lNote = mergedNotes[k];
      if (!lNote) {
        mergedNotes[k] = rNote;
        return;
      }
      const lTime = lNote.updatedAt ? new Date(lNote.updatedAt).getTime() : 0;
      const rTime = rNote.updatedAt ? new Date(rNote.updatedAt).getTime() : 0;
      if (rTime >= lTime) mergedNotes[k] = rNote;
    });

    // 4. Merge bookmarks (union, keep newer)
    const mergedBookmarks = { ...(local.bookmarks || {}) };
    Object.entries(remote.bookmarks || {}).forEach(([k, rBm]) => {
      const lBm = mergedBookmarks[k];
      if (!lBm) {
        mergedBookmarks[k] = rBm;
        return;
      }
      const lTime = lBm.createdAt ? new Date(lBm.createdAt).getTime() : 0;
      const rTime = rBm.createdAt ? new Date(rBm.createdAt).getTime() : 0;
      if (rTime >= lTime) mergedBookmarks[k] = rBm;
    });

    // 5. Merge exams, metaStats, records
    const mergedExams = { ...(local.exams || {}), ...(remote.exams || {}) };
    const mergedMeta = { ...def.metaStats };
    Object.keys(def.metaStats).forEach((k) => {
      mergedMeta[k] = Math.max((local.metaStats && local.metaStats[k]) || 0, (remote.metaStats && remote.metaStats[k]) || 0);
    });
    const mergedRecords = {
      bestStreak: Math.max((local.records && local.records.bestStreak) || 0, (remote.records && remote.records.bestStreak) || 0),
      totalFocusMinutes: Math.max((local.records && local.records.totalFocusMinutes) || 0, (remote.records && remote.records.totalFocusMinutes) || 0)
    };

    // Merge examHistory per subject (dedupe by id/timestamp)
    const mergedExamHistory = { ...(local.examHistory || {}) };
    Object.entries(remote.examHistory || {}).forEach(([sub, rArr]) => {
      if (!Array.isArray(rArr)) return;
      const lArr = Array.isArray(mergedExamHistory[sub]) ? mergedExamHistory[sub] : [];
      const seen = new Map();
      [...lArr, ...rArr].forEach((x) => {
        if (!x) return;
        const k = x.id || `${x.timestamp}_${x.correct}_${x.total}`;
        if (!seen.has(k)) seen.set(k, x);
      });
      mergedExamHistory[sub] = Array.from(seen.values())
        .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
        .slice(0, 30);
    });

    const mergedCore = {
      ...def,
      ...local,
      goals: { ...def.goals, ...(remote.goals || {}), ...(local.goals || {}) },
      prefs: { ...def.prefs, ...(remote.prefs || {}), ...(local.prefs || {}) },
      srs: mergedSrs,
      dailyLog: mergedLog,
      notes: mergedNotes,
      bookmarks: mergedBookmarks,
      exams: mergedExams,
      metaStats: mergedMeta,
      records: mergedRecords,
      examHistory: mergedExamHistory
    };
    saveState(mergedCore);

    // 6. Merge all 6 legacy subject localStorage payloads
    if (parsed.subjects && typeof parsed.subjects === "object") {
      const allowedKeys = new Set(Object.values(LEGACY_KEYS));
      Object.entries(parsed.subjects).forEach(([k, rVal]) => {
        if (!allowedKeys.has(k) || rVal === undefined) return;
        let lVal = null;
        try {
          const raw = localStorage.getItem(k);
          if (raw) lVal = JSON.parse(raw);
        } catch (e) {}
        const mergedSub = mergeSubjectData(k, lVal, rVal);
        try {
          localStorage.setItem(k, JSON.stringify(mergedSub));
        } catch (e) {}
      });
    }

    return {
      srsCount: Object.keys(mergedSrs).length,
      notesCount: Object.keys(mergedNotes).length,
      daysCount: Object.keys(mergedLog).length
    };
  }

  // Initialize theme immediately on load
  applyTheme();

  global.ManalabCore = {
    CORE_KEY,
    LEGACY_KEYS,
    SUBJECT_META,
    ERROR_TYPES,
    toDateKey,
    makeItemKey,
    loadState,
    saveState,
    getRetention,
    formatInterval,
    recordReview,
    updateLastConfidence,
    logFocusMinutes,
    getDueItems,
    getAllSrsItems,
    getUpcomingForecast,
    getStreakInfo,
    getHeatmapDays,
    getNote,
    saveNote,
    getAllNotes,
    isBookmarked,
    toggleBookmark,
    getBookmarks,
    setGoals,
    setExamDate,
    getPrefs,
    updatePrefs,
    updateRecords,
    recordExamAttempt,
    getExamHistory,
    applyTheme,
    getSubjectOverview,
    getMetacognitionStats,
    exportBackupJson,
    importBackupJson,
    mergeBackupJson
  };
})(window);
