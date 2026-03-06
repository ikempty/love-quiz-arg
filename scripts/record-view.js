(function () {
  if (!window.ArgSecure.requireInvited() || !window.ArgSecure.requireGatePassed()) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const pageId = params.get("page");
  const page = pageId && window.M1_FLOW.pages ? window.M1_FLOW.pages[pageId] : null;

  if (!page) {
    window.location.href = "portal.html";
    return;
  }

  const ui = {
    title: document.getElementById("recordTitle"),
    subTitle: document.getElementById("recordSubTitle"),
    body: document.getElementById("recordBody"),
    footerNote: document.getElementById("recordFooterNote"),
    externalWrap: document.getElementById("recordExternalWrap"),
    externalButton: document.getElementById("recordExternalButton")
  };

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeHtmlWithRedaction(value) {
    const safe = escapeHtml(value);
    return safe.replace(/([█■]{2,})/g, (match) => {
      const blanks = "&nbsp;".repeat(match.length);
      return `<span class="redact">${blanks}</span>`;
    });
  }

  function renderMetaList(meta) {
    if (!meta) {
      return "";
    }
    const rows = Object.entries(meta)
      .map(([key, value]) => `<div class="tpl-meta-row"><span>${escapeHtml(key)}</span><strong>${escapeHtmlWithRedaction(value)}</strong></div>`)
      .join("");
    return `<aside class="tpl-meta">${rows}</aside>`;
  }

  function buildLedgerPreviewModel(ledger, row) {
    const rowId = String((row && (row.rowId || row.case || row.caseCode)) || "");
    const previewMap = ledger.previewMap || {};
    const mapped = rowId ? previewMap[rowId] : null;
    const base = mapped || ledger.preview || {};
    const stat = String((row && row.stat) || "").toUpperCase();
    const statTextMap = ledger.statTextMap || {};
    const statLabel = statTextMap[stat] || stat || "不明";
    const genericMaskedFields = row ? [
      { label: "管理番号", value: String(row.case || row.caseCode || "███") },
      { label: "件名", value: String(row.subj || "REDACTED") },
      { label: "区分", value: "非公開" },
      { label: "担当", value: "MASKED" },
      { label: "経路", value: "通常ルート外" },
      { label: "詳細", value: stat === "AVAILABLE" ? "参照可能" : statLabel || "REDACTED" }
    ] : [];

    return {
      title: base.title || "受理控え（プレビュー）",
      fields: Array.isArray(base.fields) && base.fields.length ? base.fields : genericMaskedFields,
      stamps: Array.isArray(base.stamps) ? base.stamps : []
    };
  }

  function renderLedgerPreviewRows(fields) {
    return (fields || []).map((item) => {
      const valueClass = item && item.strike ? " class=\"is-struck\"" : "";
      return `
        <div class="tpl-ledger-preview-row">
          <span>${escapeHtml(item.label || "")}</span>
          <strong${valueClass}>${escapeHtml(item.value || "")}</strong>
        </div>
      `;
    }).join("");
  }

  function renderLedgerPreviewStamps(stamps) {
    return "";
  }

  function renderDocTemplate(data) {
    function renderReportSheet(reportSheet) {
      if (!reportSheet) {
        return "";
      }
      const rows = (reportSheet.rows || []).map((row) => {
        const label = Array.isArray(row) ? row[0] : row.label;
        const value = Array.isArray(row) ? row[1] : row.value;
        return `
          <div class="tpl-report-row">
            <span>${escapeHtml(label || "")}</span>
            <strong>${escapeHtmlWithRedaction(value || "")}</strong>
          </div>
        `;
      }).join("");

      const signature = reportSheet.signature
        ? `<p class="tpl-report-signature">${escapeHtml(reportSheet.signature)}</p>`
        : "";

      return `
        <section class="tpl-report-sheet">
          <p class="tpl-report-kicker">${escapeHtml(reportSheet.kicker || "INCIDENT REPORT")}</p>
          <h2>${escapeHtml(reportSheet.title || "")}</h2>
          ${reportSheet.subtitle ? `<p class="tpl-report-sub">${escapeHtml(reportSheet.subtitle)}</p>` : ""}
          <div class="tpl-report-rows">${rows}</div>
          ${signature}
        </section>
      `;
    }

    const sections = (data.bodySections || []).map((section) => {
      if (section.type === "bulletGroup") {
        const items = (section.items || []).map((item) => `<li>${escapeHtmlWithRedaction(item)}</li>`).join("");
        return `<section class="tpl-doc-group"><h3>${escapeHtmlWithRedaction(section.title)}</h3><ul>${items}</ul></section>`;
      }
      if (section.type === "bulletList") {
        const items = (section.items || []).map((item) => `<li>${escapeHtmlWithRedaction(item)}</li>`).join("");
        return `<section class="tpl-doc-list"><ul>${items}</ul></section>`;
      }
      if (section.type === "paragraph") {
        return `<p>${escapeHtmlWithRedaction(section.text)}</p>`;
      }
      if (section.type === "note") {
        return `<p class="tpl-note">${escapeHtmlWithRedaction(section.text)}</p>`;
      }
      return "";
    }).join("");

    const head = data.docHeader || {};
    const reportSheet = renderReportSheet(data.reportSheet);
    const reportMode = Boolean(data.reportSheet);

    return `
      <div class="tpl-doc-viewer${reportMode ? " report-mode" : ""}">
        <div class="tpl-doc-toolbar">
          <span>${escapeHtml(head.sheet || "DOCUMENT")}</span>
          <span>${escapeHtml(head.rev || "")}</span>
          <span>${escapeHtml(head.page || "")}</span>
        </div>
        <div class="tpl-doc${reportMode ? " tpl-doc-report" : ""}">
          <div class="tpl-doc-main">
            ${reportSheet}
            ${sections}
          </div>
          ${reportMode ? "" : renderMetaList(data.meta)}
        </div>
      </div>
    `;
  }

  function renderMemoTemplate(data) {
    function buildJitterStyle(index) {
      const x = ((index * 17) % 5) - 2;
      const y = ((index * 11) % 3) - 1;
      const r = (((index * 7) % 7) - 3) * 0.22;
      return `--jx:${x}px;--jy:${y}px;--jr:${r.toFixed(2)}deg;`;
    }

    const rows = (data.bodySections || []).map((item, index) => {
      const rowStyle = buildJitterStyle(index);
      const text = item.highlight
        ? `<span class="tpl-memo-highlight">${escapeHtml(item.text || "")}</span>`
        : escapeHtml(item.text || "");

      return `
        <div class="tpl-memo-row" style="${rowStyle}">
          <div class="tpl-memo-left">
            <span class="tpl-memo-time">${escapeHtml(item.time)}</span>
            <span class="tpl-memo-tag">${escapeHtml(item.label)}</span>
          </div>
          <div class="tpl-memo-line-stack">
            ${item.strike ? `<p class="tpl-memo-text tpl-memo-text-strike">${escapeHtml(item.strike)}</p>` : ""}
            <p class="tpl-memo-text">${text}</p>
          </div>
          ${item.redNote ? `<p class="tpl-memo-red-note">${escapeHtml(item.redNote)}</p>` : ""}
        </div>
      `;
    }).join("");

    const head = data.memoHeader || {};
    const paper = data.memoPaper || {};
    const holes = Array.from({ length: Number(paper.holeCount || 9) })
      .map(() => "<span></span>")
      .join("");
    const metaInline = data.meta
      ? Object.entries(data.meta).map(([key, value]) => `<span>${escapeHtml(key)}: ${escapeHtml(value)}</span>`).join("")
      : "";

    return `
      <div class="tpl-memo-stage">
        <article class="tpl-memo-paper">
          <div class="tpl-memo-holes" aria-hidden="true">${holes}</div>
          <div class="tpl-memo-head">
            <div>
              <p class="tpl-memo-kicker">${escapeHtml(head.notebook || "FIELD NOTEBOOK")}</p>
              <h2>${escapeHtml(paper.title || "担当者メモ")}</h2>
              <p class="tpl-memo-sub">${escapeHtml(paper.subTitle || "")}</p>
            </div>
            <span class="tpl-memo-stamp">${escapeHtml(paper.stamp || "PRIVATE")}</span>
          </div>
          <div class="tpl-memo-meta-inline">${metaInline}</div>
          ${paper.sticky ? `<p class="tpl-memo-sticky">${escapeHtml(paper.sticky)}</p>` : ""}
          <div class="tpl-memo-list">
            ${rows}
          </div>
          ${paper.redCornerNote ? `<p class="tpl-memo-corner-note">${escapeHtml(paper.redCornerNote)}</p>` : ""}
          <p class="tpl-memo-footer">${escapeHtml(head.page || "p.2")} / ${escapeHtml(paper.updated || head.mode || "")}</p>
          <span class="tpl-memo-dogear" aria-hidden="true"></span>
          <span class="tpl-memo-stain" aria-hidden="true"></span>
        </article>
      </div>
    `;
  }

  function renderPhotoNoteTemplate(data) {
    const note = data.photoNote || {};
    const src = escapeHtml(note.src || "");
    const alt = escapeHtml(note.alt || "メモ画像");
    return `
      <div class="evidence-wrap">
        <div class="evidence-head">
          <div class="evidence-title">FIELD NOTE (PHOTO)</div>
          <div class="evidence-meta">REF: SHICHIJO / PRESERVED</div>
        </div>

        <div class="evidence-frame">
          <img class="memo-photo tpl-photo-note-img" src="${src}" alt="${alt}" loading="eager" decoding="async">
          <div class="scanline" aria-hidden="true"></div>
          <div class="corner tl" aria-hidden="true"></div>
          <div class="corner tr" aria-hidden="true"></div>
          <div class="corner bl" aria-hidden="true"></div>
          <div class="corner br" aria-hidden="true"></div>
        </div>

        <div class="evidence-foot">
          <div class="evidence-stamp">VIEW LOGGED</div>
          <div class="evidence-page">PAGE 1/1</div>
        </div>
      </div>
    `;
  }

  function renderChatTemplate(data) {
    const info = data.meta ? Object.entries(data.meta).map(([k, v]) => `${k}: ${v}`).join(" / ") : "";
    const popupOnly = data.chatPopupOnly === true;
    const rows = (data.bodySections || []).map((msg, index) => {
      const sideClass = msg.side === "right" ? "right" : "left";
      return `
        <div class="tpl-chat-row ${sideClass}" data-chat-index="${index}">
          <p class="tpl-chat-meta">
            ${msg.time ? `<span class="tpl-chat-time">${escapeHtml(msg.time)}</span>` : ""}
            <span class="tpl-chat-name">${escapeHtml(msg.name)}</span>
          </p>
          <p class="tpl-chat-bubble">${escapeHtml(msg.text)}</p>
        </div>
      `;
    }).join("");

    const replayRows = (data.bodySections || []).map((msg, index) => {
      const sideClass = msg.side === "right" ? "right" : "left";
      return `
        <div class="tpl-chat-row ${sideClass}" data-replay-index="${index}">
          <p class="tpl-chat-meta">
            ${msg.time ? `<span class="tpl-chat-time">${escapeHtml(msg.time)}</span>` : ""}
            <span class="tpl-chat-name">${escapeHtml(msg.name)}</span>
          </p>
          <p class="tpl-chat-bubble">${escapeHtml(msg.text)}</p>
        </div>
      `;
    }).join("");

    return `
      <div class="tpl-chat ${popupOnly ? "is-popup-only" : ""}" data-chat-seq="${data.chatReveal ? "1" : "0"}" data-chat-interval="${escapeHtml(data.chatRevealInterval || 420)}" data-chat-replay-interval="${escapeHtml(data.chatReplayInterval || data.chatRevealInterval || 420)}" data-chat-replay-offset="${escapeHtml(data.chatReplayOffset || 0)}" data-chat-preload-ms="${escapeHtml(data.chatPreloadMs || 4000)}" data-chat-noise-ms="${escapeHtml(data.chatNoiseMs || 2000)}" data-chat-noise-style="${escapeHtml(data.chatNoiseStyle || "")}">
        ${popupOnly ? "" : `<p class="tpl-chat-thread">${escapeHtml(info)}</p>`}
        ${popupOnly
          ? ``
          : `<div class="tpl-chat-list">${rows}</div>`
        }
        ${data.chatReplayEnabled !== false ? `
          <div class="tpl-chat-replay-wrap">
            <button type="button" class="btn btn-sub tpl-chat-replay-btn" data-chat-replay-open>リプレイ</button>
          </div>
          <div class="tpl-chat-replay-modal" data-chat-replay-modal hidden>
            <div class="tpl-chat-replay-backdrop" data-chat-replay-close></div>
            <div class="tpl-chat-replay-panel" role="dialog" aria-modal="true" aria-label="情報提供者ログ リプレイ">
              <header class="tpl-chat-replay-head">
                <p>LIA-07 REPLAY</p>
                <button type="button" class="tpl-chat-replay-close" data-chat-replay-close aria-label="閉じる">×</button>
              </header>
              <div class="tpl-chat-replay-phone">
                <div class="tpl-chat-replay-phone-top">情報提供者ログ</div>
                <div class="tpl-chat-replay-prelude" data-chat-replay-prelude hidden>
                  <p class="tpl-chat-prelude-label" data-chat-prelude-label>K2-β 経由のログを取得中</p>
                  <div class="tpl-chat-prelude-progress" data-chat-prelude-progress>
                    <span data-chat-prelude-bar></span>
                  </div>
                  <p class="tpl-chat-prelude-percent" data-chat-prelude-percent>0%</p>
                </div>
                <div class="tpl-chat-list tpl-chat-replay-list" data-chat-replay-list>
                  ${replayRows}
                </div>
              </div>
              <div class="tpl-chat-replay-actions">
                <button type="button" class="btn btn-sub" data-chat-replay-run>再リプレイ</button>
                <button type="button" class="btn btn-sub" data-chat-replay-close>閉じる</button>
              </div>
              <div class="tpl-chat-modal-noise" data-chat-modal-noise hidden aria-hidden="true"></div>
            </div>
          </div>
        ` : ""}
        ${popupOnly ? "" : `<p class="tpl-chat-system">${escapeHtml(data.systemMessage || "")}</p>`}
      </div>
    `;
  }

  function renderAttachmentTemplate(data) {
    function renderOrgNode(node) {
      if (!node) {
        return "";
      }
      const children = (node.children || []).map(renderOrgNode).join("");
      return `
        <li>
          <div class="tpl-org-node">
            <strong>${escapeHtml(node.label || "")}</strong>
            ${node.sub ? `<span>${escapeHtml(node.sub)}</span>` : ""}
          </div>
          ${children ? `<ul>${children}</ul>` : ""}
        </li>
      `;
    }

    const body = (data.bodySections || []).map((section) => {
      if (section.type === "orgTree") {
        return `<div class="tpl-org-tree"><ul>${renderOrgNode(section.root)}</ul></div>`;
      }
      if (section.type === "comment") {
        return `<p class="tpl-attach-comment">${escapeHtml(section.text)}</p>`;
      }
      return "";
    }).join("");

    return `
      <div class="tpl-attachment">
        ${renderMetaList(data.meta)}
        <div class="tpl-attach-body">${body}</div>
      </div>
    `;
  }

  function renderOrgChartWithDetailsTemplate(data) {
    const chart = data.orgChart || {};
    const nodes = Array.isArray(chart.nodes) ? chart.nodes : [];
    const childrenMap = new Map();

    nodes.forEach((node) => {
      const parentKey = node.parentId == null ? "__root__" : String(node.parentId);
      if (!childrenMap.has(parentKey)) {
        childrenMap.set(parentKey, []);
      }
      childrenMap.get(parentKey).push(node);
    });

    function renderNode(node) {
      const children = childrenMap.get(String(node.id)) || [];
      return `
        <li class="tpl-orgx-node-wrap">
          <button type="button" class="tpl-orgx-node" data-org-node-id="${escapeHtml(node.id)}" aria-pressed="false">
            <strong>${escapeHtmlWithRedaction(node.label || "")}</strong>
            ${node.subLabel ? `<span>${escapeHtmlWithRedaction(node.subLabel)}</span>` : ""}
          </button>
          ${children.length ? `<ul class="tpl-orgx-children">${children.map(renderNode).join("")}</ul>` : ""}
        </li>
      `;
    }

    const rootNodes = childrenMap.get("__root__") || [];
    const keywordShortcut = String(chart.keywordShortcut || "").trim();
    const keywordLabel = String(chart.keywordLabel || "運用規程参照");
    const footerLine = keywordShortcut
      ? `${keywordLabel}：${keywordShortcut}`
      : (chart.viewLogged || "VIEW LOGGED");

    return `
      <div class="tpl-orgx" data-org-chart>
        <div class="tpl-orgx-grid tpl-orgx-grid-single">
          <section class="tpl-orgx-left tpl-orgx-left-full">
            <p class="tpl-orgx-left-title">体制図（抜粋）</p>
            <ul class="tpl-orgx-tree">
              ${rootNodes.map(renderNode).join("")}
            </ul>
          </section>
        </div>

        <footer class="tpl-orgx-footer">
          <p class="tpl-orgx-viewlog">${escapeHtml(footerLine)}</p>
        </footer>
      </div>
    `;
  }

  function renderPolicyTemplate(data) {
    const rows = (data.bodySections || []).map((article) => {
      return `
        <article class="tpl-policy-article">
          <h3>${escapeHtml(article.no)}</h3>
          <p>${escapeHtmlWithRedaction(article.text)}</p>
        </article>
      `;
    }).join("");

    return `
      <div class="tpl-policy">
        ${renderMetaList(data.meta)}
        <div class="tpl-policy-list">${rows}</div>
      </div>
    `;
  }

  function renderIntakeTemplate(data) {
    const intake = data.intakeForm || {};
    const rows = (intake.fields || []).map((row) => {
      return `
        <div class="tpl-intake-row">
          <span class="tpl-intake-label">${escapeHtml(row.label || "")}</span>
          <strong class="tpl-intake-value">${escapeHtml(row.value || "")}</strong>
        </div>
      `;
    }).join("");

    return `
      <div class="tpl-intake-stage">
        <article class="tpl-intake-paper">
          <header class="tpl-intake-head">
            <div class="tpl-intake-head-left">
              <p class="tpl-intake-kicker">案件受理伺い（内部処理）</p>
              <h2>${escapeHtml(intake.title || "受理控え（伺い）")}</h2>
              <p class="tpl-intake-office">${escapeHtml(intake.office || "")}</p>
            </div>
            <div class="tpl-intake-head-right">
              <div><span>受付日</span><strong>${escapeHtml(intake.receiptDate || "")}</strong></div>
              <div><span>受付時刻</span><strong>${escapeHtml(intake.receiptTime || "")}</strong></div>
              <div><span>受付番号</span><strong>${escapeHtml(intake.receiptNo || "")}</strong></div>
            </div>
          </header>

          <div class="tpl-intake-body">
            ${rows}
            <div class="tpl-intake-code-box">
              <span>${escapeHtml(intake.keyCodeLabel || "管理番号")}</span>
              <strong>${escapeHtml(intake.keyCodeValue || "")}</strong>
            </div>
          </div>

          <footer class="tpl-intake-foot">
            <p>${escapeHtml(intake.footerLead || "索引照会")}：<strong>${escapeHtml(intake.footerWord || "")}</strong></p>
            <div class="tpl-intake-signs">
              <div class="tpl-intake-sign-line"></div>
            </div>
          </footer>
        </article>
      </div>
    `;
  }

  function renderLedgerTemplate(data) {
    const ledger = data.ledger || {};
    const hideTs = Boolean(ledger.hideTs);
    const subjectOnly = Boolean(ledger.subjectOnly);
    const status = ledger.statusBar || {};
    const uiLabels = ledger.ui || {};
    const selected = String(ledger.selectedRowId || ledger.selectedCase || "");
    const rowsData = ledger.rows || [];
    const rowCount = rowsData.length;
    const selectedRow = rowsData.find((row) => String(row.rowId || row.case || row.caseCode || "") === selected) || rowsData[0] || null;
    const tableHeaders = uiLabels.tableHeaders || {
      ts: "時刻",
      cat: "区分",
      subj: "件名",
      caseCode: "管理番号",
      stat: "状態"
    };
    const statTextMap = ledger.statTextMap || {
      AVAILABLE: "閲覧可",
      SEALED: "封印",
      REDACTED: "黒塗り",
      MASKED: "秘匿"
    };

    const rows = rowsData.map((row) => {
      const rowId = String(row.rowId || row.case || row.caseCode || "");
      const currentCase = String(row.case || row.caseCode || "");
      const stat = String(row.stat || "").toUpperCase();
      const isSelected = rowId && selected && rowId === selected;
      const isAvailable = stat === "AVAILABLE";
      const statClass = `stat-${stat.toLowerCase()}`;
      const statLabel = statTextMap[stat] || stat;
      return `
        <tr class="ledger-row ${isSelected ? "selected" : ""} ${statClass}" data-row-id="${escapeHtml(rowId)}" tabindex="0" role="button" aria-selected="${isSelected ? "true" : "false"}">
          ${subjectOnly
            ? `<td>${escapeHtml(row.subj || "")}</td>`
            : `${hideTs ? "" : `<td>${escapeHtml(row.ts || "")}</td>`}
               <td>${escapeHtml(row.cat || "")}</td>
               <td>${escapeHtml(row.subj || "")}</td>
               <td class="${isAvailable ? "case-open" : "case-muted"}">${escapeHtml(currentCase)}</td>
               <td class="${escapeHtml(statClass)}">${escapeHtml(statLabel)}</td>`
          }
        </tr>
      `;
    }).join("");

    const preview = buildLedgerPreviewModel(ledger, selectedRow);
    const previewRows = renderLedgerPreviewRows(preview.fields);
    const openCaseHint = escapeHtml(ledger.openCaseHint || "");

    return `
      <div class="tpl-ledger-screen">
        <header class="tpl-ledger-topbar">
          <div class="tpl-ledger-top-left">${escapeHtml(uiLabels.topTitle || "受理台帳")}</div>
          <div class="tpl-ledger-top-center">
            <span>${escapeHtml(uiLabels.sessionLabel || "セッション")}: ${escapeHtml(status.session || "N/A")}</span>
            <span>${escapeHtml(uiLabels.viewLabel || "閲覧")}: ${escapeHtml(status.view || "N/A")}</span>
          </div>
          <div class="tpl-ledger-top-right">${escapeHtml(uiLabels.clearanceLabel || "権限")}: ${escapeHtml(status.clearance || "N/A")}</div>
        </header>

        <div class="tpl-ledger-grid">
          <section class="tpl-ledger-table-wrap">
            <div class="tpl-ledger-left-head">
              <p>${escapeHtml(uiLabels.leftHead || "台帳 / 受理 / 非公開")}</p>
              <p>${escapeHtml(uiLabels.rowsLabel || "件数")}: ${escapeHtml(rowCount)}</p>
            </div>
            <div class="tpl-ledger-filter">
              <input type="text" disabled value="${escapeHtml(ledger.disabledSearch || "フィルタ（無効）")}" aria-label="${escapeHtml(uiLabels.filterAriaLabel || "台帳フィルタ（無効）")}">
            </div>
            <div class="tpl-ledger-table-scroll">
              <table class="tpl-ledger-table">
                <thead>
                  <tr>
                    ${subjectOnly
                      ? `<th>${escapeHtml(tableHeaders.subj || "件名")}</th>`
                      : `${hideTs ? "" : `<th>${escapeHtml(tableHeaders.ts || "時刻")}</th>`}
                         <th>${escapeHtml(tableHeaders.cat || "区分")}</th>
                         <th>${escapeHtml(tableHeaders.subj || "件名")}</th>
                         <th>${escapeHtml(tableHeaders.caseCode || "管理番号")}</th>
                         <th>${escapeHtml(tableHeaders.stat || "状態")}</th>`
                    }
                  </tr>
                </thead>
                <tbody>
                  ${rows}
                </tbody>
              </table>
            </div>
          </section>

          <aside class="tpl-ledger-preview">
            ${openCaseHint ? `<p class="tpl-ledger-open-case">${openCaseHint}</p>` : ""}
            <p class="tpl-ledger-preview-title" data-ledger-preview-title>${escapeHtml(preview.title || "受理控え（プレビュー）")}</p>
            <div class="tpl-ledger-preview-box" data-ledger-preview-box>
              ${previewRows}
            </div>
            ${hideTs ? "" : `<p class="tpl-ledger-preview-ts" data-ledger-preview-ts>${escapeHtml(uiLabels.tsLabel || "受付時刻")}: ${escapeHtml(selectedRow ? selectedRow.ts : "N/A")}</p>`}
          </aside>
        </div>
      </div>
    `;
  }

  function initLedgerInteractions() {
    if (page.templateType !== "ledger") {
      return;
    }

    const screen = ui.body.querySelector(".tpl-ledger-screen");
    if (!screen) {
      return;
    }

    const ledger = page.ledger || {};
    const rowsData = Array.isArray(ledger.rows) ? ledger.rows : [];
    const rowEls = Array.from(screen.querySelectorAll(".ledger-row"));
    const rowIds = rowsData.map((row) => String(row.rowId || row.case || row.caseCode || ""));
    const previewTitleEl = screen.querySelector("[data-ledger-preview-title]");
    const previewBoxEl = screen.querySelector("[data-ledger-preview-box]");
    const previewStampsEl = screen.querySelector("[data-ledger-preview-stamps]");
    const previewTsEl = screen.querySelector("[data-ledger-preview-ts]");
    const uiLabels = ledger.ui || {};
    const tsLabel = uiLabels.tsLabel || "受付時刻";
    let selectedRowId = String(ledger.selectedRowId || ledger.selectedCase || rowIds[0] || "");

    function findRowData(rowId) {
      return rowsData.find((row) => String(row.rowId || row.case || row.caseCode || "") === String(rowId)) || null;
    }

    function syncSelection(rowId, moveFocus) {
      const normalized = String(rowId || "");
      if (!normalized) {
        return;
      }

      selectedRowId = normalized;
      rowEls.forEach((rowEl) => {
        const active = rowEl.dataset.rowId === normalized;
        rowEl.classList.toggle("selected", active);
        rowEl.setAttribute("aria-selected", active ? "true" : "false");
      });

      const selectedRowData = findRowData(normalized);
      const preview = buildLedgerPreviewModel(ledger, selectedRowData);

      if (previewTitleEl) {
        previewTitleEl.textContent = preview.title || "受理控え（プレビュー）";
      }
      if (previewBoxEl) {
        previewBoxEl.innerHTML = renderLedgerPreviewRows(preview.fields);
      }
      if (previewStampsEl) {
        previewStampsEl.innerHTML = renderLedgerPreviewStamps(preview.stamps);
      }
      if (previewTsEl) {
        previewTsEl.textContent = `${tsLabel}: ${selectedRowData ? selectedRowData.ts : "N/A"}`;
      }

      if (moveFocus) {
        const selectedEl = rowEls.find((rowEl) => rowEl.dataset.rowId === normalized);
        if (selectedEl) {
          selectedEl.focus();
        }
      }
    }

    rowEls.forEach((rowEl) => {
      rowEl.addEventListener("click", () => {
        syncSelection(rowEl.dataset.rowId, false);
      });
      rowEl.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          syncSelection(rowEl.dataset.rowId, true);
        }
      });
    });

    screen.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return;
      }
      event.preventDefault();
      const currentIndex = Math.max(0, rowIds.indexOf(selectedRowId));
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = Math.min(Math.max(currentIndex + direction, 0), rowIds.length - 1);
      syncSelection(rowIds[nextIndex], true);
    });

    syncSelection(selectedRowId, false);
  }

  function initChatReveal() {
    if (page.templateType !== "chat") {
      return;
    }

    const chatEl = ui.body.querySelector(".tpl-chat");
    if (!chatEl) {
      return;
    }

    const shouldSequence = chatEl.getAttribute("data-chat-seq") === "1";
    if (!shouldSequence) {
      return;
    }

    const listEl = chatEl.querySelector(".tpl-chat-list");
    if (!listEl) {
      return;
    }

    const rows = Array.from(listEl.querySelectorAll(".tpl-chat-row"));
    if (!rows.length) {
      return;
    }

    let interval = Number(chatEl.getAttribute("data-chat-interval") || 420);
    if (!Number.isFinite(interval) || interval < 80) {
      interval = 420;
    }

    listEl.classList.add("is-sequenced");
    rows.forEach((row, index) => {
      window.setTimeout(() => {
        row.classList.add("revealed");
      }, index * interval);
    });
  }

  function initOrgChartWithDetails() {
    if (page.templateType !== "org_chart_with_details") {
      return;
    }

    const host = ui.body.querySelector("[data-org-chart]");
    if (!host) {
      return;
    }

    const chart = page.orgChart || {};
    const detailsMap = chart.detailsMap || {};
    const nodes = Array.isArray(chart.nodes) ? chart.nodes : [];
    const buttons = Array.from(host.querySelectorAll("[data-org-node-id]"));
    const keywordButtons = Array.from(host.querySelectorAll("[data-orgx-keyword]"));
    if (keywordButtons.length) {
      const searchInput = document.getElementById("globalSearchInput");
      keywordButtons.forEach((button) => {
        button.addEventListener("click", () => {
          const keyword = String(button.dataset.orgxKeyword || "").trim();
          if (!keyword) {
            return;
          }
          if (searchInput) {
            searchInput.value = keyword;
            searchInput.focus();
          }
        });
      });
    }

    if (!buttons.length) {
      return;
    }

    const titleEl = host.querySelector("[data-org-detail-title]");
    const purposeEl = host.querySelector("[data-org-detail-purpose]");
    const rolesEl = host.querySelector("[data-org-detail-roles]");
    const authoritiesEl = host.querySelector("[data-org-detail-authorities]");
    const notesEl = host.querySelector("[data-org-detail-notes]");
    const hasDetailPane = Boolean(titleEl && purposeEl && rolesEl && authoritiesEl && notesEl);

    const fallbackNodeId = String(chart.initialNodeId || (nodes[0] && nodes[0].id) || buttons[0].dataset.orgNodeId || "");
    let selectedNodeId = fallbackNodeId;

    function renderList(target, values) {
      const list = Array.isArray(values) ? values : [];
      target.innerHTML = list.length
        ? list.map((value) => `<li>${escapeHtml(value)}</li>`).join("")
        : "<li>記録なし</li>";
    }

    function syncSelection(nodeId, focusNode) {
      selectedNodeId = String(nodeId || "");
      if (hasDetailPane) {
        const detail = detailsMap[selectedNodeId] || {};
        titleEl.textContent = detail.title || selectedNodeId || "詳細";
        renderList(purposeEl, detail.purpose);
        renderList(rolesEl, detail.roles);
        renderList(authoritiesEl, detail.authorities);
        renderList(notesEl, detail.notes);
      }

      buttons.forEach((button) => {
        const active = button.dataset.orgNodeId === selectedNodeId;
        button.classList.toggle("selected", active);
        button.setAttribute("aria-pressed", active ? "true" : "false");
        if (active && focusNode) {
          button.focus();
        }
      });
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        syncSelection(button.dataset.orgNodeId, false);
      });
      button.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          syncSelection(button.dataset.orgNodeId, true);
        }
      });
    });

    syncSelection(fallbackNodeId, false);
  }

  function initChatReplay() {
    if (page.templateType !== "chat") {
      return;
    }

    const chatEl = ui.body.querySelector(".tpl-chat");
    if (!chatEl) {
      return;
    }

    const openBtn = chatEl.querySelector("[data-chat-replay-open]");
    const modal = chatEl.querySelector("[data-chat-replay-modal]");
    const panel = modal ? modal.querySelector(".tpl-chat-replay-panel") : null;
    const replayPhone = modal ? modal.querySelector(".tpl-chat-replay-phone") : null;
    const replayList = modal ? modal.querySelector("[data-chat-replay-list]") : null;
    const replayBtn = modal ? modal.querySelector("[data-chat-replay-run]") : null;
    const replayPrelude = modal ? modal.querySelector("[data-chat-replay-prelude]") : null;
    const replayPreludeLabel = modal ? modal.querySelector("[data-chat-prelude-label]") : null;
    const replayPreludeBar = modal ? modal.querySelector("[data-chat-prelude-bar]") : null;
    const replayPreludePercent = modal ? modal.querySelector("[data-chat-prelude-percent]") : null;
    const replayModalNoise = modal ? modal.querySelector("[data-chat-modal-noise]") : null;
    const closeTargets = modal ? Array.from(modal.querySelectorAll("[data-chat-replay-close]")) : [];

    if (!openBtn || !modal || !replayList || !panel) {
      return;
    }

    // Render replay modal at document root to avoid parent stacking/filter contexts.
    if (!modal.dataset.portalMounted) {
      document.body.appendChild(modal);
      modal.dataset.portalMounted = "1";
    }

    const replayRows = Array.from(replayList.querySelectorAll(".tpl-chat-row"));
    let replayTimers = [];
    let replayTickTimer = null;
    let replayInterval = Number(chatEl.getAttribute("data-chat-replay-interval") || 680);
    let replayOffset = Number(chatEl.getAttribute("data-chat-replay-offset") || 0);
    let preloadMs = Number(chatEl.getAttribute("data-chat-preload-ms") || 4000);
    let noiseMs = Number(chatEl.getAttribute("data-chat-noise-ms") || 2000);
    const noiseStyle = String(chatEl.getAttribute("data-chat-noise-style") || "").toLowerCase();
    const defaultPreludeLabel = replayPreludeLabel
      ? String(replayPreludeLabel.textContent || "K2-β 経由のログを取得中")
      : "K2-β 経由のログを取得中";
    if (!Number.isFinite(replayInterval) || replayInterval < 120) {
      replayInterval = 680;
    }
    if (!Number.isFinite(replayOffset)) {
      replayOffset = 0;
    }
    if (!Number.isFinite(preloadMs) || preloadMs < 0) {
      preloadMs = 4000;
    }
    if (!Number.isFinite(noiseMs) || noiseMs < 0) {
      noiseMs = 2000;
    }

    function syncReplayTop() {
      let top = 24;
      if (ui.subTitle) {
        const card = ui.subTitle.closest(".record-card");
        if (card) {
          const cardRect = card.getBoundingClientRect();
          const localTop = Number(ui.subTitle.offsetTop || 0);
          const computedTop = Math.round(cardRect.top + localTop);
          if (Number.isFinite(computedTop)) {
            top = computedTop;
          }
        } else {
          const rect = ui.subTitle.getBoundingClientRect();
          if (Number.isFinite(rect.top)) {
            top = Math.round(rect.top);
          }
        }
      }
      top = top + replayOffset;
      top = Math.max(12, Math.min(top, 220));
      const safeLeft = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-left") || "0") || 0;
      const safeRight = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-right") || "0") || 0;
      const panelWidth = Math.min(390, Math.max(300, window.innerWidth - 30 - safeLeft - safeRight));

      panel.style.setProperty("position", "fixed", "important");
      panel.style.setProperty("left", "50%", "important");
      panel.style.setProperty("top", `${top}px`, "important");
      panel.style.setProperty("transform", "translateX(-50%)", "important");
      panel.style.setProperty("width", `${Math.round(panelWidth)}px`, "important");
      panel.style.setProperty("margin-top", "0", "important");
      modal.style.setProperty("--chat-replay-top", `${top}px`);
    }

    function clearReplayTimers() {
      replayTimers.forEach((timer) => window.clearTimeout(timer));
      replayTimers = [];
      if (replayTickTimer !== null) {
        window.clearInterval(replayTickTimer);
        replayTickTimer = null;
      }
    }

    function resetReplayRows() {
      replayRows.forEach((row) => row.classList.remove("revealed"));
    }

    function setPreludeProgress(percent) {
      const safePercent = Math.max(0, Math.min(100, Math.round(percent)));
      if (replayPreludeBar) {
        replayPreludeBar.style.width = `${safePercent}%`;
      }
      if (replayPreludePercent) {
        replayPreludePercent.textContent = `${safePercent}%`;
      }
    }

    function setPreludeMode(enabled) {
      const on = Boolean(enabled);
      if (panel) {
        panel.classList.toggle("is-prelude", on);
      }
      if (replayPhone) {
        replayPhone.classList.toggle("is-prelude", on);
      }
    }

    function setModalNoiseMode(enabled) {
      const on = Boolean(enabled);
      if (panel) {
        panel.classList.toggle("is-noise", on);
      }
      if (replayModalNoise) {
        replayModalNoise.classList.toggle("is-rough", noiseStyle === "rough");
        replayModalNoise.hidden = !on;
      }
    }

    function resetPrelude() {
      setPreludeMode(false);
      setModalNoiseMode(false);
      if (replayPreludeLabel) {
        replayPreludeLabel.textContent = defaultPreludeLabel;
      }
      setPreludeProgress(0);
      if (replayPrelude) {
        replayPrelude.hidden = true;
      }
    }

    function runMessageReplay() {
      replayList.hidden = false;
      replayList.classList.add("is-sequenced");
      resetReplayRows();
      replayRows.forEach((row, index) => {
        const timer = window.setTimeout(() => {
          row.classList.add("revealed");
        }, index * replayInterval);
        replayTimers.push(timer);
      });
    }

    function runReplay() {
      clearReplayTimers();
      resetPrelude();
      replayList.classList.add("is-sequenced");
      resetReplayRows();

      if (!replayPrelude || preloadMs <= 0) {
        runMessageReplay();
        return;
      }

      setPreludeMode(true);
      replayList.hidden = true;
      replayPrelude.hidden = false;
      setPreludeProgress(0);

      const started = window.performance && typeof window.performance.now === "function"
        ? window.performance.now()
        : Date.now();

      replayTickTimer = window.setInterval(() => {
        const now = window.performance && typeof window.performance.now === "function"
          ? window.performance.now()
          : Date.now();
        const elapsed = Math.max(0, now - started);
        const progress = preloadMs > 0 ? (elapsed / preloadMs) * 100 : 100;
        setPreludeProgress(progress);
      }, 60);

      const preloadTimer = window.setTimeout(() => {
        if (replayTickTimer !== null) {
          window.clearInterval(replayTickTimer);
          replayTickTimer = null;
        }
        setPreludeProgress(100);

        if (noiseMs <= 0) {
          setPreludeMode(false);
          replayPrelude.hidden = true;
          runMessageReplay();
          return;
        }

        replayPrelude.hidden = true;
        setPreludeMode(false);
        setModalNoiseMode(true);
        const noiseTimer = window.setTimeout(() => {
          setModalNoiseMode(false);
          runMessageReplay();
        }, noiseMs);
        replayTimers.push(noiseTimer);
      }, preloadMs);
      replayTimers.push(preloadTimer);
    }

    function closeReplayModal() {
      clearReplayTimers();
      resetPrelude();
      resetReplayRows();
      replayList.hidden = false;
      modal.hidden = true;
      document.body.classList.remove("is-chat-replay-open");
    }

    function openReplayModal() {
      syncReplayTop();
      modal.hidden = false;
      document.body.classList.add("is-chat-replay-open");
      runReplay();
    }

    openBtn.addEventListener("click", openReplayModal);
    if (replayBtn) {
      replayBtn.addEventListener("click", runReplay);
    }
    closeTargets.forEach((target) => {
      target.addEventListener("click", closeReplayModal);
    });

    window.addEventListener("resize", () => {
      if (!modal.hidden) {
        syncReplayTop();
      }
    }, { passive: true });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeReplayModal();
      }
    });
  }

  function initLogReplay() {
    if (page.templateType !== "log") {
      return;
    }

    const logEl = ui.body.querySelector(".tpl-log");
    if (!logEl) {
      return;
    }

    const openBtn = logEl.querySelector("[data-log-replay-open]");
    const modal = logEl.querySelector("[data-log-replay-modal]");
    const panel = modal ? modal.querySelector(".tpl-chat-replay-panel") : null;
    const replayPhone = modal ? modal.querySelector(".tpl-chat-replay-phone") : null;
    const replayList = modal ? modal.querySelector("[data-log-replay-list]") : null;
    const replayBtn = modal ? modal.querySelector("[data-log-replay-run]") : null;
    const replayPrelude = modal ? modal.querySelector("[data-log-replay-prelude]") : null;
    const replayPreludeLabel = modal ? modal.querySelector("[data-log-prelude-label]") : null;
    const replayPreludeBar = modal ? modal.querySelector("[data-log-prelude-bar]") : null;
    const replayPreludePercent = modal ? modal.querySelector("[data-log-prelude-percent]") : null;
    const replayModalNoise = modal ? modal.querySelector("[data-log-modal-noise]") : null;
    const closeTargets = modal ? Array.from(modal.querySelectorAll("[data-log-replay-close]")) : [];

    if (!openBtn || !modal || !replayList || !panel) {
      return;
    }

    if (!modal.dataset.portalMounted) {
      document.body.appendChild(modal);
      modal.dataset.portalMounted = "1";
    }

    if (!modal.dataset.openUrlBound) {
      modal.addEventListener("click", (event) => {
        const trigger = event.target && event.target.closest ? event.target.closest("[data-open-url]") : null;
        if (!trigger) {
          return;
        }
        const url = trigger.getAttribute("data-open-url");
        if (!url) {
          return;
        }
        window.open(url, "_blank", "noopener");
      });
      modal.dataset.openUrlBound = "1";
    }

    const replayRows = Array.from(replayList.querySelectorAll(".tpl-log-row"));
    let replayTimers = [];
    let replayTickTimer = null;
    let replayInterval = Number(logEl.getAttribute("data-log-replay-interval") || 980);
    let replayOffset = Number(logEl.getAttribute("data-log-replay-offset") || 0);
    let preloadMs = Number(logEl.getAttribute("data-log-preload-ms") || 4000);
    let noiseMs = Number(logEl.getAttribute("data-log-noise-ms") || 2000);
    const noiseStyle = String(logEl.getAttribute("data-log-noise-style") || "").toLowerCase();
    const defaultPreludeLabel = replayPreludeLabel
      ? String(replayPreludeLabel.textContent || "RSTR-113-A ログを取得中")
      : "RSTR-113-A ログを取得中";

    if (!Number.isFinite(replayInterval) || replayInterval < 120) {
      replayInterval = 980;
    }
    if (!Number.isFinite(replayOffset)) {
      replayOffset = 0;
    }
    if (!Number.isFinite(preloadMs) || preloadMs < 0) {
      preloadMs = 4000;
    }
    if (!Number.isFinite(noiseMs) || noiseMs < 0) {
      noiseMs = 2000;
    }

    function syncReplayTop() {
      let top = 24;
      if (ui.subTitle) {
        const card = ui.subTitle.closest(".record-card");
        if (card) {
          const cardRect = card.getBoundingClientRect();
          const localTop = Number(ui.subTitle.offsetTop || 0);
          const computedTop = Math.round(cardRect.top + localTop);
          if (Number.isFinite(computedTop)) {
            top = computedTop;
          }
        } else {
          const rect = ui.subTitle.getBoundingClientRect();
          if (Number.isFinite(rect.top)) {
            top = Math.round(rect.top);
          }
        }
      }

      top = top + replayOffset;
      top = Math.max(12, Math.min(top, 220));
      const safeLeft = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-left") || "0") || 0;
      const safeRight = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-right") || "0") || 0;
      const panelWidth = Math.min(390, Math.max(300, window.innerWidth - 30 - safeLeft - safeRight));

      panel.style.setProperty("position", "fixed", "important");
      panel.style.setProperty("left", "50%", "important");
      panel.style.setProperty("top", `${top}px`, "important");
      panel.style.setProperty("transform", "translateX(-50%)", "important");
      panel.style.setProperty("width", `${Math.round(panelWidth)}px`, "important");
      panel.style.setProperty("margin-top", "0", "important");
      modal.style.setProperty("--chat-replay-top", `${top}px`);
    }

    function clearReplayTimers() {
      replayTimers.forEach((timer) => window.clearTimeout(timer));
      replayTimers = [];
      if (replayTickTimer !== null) {
        window.clearInterval(replayTickTimer);
        replayTickTimer = null;
      }
    }

    function resetReplayRows() {
      replayRows.forEach((row) => row.classList.remove("revealed"));
    }

    function setPreludeProgress(percent) {
      const safePercent = Math.max(0, Math.min(100, Math.round(percent)));
      if (replayPreludeBar) {
        replayPreludeBar.style.width = `${safePercent}%`;
      }
      if (replayPreludePercent) {
        replayPreludePercent.textContent = `${safePercent}%`;
      }
    }

    function setPreludeMode(enabled) {
      const on = Boolean(enabled);
      panel.classList.toggle("is-prelude", on);
      if (replayPhone) {
        replayPhone.classList.toggle("is-prelude", on);
      }
    }

    function setModalNoiseMode(enabled) {
      const on = Boolean(enabled);
      panel.classList.toggle("is-noise", on);
      if (replayModalNoise) {
        replayModalNoise.classList.toggle("is-rough", noiseStyle === "rough");
        replayModalNoise.hidden = !on;
      }
    }

    function resetPrelude() {
      setPreludeMode(false);
      setModalNoiseMode(false);
      if (replayPreludeLabel) {
        replayPreludeLabel.textContent = defaultPreludeLabel;
      }
      setPreludeProgress(0);
      if (replayPrelude) {
        replayPrelude.hidden = true;
      }
    }

    function runMessageReplay() {
      replayList.hidden = false;
      replayList.classList.add("is-sequenced");
      resetReplayRows();
      replayRows.forEach((row, index) => {
        const timer = window.setTimeout(() => {
          row.classList.add("revealed");
        }, index * replayInterval);
        replayTimers.push(timer);
      });
    }

    function runReplay() {
      clearReplayTimers();
      resetPrelude();
      replayList.classList.add("is-sequenced");
      resetReplayRows();

      if (!replayPrelude || preloadMs <= 0) {
        runMessageReplay();
        return;
      }

      setPreludeMode(true);
      replayList.hidden = true;
      replayPrelude.hidden = false;
      setPreludeProgress(0);

      const started = window.performance && typeof window.performance.now === "function"
        ? window.performance.now()
        : Date.now();

      replayTickTimer = window.setInterval(() => {
        const now = window.performance && typeof window.performance.now === "function"
          ? window.performance.now()
          : Date.now();
        const elapsed = Math.max(0, now - started);
        const progress = preloadMs > 0 ? (elapsed / preloadMs) * 100 : 100;
        setPreludeProgress(progress);
      }, 60);

      const preloadTimer = window.setTimeout(() => {
        if (replayTickTimer !== null) {
          window.clearInterval(replayTickTimer);
          replayTickTimer = null;
        }
        setPreludeProgress(100);

        if (noiseMs <= 0) {
          setPreludeMode(false);
          replayPrelude.hidden = true;
          runMessageReplay();
          return;
        }

        replayPrelude.hidden = true;
        setPreludeMode(false);
        setModalNoiseMode(true);
        const noiseTimer = window.setTimeout(() => {
          setModalNoiseMode(false);
          runMessageReplay();
        }, noiseMs);
        replayTimers.push(noiseTimer);
      }, preloadMs);
      replayTimers.push(preloadTimer);
    }

    function closeReplayModal() {
      clearReplayTimers();
      resetPrelude();
      resetReplayRows();
      replayList.hidden = false;
      modal.hidden = true;
      document.body.classList.remove("is-chat-replay-open");
    }

    function openReplayModal() {
      syncReplayTop();
      modal.hidden = false;
      document.body.classList.add("is-chat-replay-open");
      runReplay();
    }

    openBtn.addEventListener("click", openReplayModal);
    if (replayBtn) {
      replayBtn.addEventListener("click", runReplay);
    }
    closeTargets.forEach((target) => {
      target.addEventListener("click", closeReplayModal);
    });

    window.addEventListener("resize", () => {
      if (!modal.hidden) {
        syncReplayTop();
      }
    }, { passive: true });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeReplayModal();
      }
    });
  }

  function renderIndexTemplate(data) {
    const legend = (data.bodySections || []).find((section) => section.type === "legend");
    const rows = (data.bodySections || []).find((section) => section.type === "rows");
    const notice = data.noticePdf || null;

    const legendHtml = legend
      ? `<div class="tpl-index-legend">${legend.items.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>`
      : "";

    const noticeHtml = notice
      ? `
        <section class="tpl-index-notice-pdf">
          <div class="tpl-index-notice-head">
            <p>${escapeHtml(notice.fileName || "NOTICE.pdf")} / ${escapeHtml(notice.pages || "1 page")}</p>
            <span>VIEW LOGGED</span>
          </div>
          <div class="tpl-index-notice-sheet-wrap">
            <article class="tpl-index-notice-sheet">
              <div class="tpl-index-notice-stamps">
                <span class="tpl-index-notice-stamp s1">${escapeHtml(notice.stampPrimary || "URGENT")}</span>
                <span class="tpl-index-notice-stamp s2">${escapeHtml(notice.stampSecondary || "NO APPEAL")}</span>
              </div>
              <h3>通知書</h3>
              <p class="tpl-index-notice-subject">${escapeHtml(notice.subject || "")}</p>
              <div class="tpl-index-notice-body">
                ${(notice.lines || []).map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
              </div>
              <section class="tpl-index-notice-restrict">
                <p>禁則：</p>
                <ul>${(notice.restrictions || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
              </section>
              <section class="tpl-index-notice-notes">
                <p>注記：</p>
                <ul>${(notice.notes || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
              </section>
              <div class="tpl-index-redaction-bars" aria-hidden="true">
                <span>████████████</span>
                <span>████████</span>
                <span>██████████████</span>
              </div>
              <p class="tpl-index-notice-sign">日付：${escapeHtml(notice.issuedAt || "")} / 発行：${escapeHtml(notice.issuer || "")}</p>
              <p class="tpl-index-notice-micro">This document will not be explained.</p>
            </article>
            <p class="tpl-index-notice-page">1 / 1</p>
          </div>
        </section>
      `
      : "";

    const rowHtml = rows
      ? rows.items.map((item) => `
          <div class="tpl-index-row">
            <div class="tpl-index-main">
              <strong>${escapeHtml(item.id)}</strong>
              <p>${escapeHtml(item.label)}</p>
            </div>
            <span class="tpl-index-status ${item.status === "AVAILABLE" ? "available" : "sealed"}">${escapeHtml(item.status)}</span>
          </div>
        `).join("")
      : "";

    return `
      <div class="tpl-index">
        ${renderMetaList(data.meta)}
        ${noticeHtml}
        ${legendHtml}
        <div class="tpl-index-list">${rowHtml}</div>
      </div>
    `;
  }

  function renderMissingListTemplate(data) {
    const missing = data.missingList || {};
    const summary = (missing.summary || []).map((line) => `<li>${escapeHtml(line)}</li>`).join("");
    const entries = Array.isArray(missing.entries) ? missing.entries : [];
    const selectedId = String(missing.selectedId || (entries[0] && entries[0].id) || "");

    function renderMissingDetailCard(entry) {
      if (!entry) {
        return `<p class="tpl-missing-detail-empty">詳細データなし</p>`;
      }
      const noteHtml = String(entry.note || "").trim()
        ? `<p class="tpl-missing-detail-note">${escapeHtmlWithRedaction(entry.note || "")}</p>`
        : "";
      return `
        <article class="tpl-missing-detail-card">
          <div class="tpl-missing-detail-head">
            <strong>${escapeHtml(entry.id || "N/A")}</strong>
            <span>${escapeHtml(entry.status || "調査中")}</span>
          </div>
          <dl class="tpl-missing-detail-list">
            <div><dt>職業</dt><dd>${escapeHtmlWithRedaction(entry.job || "不明")}</dd></div>
            <div><dt>年代</dt><dd>${escapeHtmlWithRedaction(entry.ageRange || "不明")}</dd></div>
            <div><dt>最終目撃</dt><dd>${escapeHtmlWithRedaction(entry.lastSeen || "不明")}</dd></div>
          </dl>
          ${noteHtml}
        </article>
      `;
    }

    const rows = entries.map((entry) => {
      const rowId = String(entry.id || "");
      const isSelected = rowId && selectedId && rowId === selectedId;
      return `
        <article class="tpl-missing-row ${isSelected ? "selected" : ""}" data-missing-id="${escapeHtml(rowId)}" tabindex="0" role="button" aria-selected="${isSelected ? "true" : "false"}">
          <div class="tpl-missing-top">
            <strong>${escapeHtml(entry.id || "N/A")}</strong>
            <span>${escapeHtml(entry.status || "調査中")}</span>
          </div>
          <p>${escapeHtml(entry.lastSeen || "最終確認 不明")}</p>
        </article>
      `;
    }).join("");

    const selectedEntry = entries.find((entry) => String(entry.id || "") === selectedId) || entries[0] || null;

    return `
      <div class="tpl-missing" data-missing-list data-missing-selected-id="${escapeHtml(selectedId)}">
        ${renderMetaList(data.meta)}
        <section class="tpl-missing-summary">
          <h3>${escapeHtml(missing.title || "失踪者リスト（内部転記）")}</h3>
          <ul>${summary}</ul>
          ${missing.note ? `<p class="tpl-missing-note">${escapeHtml(missing.note)}</p>` : ""}
        </section>
        <div class="tpl-missing-board">
          <section class="tpl-missing-list" data-missing-rows>${rows}</section>
          <aside class="tpl-missing-detail" data-missing-detail>
            ${renderMissingDetailCard(selectedEntry)}
          </aside>
        </div>
      </div>
    `;
  }

  function initMissingListInteractions() {
    if (page.templateType !== "missing_list") {
      return;
    }

    const missingWrap = ui.body.querySelector("[data-missing-list]");
    if (!missingWrap) {
      return;
    }

    const entries = (page.missingList && Array.isArray(page.missingList.entries))
      ? page.missingList.entries
      : [];
    const rowEls = Array.from(missingWrap.querySelectorAll(".tpl-missing-row[data-missing-id]"));
    const detailEl = missingWrap.querySelector("[data-missing-detail]");
    const rowIds = rowEls.map((rowEl) => rowEl.dataset.missingId || "");
    let selectedId = String(missingWrap.dataset.missingSelectedId || rowIds[0] || "");

    function renderDetail(entry) {
      if (!entry) {
        return `<p class="tpl-missing-detail-empty">詳細データなし</p>`;
      }
      const noteHtml = String(entry.note || "").trim()
        ? `<p class="tpl-missing-detail-note">${escapeHtmlWithRedaction(entry.note || "")}</p>`
        : "";
      return `
        <article class="tpl-missing-detail-card">
          <div class="tpl-missing-detail-head">
            <strong>${escapeHtml(entry.id || "N/A")}</strong>
            <span>${escapeHtml(entry.status || "調査中")}</span>
          </div>
          <dl class="tpl-missing-detail-list">
            <div><dt>職業</dt><dd>${escapeHtmlWithRedaction(entry.job || "不明")}</dd></div>
            <div><dt>年代</dt><dd>${escapeHtmlWithRedaction(entry.ageRange || "不明")}</dd></div>
            <div><dt>最終目撃</dt><dd>${escapeHtmlWithRedaction(entry.lastSeen || "不明")}</dd></div>
          </dl>
          ${noteHtml}
        </article>
      `;
    }

    function syncSelection(nextId, moveFocus) {
      const normalized = String(nextId || "");
      if (!normalized) {
        return;
      }
      selectedId = normalized;

      rowEls.forEach((rowEl) => {
        const active = rowEl.dataset.missingId === normalized;
        rowEl.classList.toggle("selected", active);
        rowEl.setAttribute("aria-selected", active ? "true" : "false");
      });

      if (detailEl) {
        const selectedEntry = entries.find((entry) => String(entry.id || "") === normalized) || null;
        detailEl.innerHTML = renderDetail(selectedEntry);
      }

      if (moveFocus) {
        const selectedEl = rowEls.find((rowEl) => rowEl.dataset.missingId === normalized);
        if (selectedEl) {
          selectedEl.focus();
        }
      }
    }

    rowEls.forEach((rowEl) => {
      rowEl.addEventListener("click", () => {
        syncSelection(rowEl.dataset.missingId, false);
      });
      rowEl.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          syncSelection(rowEl.dataset.missingId, true);
        }
      });
    });

    missingWrap.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return;
      }
      event.preventDefault();
      const currentIndex = Math.max(0, rowIds.indexOf(selectedId));
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = Math.min(Math.max(currentIndex + direction, 0), rowIds.length - 1);
      syncSelection(rowIds[nextIndex], true);
    });

    syncSelection(selectedId, false);
  }

  function renderLogTemplate(data) {
    const popupOnly = data.logPopupOnly === true;
    const replayEnabled = data.logReplayEnabled !== false;
    const ominous = data.logTone === "ominous";
    const toneClass = ominous ? "is-ominous" : "";
    const info = data.meta ? Object.entries(data.meta).map(([k, v]) => `${k}: ${v}`).join(" / ") : "";
    function renderLogText(item, text) {
      const safe = escapeHtml(text || "");
      const isChef = item && item.side === "right" && String(item.name || "").includes("シェフ");
      if (!isChef || !safe) {
        return safe;
      }
      return `<span class="chromatic tpl-log-chef-chroma" data-text="${safe}">${safe}</span>`;
    }
    const rows = (data.bodySections || []).map((item) => {
      const sideClass = item.side === "right" ? "right" : "left";

      if (item.type === "chatCode") {
        return `
          <div class="tpl-log-row ${sideClass}">
            <p class="tpl-log-name">${escapeHtml(item.name || "")}</p>
            <div class="tpl-log-code-wrap">
              <p class="tpl-log-code-label">${escapeHtml(item.label || "")}</p>
              <pre class="tpl-log-code">${escapeHtml(item.text)}</pre>
            </div>
          </div>
        `;
      }

      if (item.type === "chatLink") {
        const textSafe = renderLogText(item, item.text || "");
        const urlSafe = escapeHtml(item.url || "");
        const sameLine = String(item.text || "").trim() && String(item.text || "").trim() === String(item.url || "").trim();
        return `
          <div class="tpl-log-row ${sideClass}">
            <p class="tpl-log-name">${escapeHtml(item.name || "")}</p>
            <p class="tpl-log-bubble">
              ${sameLine
                ? `<a class="tpl-log-link" href="${urlSafe || "#"}" target="_blank" rel="noopener">${urlSafe}</a>`
                : `${textSafe}<br><a class="tpl-log-link" href="${urlSafe || "#"}" target="_blank" rel="noopener">${urlSafe}</a>`
              }
            </p>
          </div>
        `;
      }

      if (item.type === "chatAction") {
        return `
          <div class="tpl-log-row ${sideClass}">
            <p class="tpl-log-name">${escapeHtml(item.name || "")}</p>
            <div class="tpl-log-action-wrap">
              <button type="button" class="tpl-log-open-btn" data-open-url="${escapeHtml(item.url || "")}">${escapeHtml(item.buttonLabel || "外部参照を開く")}</button>
              ${item.note ? `<p class="tpl-log-action-note">${escapeHtml(item.note)}</p>` : ""}
            </div>
          </div>
        `;
      }

      return `
        <div class="tpl-log-row ${sideClass}">
          <p class="tpl-log-name">${escapeHtml(item.name || "")}</p>
          <p class="tpl-log-bubble">${renderLogText(item, item.text || "")}</p>
        </div>
      `;
    }).join("");

    return `
      <div
        class="tpl-log ${popupOnly ? "is-popup-only" : ""} ${toneClass}"
        data-log-replay-interval="${escapeHtml(data.logReplayInterval || 980)}"
        data-log-replay-offset="${escapeHtml(data.logReplayOffset || 0)}"
        data-log-preload-ms="${escapeHtml(data.logPreloadMs || 4000)}"
        data-log-noise-ms="${escapeHtml(data.logNoiseMs || 2000)}"
        data-log-noise-style="${escapeHtml(data.logNoiseStyle || "")}"
      >
        ${popupOnly ? "" : `<p class="tpl-log-header">${escapeHtml(info)}</p>`}
        ${popupOnly ? "" : `<div class="tpl-log-list">${rows}</div>`}
        ${replayEnabled ? `
          <div class="tpl-chat-replay-wrap tpl-log-replay-wrap">
            <button type="button" class="btn btn-sub tpl-chat-replay-btn" data-log-replay-open>${escapeHtml(data.logReplayButtonLabel || "リプレイ")}</button>
          </div>
          <div class="tpl-chat-replay-modal tpl-log-replay-modal ${toneClass}" data-log-replay-modal hidden>
            <div class="tpl-chat-replay-backdrop" data-log-replay-close></div>
            <div class="tpl-chat-replay-panel ${toneClass}" role="dialog" aria-modal="true" aria-label="${escapeHtml(data.title || "会話ログ リプレイ")}">
              <header class="tpl-chat-replay-head">
                <p>${escapeHtml(data.logReplayTitle || "RSTR-113-A REPLAY")}</p>
                <button type="button" class="tpl-chat-replay-close" data-log-replay-close aria-label="閉じる">×</button>
              </header>
              <div class="tpl-chat-replay-phone">
                <div class="tpl-chat-replay-phone-top">${escapeHtml(data.logReplayPhoneTitle || "シェフ×予約客ログ")}</div>
                <div class="tpl-chat-replay-prelude" data-log-replay-prelude hidden>
                  <p class="tpl-chat-prelude-label" data-log-prelude-label>${escapeHtml(data.logPreludeLabel || "RSTR-113-A ログを取得中")}</p>
                  <div class="tpl-chat-prelude-progress">
                    <span data-log-prelude-bar></span>
                  </div>
                  <p class="tpl-chat-prelude-percent" data-log-prelude-percent>0%</p>
                </div>
                <div class="tpl-log-list tpl-log-replay-list" data-log-replay-list>
                  ${rows}
                </div>
              </div>
              <div class="tpl-chat-replay-actions">
                <button type="button" class="btn btn-sub" data-log-replay-run>再リプレイ</button>
                <button type="button" class="btn btn-sub" data-log-replay-close>閉じる</button>
              </div>
              <div class="tpl-chat-modal-noise" data-log-modal-noise hidden aria-hidden="true"></div>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderByTemplate(data) {
    if (data.templateType === "doc") {
      return renderDocTemplate(data);
    }
    if (data.templateType === "memo") {
      return renderMemoTemplate(data);
    }
    if (data.templateType === "photo_note") {
      return renderPhotoNoteTemplate(data);
    }
    if (data.templateType === "chat") {
      return renderChatTemplate(data);
    }
    if (data.templateType === "attachment") {
      return renderAttachmentTemplate(data);
    }
    if (data.templateType === "org_chart_with_details") {
      return renderOrgChartWithDetailsTemplate(data);
    }
    if (data.templateType === "policy") {
      return renderPolicyTemplate(data);
    }
    if (data.templateType === "intake_form") {
      return renderIntakeTemplate(data);
    }
    if (data.templateType === "ledger") {
      return renderLedgerTemplate(data);
    }
    if (data.templateType === "index") {
      return renderIndexTemplate(data);
    }
    if (data.templateType === "missing_list") {
      return renderMissingListTemplate(data);
    }
    if (data.templateType === "log") {
      return renderLogTemplate(data);
    }
    return "<p>表示形式に未対応です。</p>";
  }

  function renderPage() {
    ui.title.textContent = page.title || "Record";
    const prefixLabel = page.subTitlePrefix ? String(page.subTitlePrefix) : "";
    const typeLabel = page.templateType ? `TYPE: ${page.templateType.toUpperCase()}` : "";
    const dateLabel = page.date ? `DATE: ${page.date}` : "";
    const coreLabel = [typeLabel, dateLabel].filter(Boolean).join(" / ");
    ui.subTitle.textContent = prefixLabel ? [prefixLabel, coreLabel].filter(Boolean).join("　") : coreLabel;
    ui.body.className = `record-body template-${page.templateType || "unknown"}`;
    ui.body.innerHTML = renderByTemplate(page);

    const currentBadge = ui.body.querySelector(".case-badge");
    if (currentBadge) {
      currentBadge.remove();
    }

    if (page.caseBadge) {
      const badge = document.createElement("span");
      badge.className = "case-badge";
      badge.textContent = page.caseBadge;
      ui.body.append(badge);

      if (page.caseBadgeNote) {
        const badgeNote = document.createElement("span");
        badgeNote.className = "case-badge-note";
        badgeNote.textContent = page.caseBadgeNote;
        ui.body.append(badgeNote);
      }
    }

    ui.footerNote.textContent = page.footerNote || "閲覧は記録されます。";

    if (page.externalUrl) {
      ui.externalWrap.hidden = false;
      ui.externalButton.textContent = page.externalLabel || "外部参照を開く";
      ui.externalButton.onclick = () => {
        window.open(page.externalUrl, "_blank", "noopener");
      };
    } else {
      ui.externalWrap.hidden = true;
      ui.externalButton.onclick = null;
    }

    Array.from(ui.body.querySelectorAll("[data-open-url]")).forEach((button) => {
      button.addEventListener("click", () => {
        const url = button.getAttribute("data-open-url");
        if (!url) {
          return;
        }
        window.open(url, "_blank", "noopener");
      });
    });

    initLedgerInteractions();
    initMissingListInteractions();
    initOrgChartWithDetails();
    initChatReveal();
    initChatReplay();
    initLogReplay();
  }

  window.ArgState.update((state) => {
    state.activity_log.viewCount = Number(state.activity_log.viewCount || 0) + 1;
    if (!state.viewed_docs.includes(pageId)) {
      state.viewed_docs.push(pageId);
    }
  });

  renderPage();
})();
