/**
 * MANALAB GitHub Cloud Sync & Pages Guide (v2.9.0)
 * Syncs all MANALAB learning progress, SRS schedules, notes, bookmarks, and
 * 6-subject localStorage keys across Mac <-> iPhone/Android via a private
 * GitHub Secret Gist.
 *
 * Security: The Personal Access Token is stored ONLY in device-local
 * `manalab_github_sync_v1` and is NEVER included in Gist or JSON exports.
 */
(function (global) {
  "use strict";

  const CFG_KEY = "manalab_github_sync_v1";
  const GIST_FILENAME = "manalab-sync-data.json";
  const GIST_DESCRIPTION = "MANALAB Cloud Sync Backup (Auto-managed Secret Gist)";
  const STYLE_ID = "manalab-github-styles";

  let autoSyncTimer = null;
  let isSyncing = false;
  let activeTab = "sync";

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (!raw) return defaultConfig();
      return { ...defaultConfig(), ...JSON.parse(raw) };
    } catch (e) {
      return defaultConfig();
    }
  }

  function defaultConfig() {
    return {
      token: "",
      username: "",
      avatarUrl: "",
      gistId: "",
      gistUrl: "",
      autoSync: false,
      lastSyncedAt: null,
      lastDirection: ""
    };
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function clearConfig() {
    try {
      localStorage.removeItem(CFG_KEY);
    } catch (e) {}
  }

  function formatTimestamp(iso) {
    if (!iso) return "未同期";
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return "未同期";
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch (e) {
      return "未同期";
    }
  }

  async function ghFetch(path, options, tokenOverride) {
    const cfg = loadConfig();
    const token = (tokenOverride !== undefined ? tokenOverride : cfg.token || "").trim();
    if (!token) {
      throw new Error("GitHub Personal Access Token が未設定です。");
    }
    const res = await fetch("https://api.github.com" + path, {
      ...(options || {}),
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28",
        ...((options && options.headers) || {})
      }
    });
    if (!res.ok) {
      let detail = "";
      try {
        const j = await res.json();
        detail = j && j.message ? j.message : "";
      } catch (e) {}
      if (res.status === 401) {
        throw new Error("トークンが無効または期限切れです（401）。gist 権限付きトークンを再確認してください。");
      }
      if (res.status === 403) {
        throw new Error("権限不足またはAPI制限です（403）。トークンに `gist` スコープが付与されているか確認してください。");
      }
      if (res.status === 404) {
        throw new Error("指定された Gist が見つかりませんでした（404）。Gist ID を空にして自動検出してください。");
      }
      throw new Error(`GitHub API エラー (${res.status})${detail ? ": " + detail : ""}`);
    }
    return res.json();
  }

  async function verifyAndDiscover(token, manualGistId) {
    const cleanToken = String(token || "").trim();
    if (!cleanToken) throw new Error("トークンを入力してください。");

    const user = await ghFetch("/user", { method: "GET" }, cleanToken);
    let gistId = String(manualGistId || "").trim();
    let gistUrl = "";
    let foundExisting = false;

    if (gistId) {
      const g = await ghFetch(`/gists/${encodeURIComponent(gistId)}`, { method: "GET" }, cleanToken);
      gistId = g.id;
      gistUrl = g.html_url || `https://gist.github.com/${g.id}`;
      foundExisting = true;
    } else {
      // Auto-discover existing MANALAB Secret Gist
      const gists = await ghFetch("/gists?per_page=100", { method: "GET" }, cleanToken);
      const match = Array.isArray(gists)
        ? gists.find((g) => g && g.files && g.files[GIST_FILENAME])
        : null;
      if (match) {
        gistId = match.id;
        gistUrl = match.html_url || `https://gist.github.com/${match.id}`;
        foundExisting = true;
      }
    }

    const prev = loadConfig();
    const next = {
      ...prev,
      token: cleanToken,
      username: user.login || "",
      avatarUrl: user.avatar_url || "",
      gistId,
      gistUrl
    };
    saveConfig(next);
    return { user, gistId, gistUrl, foundExisting };
  }

  async function fetchRemoteContent(cfg) {
    if (!cfg.gistId) return null;
    const g = await ghFetch(`/gists/${encodeURIComponent(cfg.gistId)}`, { method: "GET" }, cfg.token);
    const file = g && g.files && g.files[GIST_FILENAME];
    if (!file) return null;
    if (file.truncated && file.raw_url) {
      const rawRes = await fetch(file.raw_url);
      if (!rawRes.ok) throw new Error("Gist 生データの取得に失敗しました。");
      return rawRes.text();
    }
    return file.content || null;
  }

  async function writeRemoteContent(cfg, jsonText) {
    const payload = {
      description: GIST_DESCRIPTION,
      files: {
        [GIST_FILENAME]: {
          content: jsonText
        }
      }
    };
    if (cfg.gistId) {
      const updated = await ghFetch(
        `/gists/${encodeURIComponent(cfg.gistId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        },
        cfg.token
      );
      return { gistId: updated.id, gistUrl: updated.html_url || `https://gist.github.com/${updated.id}` };
    } else {
      const created = await ghFetch(
        "/gists",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, public: false })
        },
        cfg.token
      );
      return { gistId: created.id, gistUrl: created.html_url || `https://gist.github.com/${created.id}` };
    }
  }

  async function pushToGist(opts) {
    if (isSyncing) return;
    if (!global.ManalabCore) throw new Error("ManalabCore が読み込まれていません。");
    const cfg = loadConfig();
    if (!cfg.token) throw new Error("先に GitHub トークンを設定して接続テストを実行してください。");

    isSyncing = true;
    try {
      const jsonText = global.ManalabCore.exportBackupJson();
      const res = await writeRemoteContent(cfg, jsonText);
      const updated = {
        ...cfg,
        gistId: res.gistId,
        gistUrl: res.gistUrl,
        lastSyncedAt: new Date().toISOString(),
        lastDirection: "push"
      };
      saveConfig(updated);
      if (!opts || !opts.silent) {
        if (global.ManalabSuite) global.ManalabSuite.toast("☁️ GitHub Secret Gist へ学習データをアップロードしました！", "success");
      }
      return updated;
    } finally {
      isSyncing = false;
    }
  }

  async function pullFromGist(opts) {
    if (isSyncing) return;
    if (!global.ManalabCore) throw new Error("ManalabCore が読み込まれていません。");
    const cfg = loadConfig();
    if (!cfg.token) throw new Error("先に GitHub トークンを設定してください。");
    if (!cfg.gistId) throw new Error("復元元の Gist がまだありません。先に別端末からアップロードしてください。");

    isSyncing = true;
    try {
      const remoteText = await fetchRemoteContent(cfg);
      if (!remoteText) throw new Error("Gist 内に MANALAB 同期データが見つかりませんでした。");
      global.ManalabCore.importBackupJson(remoteText);
      const updated = {
        ...cfg,
        lastSyncedAt: new Date().toISOString(),
        lastDirection: "pull"
      };
      saveConfig(updated);
      if (!opts || !opts.silent) {
        if (global.ManalabSuite) global.ManalabSuite.toast("⬇️ GitHub から全科目の学習データを復元しました！", "success");
      }
      return updated;
    } finally {
      isSyncing = false;
    }
  }

  async function smartSync(opts) {
    if (isSyncing) return;
    if (!global.ManalabCore) throw new Error("ManalabCore が読み込まれていません。");
    const cfg = loadConfig();
    if (!cfg.token) throw new Error("先に GitHub トークンを設定して接続テストを実行してください。");

    isSyncing = true;
    try {
      let mergedStats = null;
      if (cfg.gistId) {
        try {
          const remoteText = await fetchRemoteContent(cfg);
          if (remoteText) {
            mergedStats = global.ManalabCore.mergeBackupJson(remoteText);
          }
        } catch (err) {
          // If Gist was deleted remotely, fall back to creating a fresh Secret Gist
          if (String(err.message || "").includes("404")) {
            cfg.gistId = "";
          } else {
            throw err;
          }
        }
      }
      const mergedJson = global.ManalabCore.exportBackupJson();
      const res = await writeRemoteContent(cfg, mergedJson);
      const updated = {
        ...cfg,
        gistId: res.gistId,
        gistUrl: res.gistUrl,
        lastSyncedAt: new Date().toISOString(),
        lastDirection: "merge"
      };
      saveConfig(updated);
      if (!opts || !opts.silent) {
        if (global.ManalabSuite) {
          global.ManalabSuite.toast("🔄 GitHub と差分マージ同期が完了しました！", "success");
        }
      }
      return { config: updated, mergedStats };
    } finally {
      isSyncing = false;
    }
  }

  /* =====================================================================
     UI Styles & Modal
     ===================================================================== */
  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .mlg-tabs {
        display: flex;
        gap: 6px;
        margin-bottom: 14px;
        border-bottom: 1px solid #E2E8F0;
        padding-bottom: 10px;
        flex-wrap: wrap;
      }
      [data-manalab-theme="dark"] .mlg-tabs { border-color: #334155; }
      .mlg-tab {
        padding: 7px 13px;
        border-radius: 999px;
        border: 1.5px solid #CBD5E1;
        background: #F8FAFC;
        color: #475569;
        font-family: inherit;
        font-size: 0.8rem;
        font-weight: 800;
        cursor: pointer;
      }
      .mlg-tab.active {
        background: #0F2C59;
        border-color: #0F2C59;
        color: #FFFFFF;
      }
      [data-manalab-theme="dark"] .mlg-tab {
        background: #1E293B;
        border-color: #475569;
        color: #CBD5E1;
      }
      [data-manalab-theme="dark"] .mlg-tab.active {
        background: #2563EB;
        border-color: #60A5FA;
        color: #FFFFFF;
      }
      .mlg-status-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        padding: 12px 14px;
        border-radius: 12px;
        border: 1.5px solid #E2E8F0;
        background: #F8FAFC;
        margin-bottom: 14px;
      }
      .mlg-status-card.connected {
        border-color: #86EFAC;
        background: #F0FDF4;
      }
      [data-manalab-theme="dark"] .mlg-status-card {
        background: #1E293B;
        border-color: #334155;
      }
      [data-manalab-theme="dark"] .mlg-status-card.connected {
        background: rgba(16, 185, 129, 0.14);
        border-color: rgba(52, 211, 153, 0.45);
      }
      .mlg-field {
        margin-bottom: 11px;
      }
      .mlg-label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 0.78rem;
        font-weight: 800;
        color: #334155;
        margin-bottom: 5px;
      }
      [data-manalab-theme="dark"] .mlg-label { color: #CBD5E1; }
      .mlg-input-row {
        display: flex;
        gap: 6px;
        align-items: center;
      }
      .mlg-input {
        width: 100%;
        padding: 9px 11px;
        border-radius: 9px;
        border: 1.5px solid #CBD5E1;
        background: #FFFFFF;
        color: #0F172A;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.84rem;
      }
      [data-manalab-theme="dark"] .mlg-input {
        background: #0F172A;
        border-color: #475569;
        color: #F1F5F9;
      }
      .mlg-input:focus {
        outline: none;
        border-color: #2563EB;
        box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
      }
      .mlg-btn {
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
        white-space: nowrap;
      }
      .mlg-btn:hover:not(:disabled) { border-color: #2563EB; color: #1D4ED8; background: #EFF6FF; }
      .mlg-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .mlg-btn.primary {
        background: linear-gradient(135deg, #0F2C59, #2563EB);
        border-color: transparent;
        color: #FFFFFF;
      }
      .mlg-btn.primary:hover:not(:disabled) { filter: brightness(1.08); color: #FFFFFF; background: linear-gradient(135deg, #0F2C59, #2563EB); }
      .mlg-btn.emerald {
        background: linear-gradient(135deg, #065F46, #059669);
        border-color: transparent;
        color: #FFFFFF;
      }
      .mlg-btn.emerald:hover:not(:disabled) { filter: brightness(1.08); color: #FFFFFF; background: linear-gradient(135deg, #065F46, #059669); }
      .mlg-btn.danger {
        color: #DC2626;
        border-color: #FCA5A5;
        background: #FEF2F2;
      }
      [data-manalab-theme="dark"] .mlg-btn {
        background: #1E293B;
        border-color: #475569;
        color: #F1F5F9;
      }
      .mlg-actions-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin-top: 12px;
      }
      @media (max-width: 640px) {
        .mlg-actions-grid { grid-template-columns: 1fr; }
      }
      .mlg-msg {
        margin-top: 11px;
        padding: 9px 12px;
        border-radius: 9px;
        font-size: 0.8rem;
        font-weight: 700;
        display: none;
      }
      .mlg-msg.show { display: block; }
      .mlg-msg.ok { background: #ECFDF5; border: 1px solid #6EE7B7; color: #065F46; }
      .mlg-msg.err { background: #FEF2F2; border: 1px solid #FCA5A5; color: #991B1B; }
      .mlg-msg.info { background: #EFF6FF; border: 1px solid #BFDBFE; color: #1E40AF; }
      .mlg-step-box {
        padding: 12px 14px;
        border-radius: 10px;
        border: 1px solid #E2E8F0;
        background: #F8FAFC;
        margin-bottom: 10px;
        font-size: 0.82rem;
        line-height: 1.65;
      }
      [data-manalab-theme="dark"] .mlg-step-box {
        background: #1E293B;
        border-color: #334155;
        color: #E2E8F0;
      }
      .mlg-code {
        display: block;
        margin-top: 6px;
        padding: 8px 10px;
        border-radius: 7px;
        background: #0F172A;
        color: #E2E8F0;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 0.76rem;
        overflow-x: auto;
        white-space: pre;
      }
    `;
    document.head.appendChild(style);
  }

  function showModalMessage(text, kind) {
    const el = document.getElementById("mlgStatusMsg");
    if (!el) return;
    el.textContent = text;
    el.className = `mlg-msg show ${kind || "info"}`;
  }

  function openModal(initialTab) {
    ensureStyles();
    if (initialTab === "pages" || initialTab === "sync") activeTab = initialTab;

    let backdrop = document.getElementById("mlgGithubBackdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "mlgGithubBackdrop";
      backdrop.className = "mls-modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.setAttribute("aria-label", "GitHub 連携・クラウド同期");
      backdrop.innerHTML = `
        <div class="mls-modal" style="max-width:680px;">
          <div class="mls-modal-head">
            <div>
              <h2 class="mls-modal-title">🐙 GitHub 連携・クラウド同期</h2>
              <p class="mls-modal-sub">Mac ⇔ スマホの学習進捗・SRS復習・メモを Secret Gist で安全に同期 ＆ GitHub Pages で外出先公開</p>
            </div>
            <button type="button" class="mls-close-btn" id="mlgCloseBtn" aria-label="閉じる">✕</button>
          </div>
          <div class="mls-modal-body" id="mlgModalBody"></div>
        </div>
      `;
      document.body.appendChild(backdrop);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
      document.getElementById("mlgCloseBtn").addEventListener("click", closeModal);
    }

    renderModalBody();
    backdrop.classList.add("open");
  }

  function closeModal() {
    const b = document.getElementById("mlgGithubBackdrop");
    if (b) b.classList.remove("open");
  }

  function renderModalBody() {
    const body = document.getElementById("mlgModalBody");
    if (!body) return;
    const cfg = loadConfig();
    const isConnected = Boolean(cfg.token && cfg.username);

    const tabsHtml = `
      <div class="mlg-tabs" role="tablist">
        <button type="button" class="mlg-tab ${activeTab === "sync" ? "active" : ""}" data-mlg-tab="sync">☁️ 学習データ同期（Secret Gist）</button>
        <button type="button" class="mlg-tab ${activeTab === "pages" ? "active" : ""}" data-mlg-tab="pages">🌐 GitHub Pages 公開（スマホ外出先）</button>
      </div>
    `;

    if (activeTab === "pages") {
      body.innerHTML = `
        ${tabsHtml}
        <div class="mlg-step-box" style="border-left:4px solid #2563EB;">
          <strong>🌐 GitHub Pages に公開すると何ができる？</strong><br>
          自宅 Wi-Fi の外（通学中・大学・カフェ）からでも、iPhone / Android の Safari・Chrome で <code>https://あなたのID.github.io/manalab/</code> を開いて全機能をそのまま演習できます。HTTPS 配信なのでホーム画面アプリ化（PWA）もフル動作し、左タブの <strong>Secret Gist 同期</strong> と組み合わせれば Mac とスマホの学習進捗がリアルタイム連動します。
        </div>
        <div class="mlg-step-box">
          <strong>STEP 1：GitHub でリポジトリを作成</strong><br>
          GitHub にログインして新しいリポジトリ（例：<code>manalab</code>）を作成します（公開設定は Public 推奨、無料プランで GitHub Pages が使えます）。
          <div style="margin-top:8px;">
            <a class="mlg-btn" href="https://github.com/new?name=manalab&description=MANALAB+Learning+Portal" target="_blank" rel="noopener noreferrer">🐙 GitHub で新規リポジトリを作成 →</a>
          </div>
        </div>
        <div class="mlg-step-box">
          <strong>STEP 2：Mac の「GitHubへ同期.command」をダブルクリック</strong><br>
          <code>/Applications/study-portal/GitHubへ同期.command</code> を実行し、作成したリポジトリの URL（例：<code>https://github.com/yourname/manalab.git</code>）を貼り付けるだけで、初回コミット ＆ <code>main</code> ブランチへのプッシュまで自動完了します。
          <code class="mlg-code">cd /Applications/study-portal
git remote add origin https://github.com/&lt;ユーザー名&gt;/manalab.git
git push -u origin main</code>
        </div>
        <div class="mlg-step-box">
          <strong>STEP 3：GitHub Actions で自動公開を ON にする</strong><br>
          すでに <code>.github/workflows/deploy-pages.yml</code> を同梱済みです。GitHub リポジトリの <strong>Settings → Pages → Build and deployment → Source</strong> を <strong>「GitHub Actions」</strong> に変更すると、約1分でスマホ対応URLが発行されます！以後は <code>GitHubへ同期.command</code> を実行するたびに最新版が自動デプロイされます。
        </div>
      `;
    } else {
      const dirMap = { merge: "差分マージ同期", push: "アップロード", pull: "復元" };
      body.innerHTML = `
        ${tabsHtml}
        <div class="mlg-status-card ${isConnected ? "connected" : ""}">
          <div style="display:flex;align-items:center;gap:10px;">
            ${
              cfg.avatarUrl
                ? `<img src="${escapeHtml(cfg.avatarUrl)}" alt="" style="width:36px;height:36px;border-radius:50%;border:2px solid #86EFAC;">`
                : `<div style="width:36px;height:36px;border-radius:50%;background:#E2E8F0;display:flex;align-items:center;justify-content:center;font-size:1.1rem;">🐙</div>`
            }
            <div>
              <div style="font-size:0.86rem;font-weight:900;">
                ${isConnected ? `✅ @${escapeHtml(cfg.username)} で接続中` : "未接続（GitHub Secret Gist 同期）"}
              </div>
              <div style="font-size:0.74rem;color:#64748B;">
                最終同期：${escapeHtml(formatTimestamp(cfg.lastSyncedAt))}${cfg.lastDirection ? `（${dirMap[cfg.lastDirection] || cfg.lastDirection}）` : ""}
                ${cfg.gistUrl ? ` ・ <a href="${escapeHtml(cfg.gistUrl)}" target="_blank" rel="noopener noreferrer" style="color:#2563EB;font-weight:700;">Secret Gist を開く ↗</a>` : ""}
              </div>
            </div>
          </div>
          ${
            isConnected
              ? `<button type="button" class="mlg-btn danger" id="mlgDisconnectBtn" style="padding:6px 10px;font-size:0.74rem;">連携解除</button>`
              : `<a class="mlg-btn" href="https://github.com/settings/tokens/new?scopes=gist&description=MANALAB%20Cloud%20Sync" target="_blank" rel="noopener noreferrer" style="padding:6px 11px;font-size:0.75rem;">🔑 トークンを発行 (gist権限) ↗</a>`
          }
        </div>

        <div class="mlg-field">
          <div class="mlg-label">
            <span>GitHub Personal Access Token（Classic・<code>gist</code> スコープのみ）</span>
            <a href="https://github.com/settings/tokens/new?scopes=gist&description=MANALAB%20Cloud%20Sync" target="_blank" rel="noopener noreferrer" style="color:#2563EB;font-size:0.73rem;text-decoration:none;">発行ページを開く ↗</a>
          </div>
          <div class="mlg-input-row">
            <input type="password" id="mlgTokenInp" class="mlg-input" placeholder="ghp_xxxxxxxxxxxxxxxxxxxx" value="${escapeHtml(cfg.token)}" autocomplete="off" spellcheck="false" />
            <button type="button" class="mlg-btn" id="mlgToggleTokenBtn" title="表示切替" style="padding:8px 10px;">👁</button>
          </div>
        </div>

        <div class="mlg-field">
          <div class="mlg-label">
            <span>Secret Gist ID（空欄のまま接続テストすると自動検出・自動作成されます）</span>
            ${cfg.gistId ? `<button type="button" id="mlgCopyGistBtn" style="border:none;background:none;color:#2563EB;font-size:0.72rem;font-weight:800;cursor:pointer;">📋 IDをコピー</button>` : ""}
          </div>
          <input type="text" id="mlgGistIdInp" class="mlg-input" placeholder="自動検出されます（2台目端末もトークン入力だけでOK）" value="${escapeHtml(cfg.gistId)}" autocomplete="off" spellcheck="false" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:10px;">
          <button type="button" class="mlg-btn primary" id="mlgVerifyBtn">🔗 接続テスト ＆ 保存</button>
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:0.79rem;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="mlgAutoSyncChk" ${cfg.autoSync ? "checked" : ""} ${!isConnected ? "disabled" : ""} />
            <span>演習後に自動でバックグラウンド同期する（8秒デバウンス）</span>
          </label>
        </div>

        <div class="mlg-actions-grid">
          <button type="button" class="mlg-btn emerald" id="mlgSmartSyncBtn" ${!isConnected ? "disabled" : ""}>🔄 スマート同期（差分マージ）</button>
          <button type="button" class="mlg-btn" id="mlgPushBtn" ${!isConnected ? "disabled" : ""}>☁️ アップロード（送信）</button>
          <button type="button" class="mlg-btn" id="mlgPullBtn" ${!isConnected || !cfg.gistId ? "disabled" : ""}>⬇️ GitHubから復元</button>
        </div>

        <div id="mlgStatusMsg" class="mlg-msg"></div>

        <div style="margin-top:14px;padding:10px 12px;border-radius:9px;background:rgba(37,99,235,0.06);border:1px solid rgba(37,99,235,0.2);font-size:0.74rem;color:#475569;line-height:1.6;">
          <strong>🔒 プライバシー ＆ セキュリティ設計：</strong><br>
          ・同期データ（全6科目進捗・SRS記憶状態・マイメモ・付箋・試験日）は <strong>非公開の Secret Gist</strong> に保存されます。<br>
          ・トークンはこのブラウザの <code>localStorage</code> にのみ保持され、Gist や JSON バックアップファイルへは一切書き出されません。<br>
          ・<strong>スマート同期</strong>は Mac とスマホ両方の解答履歴・最新SRS・メモを非破壊でマージするため、どちらの端末で進めても消えません。
        </div>
      `;
    }

    // Wire tab switches
    body.querySelectorAll("[data-mlg-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-mlg-tab");
        renderModalBody();
      });
    });

    if (activeTab === "sync") {
      const tokenInp = document.getElementById("mlgTokenInp");
      const gistInp = document.getElementById("mlgGistIdInp");
      const toggleBtn = document.getElementById("mlgToggleTokenBtn");
      const verifyBtn = document.getElementById("mlgVerifyBtn");
      const smartBtn = document.getElementById("mlgSmartSyncBtn");
      const pushBtn = document.getElementById("mlgPushBtn");
      const pullBtn = document.getElementById("mlgPullBtn");
      const autoChk = document.getElementById("mlgAutoSyncChk");
      const disconnectBtn = document.getElementById("mlgDisconnectBtn");
      const copyGistBtn = document.getElementById("mlgCopyGistBtn");

      if (toggleBtn && tokenInp) {
        toggleBtn.addEventListener("click", () => {
          tokenInp.type = tokenInp.type === "password" ? "text" : "password";
        });
      }

      if (copyGistBtn) {
        copyGistBtn.addEventListener("click", () => {
          navigator.clipboard && navigator.clipboard.writeText(cfg.gistId);
          showModalMessage("📋 Gist ID をクリップボードにコピーしました。", "ok");
        });
      }

      if (disconnectBtn) {
        disconnectBtn.addEventListener("click", () => {
          if (!confirm("この端末から GitHub トークンと同期設定を削除しますか？（学習データ自体は消えません）")) return;
          clearConfig();
          renderModalBody();
          showModalMessage("GitHub 連携を解除しました。", "info");
        });
      }

      if (verifyBtn) {
        verifyBtn.addEventListener("click", async () => {
          verifyBtn.disabled = true;
          showModalMessage("GitHub へ接続確認中...", "info");
          try {
            const res = await verifyAndDiscover(tokenInp.value, gistInp.value);
            renderModalBody();
            showModalMessage(
              res.foundExisting
                ? `✅ @${res.user.login} として接続しました！既存の MANALAB Secret Gist を自動検出しました。`
                : `✅ @${res.user.login} として接続しました！「🔄 スマート同期」または「☁️ アップロード」で初回 Secret Gist を作成できます。`,
              "ok"
            );
          } catch (err) {
            verifyBtn.disabled = false;
            showModalMessage("❌ " + (err.message || "接続に失敗しました"), "err");
          }
        });
      }

      if (autoChk) {
        autoChk.addEventListener("change", () => {
          const c = loadConfig();
          c.autoSync = Boolean(autoChk.checked);
          saveConfig(c);
          showModalMessage(
            c.autoSync
              ? "✅ 自動バックグラウンド同期を ON にしました。演習やメモ保存の約8秒後に自動同期されます。"
              : "自動バックグラウンド同期を OFF にしました。",
            "info"
          );
        });
      }

      if (smartBtn) {
        smartBtn.addEventListener("click", async () => {
          smartBtn.disabled = true;
          showModalMessage("🔄 GitHub から最新データを取得して差分マージ同期中...", "info");
          try {
            const res = await smartSync();
            renderModalBody();
            const s = res && res.mergedStats;
            showModalMessage(
              `✅ スマート同期が完了しました！${s ? `（SRS ${s.srsCount}問・メモ ${s.notesCount}件・学習ログ ${s.daysCount}日分を統合）` : ""}`,
              "ok"
            );
            setTimeout(() => {
              if (typeof global.renderPortal === "function") global.renderPortal();
            }, 200);
          } catch (err) {
            smartBtn.disabled = false;
            showModalMessage("❌ " + (err.message || "同期に失敗しました"), "err");
          }
        });
      }

      if (pushBtn) {
        pushBtn.addEventListener("click", async () => {
          pushBtn.disabled = true;
          showModalMessage("☁️ この端末の学習データを GitHub Secret Gist へ送信中...", "info");
          try {
            await pushToGist();
            renderModalBody();
            showModalMessage("✅ GitHub Secret Gist へのアップロードが完了しました！", "ok");
          } catch (err) {
            pushBtn.disabled = false;
            showModalMessage("❌ " + (err.message || "アップロードに失敗しました"), "err");
          }
        });
      }

      if (pullBtn) {
        pullBtn.addEventListener("click", async () => {
          if (!confirm("GitHub 上のバックアップでこの端末の学習データを上書き復元しますか？（マージしたい場合は「🔄 スマート同期」を使ってください）")) {
            return;
          }
          pullBtn.disabled = true;
          showModalMessage("⬇️ GitHub Secret Gist から復元中...", "info");
          try {
            await pullFromGist();
            renderModalBody();
            showModalMessage("✅ 復元が完了しました！ページを最新表示に反映します...", "ok");
            setTimeout(() => window.location.reload(), 900);
          } catch (err) {
            pullBtn.disabled = false;
            showModalMessage("❌ " + (err.message || "復元に失敗しました"), "err");
          }
        });
      }
    }
  }

  /* =====================================================================
     Background Debounced Auto-Sync Hook
     ===================================================================== */
  function scheduleAutoSync() {
    const cfg = loadConfig();
    if (!cfg.autoSync || !cfg.token || !cfg.username) return;
    if (autoSyncTimer) clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(() => {
      smartSync({ silent: true }).catch(() => {});
    }, 8000);
  }

  window.addEventListener("manalab:updated", scheduleAutoSync);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  global.ManalabGitHub = {
    CFG_KEY,
    loadConfig,
    saveConfig,
    clearConfig,
    verifyAndDiscover,
    smartSync,
    pushToGist,
    pullFromGist,
    openModal,
    closeModal
  };
})(window);
