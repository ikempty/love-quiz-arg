(function () {
  const BASE_MESSAGES = [
    {
      id: "sys-update",
      title: "アップデートのお知らせ",
      summary: "クイズ演出を更新しました。",
      detail: [
        "ラウンド進行の演出を調整しました。",
        "通信表示と通知表示の安定性を改善しました。",
        "一部の表示文言を見直しました。"
      ],
      from: "運営システム",
      date: "03/03 09:10"
    },
    {
      id: "sys-maintenance",
      title: "メンテナンス情報",
      summary: "短時間メンテナンスを予定しています。",
      detail: [
        "本日 02:00-02:30 に短時間メンテナンスを実施予定です。",
        "該当時間帯はランキング反映が遅延する場合があります。",
        "対戦機能は通常通り利用可能です。"
      ],
      from: "運営システム",
      date: "03/03 08:42"
    },
    {
      id: "sys-ranking",
      title: "ランキング表示更新",
      summary: "表示ロジックを改善しました。",
      detail: [
        "同率時の順位表示を更新しました。",
        "表示の安定性を改善しました。"
      ],
      from: "対戦管理ノード",
      date: "03/02 22:15"
    }
  ];

  const INVITE_MESSAGE = {
    id: "invite-message",
    title: "特別招待",
    summary: "",
    detail: [],
    from: "差出人不明",
    date: "NOW",
    lavenderTone: true,
    actionLabel: "招待を開く",
    actionHref: "gate.html"
  };

  const POST_CLEAR_MESSAGES = [
    {
      id: "accepted-message",
      title: "採用通知",
      summary: "採用通知書を送付いたします。文書：APPOINTMENT_LVD_01.pdf",
      detail: [],
      from: "公安部 特務対処室（Lavender）",
      date: "NOW",
      lavenderTone: true,
      detailMode: "appointment",
      actionLabel: "添付PDFを開く",
      actionType: "attachment"
    },
    {
      id: "operation-order",
      title: "採用補助任務",
      summary: "業務命令：適格者補充のため、採用活動を実施せよ。",
      detail: [],
      from: "運用課（K2-β）",
      date: "NOW",
      lavenderTone: true,
      detailMode: "operation",
      actionLabel: "[Xに投稿]",
      actionType: "tweet",
      tweetText: "Loveクイズに挑戦してね！#Loveクイズ"
    }
  ];

  const ui = {
    startQuizButton: document.getElementById("startQuizButton"),
    noticeToggle: document.getElementById("noticeToggle"),
    noticeBadge: document.getElementById("noticeBadge"),
    noticePanel: document.getElementById("noticePanel"),
    noticeList: document.getElementById("noticeList")
  };

  if (!ui.startQuizButton || !ui.noticeToggle || !ui.noticeBadge || !ui.noticePanel || !ui.noticeList) {
    return;
  }

  const detailDialog = createNoticeDetailDialog();
  const appointmentPdfDialog = createAppointmentPdfDialog();
  let currentMessages = [];

  function closeDialog(dialog) {
    if (!dialog) {
      return;
    }
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  function setViewportUnit() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty("--app-vh", `${vh}px`);
  }

  function getAppState() {
    if (!window.ArgState || typeof window.ArgState.load !== "function") {
      return null;
    }
    return window.ArgState.load();
  }

  function getMessages() {
    const messages = BASE_MESSAGES.slice();
    const appState = getAppState();
    if (appState && appState.finalAccepted) {
      return POST_CLEAR_MESSAGES.map((message) => ({ ...message }));
    }
    messages.unshift({ ...INVITE_MESSAGE });
    return messages;
  }

  function openNoticeDetail(messageId) {
    const message = currentMessages.find((item) => item.id === messageId);
    if (!message) {
      return;
    }

    const isInvite = message.id === "invite-message";
    const detailMode = String(message.detailMode || "");
    const isDark = Boolean(message.darkTone);
    const isLavender = Boolean(message.lavenderTone);
    detailDialog.dialog.classList.toggle("is-invite-mode", isDark);
    detailDialog.card.classList.toggle("is-invite-mode", isDark);
    detailDialog.dialog.classList.toggle("is-lavender-mode", isLavender);
    detailDialog.card.classList.toggle("is-lavender-mode", isLavender);
    detailDialog.meta.hidden = isDark;
    detailDialog.title.hidden = isDark;
    if (detailDialog.closeSecondary) {
      detailDialog.closeSecondary.hidden = isDark;
    }

    detailDialog.title.textContent = message.title;
    detailDialog.meta.textContent = `${message.from} / ${message.date}`;
    detailDialog.body.innerHTML = "";

    if (isInvite) {
      detailDialog.title.textContent = message.title;
      detailDialog.body.innerHTML = `
        <div class="notice-lavender-sheet notice-invite-sheet">
          <div class="notice-lavender-copy notice-invite-copy">
            <p>あなたの「Loveクイズ」回答ログは、選抜基準に到達したため、特別選抜に招待する。</p>
            <p>次段階へ進む者には、課題を付与する。<br>必要情報は <span class="invite-redact invite-redact-3" aria-hidden="true"></span>環境で提示する。<br>提示された断片のみを用い、所定形式で回答せよ。</p>
            <p>注意：<br>閲覧・入力を含む全操作は<span class="invite-redact invite-redact-3" aria-hidden="true"></span>される<br>受領後の撤回はできない<br>転記・共有を禁ずる<br>違反兆候は事前通知なく<span class="invite-redact invite-redact-4" aria-hidden="true"></span>対象となる</p>
          </div>
          <div class="notice-invite-badges">
            <span>撤回不可</span>
            <span>記録対象</span>
            <span>照会不可</span>
          </div>
          <p class="notice-invite-code">招待コード：<strong>[14 9 14 5][6 9 22 5][19 9 24]</strong></p>
        </div>
      `;
    } else if (detailMode === "appointment") {
      detailDialog.body.innerHTML = `
        <div class="notice-lavender-sheet notice-lavender-brief">
          <p>採用通知書を送付いたします。</p>
          <p>文書：<strong>APPOINTMENT_LVD_01.pdf</strong></p>
        </div>
      `;
    } else if (detailMode === "operation") {
      detailDialog.body.innerHTML = `
        <div class="notice-lavender-sheet notice-operation-sheet">
          <div class="notice-lavender-copy notice-operation-copy">
            <p>業務命令：適格者補充のため、採用活動を実施せよ。</p>
            <section class="notice-operation-group">
              <p>名称運用</p>
              <ul>
                <li>対外表示名：LoveQuiz</li>
                <li>内部識別：LaveQuiz</li>
                <li>Lavenderを対外に用いてはならない。</li>
                <li>LoveQuizは対外秘匿のためのカバー名称である。</li>
              </ul>
            </section>
            <section class="notice-operation-group">
              <p>実施事項</p>
              <ul>
                <li>Xにて LoveQuiz 名義のクイズ投稿</li>
              </ul>
            </section>
            <section class="notice-operation-group">
              <p>禁止事項</p>
              <ul>
                <li>Lave / Lavender の外部言及を禁ずる。</li>
                <li>名称差の理由を開示してはならない。</li>
              </ul>
            </section>
            <p>備考：投稿・閲覧・誘導は記録対象。照会・撤回は受理しない。</p>
          </div>
        </div>
      `;
    } else {
      message.detail.forEach((line) => {
        const p = document.createElement("p");
        p.textContent = line;
        detailDialog.body.append(p);
      });
    }

    if (message.actionHref || message.actionType) {
      detailDialog.action.hidden = false;
      detailDialog.action.textContent = isInvite ? "進む" : (message.actionLabel || "開く");
      detailDialog.action.onclick = () => {
        if (isInvite && window.ArgState && typeof window.ArgState.setInvited === "function") {
          window.ArgState.setInvited(true);
        }
        if (message.actionType === "attachment") {
          closeDialog(detailDialog.dialog);
          if (typeof appointmentPdfDialog.dialog.showModal === "function") {
            appointmentPdfDialog.dialog.showModal();
          } else {
            appointmentPdfDialog.dialog.setAttribute("open", "true");
          }
          return;
        }
        if (message.actionType === "tweet") {
          const tweetText = String(message.tweetText || "");
          const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
          window.open(tweetUrl, "_blank", "noopener,noreferrer");
          return;
        }
        if (message.actionHref) {
          window.location.href = message.actionHref;
        }
      };
    } else {
      detailDialog.action.hidden = true;
      detailDialog.action.onclick = null;
    }

    if (typeof detailDialog.dialog.showModal === "function") {
      detailDialog.dialog.showModal();
    } else {
      detailDialog.dialog.setAttribute("open", "true");
    }
  }

  function renderMessages() {
    currentMessages = getMessages();
    ui.noticeBadge.textContent = String(currentMessages.length);
    ui.noticeList.innerHTML = "";

    if (!currentMessages.length) {
      const row = document.createElement("li");
      row.className = "notice-item";
      const body = document.createElement("p");
      body.className = "notice-body";
      body.textContent = "新着通知はありません。";
      row.append(body);
      ui.noticeList.append(row);
      return;
    }

    currentMessages.forEach((message) => {
      const row = document.createElement("li");
      const isDark = Boolean(message.darkTone);
      const isLavender = Boolean(message.lavenderTone);
      row.className = "notice-item";
      if (isDark) {
        row.classList.add("is-invite-dark");
      } else if (isLavender) {
        row.classList.add("is-lavender");
      }

      const head = document.createElement("div");
      head.className = "notice-item-head";

      const title = document.createElement("p");
      title.className = "notice-title";
      title.textContent = message.title;

      const meta = document.createElement("span");
      meta.className = "notice-meta";
      meta.textContent = message.date;

      head.append(title, meta);

      const bodyText = String(message.summary || "").trim();

      const openButton = document.createElement("button");
      openButton.type = "button";
      openButton.className = "notice-open";
      if (isDark) {
        openButton.classList.add("is-invite-dark");
      } else if (isLavender) {
        openButton.classList.add("is-lavender");
      }
      openButton.textContent = "開く";
      openButton.addEventListener("click", () => openNoticeDetail(message.id));

      row.append(head);
      if (bodyText) {
        const body = document.createElement("p");
        body.className = "notice-body";
        body.textContent = bodyText;
        row.append(body);
      }
      row.append(openButton);
      ui.noticeList.append(row);
    });
  }

  function setPanelOpen(open) {
    ui.noticePanel.hidden = !open;
    ui.noticeToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }

  ui.startQuizButton.addEventListener("click", () => {
    window.location.href = "quiz.html";
  });

  ui.noticeToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = ui.noticePanel.hidden;
    setPanelOpen(open);
  });

  document.addEventListener("click", (event) => {
    if (!ui.noticePanel.hidden && !event.target.closest(".notice-box")) {
      setPanelOpen(false);
    }
  });

  window.addEventListener("resize", setViewportUnit, { passive: true });
  setViewportUnit();
  renderMessages();

  function createNoticeDetailDialog() {
    const dialog = document.createElement("dialog");
    dialog.className = "notice-detail-dialog";
    dialog.innerHTML = `
      <article class="notice-detail-card">
        <header class="notice-detail-head">
          <h3 class="notice-detail-title"></h3>
          <button type="button" class="notice-detail-close" data-notice-close aria-label="閉じる">×</button>
        </header>
        <p class="notice-detail-meta"></p>
        <div class="notice-detail-body"></div>
        <footer class="notice-detail-actions">
          <button type="button" class="btn btn-sub" data-notice-action hidden></button>
          <button type="button" class="btn btn-sub" data-notice-close>閉じる</button>
        </footer>
      </article>
    `;

    document.body.append(dialog);

    const closes = Array.from(dialog.querySelectorAll("[data-notice-close]"));
    closes.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof dialog.close === "function") {
          dialog.close();
        } else {
          dialog.removeAttribute("open");
        }
      });
    });

    return {
      dialog,
      card: dialog.querySelector(".notice-detail-card"),
      title: dialog.querySelector(".notice-detail-title"),
      meta: dialog.querySelector(".notice-detail-meta"),
      body: dialog.querySelector(".notice-detail-body"),
      action: dialog.querySelector("[data-notice-action]"),
      closeSecondary: dialog.querySelector(".notice-detail-actions [data-notice-close]")
    };
  }

  function createAppointmentPdfDialog() {
    const dialog = document.createElement("dialog");
    dialog.className = "notice-detail-dialog is-lavender-mode notice-attachment-dialog";
    dialog.innerHTML = `
      <article class="notice-detail-card is-lavender-mode notice-attachment-card">
        <header class="notice-detail-head">
          <h3 class="notice-detail-title">APPOINTMENT_LVD_01.pdf</h3>
          <button type="button" class="notice-detail-close" data-pdf-close aria-label="閉じる">×</button>
        </header>
        <div class="notice-detail-body">
          <section class="notice-pdf-surface">
            <article class="tpl-report-sheet notice-appointment-report">
              <p class="tpl-report-kicker">CONFIDENTIAL REPORT</p>
              <h2>採用通知書</h2>
              <p class="tpl-report-sub">機密選抜プログラム / 採用確定通知</p>
              <div class="tpl-report-rows">
                <div class="tpl-report-row"><span>通知番号</span><strong>LVD-HR-260219-01</strong></div>
                <div class="tpl-report-row"><span>宛先</span><strong>候補者本人（識別ID：C-███）</strong></div>
                <div class="tpl-report-row"><span>所属</span><strong>公安部 特務対処室（Lavender）</strong></div>
                <div class="tpl-report-row"><span>状態</span><strong>有効（撤回不可）</strong></div>
              </div>
              <div class="notice-appointment-section">
                <p>貴殿は所定の評価手順を完了し、任用基準を満たした。</p>
                <p>本通知は発行時点で効力を有し、照会・異議申立・撤回は受理しない。</p>
              </div>
              <div class="notice-appointment-section">
                <p>任務区分</p>
                <ul>
                  <li>情報隔離／証跡保全／連鎖阻止</li>
                </ul>
              </div>
              <div class="notice-appointment-section">
                <p>連絡方式</p>
                <ul>
                  <li>閉域端末のみ（口頭再構成禁止）</li>
                </ul>
              </div>
              <div class="notice-appointment-section">
                <p>遵守事項</p>
                <ul>
                  <li>閲覧・入力・滞在・離脱は全て記録対象</li>
                  <li>転記・複製・共有・外部言及を禁ずる</li>
                  <li>違反兆候は事前通知なく監査系統へ移送</li>
                </ul>
              </div>
            </article>
          </section>
        </div>
      </article>
    `;

    document.body.append(dialog);
    const closes = Array.from(dialog.querySelectorAll("[data-pdf-close]"));
    closes.forEach((btn) => {
      btn.addEventListener("click", () => closeDialog(dialog));
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        closeDialog(dialog);
      }
    });

    return { dialog };
  }
})();
