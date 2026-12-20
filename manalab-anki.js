(function (global) {
  "use strict";

  const DECK_LABELS = {
    bosc: "BoSC 参考文献",
    db: "データベース工学",
    dm: "データマイニング",
    ac: "音響工学応用",
    ph: "物理の世界と先端技術",
    card: "カード名当てクイズ"
  };

  let sqlPromise = null;
  let decksLoadedPromise = null;

  function getRootPrefix() {
    try {
      const scripts = document.querySelectorAll("script[src]");
      for (const s of scripts) {
        const src = s.getAttribute("src") || "";
        if (src.includes("manalab-anki.js") || src.includes("manalab-core.js") || src.includes("manalab-suite.js")) {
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

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-ml-lazy="${src}"]`);
      if (existing && existing.dataset.loaded === "1") return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.dataset.mlLazy = src;
      s.onload = () => {
        s.dataset.loaded = "1";
        resolve();
      };
      s.onerror = () => reject(new Error("スクリプトの読み込みに失敗しました: " + src));
      document.head.appendChild(s);
    });
  }

  function ensureDecksLoaded() {
    if (global.MANALAB_ANKI_DECKS) return Promise.resolve(global.MANALAB_ANKI_DECKS);
    if (!decksLoadedPromise) {
      decksLoadedPromise = loadScriptOnce(getRootPrefix() + "manalab-anki-decks.js").then(() => global.MANALAB_ANKI_DECKS);
    }
    return decksLoadedPromise;
  }

  function ensureSqlJsLoaded() {
    if (sqlPromise) return sqlPromise;
    sqlPromise = (typeof global.initSqlJs === "function"
      ? Promise.resolve()
      : loadScriptOnce(getRootPrefix() + "vendor/sql-wasm-inline.js")
    ).then(() => {
      if (typeof global.initSqlJs !== "function") {
        throw new Error("SQLite WebAssembly エンジンの初期化に失敗しました。");
      }
      return global.initSqlJs();
    });
    return sqlPromise;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nl2br(s) {
    return escHtml(s).replace(/\n/g, "<br>");
  }

  function stripHtml(html) {
    return String(html || "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  /* =====================================================================
     1. Pure-JS SHA-1 (for Anki notes.csum) & Deterministic GUID
     ===================================================================== */
  function utf8Bytes(str) {
    return new TextEncoder().encode(String(str || ""));
  }

  function sha1First32Uint(str) {
    const data = utf8Bytes(str);
    const bitLen = data.length * 8;
    const padLen = ((56 - ((data.length + 1) % 64)) + 64) % 64;
    const total = data.length + 1 + padLen + 8;
    const buf = new Uint8Array(total);
    buf.set(data);
    buf[data.length] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(total - 8, Math.floor(bitLen / 0x100000000), false);
    dv.setUint32(total - 4, bitLen >>> 0, false);

    let h0 = 0x67452301;
    let h1 = 0xefcdab89;
    let h2 = 0x98badcfe;
    let h3 = 0x10325476;
    let h4 = 0xc3d2e1f0;
    const w = new Uint32Array(80);

    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 80; i++) {
        const x = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16];
        w[i] = ((x << 1) | (x >>> 31)) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i++) {
        let f, k;
        if (i < 20) { f = (b & c) | ((~b) & d); k = 0x5a827999; }
        else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
        else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
        else { f = b ^ c ^ d; k = 0xca62c1d6; }
        const tmp = ((((a << 5) | (a >>> 27)) >>> 0) + f + e + k + w[i]) >>> 0;
        e = d; d = c; c = ((b << 30) | (b >>> 2)) >>> 0; b = a; a = tmp;
      }
      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
    }
    return h0 >>> 0;
  }

  function makeDeterministicGuid(subject, itemId) {
    const raw = `manalab:${subject}:${itemId}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    const bytes = utf8Bytes(raw);
    for (let i = 0; i < bytes.length; i++) {
      h1 = Math.imul(h1 ^ bytes[i], 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (bytes[i] + i), 0x85ebca6b) >>> 0;
    }
    return "ml" + h1.toString(36).padStart(7, "0") + h2.toString(36).padStart(7, "0");
  }

  /* =====================================================================
     2. Pure-JS Standard ZIP Writer (Store method, CRC-32, UTF-8)
     ===================================================================== */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildZip(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    const now = new Date();
    const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    const dosDate = ((((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate())) & 0xffff;

    entries.forEach((entry) => {
      const nameBytes = utf8Bytes(entry.name);
      const data = entry.data instanceof Uint8Array ? entry.data : utf8Bytes(entry.data);
      const crc = crc32(data);
      const size = data.length;

      // Local File Header (30 + nameBytes.length)
      const lh = new Uint8Array(30 + nameBytes.length);
      const ldv = new DataView(lh.buffer);
      ldv.setUint32(0, 0x04034b50, true);
      ldv.setUint16(4, 20, true); // version needed
      ldv.setUint16(6, 0x0800, true); // UTF-8 flag
      ldv.setUint16(8, 0, true); // store (no compression)
      ldv.setUint16(10, dosTime, true);
      ldv.setUint16(12, dosDate, true);
      ldv.setUint32(14, crc, true);
      ldv.setUint32(18, size, true);
      ldv.setUint32(22, size, true);
      ldv.setUint16(26, nameBytes.length, true);
      ldv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, data);

      // Central Directory Header (46 + nameBytes.length)
      const ch = new Uint8Array(46 + nameBytes.length);
      const cdv = new DataView(ch.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint16(8, 0x0800, true);
      cdv.setUint16(10, 0, true);
      cdv.setUint16(12, dosTime, true);
      cdv.setUint16(14, dosDate, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, size, true);
      cdv.setUint32(24, size, true);
      cdv.setUint16(28, nameBytes.length, true);
      cdv.setUint16(30, 0, true);
      cdv.setUint16(32, 0, true);
      cdv.setUint16(34, 0, true);
      cdv.setUint16(36, 0, true);
      cdv.setUint32(38, 0, true);
      cdv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralParts.push(ch);
      offset += lh.length + size;
    });

    const centralSize = centralParts.reduce((a, b) => a + b.length, 0);
    const eocd = new Uint8Array(22);
    const edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(4, 0, true);
    edv.setUint16(6, 0, true);
    edv.setUint16(8, entries.length, true);
    edv.setUint16(10, entries.length, true);
    edv.setUint32(12, centralSize, true);
    edv.setUint32(16, offset, true);
    edv.setUint16(20, 0, true);

    const totalLen = offset + centralSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    localParts.forEach((p) => { out.set(p, pos); pos += p.length; });
    centralParts.forEach((p) => { out.set(p, pos); pos += p.length; });
    out.set(eocd, pos);
    return out;
  }

  /* =====================================================================
     3. Card Collection & Smart Filtering (Weak / SRS / Bookmarks / Memos)
     ===================================================================== */
  function readLegacyWeakSets() {
    const sets = { bosc: new Set(), db: new Set(), dm: new Set(), ac: new Set(), ph: new Set(), card: new Set() };
    const read = (k) => {
      try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } catch (e) { return null; }
    };
    const db = read("db_rpg_quest_save_v1");
    if (db && Array.isArray(db.weakQuestionIds)) db.weakQuestionIds.forEach((id) => sets.db.add(id));
    const dm = read("dm_quiz_progress_v1");
    if (dm && Array.isArray(dm.weakIds)) dm.weakIds.forEach((id) => sets.dm.add(id));
    const ac = read("acoustics_exam_progress_v1");
    if (ac && Array.isArray(ac.weakIds)) ac.weakIds.forEach((id) => sets.ac.add(id));
    const cq = read("card_quiz_progress_v1");
    if (cq && Array.isArray(cq.weakNames)) cq.weakNames.forEach((n) => sets.card.add(n));
    return sets;
  }

  function collectCards(options) {
    const opts = options || {};
    const decks = global.MANALAB_ANKI_DECKS || {};
    const subjects = Array.isArray(opts.subjects) && opts.subjects.length > 0
      ? opts.subjects
      : ["bosc", "db", "dm", "ac", "ph", "card"];
    const scope = opts.scope || "all"; // "priority" | "all" | "notes"
    const cardAll341 = !!opts.cardAll341;

    const core = global.ManalabCore;
    const dueKeys = new Set(core ? core.getDueItems().map((x) => `${x.subject}:${x.itemId}`) : []);
    const bmKeys = new Set(core ? core.getBookmarks().map((x) => `${x.subject}:${x.itemId}`) : []);
    const notesMap = new Map(core ? core.getAllNotes().map((n) => [`${n.subject}:${n.itemId}`, n]) : []);
    const errMap = core ? Object.fromEntries(core.ERROR_TYPES.map((e) => [e.id, e.label])) : {};
    const legacyWeak = readLegacyWeakSets();

    const collected = [];
    subjects.forEach((sub) => {
      const list = decks[sub] || [];
      list.forEach((item) => {
        const key = `${sub}:${item.id}`;
        const isWeak = legacyWeak[sub] && legacyWeak[sub].has(item.id);
        const isDue = dueKeys.has(key);
        const isBm = bmKeys.has(key);
        const noteObj = notesMap.get(key) || null;

        if (sub === "card" && !cardAll341 && !item.isCurated && !isWeak && !isDue && !isBm && !noteObj) {
          return;
        }

        if (scope === "priority" && !(isWeak || isDue || isBm || noteObj)) return;
        if (scope === "notes" && !noteObj) return;

        const extraTags = [];
        if (isWeak) extraTags.push("weak");
        if (isDue) extraTags.push("srs_due");
        if (isBm) extraTags.push("bookmarked");
        if (noteObj && noteObj.errorType) extraTags.push("err_" + noteObj.errorType);

        let memoHtml = "";
        if (opts.includeMemo !== false && noteObj) {
          const errLabel = noteObj.errorType ? `🏷 誤答原因：${errMap[noteObj.errorType] || noteObj.errorType}` : "";
          const parts = [errLabel, noteObj.text ? `📝 ${noteObj.text}` : ""].filter(Boolean);
          memoHtml = parts.map(nl2br).join("<br>");
        }

        collected.push({
          ...item,
          subjectLabel: DECK_LABELS[sub] || sub,
          memoHtml,
          allTags: Array.from(new Set(["manalab", ...(item.tags || []), ...extraTags]))
        });
      });
    });

    return collected;
  }

  /* =====================================================================
     4. Build Real Anki 2.1 `.apkg` (SQLite 3 + ZIP)
     ===================================================================== */
  const ANKI_CARD_CSS = `
.card {
  font-family: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "Yu Gothic UI", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 16px;
  line-height: 1.65;
  color: #0F172A;
  background-color: #F4F7FB;
  text-align: left;
  padding: 12px;
}
.ml-card-box {
  max-width: 640px;
  margin: 0 auto;
  background: #FFFFFF;
  border: 1px solid #CBD5E1;
  border-top: 4px solid #0F2C59;
  border-radius: 14px;
  padding: 18px 18px 20px;
  box-shadow: 0 4px 16px rgba(15, 44, 89, 0.08);
}
.ml-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.ml-pill-sub {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 999px;
  background: #0F2C59;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 800;
}
.ml-pill-unit {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 999px;
  background: #EFF6FF;
  color: #1D4ED8;
  border: 1px solid #BFDBFE;
  font-size: 12px;
  font-weight: 700;
}
.ml-front {
  font-size: 16px;
  font-weight: 700;
  color: #0F172A;
}
.ml-choices {
  margin-top: 12px;
  padding: 10px 12px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
}
.ml-choice-row { padding: 3px 0; }
.ml-divider {
  border: none;
  border-top: 1.5px dashed #CBD5E1;
  margin: 16px 0;
}
.ml-answer {
  padding: 12px 14px;
  border-radius: 10px;
  background: #ECFDF5;
  border: 1.5px solid #6EE7B7;
  color: #065F46;
  font-weight: 800;
  font-size: 16px;
  margin-bottom: 12px;
}
.ml-explain {
  padding: 12px 14px;
  border-radius: 10px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  font-size: 14px;
  color: #334155;
  margin-bottom: 10px;
}
.ml-keypoint {
  padding: 10px 13px;
  border-radius: 10px;
  background: #FFFBEB;
  border: 1px solid #FDE68A;
  color: #92400E;
  font-size: 13.5px;
  font-weight: 700;
  margin-bottom: 10px;
}
.ml-memo {
  padding: 10px 13px;
  border-radius: 10px;
  background: #EFF6FF;
  border: 1px solid #93C5FD;
  color: #1E3A8A;
  font-size: 13.5px;
  font-weight: 700;
}
.nightMode.card, .nightMode .card { background-color: #0B1120; color: #F1F5F9; }
.nightMode .ml-card-box { background: #111827; border-color: #334155; border-top-color: #38BDF8; }
.nightMode .ml-front { color: #F8FAFC; }
.nightMode .ml-pill-sub { background: #2563EB; }
.nightMode .ml-pill-unit { background: #1E293B; color: #93C5FD; border-color: #334155; }
.nightMode .ml-choices, .nightMode .ml-explain { background: #1E293B; border-color: #334155; color: #E2E8F0; }
.nightMode .ml-answer { background: rgba(5,150,105,0.22); border-color: #34D399; color: #A7F3D0; }
.nightMode .ml-keypoint { background: rgba(217,119,6,0.2); border-color: #F59E0B; color: #FDE68A; }
.nightMode .ml-memo { background: rgba(37,99,235,0.22); border-color: #60A5FA; color: #BFDBFE; }
`.trim();

  async function buildApkgBytes(cards, options) {
    if (!cards || cards.length === 0) {
      throw new Error("出力対象のカードが0件です。条件を変更してください。");
    }
    const opts = options || {};
    const showChoices = opts.showChoices !== false;
    const useSubdecks = opts.useSubdecks !== false;
    const deckRootName = (opts.deckName || "MANALAB").trim() || "MANALAB";

    const SQL = await ensureSqlJsLoaded();
    const db = new SQL.Database();

    // Standard Anki schema v11
    db.run(`
      CREATE TABLE col (
        id integer primary key,
        crt integer not null,
        mod integer not null,
        scm integer not null,
        ver integer not null,
        dty integer not null,
        usn integer not null,
        ls integer not null,
        conf text not null,
        models text not null,
        decks text not null,
        dconf text not null,
        tags text not null
      );
      CREATE TABLE notes (
        id integer primary key,
        guid text not null,
        mid integer not null,
        mod integer not null,
        usn integer not null,
        tags text not null,
        flds text not null,
        sfld integer not null,
        csum integer not null,
        flags integer not null,
        data text not null
      );
      CREATE TABLE cards (
        id integer primary key,
        nid integer not null,
        did integer not null,
        ord integer not null,
        mod integer not null,
        usn integer not null,
        type integer not null,
        queue integer not null,
        due integer not null,
        ivl integer not null,
        factor integer not null,
        reps integer not null,
        lapses integer not null,
        left integer not null,
        odue integer not null,
        odid integer not null,
        flags integer not null,
        data text not null
      );
      CREATE TABLE revlog (
        id integer primary key,
        cid integer not null,
        usn integer not null,
        ease integer not null,
        ivl integer not null,
        lastIvl integer not null,
        factor integer not null,
        time integer not null,
        type integer not null
      );
      CREATE TABLE graves (
        usn integer not null,
        oid integer not null,
        type integer not null
      );
      CREATE INDEX ix_notes_usn ON notes (usn);
      CREATE INDEX ix_cards_usn ON cards (usn);
      CREATE INDEX ix_revlog_usn ON revlog (usn);
      CREATE INDEX ix_cards_nid ON cards (nid);
      CREATE INDEX ix_cards_sched ON cards (did, queue, due);
      CREATE INDEX ix_revlog_cid ON revlog (cid);
      CREATE INDEX ix_notes_csum ON notes (csum);
    `);

    const nowSec = Math.floor(Date.now() / 1000);
    const nowMs = Date.now();
    const MODEL_ID = 1734200000101;
    const ROOT_DECK_ID = 1734200000200;

    // Build decks dictionary
    const makeDeckObj = (id, name, desc) => ({
      id,
      name,
      mod: nowSec,
      usn: -1,
      lrnToday: [0, 0],
      revToday: [0, 0],
      newToday: [0, 0],
      timeToday: [0, 0],
      collapsed: false,
      browserCollapsed: false,
      desc: desc || "",
      dyn: 0,
      conf: 1,
      extendNew: 10,
      extendRev: 50
    });

    const decksObj = {
      "1": makeDeckObj(1, "Default", "")
    };
    const subjectDeckIds = {};
    if (useSubdecks) {
      decksObj[String(ROOT_DECK_ID)] = makeDeckObj(ROOT_DECK_ID, deckRootName, "MANALAB 学習ポータルよりエクスポート");
      const usedSubjects = Array.from(new Set(cards.map((c) => c.subject)));
      usedSubjects.forEach((sub, idx) => {
        const did = ROOT_DECK_ID + idx + 1;
        subjectDeckIds[sub] = did;
        decksObj[String(did)] = makeDeckObj(did, `${deckRootName}::${DECK_LABELS[sub] || sub}`, `MANALAB ${DECK_LABELS[sub] || sub}`);
      });
    } else {
      decksObj[String(ROOT_DECK_ID)] = makeDeckObj(ROOT_DECK_ID, deckRootName, "MANALAB 学習ポータルよりエクスポート");
    }

    const modelsObj = {
      [String(MODEL_ID)]: {
        id: MODEL_ID,
        name: "MANALAB Smart Card",
        type: 0,
        mod: nowSec,
        usn: -1,
        sortf: 0,
        did: ROOT_DECK_ID,
        tmpls: [
          {
            name: "Card 1",
            ord: 0,
            qfmt: `<div class="ml-card-box"><div class="ml-meta"><span class="ml-pill-sub">{{Subject}}</span>{{#Unit}}<span class="ml-pill-unit">{{Unit}}</span>{{/Unit}}</div><div class="ml-front">{{Front}}</div></div>`,
            afmt: `<div class="ml-card-box"><div class="ml-meta"><span class="ml-pill-sub">{{Subject}}</span>{{#Unit}}<span class="ml-pill-unit">{{Unit}}</span>{{/Unit}}</div><div class="ml-front">{{Front}}</div><hr class="ml-divider" id="answer">{{Back}}{{#Memo}}<div class="ml-memo">{{Memo}}</div>{{/Memo}}</div>`,
            bqfmt: "",
            bafmt: "",
            did: null,
            bfont: "",
            bsize: 0
          }
        ],
        flds: [
          { name: "Front", ord: 0, sticky: false, rtl: false, font: "Arial", size: 18, media: [] },
          { name: "Back", ord: 1, sticky: false, rtl: false, font: "Arial", size: 16, media: [] },
          { name: "Subject", ord: 2, sticky: false, rtl: false, font: "Arial", size: 14, media: [] },
          { name: "Unit", ord: 3, sticky: false, rtl: false, font: "Arial", size: 14, media: [] },
          { name: "Memo", ord: 4, sticky: false, rtl: false, font: "Arial", size: 14, media: [] }
        ],
        css: ANKI_CARD_CSS,
        latexPre: "\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n",
        latexPost: "\\end{document}",
        latexsvg: false,
        req: [[0, "all", [0]]],
        tags: [],
        vers: []
      }
    };

    const confObj = {
      activeDecks: [ROOT_DECK_ID],
      curDeck: ROOT_DECK_ID,
      newSpread: 0,
      collapseTime: 1200,
      timeLim: 0,
      estTimes: true,
      dueCounts: true,
      curModel: String(MODEL_ID),
      nextPos: cards.length + 1,
      sortType: "noteFld",
      sortBackwards: false,
      addToCur: true
    };

    const dconfObj = {
      "1": {
        id: 1,
        mod: 0,
        name: "Default",
        usn: 0,
        maxTaken: 60,
        autoplay: true,
        timer: 0,
        replayq: true,
        new: { bury: false, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 7], order: 1, perDay: 20 },
        rev: { bury: false, ease4: 1.3, fuzz: 0.05, ivlFct: 1, maxIvl: 36500, perDay: 200 },
        lapse: { delays: [10], leechAction: 0, leechFails: 8, minInt: 1, mult: 0 }
      }
    };

    db.run(
      `INSERT INTO col VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, '{}')`,
      [nowSec, nowMs, nowMs, JSON.stringify(confObj), JSON.stringify(modelsObj), JSON.stringify(decksObj), JSON.stringify(dconfObj)]
    );

    const noteStmt = db.prepare(`INSERT INTO notes VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, '')`);
    const cardStmt = db.prepare(`INSERT INTO cards VALUES (?, ?, ?, 0, ?, -1, 0, 0, ?, 0, 0, 0, 0, 0, 0, 0, 0, '')`);

    cards.forEach((c, idx) => {
      const nid = nowMs + idx * 2 + 1;
      const cid = nowMs + idx * 2 + 2;
      const did = useSubdecks ? (subjectDeckIds[c.subject] || ROOT_DECK_ID) : ROOT_DECK_ID;

      let frontHtml = nl2br(c.front);
      if (showChoices && Array.isArray(c.choices) && c.choices.length > 0) {
        frontHtml += `<div class="ml-choices">${c.choices.map((ch, i) => `<div class="ml-choice-row">(${i + 1}) ${escHtml(ch)}</div>`).join("")}</div>`;
      }

      let backHtml = `<div class="ml-answer">◎ 正解：${nl2br(c.answer)}</div>`;
      if (c.explanation) {
        backHtml += `<div class="ml-explain"><strong>📖 解説</strong><br>${nl2br(c.explanation)}</div>`;
      }
      if (c.keyPoint) {
        backHtml += `<div class="ml-keypoint">★ ポイント：${nl2br(c.keyPoint)}</div>`;
      }

      const fields = [frontHtml, backHtml, escHtml(c.subjectLabel), escHtml(c.unit || ""), c.memoHtml || ""];
      const fldsJoined = fields.join("\x1f");
      const sfld = stripHtml(frontHtml);
      const csum = sha1First32Uint(sfld);
      const guid = makeDeterministicGuid(c.subject, c.id);
      const tagsStr = c.allTags.length > 0 ? ` ${c.allTags.join(" ")} ` : "";

      noteStmt.run([nid, guid, MODEL_ID, nowSec, tagsStr, fldsJoined, sfld, csum]);
      cardStmt.run([cid, nid, did, nowSec, idx + 1]);
    });

    noteStmt.free();
    cardStmt.free();

    const sqliteBytes = db.export();
    db.close();

    return buildZip([
      { name: "collection.anki2", data: sqliteBytes },
      { name: "media", data: "{}" }
    ]);
  }

  function buildCsvString(cards, options) {
    const opts = options || {};
    const showChoices = opts.showChoices !== false;
    const csvEsc = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const rows = [
      ["Front", "Back", "Subject", "Unit", "Memo", "Tags"].map(csvEsc).join(",")
    ];
    cards.forEach((c) => {
      let front = c.front;
      if (showChoices && Array.isArray(c.choices) && c.choices.length > 0) {
        front += "\n" + c.choices.map((ch, i) => `(${i + 1}) ${ch}`).join("\n");
      }
      const backParts = [`◎ 正解：${c.answer}`];
      if (c.explanation) backParts.push(`解説：${c.explanation}`);
      if (c.keyPoint) backParts.push(`★ポイント：${c.keyPoint}`);
      const memoPlain = stripHtml(c.memoHtml || "");
      rows.push([front, backParts.join("\n\n"), c.subjectLabel, c.unit || "", memoPlain, c.allTags.join(" ")].map(csvEsc).join(","));
    });
    return "\uFEFF" + rows.join("\r\n");
  }

  /* =====================================================================
     5. Interactive Anki Export Modal UI
     ===================================================================== */
  let modalScope = "all";

  async function openModal(defaultSubject) {
    let backdrop = document.getElementById("mlsAnkiBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "mlsAnkiBackdrop";
      backdrop.className = "mls-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", "Anki スマホ演習エクスポート");
      backdrop.innerHTML = `
        <div class="mls-modal" style="max-width:720px;">
          <div class="mls-modal-head">
            <div>
              <h2 class="mls-modal-title">📱 Anki (.apkg / .csv) スマホ演習エクスポート</h2>
              <p class="mls-modal-sub">iPhone (AnkiMobile) ・ Android (AnkiDroid) ・ PC版Anki へワンタップ取り込み</p>
            </div>
            <button type="button" class="mls-close-btn" id="mlsAnkiCloseBtn" aria-label="閉じる">✕</button>
          </div>
          <div class="mls-modal-body" id="mlsAnkiBody">
            <div style="text-align:center;padding:28px;color:#64748B;font-size:0.86rem;">⏳ 全6科目の問題バンクを読み込み中...</div>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
      document.getElementById("mlsAnkiCloseBtn").addEventListener("click", closeModal);
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && backdrop.classList.contains("open")) closeModal();
      });
    }

    backdrop.classList.add("open");
    try {
      await ensureDecksLoaded();
      renderModalBody(defaultSubject || null);
    } catch (err) {
      document.getElementById("mlsAnkiBody").innerHTML =
        `<div style="padding:18px;color:#DC2626;font-weight:700;">読み込みエラー: ${escHtml(err.message)}</div>`;
    }
  }

  function closeModal() {
    const b = document.getElementById("mlsAnkiBackdrop");
    if (b) b.classList.remove("open");
  }

  function getSelectedSubjects() {
    return Array.from(document.querySelectorAll("#mlsAnkiSubjects input[type='checkbox']:checked")).map((el) => el.value);
  }

  function getCurrentExportOpts() {
    return {
      subjects: getSelectedSubjects(),
      scope: modalScope,
      showChoices: document.getElementById("mlsAnkiShowChoices")?.checked !== false,
      includeMemo: document.getElementById("mlsAnkiIncludeMemo")?.checked !== false,
      useSubdecks: document.getElementById("mlsAnkiSubdecks")?.checked !== false,
      cardAll341: !!document.getElementById("mlsAnkiAll341")?.checked,
      deckName: (document.getElementById("mlsAnkiDeckName")?.value || "MANALAB").trim()
    };
  }

  function updatePreviewCount() {
    const opts = getCurrentExportOpts();
    const cards = collectCards(opts);
    const el = document.getElementById("mlsAnkiPreviewCount");
    const btnApkg = document.getElementById("mlsAnkiBtnApkg");
    const btnCsv = document.getElementById("mlsAnkiBtnCsv");
    if (el) {
      el.innerHTML = `出力予定：<strong>${cards.length} 枚</strong>` +
        (cards.length === 0 && modalScope === "priority"
          ? ` <span style="color:#D97706;">（まだ弱点/SRS/付箋がありません。「選択科目の全カード」を選ぶと今すぐ書き出せます）</span>`
          : "");
    }
    if (btnApkg) btnApkg.disabled = cards.length === 0;
    if (btnCsv) btnCsv.disabled = cards.length === 0;
  }

  function renderModalBody(defaultSubject) {
    const body = document.getElementById("mlsAnkiBody");
    const decks = global.MANALAB_ANKI_DECKS || {};
    const subOrder = ["dm", "ac", "db", "ph", "bosc", "card"];
    const prioTotal = collectCards({ scope: "priority", subjects: subOrder }).length;
    const notesTotal = collectCards({ scope: "notes", subjects: subOrder }).length;
    modalScope = prioTotal > 0 ? "priority" : "all";

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <div style="font-size:0.8rem;font-weight:800;margin-bottom:6px;">1. 抽出範囲を選ぶ</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="mlsAnkiScopeBtns">
            <button type="button" class="mls-wn-chip ${modalScope === "priority" ? "active" : ""}" data-scope="priority">🔥 弱点・SRS要復習・付箋のみ (${prioTotal}枚)</button>
            <button type="button" class="mls-wn-chip ${modalScope === "all" ? "active" : ""}" data-scope="all">📚 選択科目の全問題（丸ごと暗記）</button>
            <button type="button" class="mls-wn-chip ${modalScope === "notes" ? "active" : ""}" data-scope="notes">📝 振り返りメモ付きのみ (${notesTotal}枚)</button>
          </div>
        </div>

        <div>
          <div style="font-size:0.8rem;font-weight:800;margin-bottom:6px;">2. 含める科目を選ぶ</div>
          <div id="mlsAnkiSubjects" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:7px;">
            ${subOrder.map((sub) => {
              const checked = !defaultSubject || defaultSubject === sub ? "checked" : "";
              const cnt = sub === "card" ? "厳選50 / 全341" : `${(decks[sub] || []).length}問`;
              return `
                <label style="display:flex;align-items:center;gap:7px;padding:7px 10px;border:1px solid #CBD5E1;border-radius:9px;font-size:0.78rem;font-weight:700;cursor:pointer;">
                  <input type="checkbox" value="${sub}" ${checked} />
                  <span style="flex:1;">${escHtml(DECK_LABELS[sub])}</span>
                  <span style="font-family:ui-monospace,monospace;font-size:0.7rem;color:#64748B;">${cnt}</span>
                </label>
              `;
            }).join("")}
          </div>
        </div>

        <div style="padding:11px 13px;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;display:flex;flex-direction:column;gap:7px;font-size:0.78rem;color:#334155;">
          <div style="font-weight:800;color:#0F2C59;">3. カード形式・デッキ設定</div>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="mlsAnkiShowChoices" type="checkbox" checked />
            <span>4択問題の選択肢を表面にヒント表示する（OFFにすると完全記述のアクティブ・リコールに！）</span>
          </label>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="mlsAnkiIncludeMemo" type="checkbox" checked />
            <span>自分の振り返りメモ・誤答原因タグを裏面に自動添付する</span>
          </label>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="mlsAnkiSubdecks" type="checkbox" checked />
            <span>科目別サブデッキ（<code>MANALAB::科目名</code>）に自動整理する</span>
          </label>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="mlsAnkiAll341" type="checkbox" />
            <span>カード名当てクイズは厳選50問だけでなく全341枚すべて含める</span>
          </label>
          <label style="display:flex;align-items:center;gap:8px;margin-top:2px;">
            <span style="font-weight:700;">親デッキ名:</span>
            <input id="mlsAnkiDeckName" type="text" value="MANALAB" style="padding:4px 8px;border-radius:6px;border:1px solid #CBD5E1;font-family:inherit;font-size:0.78rem;width:180px;" />
          </label>
        </div>

        <div id="mlsAnkiPreviewCount" style="font-size:0.84rem;font-weight:700;padding:8px 12px;border-radius:9px;background:#EFF6FF;border:1px solid #BFDBFE;color:#1E3A8A;"></div>

        <div style="display:flex;flex-wrap:wrap;gap:9px;">
          <button id="mlsAnkiBtnApkg" type="button" style="flex:1;min-width:220px;padding:11px 16px;border-radius:10px;border:none;background:linear-gradient(135deg,#0F2C59,#2563EB);color:#FFFFFF;font-size:0.88rem;font-weight:800;cursor:pointer;font-family:inherit;">
            📦 Anki (.apkg) をダウンロード
          </button>
          <button id="mlsAnkiBtnCsv" type="button" style="padding:11px 16px;border-radius:10px;border:1.5px solid #CBD5E1;background:#FFFFFF;color:#0F2C59;font-size:0.84rem;font-weight:800;cursor:pointer;font-family:inherit;">
            📄 CSV (.csv) 出力
          </button>
        </div>

        <div style="padding:10px 13px;border-radius:10px;background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;font-size:0.75rem;line-height:1.6;">
          <strong>📲 スマホ（AnkiMobile / AnkiDroid）への取り込み方：</strong><br>
          1. 上の「📦 Anki (.apkg) をダウンロード」を押す（同一ID設計のため再インポート時は既存カードを上書き更新・復習履歴を保持！）<br>
          2. <strong>iPhone</strong>：AirDrop または iCloud Drive で送り、ファイルから「Ankiで開く」をタップ ／ <strong>Android</strong>：Google Drive 等からタップして AnkiDroid で開く<br>
          3. ダークモード（Night Mode）対応のスマホ最適カードとして通学中・スキマ時間に演習できます！
        </div>
      </div>
    `;

    body.querySelectorAll("[data-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        modalScope = btn.getAttribute("data-scope");
        body.querySelectorAll("[data-scope]").forEach((b) => b.classList.toggle("active", b === btn));
        updatePreviewCount();
      });
    });

    body.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("change", updatePreviewCount);
    });

    document.getElementById("mlsAnkiBtnApkg").addEventListener("click", handleDownloadApkg);
    document.getElementById("mlsAnkiBtnCsv").addEventListener("click", handleDownloadCsv);

    updatePreviewCount();
  }

  async function handleDownloadApkg() {
    const btn = document.getElementById("mlsAnkiBtnApkg");
    const origText = btn ? btn.textContent : "";
    try {
      const opts = getCurrentExportOpts();
      const cards = collectCards(opts);
      if (cards.length === 0) return;
      if (btn) { btn.disabled = true; btn.textContent = "⏳ SQLite .apkg パッケージ生成中..."; }

      const apkgBytes = await buildApkgBytes(cards, opts);
      const blob = new Blob([apkgBytes], { type: "application/apkg" });
      const url = URL.createObjectURL(blob);
      const dateStr = global.ManalabCore ? global.ManalabCore.toDateKey(new Date()) : new Date().toISOString().slice(0, 10);
      const safeName = (opts.deckName || "MANALAB").replace(/[^a-zA-Z0-9_\-\u3040-\u30FF\u4E00-\u9FFF]/g, "_");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeName}_${opts.scope}_${dateStr}.apkg`;
      a.click();
      URL.revokeObjectURL(url);

      if (global.ManalabSuite) {
        global.ManalabSuite.toast(`📦 Anki (.apkg) ${cards.length}枚を生成・ダウンロードしました！`, "success");
      }
    } catch (err) {
      if (global.ManalabSuite) {
        global.ManalabSuite.toast("エラー: " + (err && err.message ? err.message : String(err)), "warn");
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = origText; }
    }
  }

  function handleDownloadCsv() {
    const opts = getCurrentExportOpts();
    const cards = collectCards(opts);
    if (cards.length === 0) return;
    const csv = buildCsvString(cards, opts);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const dateStr = global.ManalabCore ? global.ManalabCore.toDateKey(new Date()) : new Date().toISOString().slice(0, 10);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MANALAB_${opts.scope}_${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    if (global.ManalabSuite) {
      global.ManalabSuite.toast(`📄 CSV (${cards.length}枚) をダウンロードしました！`, "success");
    }
  }

  global.ManalabAnki = {
    openModal,
    closeModal,
    collectCards,
    buildApkgBytes,
    buildCsvString
  };
})(window);
