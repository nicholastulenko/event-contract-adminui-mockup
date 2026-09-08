const pages = window.MOCK_PAGES || [];
const data = window.MOCK_DATA || {};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderInfoTip(tip) {
  if (!tip?.body) return "";
  const title = tip.title ? `<strong>${escapeHtml(tip.title)}</strong>` : "";
  return `
    <span class="info-tip" tabindex="0" aria-label="${escapeHtml(tip.title || "Details")}">
      <span class="info-tip-content">${title}${escapeHtml(tip.body)}</span>
    </span>`;
}

function badgeClass(status) {
  const value = String(status || "").toLowerCase();
  if (value.includes("matched") || value.includes("active") || value.includes("yes")) return "badge-settled";
  if (value.includes("break") || value.includes("unmatched") || value.includes("open")) return "badge-pending";
  if (value.includes("reject")) return "badge-danger";
  return "badge-open";
}

function renderBadge(value) {
  return `<span class="badge ${badgeClass(value)}">${escapeHtml(value)}</span>`;
}

function renderCell(column, row) {
  const value = row[column.key] ?? "";
  if (column.type === "badge") return renderBadge(value);
  if (column.key === "symbol" || column.key === "tradeId") {
    const cls = column.highlight || row.highlight ? "cell-new" : "";
    return `<a href="#" class="data-link ${cls}" onclick="return false">${escapeHtml(value)}</a>`;
  }
  if (column.highlight || row.highlight) return `<span class="cell-new">${escapeHtml(value)}</span>`;
  return escapeHtml(value);
}

function renderTableFooter(rowCount) {
  return `
    <div class="table-footer">
      <div>Page Size <select><option>100</option></select></div>
      <div class="pagination">
        <button type="button">Previous</button>
        <span class="page-num">1</span>
        <button type="button">Next</button>
      </div>
    </div>`;
}

function renderTable(columns, rows) {
  const head = columns
    .map(
      (col) =>
        `<th class="${col.highlight ? "col-new" : ""}">
          <span class="header-with-tip">${col.label}${renderInfoTip(col.info)}</span>
        </th>`
    )
    .join("");
  const body = rows
    .map((row) => {
      const rowClass = row.highlight || row.status === "Break" || row.status === "Unmatched" ? "row-break" : "";
      const cells = columns.map((col) => `<td class="${col.highlight ? "col-new" : ""}">${renderCell(col, row)}</td>`).join("");
      return `<tr class="${rowClass}">${cells}</tr>`;
    })
    .join("");
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>${renderTableFooter(rows.length)}`;
}

function renderDateFilters() {
  return `
    <div class="filters">
      <div class="field">
        <label>Date</label>
        <select><option>${data.tradeDate}</option></select>
      </div>
      <div class="field">
        <label>Or date range</label>
        <input type="date" value="${data.tradeDate}" />
      </div>
      <div class="field">
        <label>Account</label>
        <input type="text" value="${data.accountNo}" />
      </div>
      <div class="field" style="align-self:end">
        <label>&nbsp;</label>
        <button class="btn btn-primary btn-small" type="button">Search</button>
      </div>
    </div>`;
}

function renderAssetTabs(page) {
  if (!page.assetTabs?.length) return "";
  return `
    <div class="tab-row asset-tabs">
      ${page.assetTabs
        .map(
          (tab) =>
            `<button type="button" class="tab-btn ${tab === page.activeAssetTab ? "active" : ""}">${escapeHtml(tab)}</button>`
        )
        .join("")}
    </div>`;
}

function renderSubTabs(page, active) {
  if (!page.subTabs?.length) return "";
  const current = active || page.activeSubTab;
  return `
    <div class="tab-row sub-tabs" data-subtab-group="${page.id}">
      ${page.subTabs
        .map(
          (tab) =>
            `<button type="button" class="tab-btn sub-tab-btn ${tab === current ? "active" : ""}" data-subtab="${escapeHtml(tab)}">${escapeHtml(tab)}</button>`
        )
        .join("")}
    </div>`;
}

function renderMetrics() {
  const m = data.tradeReportMetrics;
  return `
    <div class="metrics-grid">
      <div class="metric-card">${renderInfoTip({ title: "Order count", body: "Distinct orders executed on trade date." })}<span>Orders</span><strong>${m.orderCount}</strong></div>
      <div class="metric-card">${renderInfoTip({ title: "Contract volume", body: "Sum of contracts across all fills." })}<span>Contract Volume</span><strong>${m.contractVolume}</strong></div>
      <div class="metric-card">${renderInfoTip({ title: "Trade accounts", body: "Unique accounts with at least one execution." })}<span>Trade Accounts</span><strong>${m.tradeAccounts}</strong></div>
      <div class="metric-card">${renderInfoTip({ title: "Match rate", body: "Purely matched vs unmatched — CNS references removed." })}<span>Matched</span><strong>${m.matchedPct}%</strong></div>
      <div class="metric-card link-card"><span>Rejected</span><strong><a href="#order-history">${m.rejectedOrders}</a></strong></div>
      <div class="metric-card link-card"><span>Pending New</span><strong><a href="#order-history">${m.pendingNew}</a></strong></div>
      <div class="metric-card link-card"><span>Pending Cancel</span><strong><a href="#order-history">${m.pendingCancel}</a></strong></div>
    </div>
    <div class="top-symbols">
      <h3>Top symbols by contract volume</h3>
      <ul>${m.topSymbols.map((s) => `<li><strong>${escapeHtml(s.symbol)}</strong> — ${s.volume} contract(s)</li>`).join("")}</ul>
    </div>`;
}

function renderTradeMatching() {
  return `
    <div class="matching-summary">
      <div class="gauge-card">
        <div class="gauge-value">${data.tradeReportMetrics.matchedPct}%</div>
        <div class="gauge-label">Matched</div>
      </div>
      <p>${renderInfoTip({ title: "CNS removed", body: "Prediction market matching is purely Matched vs Unmatched — no CNS references." })} Purely <strong>Matched</strong> vs <strong>Unmatched</strong> for FCM trades.</p>
    </div>`;
}

function renderUnmatchedPanel(type) {
  const isSettlement = type === "settlements";
  const alpacaRows = isSettlement
    ? data.settlementBreaks.map((r) => ({
        accountNo: r.accountNo,
        symbol: r.symbol,
        side: "—",
        eventOutcome: r.eventOutcome,
        price: "—",
        qty: r.qtyAlpaca,
        fee: r.payoutAlpaca,
        tradeDate: data.tradeDate,
        tradeTime: "—",
        execBroker: "—",
      }))
    : data.trades.filter((t) => t.matchStatus === "Unmatched");
  const kalshiRows = isSettlement
    ? data.settlementBreaks.map((r) => ({
        accountNo: r.accountNo,
        symbol: r.symbol,
        side: "—",
        eventOutcome: r.eventOutcome,
        price: "—",
        qty: r.qtyKalshi,
        fee: r.payoutKalshi,
        tradeDate: data.tradeDate,
        tradeTime: "10:02:22",
        execBroker: "KLSH",
      }))
    : data.trades.filter((t) => t.matchStatus === "Unmatched");

  const tradeCols = [
    { key: "accountNo", label: "Account" },
    { key: "symbol", label: "Symbol" },
    { key: "side", label: "Side" },
    { key: "eventOutcome", label: "Event Outcome", highlight: true },
    { key: "price", label: "Price" },
    { key: "qty", label: "Qty" },
    { key: "fee", label: isSettlement ? "Payout" : "Fee" },
    { key: "tradeDate", label: "Trade Date" },
    { key: "tradeTime", label: "Trade Time" },
    { key: "execBroker", label: "Exec Broker" },
  ];

  const unmatchedTradeNote = isSettlement
    ? `<div class="change-callout break-callout">${renderInfoTip({ title: "Settlement break", body: data.settlementBreaks[0]?.reason || "" })} <strong>Settlement recon break:</strong> Kalshi settlement audit received; Ledgie has not posted settlement entries for account ${data.accountNo}.</div>`
    : `<div class="change-callout">No unmatched trades for ${data.accountNo} on ${data.tradeDate} — both INXU fills matched after Kalshi trade audit arrived.</div>`;

  return `
    <div class="toggle-row">
      <button type="button" class="toggle-btn ${!isSettlement ? "active" : ""}" data-unmatched="trades">Trades</button>
      <button type="button" class="toggle-btn ${isSettlement ? "active" : ""}" data-unmatched="settlements">Settlements</button>
      ${renderInfoTip({ title: "Matching keys", body: "Symbol, Side, Qty, Price, Event Outcome, Trade Date, and Account Number parsed from Kalshi customer_id suffix." })}
    </div>
    ${unmatchedTradeNote}
    <div class="dual-panel">
      <div class="dual-panel-col">
        <h3>Unmatched Alpaca ${isSettlement ? "Settlements" : "Trades"}</h3>
        ${renderTable(tradeCols, alpacaRows)}
      </div>
      <div class="dual-panel-col">
        <h3>Unmatched Kalshi ${isSettlement ? "Settlements" : "Trades"}</h3>
        ${renderTable(tradeCols, kalshiRows)}
      </div>
    </div>`;
}

function renderMatchedTrades() {
  const cols = [
    { key: "tradeId", label: "Trade ID" },
    { key: "accountNo", label: "Account" },
    { key: "symbol", label: "Symbol" },
    { key: "eventOutcome", label: "Event Outcome", highlight: true },
    { key: "side", label: "Side" },
    { key: "qty", label: "Qty" },
    { key: "price", label: "Price" },
    { key: "fee", label: "Fee" },
    { key: "matchStatus", label: "Status", type: "badge" },
  ];
  return `
    <p class="panel-note">${renderInfoTip({ title: "Matched archive", body: "Trades that have fallen off Trade Capture after matching criteria are met." })} Matched trades archive for account ${data.accountNo}.</p>
    ${renderTable(cols, data.trades)}`;
}

function renderTradeCapture(page, activeSubTab) {
  const tab = activeSubTab || page.activeSubTab;
  let body = "";
  if (tab === "Trade Reports") body = renderMetrics();
  else if (tab === "Trade Matching") body = renderTradeMatching();
  else if (tab === "Unmatched") body = renderUnmatchedPanel(page._unmatchedType || "trades");
  else if (tab === "Matched Trades") body = renderMatchedTrades();
  return `${renderSubTabs(page, tab)}${body}`;
}

function renderPositionRecon() {
  const cols = [
    { key: "accountNo", label: "Account" },
    { key: "symbol", label: "Symbol" },
    { key: "eventOutcome", label: "Event Outcome", highlight: true },
    { key: "qtyAlpaca", label: "Qty (Alpaca)" },
    { key: "qtyKalshi", label: "Qty (Kalshi)" },
    { key: "qtyDiff", label: "Qty Diff" },
    { key: "mvAlpaca", label: "MV (Alpaca)" },
    { key: "mvKalshi", label: "MV (Kalshi)" },
    { key: "mvDiff", label: "MV Diff" },
    { key: "status", label: "Status", type: "badge" },
  ];
  return `
    <p class="panel-note">${renderInfoTip({ title: "Kalshi source", body: "Position audit from Kalshi Position Snapshot file, compared to Ledgie FCM staging for account 324763648." })} Comparing Ledgie vs Kalshi position snapshot for ${data.tradeDate}.</p>
    ${renderTable(cols, data.positionBreaks)}`;
}

function renderCashRecon() {
  const c = data.cashRecon;
  const rows = [
    { metric: "Starting Balance", ledgie: c.ledgie.startingBalance, kalshi: c.kalshi.startingBalance },
    { metric: "Unrealized PnL / Market Value", ledgie: c.ledgie.unrealizedPnl, kalshi: c.kalshi.unrealizedPnl },
    { metric: "Cash Activity", ledgie: c.ledgie.cashActivity, kalshi: c.kalshi.cashActivity },
    { metric: "Total Exchange Fees", ledgie: c.ledgie.totalExchangeFees, kalshi: c.kalshi.totalFees },
    { metric: "Ending Cash Balance", ledgie: c.ledgie.endingCash, kalshi: c.kalshi.endingCash },
    { metric: "Total Equity", ledgie: c.ledgie.totalEquity, kalshi: c.kalshi.totalEquity },
    { metric: "Cash Difference", ledgie: c.cashDiff, kalshi: "—", highlight: true },
    { metric: "Equity Difference", ledgie: c.equityDiff, kalshi: "—", highlight: true },
  ];
  const cols = [
    { key: "metric", label: "Metric" },
    { key: "ledgie", label: "Ledgie" },
    { key: "kalshi", label: "Kalshi (Account Snapshot)" },
  ];
  return `
    <p class="panel-note">${renderInfoTip({ title: "Buffer account", body: "Compares US_FCM_KALSHI_BOX to Kalshi buffer per account_snapshot file." })} FCM buffer cash recon for ${c.reportDate}.</p>
    ${renderTable(cols, rows)}`;
}

function renderSettlementRecon() {
  const cols = [
    { key: "accountNo", label: "Account" },
    { key: "symbol", label: "Symbol" },
    { key: "eventOutcome", label: "Event Outcome" },
    { key: "qtyAlpaca", label: "Qty (Alpaca)" },
    { key: "qtyKalshi", label: "Qty (Kalshi)" },
    { key: "payoutAlpaca", label: "Payout (Alpaca)" },
    { key: "payoutKalshi", label: "Payout (Kalshi)" },
    { key: "payoutDiff", label: "Payout Diff", highlight: true },
    { key: "feeAlpaca", label: "Fee (Alpaca)" },
    { key: "feeKalshi", label: "Fee (Kalshi)" },
    { key: "feeDiff", label: "Fee Diff" },
    { key: "status", label: "Status", type: "badge" },
  ];
  return `
    <div class="change-callout break-callout">
      ${renderInfoTip({ title: "Why breaks appear", body: "AdminUI/Ledgie settlement posting is not live. Kalshi settlement_audit shows $0 YES payout (markets resolved No) at 10:02 ET." })}
      <strong>Settlement recon break (account ${data.accountNo}):</strong> Two INXU YES contracts settled worthless per Kalshi. Ledgie has no settlement entries — payout diff = Break.
    </div>
    ${renderTable(cols, data.settlementBreaks)}`;
}

function renderTradeReconEod() {
  const cols = [
    { key: "accountNo", label: "Account" },
    { key: "symbol", label: "Symbol" },
    { key: "eventOutcome", label: "Event Outcome" },
    { key: "side", label: "Side" },
    { key: "qty", label: "Qty" },
    { key: "price", label: "Price" },
    { key: "fee", label: "Fee" },
    { key: "matchStatus", label: "EOD Status", type: "badge" },
  ];
  return `
    <p class="panel-note">${renderInfoTip({ title: "Daily trade audit", body: "EOD Trade Recon uses daily trade_audit_fp file, not hourly." })} Daily trade audit reconciliation — all trades matched for ${data.accountNo}.</p>
    ${renderTable(cols, data.trades)}`;
}

function renderLedgerContra() {
  const cols = [
    { key: "operationId", label: "Operation ID" },
    { key: "operationType", label: "Type" },
    { key: "relatedMarkets", label: "Related Markets" },
    { key: "executionTime", label: "Execution Time" },
    { key: "bufferPre", label: "Buffer Pre" },
    { key: "bufferPost", label: "Buffer Post" },
  ];
  return `
    <p class="panel-note">${renderInfoTip({ title: "Not a recon tab", body: "Ledger Contra-Post displays Kalshi ledger_audit entries for the buffer/omnibus account — every transaction in Kalshi records." })} From ledger_audit_fp — not a comparison tab.</p>
    ${renderTable(cols, data.ledgerAudit)}`;
}

function renderEodRecon(page, activeSubTab) {
  const tab = activeSubTab || page.activeSubTab;
  let body = "";
  if (tab === "Cash Recon") body = renderCashRecon();
  else if (tab === "Position Recon") body = renderTable(
    [
      { key: "accountNo", label: "Account" },
      { key: "symbol", label: "Symbol" },
      { key: "eventOutcome", label: "Event Outcome" },
      { key: "qtyAlpaca", label: "Qty (Alpaca)" },
      { key: "qtyKalshi", label: "Qty (Kalshi)" },
      { key: "qtyDiff", label: "Qty Diff", highlight: true },
      { key: "mvAlpaca", label: "MV (Alpaca)" },
      { key: "mvKalshi", label: "MV (Kalshi)" },
      { key: "mvDiff", label: "MV Diff" },
      { key: "status", label: "Status", type: "badge" },
    ],
    data.positionBreaks
  );
  else if (tab === "Trade Recon") body = renderTradeReconEod();
  else if (tab === "Settlement Recon") body = renderSettlementRecon();
  else if (tab === "Ledger Contra-Post") body = renderLedgerContra();
  return `${renderAssetTabs(page)}${renderSubTabs(page, tab)}${body}`;
}

function renderReports(page) {
  const cols = [
    { key: "name", label: "Report Name" },
    { key: "schedule", label: "Schedule" },
    { key: "file", label: "Example File (${data.tradeDate})" },
  ];
  return `
    <div class="tab-row asset-tabs">
      <button type="button" class="tab-btn">Standard</button>
      <button type="button" class="tab-btn active">FCM</button>
    </div>
    <p class="panel-note">${renderInfoTip({ title: "Kalshi audit files", body: "All files used for Trade Capture and EOD Reconciliation." })} Kalshi FCM reports for prediction market ops.</p>
    ${renderTable(cols, data.fcmReports)}`;
}

function renderPageBody(page) {
  const activeSub = page._activeSubTab || page.activeSubTab;
  if (page.layout === "position-recon") return `${renderAssetTabs(page)}${renderPositionRecon()}`;
  if (page.layout === "trade-capture") return renderTradeCapture(page, activeSub);
  if (page.layout === "eod-recon") return renderEodRecon(page, activeSub);
  if (page.layout === "reports") return renderReports(page);
  if (page.layout === "table") {
    const rows = page.rows || data[page.dataKey] || [];
    return `${renderAssetTabs(page)}${renderTable(page.columns, rows)}`;
  }
  return `<div class="placeholder-card"><p>Screen not configured.</p></div>`;
}

function renderPagePanel(page) {
  const sectionTitle = page.sectionTitle || "Results";
  return `
    <section class="page-panel" data-page="${page.id}" id="page-${page.id}">
      <div class="content-section">
        <div class="section-toolbar">
          <h2>${sectionTitle}${renderInfoTip(page.pageInfo)}</h2>
          <div class="section-actions">
            <button class="btn btn-small" type="button">Refresh</button>
            <button class="btn btn-primary btn-small" type="button">Export</button>
          </div>
        </div>
        ${renderDateFilters()}
        <div class="panel-body" id="body-${page.id}">${renderPageBody(page)}</div>
        <div class="footer-note">Prototype data from Kalshi audit files · Account ${data.accountNo} · Not connected to live AdminUI</div>
      </div>
    </section>`;
}

function renderNav() {
  return `<ul class="nav-list">${pages
    .map(
      (p) => `
      <li class="nav-item">
        <button class="nav-link ${p.changed ? "changed" : ""}" type="button" data-nav="${p.id}">${p.title}</button>
      </li>`
    )
    .join("")}</ul>`;
}

function refreshPageBody(pageId) {
  const page = pages.find((p) => p.id === pageId);
  const el = document.getElementById(`body-${pageId}`);
  if (page && el) el.innerHTML = renderPageBody(page);
}

function setActivePage(pageId) {
  const page = pages.find((p) => p.id === pageId) || pages[0];
  if (!page) return;
  document.querySelectorAll(".page-panel").forEach((el) => el.classList.toggle("active", el.dataset.page === page.id));
  document.querySelectorAll(".nav-link").forEach((el) => el.classList.toggle("active", el.dataset.nav === page.id));
  document.getElementById("page-title").textContent = page.title;
  document.getElementById("page-subtitle").textContent =
    page.description || `Ledgie · Account ${data.accountNo} · Trade date ${data.tradeDate}`;
  document.title = `${page.title} · Admin UI`;
  history.replaceState({ pageId: page.id }, "", `#${page.id}`);
}

function boot() {
  document.getElementById("sidebar-nav").innerHTML = renderNav();
  document.getElementById("page-root").innerHTML = pages.map(renderPagePanel).join("");

  document.getElementById("sidebar-nav").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-nav]");
    if (btn) setActivePage(btn.dataset.nav);
  });

  document.getElementById("page-root").addEventListener("click", (e) => {
    const subBtn = e.target.closest(".sub-tab-btn");
    if (subBtn) {
      const panel = subBtn.closest(".page-panel");
      const page = pages.find((p) => p.id === panel?.dataset.page);
      if (page) {
        page._activeSubTab = subBtn.dataset.subtab;
        refreshPageBody(page.id);
        panel.querySelectorAll(".sub-tab-btn").forEach((b) => b.classList.toggle("active", b === subBtn));
      }
    }
    const toggle = e.target.closest(".toggle-btn");
    if (toggle) {
      const panel = toggle.closest(".page-panel");
      const page = pages.find((p) => p.id === panel?.dataset.page);
      if (page) {
        page._unmatchedType = toggle.dataset.unmatched;
        page._activeSubTab = "Unmatched";
        refreshPageBody(page.id);
      }
    }
  });

  const initial = location.hash.replace("#", "") || pages[0]?.id;
  setActivePage(initial);
  window.addEventListener("popstate", () => setActivePage(location.hash.replace("#", "") || pages[0]?.id));
}

document.addEventListener("DOMContentLoaded", boot);
