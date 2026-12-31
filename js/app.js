(function () {
  "use strict";

  const STORAGE_SOLVED = "sql_practice_solved_v1";
  const STORAGE_DRAFTS = "sql_practice_drafts_v1";
  const STORAGE_THEME = "sql_practice_theme_v1";
  const STORAGE_SPLIT_X = "sql_practice_split_x_v1";
  const STORAGE_SPLIT_Y = "sql_practice_split_y_v1";
  const STORAGE_SCHEMA_VIEW = "sql_practice_schema_view_v1";

  let SQL = null;
  const dbCache = {};
  let filteredQuestions = [...window.QUESTIONS];
  let currentQuestion = filteredQuestions[0];

  let solvedSet = new Set(JSON.parse(localStorage.getItem(STORAGE_SOLVED) || "[]"));
  let drafts = JSON.parse(localStorage.getItem(STORAGE_DRAFTS) || "{}");

  // DOM elements
  const elDomain = document.getElementById("filter-domain");
  const elDiff = document.getElementById("filter-difficulty");
  const elSelect = document.getElementById("question-select");
  const elBtnPrev = document.getElementById("btn-prev");
  const elBtnNext = document.getElementById("btn-next");
  const elProgress = document.getElementById("progress-badge");
  const elBtnTheme = document.getElementById("btn-theme");

  const elQNum = document.getElementById("q-number");
  const elQDiff = document.getElementById("q-difficulty");
  const elQDomain = document.getElementById("q-domain");
  const elQConcept = document.getElementById("q-concept");
  const elSolutionConcept = document.getElementById("solution-concept");
  const elQSolved = document.getElementById("q-solved-tag");
  const elQTitle = document.getElementById("q-title");
  const elQPrompt = document.getElementById("q-prompt");
  const elQHintBox = document.getElementById("q-hint-box");
  const elQHint = document.getElementById("q-hint");
  const elExpectedWrap = document.getElementById("expected-table-wrap");

  const elDsName = document.getElementById("ds-name");
  const elDsDesc = document.getElementById("ds-desc");
  const elSchemaTables = document.getElementById("schema-tables");
  const elSchemaErdWrap = document.getElementById("schema-erd-wrap");
  const elBtnViewErd = document.getElementById("btn-view-erd");
  const elBtnViewCards = document.getElementById("btn-view-cards");
  const elErdViewport = document.getElementById("erd-viewport");
  const elErdStage = document.getElementById("erd-stage");
  const elErdSvg = document.getElementById("erd-svg");
  const elErdNodes = document.getElementById("erd-nodes");
  const elErdZoomLabel = document.getElementById("erd-zoom-label");
  const elErdRelInfo = document.getElementById("erd-rel-info");
  const elPreviewWrap = document.getElementById("preview-wrap");
  const elPreviewTitle = document.getElementById("preview-title");
  const elPreviewTable = document.getElementById("preview-table-wrap");

  const elWorkspace = document.querySelector(".workspace");
  const elLeftPane = document.querySelector(".left-pane");
  const elRightPane = document.querySelector(".right-pane");
  const elEditorContainer = document.getElementById("editor-container");
  const elResizerV = document.getElementById("resizer-vertical");
  const elResizerH = document.getElementById("resizer-horizontal");

  const elSolutionsList = document.getElementById("solutions-list");
  const elSolutionExp = document.getElementById("solution-explanation");

  const elEditor = document.getElementById("sql-editor");
  const elGutter = document.getElementById("editor-gutter");
  const elActiveLine = document.getElementById("editor-active-line");
  const elEditorCursor = document.getElementById("editor-cursor");
  const elEditorSelection = document.getElementById("editor-selection");
  const elAcPopup = document.getElementById("autocomplete-popup");

  const elFindBar = document.getElementById("find-bar");
  const elFindInput = document.getElementById("find-input");
  const elFindCount = document.getElementById("find-count");
  const elFindCase = document.getElementById("btn-find-case");
  const elReplaceRow = document.getElementById("replace-row");
  const elReplaceInput = document.getElementById("replace-input");

  const elGotoBar = document.getElementById("goto-bar");
  const elGotoInput = document.getElementById("goto-input");

  const elShortcutsModal = document.getElementById("shortcuts-modal");

  const elStatus = document.getElementById("status-msg");
  const elResultsMeta = document.getElementById("results-meta");
  const elResultsWrap = document.getElementById("results-wrap");

  // ==================== THEME (DARK MODE) ====================
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (elBtnTheme) {
      elBtnTheme.textContent = theme === "dark" ? "☀ Light" : "🌙 Dark";
      elBtnTheme.title = theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  initTheme();
  if (elBtnTheme) {
    elBtnTheme.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_THEME, next);
      applyTheme(next);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderInlineMd(text) {
    const escaped = escapeHtml(text);
    const formatted = escaped
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
    return formatted
      .split("\n")
      .map((line) => `<p>${line}</p>`)
      .join("");
  }

  function getDb(domainId) {
    if (!dbCache[domainId]) {
      const db = new SQL.Database();
      db.run(window.DATASETS[domainId].sql);
      dbCache[domainId] = db;
    }
    return dbCache[domainId];
  }

  function renderTable(res, maxRows) {
    if (!res || res.length === 0) {
      return '<p class="muted placeholder-msg">Query executed successfully (0 rows returned).</p>';
    }
    const { columns, values } = res[0];
    const limit = maxRows ? Math.min(values.length, maxRows) : values.length;
    let html = '<table class="data-table"><thead><tr>';
    for (const col of columns) {
      html += `<th>${escapeHtml(col)}</th>`;
    }
    html += "</tr></thead><tbody>";
    for (let i = 0; i < limit; i++) {
      html += "<tr>";
      for (const val of values[i]) {
        if (val === null || val === undefined) {
          html += '<td class="null-val">NULL</td>';
        } else {
          html += `<td>${escapeHtml(val)}</td>`;
        }
      }
      html += "</tr>";
    }
    html += "</tbody></table>";
    if (maxRows && values.length > maxRows) {
      html += `<p class="muted" style="padding:4px 8px;font-size:12px;">Showing ${maxRows} of ${values.length} rows.</p>`;
    }
    return html;
  }

  function updateProgress() {
    elProgress.textContent = `Solved: ${solvedSet.size} / ${window.QUESTIONS.length}`;
  }

  function populateQuestionSelect() {
    const dom = elDomain.value;
    const diff = elDiff.value;
    filteredQuestions = window.QUESTIONS.filter((q) => {
      const okDom = dom === "all" || q.domain === dom;
      const okDiff = diff === "all" || q.difficulty === diff;
      return okDom && okDiff;
    });

    elSelect.innerHTML = "";
    if (filteredQuestions.length === 0) {
      const opt = document.createElement("option");
      opt.textContent = "No matching questions";
      elSelect.appendChild(opt);
      return;
    }

    for (const q of filteredQuestions) {
      const opt = document.createElement("option");
      opt.value = q.id;
      const mark = solvedSet.has(q.id) ? "✓ " : "";
      opt.textContent = `${mark}#${q.id} [${q.difficulty[0]}] ${q.title}`;
      elSelect.appendChild(opt);
    }

    const stillExists = filteredQuestions.some((q) => q.id === currentQuestion?.id);
    if (!stillExists) {
      loadQuestion(filteredQuestions[0].id);
    } else {
      elSelect.value = currentQuestion.id;
    }
  }

  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-content").forEach((c) => {
      c.classList.toggle("active", c.id === `tab-${tabName}`);
    });
    if (tabName === "schema" && currentQuestion && schemaViewMode === "erd") {
      requestAnimationFrame(() => drawErdRelations());
    }
  }

  function loadQuestion(qId) {
    const q = window.QUESTIONS.find((item) => item.id === Number(qId));
    if (!q) return;
    currentQuestion = q;
    elSelect.value = q.id;
    switchTab("problem");

    // Meta badges
    elQNum.textContent = `Q#${q.id}`;
    elQDiff.textContent = q.difficulty;
    elQDiff.className = `badge badge-${q.difficulty}`;
    elQDomain.textContent = window.DATASETS[q.domain].name;
    // Keep topic/concept tag hidden on the problem page to avoid spoiling the approach
    elQConcept.textContent = q.concept;
    elQConcept.classList.add("hidden");
    if (elSolutionConcept) {
      elSolutionConcept.textContent = q.concept;
    }
    elQSolved.classList.toggle("hidden", !solvedSet.has(q.id));

    elQTitle.textContent = q.title;
    elQPrompt.innerHTML = renderInlineMd(q.prompt);
    elQHintBox.open = false;
    elQHint.innerHTML = renderInlineMd(q.hint || "Think about the required grain and filters.");

    // Solution & Learn tab (primary + all alternative approaches)
    const allSolutions = [
      { title: "Approach 1 (Reference Solution)", sql: q.solution },
      ...(q.altSolutions || [])
    ];
    elSolutionsList.innerHTML = allSolutions
      .map(
        (sol, idx) => `
      <div class="solution-item">
        <div class="section-header">
          <span>${escapeHtml(sol.title)}</span>
          <button type="button" class="btn-small btn-load-sol" data-sol-idx="${idx}">Load into Editor</button>
        </div>
        <pre class="code-block">${escapeHtml(sol.sql)}</pre>
      </div>`
      )
      .join("");
    elSolutionExp.innerHTML = renderInlineMd(q.explanation);

    // Schema tab (Cards + interactive ERD)
    const ds = window.DATASETS[q.domain];
    elDsName.textContent = ds.name;
    elDsDesc.textContent = ds.description;
    elPreviewWrap.classList.add("hidden");
    elSchemaTables.innerHTML = ds.tables
      .map(
        (t) => `
      <div class="schema-table-card">
        <div class="schema-table-head">
          <span>${escapeHtml(t.name)}</span>
          <button type="button" class="btn-small btn-preview-tbl" data-table="${escapeHtml(t.name)}">Preview rows</button>
        </div>
        <div class="schema-cols">${t.columns.map(escapeHtml).join(" &bull; ")}</div>
      </div>`
      )
      .join("");
    renderErd(q.domain);
    applySchemaView(schemaViewMode);

    // Expected Output Preview
    try {
      const db = getDb(q.domain);
      const expectedRes = db.exec(q.solution);
      elExpectedWrap.innerHTML = renderTable(expectedRes, 8);
    } catch (err) {
      elExpectedWrap.innerHTML = `<p class="status-err">${escapeHtml(err.message)}</p>`;
    }

    // Editor draft
    elEditor.value = drafts[q.id] || "";
    resetHistory(elEditor.value, 0, 0);
    updateEditorChrome();
    elStatus.textContent = "";
    elStatus.className = "status-msg";
    elResultsMeta.textContent = "";
    elResultsWrap.innerHTML = '<p class="muted placeholder-msg">Run a query to see results here.</p>';
  }

  function runUserQuery(checkMode) {
    if (!currentQuestion || !SQL) return;
    const hasSelection = !checkMode && elEditor.selectionStart !== elEditor.selectionEnd;
    const rawSql = hasSelection
      ? elEditor.value.substring(elEditor.selectionStart, elEditor.selectionEnd)
      : elEditor.value;
    const sqlText = rawSql.trim();
    if (!sqlText) {
      elStatus.textContent = "Please write a SQL query first.";
      elStatus.className = "status-msg status-err";
      return;
    }

    const db = getDb(currentQuestion.domain);
    const t0 = performance.now();
    let userRes;
    try {
      userRes = db.exec(sqlText);
    } catch (err) {
      elStatus.textContent = "SQL Error: " + err.message;
      elStatus.className = "status-msg status-err";
      elResultsMeta.textContent = "";
      elResultsWrap.innerHTML = `<p class="status-err" style="padding:12px;">${escapeHtml(err.message)}</p>`;
      return;
    }
    const elapsed = (performance.now() - t0).toFixed(1);
    const rowCount = userRes.length > 0 ? userRes[0].values.length : 0;
    elResultsMeta.textContent = `${rowCount} row${rowCount === 1 ? "" : "s"} in ${elapsed} ms${hasSelection ? " (selection)" : ""}`;
    elResultsWrap.innerHTML = renderTable(userRes);

    if (!checkMode) {
      elStatus.textContent = hasSelection ? "Executed selection." : "Executed.";
      elStatus.className = "status-msg status-info";
      return;
    }

    // Grade against reference solution
    const expectedRes = db.exec(currentQuestion.solution);
    const verdict = compareResults(userRes, expectedRes);
    if (verdict.ok) {
      elStatus.textContent = `Correct! Exact match (${rowCount} rows).`;
      elStatus.className = "status-msg status-ok";
      solvedSet.add(currentQuestion.id);
      localStorage.setItem(STORAGE_SOLVED, JSON.stringify([...solvedSet]));
      elQSolved.classList.remove("hidden");
      updateProgress();
      populateQuestionSelect();
    } else {
      elStatus.textContent = `Not quite: ${verdict.reason}`;
      elStatus.className = "status-msg status-err";
    }
  }

  function valuesEqual(a, b) {
    if (a === b) return true;
    if (a === null || b === null || a === undefined || b === undefined) return false;
    if (typeof a === "number" && typeof b === "number") {
      return Math.abs(a - b) < 1e-4;
    }
    return String(a) === String(b);
  }

  function compareResults(userRes, expRes) {
    const uCols = userRes.length > 0 ? userRes[0].columns : [];
    const uRows = userRes.length > 0 ? userRes[0].values : [];
    const eCols = expRes.length > 0 ? expRes[0].columns : [];
    const eRows = expRes.length > 0 ? expRes[0].values : [];

    if (uCols.length !== eCols.length) {
      return {
        ok: false,
        reason: `Expected ${eCols.length} column(s) [${eCols.join(", ")}], got ${uCols.length}.`
      };
    }
    for (let c = 0; c < eCols.length; c++) {
      if (uCols[c].toLowerCase() !== eCols[c].toLowerCase()) {
        return {
          ok: false,
          reason: `Column ${c + 1} should be named '${eCols[c]}', got '${uCols[c]}'.`
        };
      }
    }
    if (uRows.length !== eRows.length) {
      return {
        ok: false,
        reason: `Expected ${eRows.length} row(s), got ${uRows.length}.`
      };
    }
    for (let r = 0; r < eRows.length; r++) {
      for (let c = 0; c < eCols.length; c++) {
        if (!valuesEqual(uRows[r][c], eRows[r][c])) {
          return {
            ok: false,
            reason: `Mismatch at row ${r + 1}, col '${eCols[c]}': expected '${eRows[r][c]}', got '${uRows[r][c]}'.`
          };
        }
      }
    }
    return { ok: true };
  }

  // Event bindings
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  elDomain.addEventListener("change", populateQuestionSelect);
  elDiff.addEventListener("change", populateQuestionSelect);
  elSelect.addEventListener("change", () => loadQuestion(elSelect.value));

  elBtnPrev.addEventListener("click", () => {
    const idx = filteredQuestions.findIndex((q) => q.id === currentQuestion.id);
    if (idx > 0) loadQuestion(filteredQuestions[idx - 1].id);
  });

  elBtnNext.addEventListener("click", () => {
    const idx = filteredQuestions.findIndex((q) => q.id === currentQuestion.id);
    if (idx >= 0 && idx < filteredQuestions.length - 1) {
      loadQuestion(filteredQuestions[idx + 1].id);
    }
  });

  function showTablePreview(tbl) {
    if (!currentQuestion || !SQL) return;
    const db = getDb(currentQuestion.domain);
    const res = db.exec(`SELECT * FROM ${tbl} LIMIT 10;`);
    elPreviewTitle.textContent = `Preview: ${tbl} (first 10 rows)`;
    elPreviewTable.innerHTML = renderTable(res);
    elPreviewWrap.classList.remove("hidden");
  }

  elSchemaTables.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-preview-tbl");
    if (!btn || !currentQuestion) return;
    showTablePreview(btn.dataset.table);
  });

  // ==================== RESIZABLE PANES ====================
  function clampLeftWidth(px) {
    const total = elWorkspace.getBoundingClientRect().width;
    const minLeft = 260;
    const minRight = 300;
    const resizerW = 5;
    return Math.max(minLeft, Math.min(total - minRight - resizerW, px));
  }

  function clampEditorHeight(px) {
    const total = elRightPane.getBoundingClientRect().height;
    const editorBarH = 40;
    const resizerH = 5;
    const minEditor = 150;
    const minResults = 100;
    return Math.max(minEditor, Math.min(total - editorBarH - resizerH - minResults, px));
  }

  function applySavedSplits() {
    const savedX = parseFloat(localStorage.getItem(STORAGE_SPLIT_X));
    if (Number.isFinite(savedX) && savedX >= 15 && savedX <= 80) {
      elLeftPane.style.width = `${savedX}%`;
    } else {
      elLeftPane.style.width = "44%";
    }
    const savedY = parseFloat(localStorage.getItem(STORAGE_SPLIT_Y));
    if (Number.isFinite(savedY) && savedY >= 15 && savedY <= 82) {
      elEditorContainer.style.height = `${savedY}%`;
    } else {
      elEditorContainer.style.height = "46%";
    }
  }

  applySavedSplits();

  if (elResizerV) {
    elResizerV.addEventListener("mousedown", (e) => {
      e.preventDefault();
      elResizerV.classList.add("dragging");
      document.body.classList.add("resizing-v");

      const onMove = (ev) => {
        const wsRect = elWorkspace.getBoundingClientRect();
        const widthPx = clampLeftWidth(ev.clientX - wsRect.left);
        const pct = (widthPx / wsRect.width) * 100;
        elLeftPane.style.width = `${pct.toFixed(2)}%`;
        updateEditorChrome();
      };
      const onUp = () => {
        elResizerV.classList.remove("dragging");
        document.body.classList.remove("resizing-v");
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        const pct = parseFloat(elLeftPane.style.width);
        if (Number.isFinite(pct)) localStorage.setItem(STORAGE_SPLIT_X, pct.toFixed(2));
        if (schemaViewMode === "erd") drawErdRelations();
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });

    elResizerV.addEventListener("dblclick", () => {
      elLeftPane.style.width = "44%";
      localStorage.setItem(STORAGE_SPLIT_X, "44");
      updateEditorChrome();
      if (schemaViewMode === "erd") drawErdRelations();
    });
  }

  if (elResizerH) {
    elResizerH.addEventListener("mousedown", (e) => {
      e.preventDefault();
      elResizerH.classList.add("dragging");
      document.body.classList.add("resizing-h");

      const onMove = (ev) => {
        const rpRect = elRightPane.getBoundingClientRect();
        const heightPx = clampEditorHeight(ev.clientY - rpRect.top - 40);
        const pct = (heightPx / rpRect.height) * 100;
        elEditorContainer.style.height = `${pct.toFixed(2)}%`;
        updateEditorChrome();
      };
      const onUp = () => {
        elResizerH.classList.remove("dragging");
        document.body.classList.remove("resizing-h");
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        const pct = parseFloat(elEditorContainer.style.height);
        if (Number.isFinite(pct)) localStorage.setItem(STORAGE_SPLIT_Y, pct.toFixed(2));
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });

    elResizerH.addEventListener("dblclick", () => {
      elEditorContainer.style.height = "46%";
      localStorage.setItem(STORAGE_SPLIT_Y, "46");
      updateEditorChrome();
    });
  }

  window.addEventListener("resize", () => {
    updateEditorChrome();
    if (schemaViewMode === "erd") drawErdRelations();
  });

  // ==================== INTERACTIVE ERD DIAGRAM ====================
  const ERD_RELATIONS = {
    lending: [
      { from: "customers", fromCol: "customer_id", to: "loan_applications", toCol: "customer_id", fromCard: "1", toCard: "N" },
      { from: "customers", fromCol: "customer_id", to: "loans", toCol: "customer_id", fromCard: "1", toCard: "N" },
      { from: "loan_applications", fromCol: "app_id", to: "loans", toCol: "app_id", fromCard: "1", toCard: "1" },
      { from: "loans", fromCol: "loan_id", to: "repayments", toCol: "loan_id", fromCard: "1", toCard: "N" }
    ],
    upi_payments: [
      { from: "upi_users", fromCol: "user_id", to: "upi_transactions", toCol: "sender_id", fromCard: "1", toCard: "N" },
      { from: "upi_users", fromCol: "user_id", to: "upi_transactions", toCol: "receiver_user_id", fromCard: "1", toCard: "N" },
      { from: "merchants", fromCol: "merchant_id", to: "upi_transactions", toCol: "merchant_id", fromCard: "1", toCard: "N" }
    ],
    mutual_funds: [
      { from: "mf_funds", fromCol: "fund_id", to: "mf_folios", toCol: "fund_id", fromCard: "1", toCard: "N" },
      { from: "mf_folios", fromCol: "folio_id", to: "mf_transactions", toCol: "folio_id", fromCard: "1", toCard: "N" },
      { from: "mf_folios", fromCol: "folio_id", to: "sip_mandates", toCol: "folio_id", fromCard: "1", toCard: "N" }
    ],
    insurance: [
      { from: "policies", fromCol: "policy_id", to: "claims", toCol: "policy_id", fromCard: "1", toCard: "N" }
    ],
    growth_funnel: [
      { from: "app_users", fromCol: "user_id", to: "app_events", toCol: "user_id", fromCard: "1", toCard: "N" },
      { from: "app_users", fromCol: "user_id", to: "referrals", toCol: "referrer_id", fromCard: "1", toCard: "N" },
      { from: "app_users", fromCol: "user_id", to: "referrals", toCol: "referee_id", fromCard: "1", toCard: "N" }
    ],
    support_ops: [
      { from: "agents", fromCol: "agent_id", to: "support_tickets", toCol: "agent_id", fromCard: "1", toCard: "N" },
      { from: "agents", fromCol: "agent_id", to: "collection_calls", toCol: "agent_id", fromCard: "1", toCard: "N" }
    ]
  };

  const ERD_DEFAULT_POSITIONS = {
    lending: {
      customers: { x: 20, y: 20 },
      loan_applications: { x: 260, y: 16 },
      loans: { x: 260, y: 225 },
      repayments: { x: 500, y: 225 }
    },
    upi_payments: {
      upi_users: { x: 24, y: 24 },
      merchants: { x: 24, y: 210 },
      upi_transactions: { x: 290, y: 40 }
    },
    mutual_funds: {
      mf_funds: { x: 20, y: 24 },
      mf_folios: { x: 260, y: 24 },
      mf_transactions: { x: 500, y: 16 },
      sip_mandates: { x: 500, y: 220 }
    },
    insurance: {
      policies: { x: 40, y: 36 },
      claims: { x: 310, y: 36 }
    },
    growth_funnel: {
      app_users: { x: 24, y: 40 },
      app_events: { x: 290, y: 20 },
      referrals: { x: 290, y: 168 }
    },
    support_ops: {
      agents: { x: 24, y: 50 },
      support_tickets: { x: 290, y: 16 },
      collection_calls: { x: 290, y: 230 }
    }
  };

  let schemaViewMode = localStorage.getItem(STORAGE_SCHEMA_VIEW) === "cards" ? "cards" : "erd";
  let erdZoom = 1;
  let erdCurrentDomain = null;
  const erdPositions = {};
  let erdHoverState = null;

  function applySchemaView(mode) {
    schemaViewMode = mode === "cards" ? "cards" : "erd";
    localStorage.setItem(STORAGE_SCHEMA_VIEW, schemaViewMode);
    if (elBtnViewErd) elBtnViewErd.classList.toggle("active", schemaViewMode === "erd");
    if (elBtnViewCards) elBtnViewCards.classList.toggle("active", schemaViewMode === "cards");
    if (elSchemaErdWrap) elSchemaErdWrap.classList.toggle("hidden", schemaViewMode !== "erd");
    elSchemaTables.classList.toggle("hidden", schemaViewMode !== "cards");
    if (schemaViewMode === "erd") {
      requestAnimationFrame(() => drawErdRelations());
    }
  }

  if (elBtnViewErd) elBtnViewErd.addEventListener("click", () => applySchemaView("erd"));
  if (elBtnViewCards) elBtnViewCards.addEventListener("click", () => applySchemaView("cards"));

  function setErdZoom(nextZoom) {
    erdZoom = Math.max(0.5, Math.min(1.6, Math.round(nextZoom * 100) / 100));
    elErdStage.style.transform = `scale(${erdZoom})`;
    elErdZoomLabel.textContent = `${Math.round(erdZoom * 100)}%`;
    drawErdRelations();
  }

  document.getElementById("btn-erd-zoom-in").addEventListener("click", () => setErdZoom(erdZoom + 0.1));
  document.getElementById("btn-erd-zoom-out").addEventListener("click", () => setErdZoom(erdZoom - 0.1));
  document.getElementById("btn-erd-reset").addEventListener("click", () => {
    if (erdCurrentDomain) {
      delete erdPositions[erdCurrentDomain];
      setErdZoom(1);
      renderErd(erdCurrentDomain);
      elErdViewport.scrollLeft = 0;
      elErdViewport.scrollTop = 0;
    }
  });

  function getErdTablePos(domainId, tableName, idx) {
    if (!erdPositions[domainId]) erdPositions[domainId] = {};
    if (!erdPositions[domainId][tableName]) {
      const def = (ERD_DEFAULT_POSITIONS[domainId] && ERD_DEFAULT_POSITIONS[domainId][tableName]) || {
        x: 24 + (idx % 2) * 240,
        y: 24 + Math.floor(idx / 2) * 200
      };
      erdPositions[domainId][tableName] = { x: def.x, y: def.y };
    }
    return erdPositions[domainId][tableName];
  }

  function parseColumnDef(colDef) {
    const parts = colDef.trim().split(/\s+/);
    const name = parts[0];
    const type = parts[1] || "";
    const isPk = parts.includes("PK");
    const isFk = parts.includes("FK");
    return { name, type, isPk, isFk };
  }

  function getTableRowCount(domainId, tableName) {
    if (!SQL) return null;
    try {
      const db = getDb(domainId);
      const res = db.exec(`SELECT COUNT(*) FROM ${tableName};`);
      return res && res[0] && res[0].values[0] ? res[0].values[0][0] : 0;
    } catch {
      return null;
    }
  }

  function renderErd(domainId) {
    const ds = window.DATASETS[domainId];
    if (!ds || !elErdNodes) return;
    erdCurrentDomain = domainId;
    erdHoverState = null;
    elErdRelInfo.textContent = "";

    elErdNodes.innerHTML = ds.tables
      .map((tbl, idx) => {
        const pos = getErdTablePos(domainId, tbl.name, idx);
        const count = getTableRowCount(domainId, tbl.name);
        const countBadge = count !== null ? `<span class="erd-table-count">${count}r</span>` : "";
        const colsHtml = tbl.columns
          .map((c) => {
            const info = parseColumnDef(c);
            const badges =
              (info.isPk ? '<span class="erd-key-badge pk">PK</span>' : "") +
              (info.isFk ? '<span class="erd-key-badge fk">FK</span>' : "");
            return `
              <div class="erd-col" data-table="${escapeHtml(tbl.name)}" data-col="${escapeHtml(info.name)}" title="Double-click to insert into editor">
                <span class="erd-col-left">
                  ${badges}
                  <span class="erd-col-name">${escapeHtml(info.name)}</span>
                </span>
                <span class="erd-col-type">${escapeHtml(info.type)}</span>
              </div>`;
          })
          .join("");
        return `
          <div class="erd-table" data-table="${escapeHtml(tbl.name)}" style="left:${pos.x}px;top:${pos.y}px;">
            <div class="erd-table-head" title="Drag to move &bull; Click to preview rows">
              <span class="erd-table-name">${escapeHtml(tbl.name)}</span>
              ${countBadge}
            </div>
            <div class="erd-table-body">${colsHtml}</div>
          </div>`;
      })
      .join("");

    // Bind drag + preview click on table headers
    elErdNodes.querySelectorAll(".erd-table-head").forEach((head) => {
      head.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const card = head.closest(".erd-table");
        const tblName = card.dataset.table;
        const startX = e.clientX;
        const startY = e.clientY;
        const origLeft = parseFloat(card.style.left) || 0;
        const origTop = parseFloat(card.style.top) || 0;
        let moved = false;

        card.classList.add("dragging");

        const onMove = (ev) => {
          const dx = (ev.clientX - startX) / erdZoom;
          const dy = (ev.clientY - startY) / erdZoom;
          if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
          const nx = Math.max(8, origLeft + dx);
          const ny = Math.max(8, origTop + dy);
          card.style.left = `${nx}px`;
          card.style.top = `${ny}px`;
          if (!erdPositions[domainId]) erdPositions[domainId] = {};
          erdPositions[domainId][tblName] = { x: nx, y: ny };
          drawErdRelations();
        };

        const onUp = () => {
          card.classList.remove("dragging");
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          if (!moved) {
            showTablePreview(tblName);
          }
        };

        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });
    });

    // Hover highlight for tables & columns, double-click column to insert into editor
    elErdNodes.querySelectorAll(".erd-table").forEach((card) => {
      const tblName = card.dataset.table;
      card.addEventListener("mouseenter", () => {
        if (erdHoverState && erdHoverState.col) return;
        erdHoverState = { table: tblName, col: null };
        drawErdRelations();
      });
      card.addEventListener("mouseleave", () => {
        erdHoverState = null;
        drawErdRelations();
      });
    });

    elErdNodes.querySelectorAll(".erd-col").forEach((colEl) => {
      const tblName = colEl.dataset.table;
      const colName = colEl.dataset.col;
      colEl.addEventListener("mouseenter", (e) => {
        e.stopPropagation();
        erdHoverState = { table: tblName, col: colName };
        drawErdRelations();
      });
      colEl.addEventListener("mouseleave", () => {
        erdHoverState = { table: tblName, col: null };
        drawErdRelations();
      });
      colEl.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        const start = elEditor.selectionStart;
        const end = elEditor.selectionEnd;
        const text = elEditor.value;
        const newVal = text.substring(0, start) + colName + text.substring(end);
        applyEditorChange(newVal, start + colName.length, start + colName.length);
        elEditor.focus();
      });
    });

    elErdStage.style.transform = `scale(${erdZoom})`;
    elErdZoomLabel.textContent = `${Math.round(erdZoom * 100)}%`;
    requestAnimationFrame(() => drawErdRelations());
  }

  function updateErdStageSize() {
    let maxW = 680;
    let maxH = 360;
    elErdNodes.querySelectorAll(".erd-table").forEach((card) => {
      const r = (parseFloat(card.style.left) || 0) + card.offsetWidth + 32;
      const b = (parseFloat(card.style.top) || 0) + card.offsetHeight + 32;
      if (r > maxW) maxW = r;
      if (b > maxH) maxH = b;
    });
    elErdStage.style.width = `${maxW}px`;
    elErdStage.style.height = `${maxH}px`;
    elErdSvg.setAttribute("viewBox", `0 0 ${maxW} ${maxH}`);
    elErdSvg.setAttribute("width", maxW);
    elErdSvg.setAttribute("height", maxH);
  }

  function getErdColAnchor(tableName, colName, side) {
    const card = elErdNodes.querySelector(`.erd-table[data-table="${tableName}"]`);
    if (!card) return null;
    const left = parseFloat(card.style.left) || 0;
    const top = parseFloat(card.style.top) || 0;
    const width = card.offsetWidth || 196;
    const colEl = card.querySelector(`.erd-col[data-col="${colName}"]`);
    const y = colEl ? top + colEl.offsetTop + colEl.offsetHeight / 2 : top + 28;
    const x = side === "right" ? left + width : left;
    return { x, y, left, right: left + width, centerX: left + width / 2 };
  }

  function drawErdRelations() {
    if (!erdCurrentDomain || !elErdSvg) return;
    updateErdStageSize();
    const rels = ERD_RELATIONS[erdCurrentDomain] || [];

    // Clear active states on nodes/cols
    elErdNodes.querySelectorAll(".erd-table.active").forEach((el) => el.classList.remove("active"));
    elErdNodes.querySelectorAll(".erd-col.active").forEach((el) => el.classList.remove("active"));

    const activeTables = new Set();
    const activeCols = new Set();
    let matchedLabels = [];

    const pathsHtml = rels
      .map((rel) => {
        const fromCard = elErdNodes.querySelector(`.erd-table[data-table="${rel.from}"]`);
        const toCard = elErdNodes.querySelector(`.erd-table[data-table="${rel.to}"]`);
        if (!fromCard || !toCard) return "";

        const fLeft = parseFloat(fromCard.style.left) || 0;
        const fW = fromCard.offsetWidth || 196;
        const tLeft = parseFloat(toCard.style.left) || 0;
        const tW = toCard.offsetWidth || 196;

        let fromSide = "right";
        let toSide = "left";
        if (fLeft + fW / 2 > tLeft + tW / 2) {
          fromSide = "left";
          toSide = "right";
        }
        // If vertically stacked with horizontal overlap, route from same side with outward curve
        const overlap = fLeft < tLeft + tW + 16 && tLeft < fLeft + fW + 16;
        let p1, p2, d, c1Pos, c2Pos;
        if (overlap) {
          fromSide = "right";
          toSide = "right";
          p1 = getErdColAnchor(rel.from, rel.fromCol, fromSide);
          p2 = getErdColAnchor(rel.to, rel.toCol, toSide);
          if (!p1 || !p2) return "";
          const bow = Math.max(p1.x, p2.x) + 46;
          d = `M ${p1.x} ${p1.y} C ${bow} ${p1.y}, ${bow} ${p2.y}, ${p2.x} ${p2.y}`;
          c1Pos = { x: p1.x + 12, y: p1.y };
          c2Pos = { x: p2.x + 12, y: p2.y };
        } else {
          p1 = getErdColAnchor(rel.from, rel.fromCol, fromSide);
          p2 = getErdColAnchor(rel.to, rel.toCol, toSide);
          if (!p1 || !p2) return "";
          const dx = Math.max(42, Math.abs(p2.x - p1.x) * 0.45);
          const cp1x = fromSide === "right" ? p1.x + dx : p1.x - dx;
          const cp2x = toSide === "right" ? p2.x + dx : p2.x - dx;
          d = `M ${p1.x} ${p1.y} C ${cp1x} ${p1.y}, ${cp2x} ${p2.y}, ${p2.x} ${p2.y}`;
          c1Pos = { x: p1.x + (fromSide === "right" ? 11 : -11), y: p1.y };
          c2Pos = { x: p2.x + (toSide === "right" ? 11 : -11), y: p2.y };
        }

        let isHighlighted = false;
        if (erdHoverState) {
          if (erdHoverState.col) {
            isHighlighted =
              (rel.from === erdHoverState.table && rel.fromCol === erdHoverState.col) ||
              (rel.to === erdHoverState.table && rel.toCol === erdHoverState.col);
          } else {
            isHighlighted = rel.from === erdHoverState.table || rel.to === erdHoverState.table;
          }
        }

        if (isHighlighted) {
          activeTables.add(rel.from);
          activeTables.add(rel.to);
          activeCols.add(`${rel.from}.${rel.fromCol}`);
          activeCols.add(`${rel.to}.${rel.toCol}`);
          matchedLabels.push(`${rel.from}.${rel.fromCol} (${rel.fromCard}:${rel.toCard}) ${rel.to}.${rel.toCol}`);
        }

        const cls = erdHoverState ? (isHighlighted ? "active" : "dimmed") : "";
        return `
          <g>
            <path class="erd-rel-path ${cls}" d="${d}" />
            <circle class="erd-rel-card-bg ${cls}" cx="${c1Pos.x}" cy="${c1Pos.y}" r="8" />
            <text class="erd-rel-card-text ${cls}" x="${c1Pos.x}" y="${c1Pos.y}">${rel.fromCard}</text>
            <circle class="erd-rel-card-bg ${cls}" cx="${c2Pos.x}" cy="${c2Pos.y}" r="8" />
            <text class="erd-rel-card-text ${cls}" x="${c2Pos.x}" y="${c2Pos.y}">${rel.toCard}</text>
          </g>`;
      })
      .join("");

    elErdSvg.innerHTML = pathsHtml;

    if (erdHoverState) {
      activeTables.add(erdHoverState.table);
      activeTables.forEach((t) => {
        const el = elErdNodes.querySelector(`.erd-table[data-table="${t}"]`);
        if (el) el.classList.add("active");
      });
      activeCols.forEach((tc) => {
        const [t, c] = tc.split(".");
        const el = elErdNodes.querySelector(`.erd-col[data-table="${t}"][data-col="${c}"]`);
        if (el) el.classList.add("active");
      });
      elErdRelInfo.textContent = matchedLabels.length > 0 ? matchedLabels[0] + (matchedLabels.length > 1 ? ` (+${matchedLabels.length - 1})` : "") : "";
    } else {
      elErdRelInfo.textContent = `${rels.length} relation${rels.length === 1 ? "" : "s"}`;
    }
  }

  document.getElementById("btn-close-preview").addEventListener("click", () => {
    elPreviewWrap.classList.add("hidden");
  });

  elSolutionsList.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-load-sol");
    if (!btn || !currentQuestion) return;
    const allSolutions = [
      { title: "Approach 1", sql: currentQuestion.solution },
      ...(currentQuestion.altSolutions || [])
    ];
    const sol = allSolutions[Number(btn.dataset.solIdx)];
    if (!sol) return;
    elEditor.value = sol.sql;
    pushHistory(elEditor.value, 0, 0);
    updateEditorChrome();
    saveDraft();
  });

  document.getElementById("btn-refresh-expected").addEventListener("click", () => {
    if (currentQuestion) loadQuestion(currentQuestion.id);
  });

  document.getElementById("btn-run").addEventListener("click", () => runUserQuery(false));
  document.getElementById("btn-check").addEventListener("click", () => runUserQuery(true));
  document.getElementById("btn-format").addEventListener("click", formatSqlInEditor);
  document.getElementById("btn-clear").addEventListener("click", () => {
    if (!elEditor.value) return;
    pushHistory("", 0, 0);
    elEditor.value = "";
    elEditor.selectionStart = elEditor.selectionEnd = 0;
    updateEditorChrome();
    if (currentQuestion) {
      delete drafts[currentQuestion.id];
      localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
    }
  });

  // ==================== ADVANCED EDITOR ENGINE ====================
  const LINE_HEIGHT = 20.25;
  const EDITOR_PAD_TOP = 10;
  const INDENT = "  ";
  const PAIRS = { "(": ")", "'": "'", '"': '"' };

  const historyStack = { entries: [], index: -1, max: 200 };
  let inputHistoryTimer = null;

  function saveDraft() {
    if (!currentQuestion) return;
    drafts[currentQuestion.id] = elEditor.value;
    localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
  }

  function resetHistory(value, start, end) {
    clearTimeout(inputHistoryTimer);
    historyStack.entries = [{ value, start, end }];
    historyStack.index = 0;
  }

  function pushHistory(value, start, end) {
    clearTimeout(inputHistoryTimer);
    const cur = historyStack.entries[historyStack.index];
    if (cur && cur.value === value) {
      cur.start = start;
      cur.end = end;
      return;
    }
    historyStack.entries = historyStack.entries.slice(0, historyStack.index + 1);
    historyStack.entries.push({ value, start, end });
    if (historyStack.entries.length > historyStack.max) {
      historyStack.entries.shift();
    } else {
      historyStack.index++;
    }
  }

  function scheduleHistorySnapshot() {
    clearTimeout(inputHistoryTimer);
    inputHistoryTimer = setTimeout(() => {
      pushHistory(elEditor.value, elEditor.selectionStart, elEditor.selectionEnd);
    }, 250);
  }

  function undoEditor() {
    clearTimeout(inputHistoryTimer);
    // Flush any uncommitted typing state first
    const cur = historyStack.entries[historyStack.index];
    if (cur && cur.value !== elEditor.value) {
      pushHistory(elEditor.value, elEditor.selectionStart, elEditor.selectionEnd);
    }
    if (historyStack.index <= 0) return;
    historyStack.index--;
    const snap = historyStack.entries[historyStack.index];
    elEditor.value = snap.value;
    elEditor.selectionStart = snap.start;
    elEditor.selectionEnd = snap.end;
    updateEditorChrome();
    saveDraft();
  }

  function redoEditor() {
    clearTimeout(inputHistoryTimer);
    if (historyStack.index >= historyStack.entries.length - 1) return;
    historyStack.index++;
    const snap = historyStack.entries[historyStack.index];
    elEditor.value = snap.value;
    elEditor.selectionStart = snap.start;
    elEditor.selectionEnd = snap.end;
    updateEditorChrome();
    saveDraft();
  }

  function applyEditorChange(newVal, newStart, newEnd) {
    // Save pre-change state if user had typed since last snapshot
    const cur = historyStack.entries[historyStack.index];
    if (cur && cur.value !== elEditor.value) {
      pushHistory(elEditor.value, elEditor.selectionStart, elEditor.selectionEnd);
    }
    elEditor.value = newVal;
    elEditor.selectionStart = newStart;
    elEditor.selectionEnd = newEnd;
    pushHistory(newVal, newStart, newEnd);
    updateEditorChrome();
    saveDraft();
  }

  function getLineRange(text, start, end) {
    const lineStart = text.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    let effectiveEnd = end;
    if (end > start && text[end - 1] === "\n") {
      effectiveEnd = end - 1;
    }
    let lineEnd = text.indexOf("\n", effectiveEnd);
    if (lineEnd === -1) lineEnd = text.length;
    return { lineStart, lineEnd };
  }

  function updateEditorChrome() {
    const text = elEditor.value;
    const pos = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    const lines = text.split("\n");
    const lineCount = lines.length;

    const beforeCaret = text.substring(0, pos);
    const activeLineIdx = beforeCaret.split("\n").length - 1;
    const lastNl = beforeCaret.lastIndexOf("\n");
    const col = pos - lastNl;

    // Gutter
    let gutterHtml = "";
    for (let i = 0; i < lineCount; i++) {
      gutterHtml += `<div class="gutter-line${i === activeLineIdx ? " active" : ""}">${i + 1}</div>`;
    }
    elGutter.innerHTML = gutterHtml;
    elGutter.scrollTop = elEditor.scrollTop;

    // Active line highlight
    const topPx = EDITOR_PAD_TOP + activeLineIdx * LINE_HEIGHT - elEditor.scrollTop;
    elActiveLine.style.top = `${topPx}px`;

    // Status bar
    elEditorCursor.textContent = `Ln ${activeLineIdx + 1}, Col ${col}`;
    if (end > pos) {
      const selText = text.substring(pos, end);
      const selLines = selText.split("\n").length;
      elEditorSelection.textContent =
        selLines > 1 ? `(${selText.length} chars, ${selLines} lines)` : `(${selText.length} selected)`;
    } else {
      elEditorSelection.textContent = "";
    }
  }

  function toggleLineComment() {
    const text = elEditor.value;
    const start = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    const { lineStart, lineEnd } = getLineRange(text, start, end);
    const block = text.substring(lineStart, lineEnd);
    const lines = block.split("\n");
    const nonEmpty = lines.filter((l) => l.trim().length > 0);
    const shouldUncomment = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*--/.test(l));

    let deltaFirst = 0;
    let totalDelta = 0;
    const updated = lines.map((line, idx) => {
      let next = line;
      if (shouldUncomment) {
        next = line.replace(/^(\s*)-- ?/, "$1");
      } else if (line.trim().length > 0 || lines.length === 1) {
        next = "-- " + line;
      }
      const d = next.length - line.length;
      if (idx === 0) deltaFirst = d;
      totalDelta += d;
      return next;
    });

    const newVal = text.substring(0, lineStart) + updated.join("\n") + text.substring(lineEnd);
    const newStart = Math.max(lineStart, start + deltaFirst);
    const newEnd = Math.max(lineStart, end + totalDelta);
    applyEditorChange(newVal, newStart, newEnd);
  }

  function indentLines(dedent) {
    const text = elEditor.value;
    const start = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    const hasSelection = end > start;
    const selHasNewline = hasSelection && text.substring(start, end).includes("\n");

    if (!dedent && !selHasNewline) {
      const newVal = text.substring(0, start) + INDENT + text.substring(end);
      applyEditorChange(newVal, start + INDENT.length, start + INDENT.length);
      return;
    }

    const { lineStart, lineEnd } = getLineRange(text, start, end);
    const block = text.substring(lineStart, lineEnd);
    const lines = block.split("\n");

    let deltaFirst = 0;
    let totalDelta = 0;
    const updated = lines.map((line, idx) => {
      let next = line;
      if (dedent) {
        if (line.startsWith(INDENT)) next = line.slice(INDENT.length);
        else if (line.startsWith("\t")) next = line.slice(1);
        else if (line.startsWith(" ")) next = line.slice(1);
      } else {
        next = INDENT + line;
      }
      const d = next.length - line.length;
      if (idx === 0) deltaFirst = d;
      totalDelta += d;
      return next;
    });

    const newVal = text.substring(0, lineStart) + updated.join("\n") + text.substring(lineEnd);
    const newStart = Math.max(lineStart, start + deltaFirst);
    const newEnd = Math.max(lineStart, end + totalDelta);
    applyEditorChange(newVal, newStart, newEnd);
  }

  function moveLines(direction) {
    const text = elEditor.value;
    const start = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    const { lineStart, lineEnd } = getLineRange(text, start, end);
    const block = text.substring(lineStart, lineEnd);

    if (direction === -1) {
      if (lineStart === 0) return;
      const prevStart = text.lastIndexOf("\n", lineStart - 2) + 1;
      const prevLine = text.substring(prevStart, lineStart - 1);
      const newVal = text.substring(0, prevStart) + block + "\n" + prevLine + text.substring(lineEnd);
      const shift = -(prevLine.length + 1);
      applyEditorChange(newVal, start + shift, end + shift);
    } else {
      if (lineEnd === text.length) return;
      let nextEnd = text.indexOf("\n", lineEnd + 1);
      if (nextEnd === -1) nextEnd = text.length;
      const nextLine = text.substring(lineEnd + 1, nextEnd);
      const newVal = text.substring(0, lineStart) + nextLine + "\n" + block + text.substring(nextEnd);
      const shift = nextLine.length + 1;
      applyEditorChange(newVal, start + shift, end + shift);
    }
  }

  function duplicateLines(direction) {
    const text = elEditor.value;
    const start = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    const { lineStart, lineEnd } = getLineRange(text, start, end);
    const block = text.substring(lineStart, lineEnd);
    const newVal = text.substring(0, lineStart) + block + "\n" + block + text.substring(lineEnd);
    if (direction === 1) {
      const shift = block.length + 1;
      applyEditorChange(newVal, start + shift, end + shift);
    } else {
      applyEditorChange(newVal, start, end);
    }
  }

  function deleteLines() {
    const text = elEditor.value;
    const start = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    const { lineStart, lineEnd } = getLineRange(text, start, end);
    let delStart = lineStart;
    let delEnd = lineEnd;
    if (delEnd < text.length && text[delEnd] === "\n") {
      delEnd++;
    } else if (delStart > 0 && text[delStart - 1] === "\n") {
      delStart--;
    }
    const newVal = text.substring(0, delStart) + text.substring(delEnd);
    const nextPos = Math.min(delStart, newVal.length);
    applyEditorChange(newVal, nextPos, nextPos);
  }

  function selectCurrentLine() {
    const text = elEditor.value;
    const start = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    const { lineStart, lineEnd } = getLineRange(text, start, end);
    const selectEnd = lineEnd < text.length ? lineEnd + 1 : lineEnd;
    elEditor.selectionStart = lineStart;
    elEditor.selectionEnd = selectEnd;
    updateEditorChrome();
  }

  function selectWordOrNext() {
    const text = elEditor.value;
    const start = elEditor.selectionStart;
    const end = elEditor.selectionEnd;
    if (start === end) {
      let s = start;
      let e = end;
      while (s > 0 && /[a-zA-Z0-9_]/.test(text[s - 1])) s--;
      while (e < text.length && /[a-zA-Z0-9_]/.test(text[e])) e++;
      if (e > s) {
        elEditor.selectionStart = s;
        elEditor.selectionEnd = e;
        updateEditorChrome();
      }
      return;
    }
    const needle = text.substring(start, end);
    let idx = text.indexOf(needle, end);
    if (idx === -1) idx = text.indexOf(needle, 0);
    if (idx !== -1) {
      elEditor.selectionStart = idx;
      elEditor.selectionEnd = idx + needle.length;
      ensureCaretVisible();
      updateEditorChrome();
    }
  }

  function smartHome(shiftKey) {
    const text = elEditor.value;
    const isBackward = elEditor.selectionDirection === "backward";
    const caret = isBackward ? elEditor.selectionStart : elEditor.selectionEnd;
    const lineStart = text.lastIndexOf("\n", Math.max(0, caret - 1)) + 1;
    let lineEnd = text.indexOf("\n", caret);
    if (lineEnd === -1) lineEnd = text.length;
    const line = text.substring(lineStart, lineEnd);
    const firstNonWs = lineStart + (line.match(/^\s*/) || [""])[0].length;
    const target = caret === firstNonWs ? lineStart : firstNonWs;

    if (shiftKey) {
      const anchor = isBackward ? elEditor.selectionEnd : elEditor.selectionStart;
      elEditor.selectionStart = Math.min(anchor, target);
      elEditor.selectionEnd = Math.max(anchor, target);
      elEditor.selectionDirection = target < anchor ? "backward" : "forward";
    } else {
      elEditor.selectionStart = elEditor.selectionEnd = target;
    }
    updateEditorChrome();
  }

  function ensureCaretVisible() {
    const lineIdx = elEditor.value.substring(0, elEditor.selectionStart).split("\n").length - 1;
    const y = EDITOR_PAD_TOP + lineIdx * LINE_HEIGHT;
    const viewTop = elEditor.scrollTop;
    const viewBottom = viewTop + elEditor.clientHeight - LINE_HEIGHT;
    if (y < viewTop) {
      elEditor.scrollTop = Math.max(0, y - LINE_HEIGHT);
    } else if (y > viewBottom) {
      elEditor.scrollTop = y - elEditor.clientHeight + LINE_HEIGHT * 2;
    }
  }

  function formatSqlInEditor() {
    const raw = elEditor.value;
    if (!raw.trim()) return;

    const kwSet = new Set([
      "SELECT", "DISTINCT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "BETWEEN", "LIKE",
      "IS", "NULL", "AS", "JOIN", "INNER", "LEFT", "RIGHT", "FULL", "CROSS", "OUTER", "ON",
      "GROUP", "BY", "HAVING", "ORDER", "ASC", "DESC", "LIMIT", "OFFSET", "CASE", "WHEN",
      "THEN", "ELSE", "END", "WITH", "RECURSIVE", "UNION", "ALL", "INTERSECT", "EXCEPT",
      "EXISTS", "COUNT", "SUM", "AVG", "MIN", "MAX", "ROUND", "COALESCE", "NULLIF", "IIF",
      "CAST", "OVER", "PARTITION", "ROWS", "UNBOUNDED", "PRECEDING", "CURRENT", "ROW", "FOLLOWING"
    ]);

    // Preserve string literals and comments while uppercasing keywords
    const tokens = [];
    const re = /(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|\b[a-zA-Z_][a-zA-Z0-9_]*\b|\s+|[^\s])/g;
    let m;
    while ((m = re.exec(raw)) !== null) {
      const tok = m[0];
      if (/^[a-zA-Z_]/.test(tok) && kwSet.has(tok.toUpperCase())) {
        tokens.push(tok.toUpperCase());
      } else {
        tokens.push(tok);
      }
    }

    let formatted = tokens.join("").replace(/[ \t]+\n/g, "\n").trim();
    // Put major clauses on new lines if currently collapsed on one line
    const clauseRe = /\s+(FROM|WHERE|INNER JOIN|LEFT JOIN|RIGHT JOIN|CROSS JOIN|FULL OUTER JOIN|JOIN|GROUP BY|HAVING|ORDER BY|LIMIT|UNION ALL|UNION|INTERSECT|EXCEPT)\b/g;
    formatted = formatted.replace(clauseRe, "\n$1");
    formatted = formatted.replace(/\n{3,}/g, "\n\n");

    applyEditorChange(formatted, formatted.length, formatted.length);
  }

  // ==================== FIND & REPLACE ====================
  let findMatches = [];
  let findIndex = -1;
  let findMatchCase = false;

  function openFindBar(showReplace) {
    closeGotoBar();
    elFindBar.classList.remove("hidden");
    elReplaceRow.classList.toggle("hidden", !showReplace);
    const sel = elEditor.value.substring(elEditor.selectionStart, elEditor.selectionEnd);
    if (sel && !sel.includes("\n")) {
      elFindInput.value = sel;
    }
    elFindInput.focus();
    elFindInput.select();
    computeFindMatches(false);
  }

  function closeFindBar() {
    elFindBar.classList.add("hidden");
    elEditor.focus();
  }

  function computeFindMatches(jump) {
    const query = elFindInput.value;
    findMatches = [];
    findIndex = -1;
    if (!query) {
      elFindCount.textContent = "0/0";
      return;
    }
    const hay = findMatchCase ? elEditor.value : elEditor.value.toLowerCase();
    const needle = findMatchCase ? query : query.toLowerCase();
    let idx = 0;
    while ((idx = hay.indexOf(needle, idx)) !== -1) {
      findMatches.push({ start: idx, end: idx + needle.length });
      idx += Math.max(1, needle.length);
    }
    if (findMatches.length === 0) {
      elFindCount.textContent = "0/0";
      return;
    }
    const after = elEditor.selectionStart;
    findIndex = findMatches.findIndex((m) => m.start >= after);
    if (findIndex === -1) findIndex = 0;
    elFindCount.textContent = `${findIndex + 1}/${findMatches.length}`;
    if (jump) selectFindMatch();
  }

  function selectFindMatch() {
    if (findIndex < 0 || findIndex >= findMatches.length) return;
    const match = findMatches[findIndex];
    elEditor.selectionStart = match.start;
    elEditor.selectionEnd = match.end;
    ensureCaretVisible();
    updateEditorChrome();
    elFindCount.textContent = `${findIndex + 1}/${findMatches.length}`;
  }

  function stepFind(delta) {
    if (findMatches.length === 0) {
      computeFindMatches(true);
      return;
    }
    findIndex = (findIndex + delta + findMatches.length) % findMatches.length;
    selectFindMatch();
  }

  function replaceCurrentMatch() {
    if (findMatches.length === 0) {
      computeFindMatches(true);
      return;
    }
    const match = findMatches[findIndex >= 0 ? findIndex : 0];
    const rep = elReplaceInput.value;
    const newVal = elEditor.value.substring(0, match.start) + rep + elEditor.value.substring(match.end);
    applyEditorChange(newVal, match.start, match.start + rep.length);
    computeFindMatches(true);
  }

  function replaceAllMatches() {
    const query = elFindInput.value;
    if (!query) return;
    const rep = elReplaceInput.value;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const flags = findMatchCase ? "g" : "gi";
    const newVal = elEditor.value.replace(new RegExp(escaped, flags), () => rep);
    if (newVal !== elEditor.value) {
      applyEditorChange(newVal, 0, 0);
    }
    computeFindMatches(false);
  }

  elFindInput.addEventListener("input", () => computeFindMatches(true));
  elFindInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      stepFind(e.shiftKey ? -1 : 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeFindBar();
    }
  });
  elReplaceInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      replaceCurrentMatch();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeFindBar();
    }
  });
  document.getElementById("btn-find-prev").addEventListener("click", () => stepFind(-1));
  document.getElementById("btn-find-next").addEventListener("click", () => stepFind(1));
  document.getElementById("btn-find-close").addEventListener("click", closeFindBar);
  document.getElementById("btn-replace-one").addEventListener("click", replaceCurrentMatch);
  document.getElementById("btn-replace-all").addEventListener("click", replaceAllMatches);
  elFindCase.addEventListener("click", () => {
    findMatchCase = !findMatchCase;
    elFindCase.classList.toggle("active", findMatchCase);
    computeFindMatches(true);
  });

  // ==================== GO TO LINE ====================
  function openGotoBar() {
    closeFindBar();
    elGotoBar.classList.remove("hidden");
    elGotoInput.value = "";
    elGotoInput.focus();
  }

  function closeGotoBar() {
    elGotoBar.classList.add("hidden");
  }

  function performGotoLine() {
    const lineNum = Number(elGotoInput.value);
    if (!Number.isFinite(lineNum) || lineNum < 1) {
      closeGotoBar();
      elEditor.focus();
      return;
    }
    const lines = elEditor.value.split("\n");
    const targetIdx = Math.min(lines.length - 1, Math.floor(lineNum) - 1);
    let pos = 0;
    for (let i = 0; i < targetIdx; i++) {
      pos += lines[i].length + 1;
    }
    elEditor.selectionStart = elEditor.selectionEnd = pos;
    closeGotoBar();
    elEditor.focus();
    ensureCaretVisible();
    updateEditorChrome();
  }

  elGotoInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      performGotoLine();
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeGotoBar();
      elEditor.focus();
    }
  });
  document.getElementById("btn-goto-go").addEventListener("click", performGotoLine);
  document.getElementById("btn-goto-close").addEventListener("click", () => {
    closeGotoBar();
    elEditor.focus();
  });

  // ==================== SHORTCUTS MODAL ====================
  function toggleShortcutsModal(show) {
    elShortcutsModal.classList.toggle("hidden", !show);
  }
  document.getElementById("btn-shortcuts").addEventListener("click", () => toggleShortcutsModal(true));
  document.getElementById("btn-shortcuts-close").addEventListener("click", () => toggleShortcutsModal(false));
  elShortcutsModal.addEventListener("click", (e) => {
    if (e.target === elShortcutsModal) toggleShortcutsModal(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !elShortcutsModal.classList.contains("hidden")) {
      toggleShortcutsModal(false);
    }
  });

  // ==================== EDITOR EVENTS ====================
  elEditor.addEventListener("input", () => {
    scheduleHistorySnapshot();
    saveDraft();
    updateEditorChrome();
    updateAutocomplete(false);
  });

  elEditor.addEventListener("scroll", () => {
    elGutter.scrollTop = elEditor.scrollTop;
    const beforeCaret = elEditor.value.substring(0, elEditor.selectionStart);
    const activeLineIdx = beforeCaret.split("\n").length - 1;
    elActiveLine.style.top = `${EDITOR_PAD_TOP + activeLineIdx * LINE_HEIGHT - elEditor.scrollTop}px`;
  });

  elEditor.addEventListener("keyup", updateEditorChrome);
  elEditor.addEventListener("mouseup", updateEditorChrome);
  elEditor.addEventListener("click", updateEditorChrome);

  elEditor.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    // Run / Check shortcuts
    if (mod && e.key === "Enter") {
      e.preventDefault();
      hideAutocomplete();
      runUserQuery(e.shiftKey);
      return;
    }

    // Trigger autocomplete
    if (mod && e.code === "Space") {
      e.preventDefault();
      updateAutocomplete(true);
      return;
    }

    // Autocomplete popup navigation
    if (!elAcPopup.classList.contains("hidden")) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        moveAcSelection(1);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        moveAcSelection(-1);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        acceptAutocomplete();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        hideAutocomplete();
        return;
      }
    }

    // Undo / Redo
    if (mod && key === "z" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      undoEditor();
      return;
    }
    if (mod && ((key === "y" && !e.shiftKey && !e.altKey) || (key === "z" && e.shiftKey && !e.altKey))) {
      e.preventDefault();
      redoEditor();
      return;
    }

    // Find / Replace / Go to Line
    if (mod && key === "f" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      openFindBar(false);
      return;
    }
    if (mod && key === "h" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      openFindBar(true);
      return;
    }
    if (mod && key === "g" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      openGotoBar();
      return;
    }

    // Format SQL (Shift+Alt+F)
    if (e.shiftKey && e.altKey && key === "f") {
      e.preventDefault();
      formatSqlInEditor();
      return;
    }

    // Toggle line comment (Ctrl+/)
    if (mod && e.key === "/" && !e.altKey) {
      e.preventDefault();
      toggleLineComment();
      return;
    }

    // Indent / Dedent
    if (e.key === "Tab") {
      e.preventDefault();
      indentLines(e.shiftKey);
      return;
    }
    if (mod && e.key === "]" && !e.altKey) {
      e.preventDefault();
      indentLines(false);
      return;
    }
    if (mod && e.key === "[" && !e.altKey) {
      e.preventDefault();
      indentLines(true);
      return;
    }

    // Move line up / down (Alt+Up / Alt+Down)
    if (e.altKey && !mod && !e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      moveLines(e.key === "ArrowUp" ? -1 : 1);
      return;
    }

    // Duplicate line up / down (Shift+Alt+Up / Shift+Alt+Down)
    if (e.altKey && e.shiftKey && !mod && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      duplicateLines(e.key === "ArrowUp" ? -1 : 1);
      return;
    }

    // Delete line (Ctrl+Shift+K)
    if (mod && e.shiftKey && key === "k") {
      e.preventDefault();
      deleteLines();
      return;
    }

    // Select current line (Ctrl+L)
    if (mod && key === "l" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      selectCurrentLine();
      return;
    }

    // Select word / next occurrence (Ctrl+D)
    if (mod && key === "d" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      selectWordOrNext();
      return;
    }

    // Smart Home
    if (e.key === "Home" && !mod && !e.altKey) {
      e.preventDefault();
      smartHome(e.shiftKey);
      return;
    }

    // Auto-indent on Enter
    if (e.key === "Enter" && !mod && !e.altKey) {
      e.preventDefault();
      const text = elEditor.value;
      const start = elEditor.selectionStart;
      const end = elEditor.selectionEnd;
      const lineStart = text.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
      const curLineBefore = text.substring(lineStart, start);
      const baseIndent = (curLineBefore.match(/^\s*/) || [""])[0];
      const extraIndent = /\(\s*$/.test(curLineBefore) ? INDENT : "";
      const nextChar = text[end];
      if (extraIndent && nextChar === ")") {
        const insert = "\n" + baseIndent + extraIndent + "\n" + baseIndent;
        const caret = start + 1 + baseIndent.length + extraIndent.length;
        applyEditorChange(text.substring(0, start) + insert + text.substring(end), caret, caret);
      } else {
        const insert = "\n" + baseIndent + extraIndent;
        const caret = start + insert.length;
        applyEditorChange(text.substring(0, start) + insert + text.substring(end), caret, caret);
      }
      ensureCaretVisible();
      return;
    }

    // Auto-close pairs and skip closing char
    if (!mod && !e.altKey) {
      const start = elEditor.selectionStart;
      const end = elEditor.selectionEnd;
      const text = elEditor.value;

      if (e.key === ")" && start === end && text[start] === ")") {
        e.preventDefault();
        elEditor.selectionStart = elEditor.selectionEnd = start + 1;
        updateEditorChrome();
        return;
      }

      if ((e.key === "'" || e.key === '"') && start === end && text[start] === e.key) {
        e.preventDefault();
        elEditor.selectionStart = elEditor.selectionEnd = start + 1;
        updateEditorChrome();
        return;
      }

      if (PAIRS[e.key]) {
        e.preventDefault();
        const close = PAIRS[e.key];
        const sel = text.substring(start, end);
        const newVal = text.substring(0, start) + e.key + sel + close + text.substring(end);
        applyEditorChange(newVal, start + 1, start + 1 + sel.length);
        return;
      }

      // Delete matching pair on Backspace
      if (e.key === "Backspace" && start === end && start > 0) {
        const prev = text[start - 1];
        const next = text[start];
        if (PAIRS[prev] && PAIRS[prev] === next) {
          e.preventDefault();
          const newVal = text.substring(0, start - 1) + text.substring(start + 1);
          applyEditorChange(newVal, start - 1, start - 1);
          return;
        }
      }
    }

    // Escape closes inline bars
    if (e.key === "Escape") {
      if (!elFindBar.classList.contains("hidden")) {
        e.preventDefault();
        closeFindBar();
      } else if (!elGotoBar.classList.contains("hidden")) {
        e.preventDefault();
        closeGotoBar();
      }
    }
  });

  // ==================== SQL AUTOCOMPLETE ====================
  const SQL_KEYWORDS = [
    "SELECT", "DISTINCT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "BETWEEN", "LIKE",
    "IS NULL", "IS NOT NULL", "AS", "JOIN", "INNER JOIN", "LEFT JOIN", "RIGHT JOIN",
    "CROSS JOIN", "ON", "GROUP BY", "HAVING", "ORDER BY", "ASC", "DESC", "LIMIT",
    "CASE", "WHEN", "THEN", "ELSE", "END", "WITH", "RECURSIVE", "UNION", "UNION ALL",
    "INTERSECT", "EXCEPT", "EXISTS", "NOT EXISTS", "COUNT", "SUM", "AVG", "MIN", "MAX",
    "ROUND", "COALESCE", "NULLIF", "IIF", "CAST", "INTEGER", "REAL", "TEXT",
    "STRFTIME", "JULIANDAY", "DATE", "DATETIME", "ROW_NUMBER", "RANK", "DENSE_RANK",
    "LAG", "LEAD", "NTILE", "FIRST_VALUE", "LAST_VALUE", "OVER", "PARTITION BY",
    "ROWS BETWEEN", "UNBOUNDED PRECEDING", "PRECEDING", "CURRENT ROW", "FOLLOWING"
  ];

  let acItems = [];
  let acIndex = 0;
  let acReplaceStart = 0;

  function getSchemaItems() {
    const items = [];
    if (!currentQuestion) return { items, aliasMap: {} };
    const ds = window.DATASETS[currentQuestion.domain];
    const tableMap = {};
    for (const tbl of ds.tables) {
      items.push({ label: tbl.name, kind: "table", priority: 2 });
      const cols = tbl.columns.map((c) => c.split(" ")[0]);
      tableMap[tbl.name.toLowerCase()] = cols;
      for (const col of cols) {
        items.push({ label: col, kind: tbl.name, priority: 1 });
      }
    }

    // Extract CTE names & table aliases from current SQL
    const sql = elEditor.value;
    const cteRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s+AS\s*\(/gi;
    let m;
    while ((m = cteRegex.exec(sql)) !== null) {
      items.push({ label: m[1], kind: "cte", priority: 1 });
    }
    const aliasMap = {};
    const aliasRegex = /\b(?:FROM|JOIN)\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+(?:AS\s+)?([a-zA-Z_][a-zA-Z0-9_]*))?/gi;
    while ((m = aliasRegex.exec(sql)) !== null) {
      const tblName = m[1].toLowerCase();
      const alias = m[2] ? m[2].toLowerCase() : null;
      if (tableMap[tblName]) {
        aliasMap[tblName] = tableMap[tblName];
        if (alias && !SQL_KEYWORDS.includes(alias.toUpperCase())) {
          aliasMap[alias] = tableMap[tblName];
          items.push({ label: m[2], kind: "alias -> " + m[1], priority: 1 });
        }
      }
    }
    return { items, aliasMap };
  }

  function getCaretCoords(textarea, pos) {
    const mirror = document.createElement("div");
    const cs = window.getComputedStyle(textarea);
    const props = [
      "boxSizing", "width", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
      "borderTopWidth", "borderLeftWidth", "fontFamily", "fontSize", "fontWeight",
      "lineHeight", "letterSpacing", "whiteSpace", "wordWrap"
    ];
    mirror.style.position = "fixed";
    mirror.style.visibility = "hidden";
    mirror.style.top = "0";
    mirror.style.left = "-9999px";
    for (const p of props) mirror.style[p] = cs[p];
    mirror.style.whiteSpace = "pre-wrap";
    mirror.textContent = textarea.value.substring(0, pos);
    const span = document.createElement("span");
    span.textContent = textarea.value.substring(pos) || ".";
    mirror.appendChild(span);
    document.body.appendChild(mirror);
    const rect = textarea.getBoundingClientRect();
    const top = rect.top + span.offsetTop - textarea.scrollTop + 20;
    const left = rect.left + span.offsetLeft - textarea.scrollLeft;
    document.body.removeChild(mirror);
    return {
      top: Math.min(top, window.innerHeight - 230),
      left: Math.min(left, window.innerWidth - 240)
    };
  }

  function updateAutocomplete(forceShow) {
    const pos = elEditor.selectionStart;
    const before = elEditor.value.substring(0, pos);
    const dotMatch = before.match(/([a-zA-Z_][a-zA-Z0-9_]*)\.([a-zA-Z0-9_]*)$/);
    const wordMatch = before.match(/([a-zA-Z_][a-zA-Z0-9_]*)$/);

    const { items, aliasMap } = getSchemaItems();
    let candidates = [];
    let prefix = "";

    if (dotMatch) {
      const qualifier = dotMatch[1].toLowerCase();
      prefix = dotMatch[2].toLowerCase();
      acReplaceStart = pos - dotMatch[2].length;
      const cols = aliasMap[qualifier] || [];
      candidates = cols.map((c) => ({ label: c, kind: qualifier + " col", priority: 0 }));
    } else if (wordMatch) {
      prefix = wordMatch[1].toLowerCase();
      if (!forceShow && prefix.length < 1) {
        hideAutocomplete();
        return;
      }
      acReplaceStart = pos - wordMatch[1].length;
      const seen = new Set();
      for (const it of items) {
        const key = it.label.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          candidates.push(it);
        }
      }
      for (const kw of SQL_KEYWORDS) {
        candidates.push({ label: kw, kind: "keyword", priority: 3 });
      }
    } else if (forceShow) {
      acReplaceStart = pos;
      for (const it of items) candidates.push(it);
      for (const kw of SQL_KEYWORDS) candidates.push({ label: kw, kind: "keyword", priority: 3 });
    } else {
      hideAutocomplete();
      return;
    }

    acItems = candidates
      .filter((c) => c.label.toLowerCase().startsWith(prefix) && c.label.toLowerCase() !== prefix)
      .sort((a, b) => a.priority - b.priority || a.label.localeCompare(b.label))
      .slice(0, 12);

    if (acItems.length === 0) {
      hideAutocomplete();
      return;
    }

    acIndex = 0;
    renderAcPopup();
    const coords = getCaretCoords(elEditor, pos);
    elAcPopup.style.top = `${coords.top}px`;
    elAcPopup.style.left = `${coords.left}px`;
    elAcPopup.classList.remove("hidden");
  }

  function renderAcPopup() {
    elAcPopup.innerHTML = acItems
      .map(
        (item, idx) =>
          `<div class="ac-item${idx === acIndex ? " active" : ""}" data-idx="${idx}">` +
          `<span>${escapeHtml(item.label)}</span>` +
          `<span class="ac-kind">${escapeHtml(item.kind)}</span>` +
          `</div>`
      )
      .join("");
  }

  function moveAcSelection(delta) {
    if (acItems.length === 0) return;
    acIndex = (acIndex + delta + acItems.length) % acItems.length;
    renderAcPopup();
    const activeEl = elAcPopup.querySelector(".ac-item.active");
    if (activeEl) activeEl.scrollIntoView({ block: "nearest" });
  }

  function acceptAutocomplete() {
    if (acItems.length === 0) return;
    const chosen = acItems[acIndex].label;
    const pos = elEditor.selectionStart;
    const val = elEditor.value;
    const newPos = acReplaceStart + chosen.length;
    applyEditorChange(val.substring(0, acReplaceStart) + chosen + val.substring(pos), newPos, newPos);
    hideAutocomplete();
  }

  function hideAutocomplete() {
    elAcPopup.classList.add("hidden");
    acItems = [];
  }

  elAcPopup.addEventListener("mousedown", (e) => {
    const item = e.target.closest(".ac-item");
    if (!item) return;
    e.preventDefault();
    acIndex = Number(item.dataset.idx);
    acceptAutocomplete();
  });

  document.addEventListener("click", (e) => {
    if (e.target !== elEditor && !elAcPopup.contains(e.target)) {
      hideAutocomplete();
    }
  });

  // Boot sql.js
  initSqlJs({ locateFile: (file) => `vendor/${file}` })
    .then((sqlModule) => {
      SQL = sqlModule;
      updateProgress();
      populateQuestionSelect();
      if (filteredQuestions.length > 0) {
        loadQuestion(filteredQuestions[0].id);
      }
    })
    .catch((err) => {
      elStatus.textContent = "Failed to load SQLite engine: " + err.message;
      elStatus.className = "status-msg status-err";
    });
})();
