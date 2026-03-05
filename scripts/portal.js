(function () {
  if (!window.ArgSecure.requireInvited()) {
    return;
  }
  if (!window.ArgSecure.requireGatePassed()) {
    return;
  }

  const ui = {
    keySlots: document.getElementById("keySlots"),
    keyDetailText: document.getElementById("keyDetailText"),
    missionList: document.getElementById("missionList"),
    progressText: document.getElementById("progressText"),
    dossierBadge: document.getElementById("dossierBadge"),
    dossierButton: document.getElementById("dossierButton"),
    dossierModal: document.getElementById("dossierModal"),
    dossierTitle: document.getElementById("dossierTitle"),
    dossierBody: document.getElementById("dossierBody"),
    searchInput: document.getElementById("searchInput"),
    searchButton: document.getElementById("searchButton"),
    missionFilter: document.getElementById("missionFilter"),
    typeFilter: document.getElementById("typeFilter"),
    searchResults: document.getElementById("searchResults"),
    finalButton: document.getElementById("finalButton")
  };

  const KEY_DETAIL = {
    key1: "KEY1 / Mission1 取得",
    key2: "KEY2 / Mission2 取得",
    key3: "KEY3 / Mission3 取得"
  };

  const DOSSIER_TEXT = {
    12: "監査対象組織: <span class='redact'>████████</span>。任務は秩序維持を主眼とするが、運用層・承認層は分離されている。候補者には全体像を示さず、断片の整合のみ提示。",
    38: "会員制案件との接点が確認された。情報供給は『紹介』『保管庫』『提出仕様』の三系統。現場コード提出の成否が評価ログと連結。部署名および担当官名は <span class='redact'>██████</span>。",
    67: "供給網偽装事案と連動。公開層での語彙置換、内部層での識別語固定を併用。候補者行動は検索履歴、閲覧順、誤入力率として保存される。決裁系統の上位は <span class='redact'>██████</span>。",
    92: "最終段階。選抜は試験開始前から継続していた。外部告知は行わず、記録保全のみ先行実行。残存黒塗りは現場保護要件。完全開示には別権限が必要。"
  };

  let docs = [];

  function renderDossier(state) {
    const percent = Number(state.dossier_percent || 12);
    ui.dossierBadge.textContent = `UNREDACTED ${percent}%`;
    ui.dossierTitle.textContent = `UNREDACTED: ${percent}%`;
    ui.dossierBody.innerHTML = DOSSIER_TEXT[percent] || DOSSIER_TEXT[12];
  }

  function renderKeys(state) {
    const slots = ui.keySlots.querySelectorAll(".key-slot");
    slots.forEach((slot) => {
      const key = slot.dataset.key;
      const valueNode = slot.querySelector(".value");
      const value = state.keys[key];

      slot.classList.toggle("done", Boolean(value));
      valueNode.textContent = value ? value : "[ EMPTY ]";
      slot.style.cursor = value ? "pointer" : "default";

      slot.onclick = () => {
        if (!value) {
          return;
        }
        ui.keyDetailText.textContent = `${KEY_DETAIL[key]} / 値: ${value}`;
        ui.keyDetailText.className = "state-text good";
      };
    });
  }

  function renderMissions(state) {
    const cards = ui.missionList.querySelectorAll(".mission-card");
    let doneCount = 0;

    cards.forEach((card) => {
      const missionId = card.dataset.mission;
      const status = state.missions[missionId] || "locked";
      const statusNode = card.querySelector(".mission-status");
      const startButton = card.querySelector(".mission-start");

      card.classList.toggle("locked", status === "locked");
      if (status === "done") {
        doneCount += 1;
      }

      statusNode.textContent = status.toUpperCase();
      startButton.disabled = status === "locked";
      startButton.textContent = status === "done" ? "再確認" : "開始";

      startButton.onclick = () => {
        if (status === "locked") {
          return;
        }
        window.location.href = window.ArgSecure.briefPageFor(missionId);
      };
    });

    ui.progressText.textContent = `${doneCount} / 3 Missions Complete`;
    ui.finalButton.disabled = !window.ArgState.canAccessFinal(state);
  }

  function buildDocLink(doc, query) {
    const missionId = String(doc.missionId || "M1").toLowerCase();
    const base = window.ArgSecure.viewPageFor(missionId);
    const params = new URLSearchParams();
    params.set("doc", doc.id);
    params.set("from", "portal.html");
    if (query) {
      params.set("q", query);
    }
    return `${base}?${params.toString()}`;
  }

  function renderResults(results, query) {
    ui.searchResults.innerHTML = "";

    if (!results.length) {
      const empty = document.createElement("li");
      empty.className = "search-item";
      empty.innerHTML = "<p class='search-snippet'>該当資料なし</p>";
      ui.searchResults.append(empty);
      return;
    }

    results.forEach((result) => {
      const { doc } = result;
      const item = document.createElement("li");
      item.className = "search-item";

      const title = document.createElement("h4");
      title.innerHTML = `<a href='${buildDocLink(doc, query)}'>${window.ArgSearch.highlight(doc.title, result.terms)}</a>`;

      const meta = document.createElement("p");
      meta.className = "search-meta";
      meta.textContent = `${doc.type} / ${doc.missionId} / ${doc.id}`;

      const snippet = document.createElement("p");
      snippet.className = "search-snippet";
      snippet.innerHTML = window.ArgSearch.highlight(result.snippet, result.terms);

      item.append(title, meta, snippet);
      ui.searchResults.append(item);
    });
  }

  function searchNow(logTerm) {
    const state = window.ArgState.load();
    const query = ui.searchInput.value.trim();
    const missionFilter = ui.missionFilter.value;
    const typeFilter = ui.typeFilter.value;

    if (logTerm && query) {
      window.ArgState.addSearchTerm(query);
    }

    const availableDocs = docs.filter((doc) => {
      const missionId = String(doc.missionId || "").toLowerCase();
      const status = state.missions[missionId];
      return status !== "locked";
    });

    const results = window.ArgSearch.searchDocuments({
      docs: availableDocs,
      query,
      missionFilter,
      typeFilter,
      viewedDocs: state.viewed_docs
    });

    renderResults(results, query);
  }

  function bindEvents() {
    ui.searchButton.addEventListener("click", () => searchNow(true));
    ui.searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        searchNow(true);
      }
    });

    ui.missionFilter.addEventListener("change", () => searchNow(false));
    ui.typeFilter.addEventListener("change", () => searchNow(false));

    ui.dossierButton.addEventListener("click", () => {
      if (typeof ui.dossierModal.showModal === "function") {
        ui.dossierModal.showModal();
      } else {
        ui.dossierModal.setAttribute("open", "true");
      }
    });

    ui.finalButton.addEventListener("click", () => {
      const state = window.ArgState.load();
      if (!window.ArgState.canAccessFinal(state)) {
        ui.keyDetailText.textContent = "FinalはKEY1-3取得後に解放されます。";
        ui.keyDetailText.className = "state-text bad";
        return;
      }
      window.location.href = "final.html";
    });
  }

  function renderAll() {
    const state = window.ArgState.load();
    renderKeys(state);
    renderMissions(state);
    renderDossier(state);
  }

  async function init() {
    docs = await window.ArgDocs.loadDocs();
    renderAll();
    bindEvents();
    searchNow(false);
  }

  init();
})();
