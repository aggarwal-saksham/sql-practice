(function () {
  "use strict";

  const STORAGE_SOLVED = "sql_practice_solved_v1";
  const STORAGE_DRAFTS = "sql_practice_drafts_v1";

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

  const elQNum = document.getElementById("q-number");
  const elQDiff = document.getElementById("q-difficulty");
  const elQDomain = document.getElementById("q-domain");
  const elQConcept = document.getElementById("q-concept");
  const elQSolved = document.getElementById("q-solved-tag");
  const elQTitle = document.getElementById("q-title");
  const elQPrompt = document.getElementById("q-prompt");
  const elQHintBox = document.getElementById("q-hint-box");
  const elQHint = document.getElementById("q-hint");
  const elExpectedWrap = document.getElementById("expected-table-wrap");

  const elDsName = document.getElementById("ds-name");
  const elDsDesc = document.getElementById("ds-desc");
  const elSchemaTables = document.getElementById("schema-tables");
  const elPreviewWrap = document.getElementById("preview-wrap");
  const elPreviewTitle = document.getElementById("preview-title");
  const elPreviewTable = document.getElementById("preview-table-wrap");

  const elSolutionsList = document.getElementById("solutions-list");
  const elSolutionExp = document.getElementById("solution-explanation");

  const elEditor = document.getElementById("sql-editor");
  const elAcPopup = document.getElementById("autocomplete-popup");
  const elStatus = document.getElementById("status-msg");
  const elResultsMeta = document.getElementById("results-meta");
  const elResultsWrap = document.getElementById("results-wrap");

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
    elQConcept.textContent = q.concept;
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

    // Schema tab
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
    elStatus.textContent = "";
    elStatus.className = "status-msg";
    elResultsMeta.textContent = "";
    elResultsWrap.innerHTML = '<p class="muted placeholder-msg">Run a query to see results here.</p>';
  }

  function runUserQuery(checkMode) {
    if (!currentQuestion || !SQL) return;
    const sqlText = elEditor.value.trim();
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
    elResultsMeta.textContent = `${rowCount} row${rowCount === 1 ? "" : "s"} in ${elapsed} ms`;
    elResultsWrap.innerHTML = renderTable(userRes);

    if (!checkMode) {
      elStatus.textContent = "Executed.";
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

  elSchemaTables.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-preview-tbl");
    if (!btn || !currentQuestion) return;
    const tbl = btn.dataset.table;
    const db = getDb(currentQuestion.domain);
    const res = db.exec(`SELECT * FROM ${tbl} LIMIT 10;`);
    elPreviewTitle.textContent = `Preview: ${tbl} (first 10 rows)`;
    elPreviewTable.innerHTML = renderTable(res);
    elPreviewWrap.classList.remove("hidden");
  });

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
    drafts[currentQuestion.id] = elEditor.value;
    localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
  });

  document.getElementById("btn-refresh-expected").addEventListener("click", () => {
    if (currentQuestion) loadQuestion(currentQuestion.id);
  });

  document.getElementById("btn-run").addEventListener("click", () => runUserQuery(false));
  document.getElementById("btn-check").addEventListener("click", () => runUserQuery(true));
  document.getElementById("btn-clear").addEventListener("click", () => {
    elEditor.value = "";
    if (currentQuestion) {
      delete drafts[currentQuestion.id];
      localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
    }
  });

  elEditor.addEventListener("input", () => {
    if (currentQuestion) {
      drafts[currentQuestion.id] = elEditor.value;
      localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
    }
    updateAutocomplete(false);
  });

  elEditor.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      hideAutocomplete();
      runUserQuery(false);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.code === "Space") {
      e.preventDefault();
      updateAutocomplete(true);
      return;
    }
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
    if (e.key === "Tab") {
      e.preventDefault();
      const start = elEditor.selectionStart;
      const end = elEditor.selectionEnd;
      elEditor.value = elEditor.value.substring(0, start) + "  " + elEditor.value.substring(end);
      elEditor.selectionStart = elEditor.selectionEnd = start + 2;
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
    elEditor.value = val.substring(0, acReplaceStart) + chosen + val.substring(pos);
    const newPos = acReplaceStart + chosen.length;
    elEditor.selectionStart = elEditor.selectionEnd = newPos;
    hideAutocomplete();
    if (currentQuestion) {
      drafts[currentQuestion.id] = elEditor.value;
      localStorage.setItem(STORAGE_DRAFTS, JSON.stringify(drafts));
    }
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
