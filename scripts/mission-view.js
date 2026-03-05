(function () {
  if (!window.ArgSecure.requireInvited() || !window.ArgSecure.requireGatePassed()) {
    return;
  }

  const missionId = document.body.dataset.mission;
  const config = window.MISSION_CONFIG[missionId];
  const state = window.ArgState.load();

  if (!config || state.missions[missionId] === "locked") {
    window.location.href = "portal.html";
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const docId = params.get("doc");
  const from = params.get("from") || window.ArgSecure.searchPageFor(missionId);
  const initialQuery = params.get("q") || "";

  const ui = {
    title: document.getElementById("viewTitle"),
    type: document.getElementById("viewType"),
    body: document.getElementById("viewBody"),
    inPageInput: document.getElementById("inPageSearchInput"),
    prevButton: document.getElementById("inPagePrev"),
    nextButton: document.getElementById("inPageNext"),
    hitText: document.getElementById("inPageHitText"),
    related: document.getElementById("relatedList"),
    externalWrap: document.getElementById("externalWrap"),
    externalOpen: document.getElementById("externalOpen"),
    backButton: document.getElementById("backButton"),
    submitButton: document.getElementById("submitButton")
  };

  let currentDoc = null;
  let currentHits = [];
  let currentHitIndex = 0;

  function escapeRegExp(text) {
    return String(text || "").replace(/[.*+?^${}()|[\\]\\]/g, "\\$&");
  }

  function updateHitUi() {
    if (!currentHits.length) {
      ui.hitText.textContent = "0 / 0";
      return;
    }
    ui.hitText.textContent = `${currentHitIndex + 1} / ${currentHits.length}`;
  }

  function focusHit(index) {
    if (!currentHits.length) {
      return;
    }

    currentHitIndex = (index + currentHits.length) % currentHits.length;
    currentHits.forEach((node) => node.classList.remove("active-hit"));
    const target = currentHits[currentHitIndex];
    target.classList.add("active-hit");
    target.scrollIntoView({ block: "center", behavior: "smooth" });
    updateHitUi();
  }

  function renderBody(term) {
    if (!currentDoc) {
      return;
    }

    const source = String(currentDoc.body || "");
    const normalized = String(term || "").trim();

    if (!normalized) {
      ui.body.innerHTML = window.ArgSearch.escapeHtml(source);
      currentHits = [];
      currentHitIndex = 0;
      updateHitUi();
      return;
    }

    const escapedSource = window.ArgSearch.escapeHtml(source);
    const escapedTerm = window.ArgSearch.escapeHtml(normalized);
    const pattern = new RegExp(`(${escapeRegExp(escapedTerm)})`, "gi");
    let hitCount = 0;
    ui.body.innerHTML = escapedSource.replace(pattern, (match) => {
      const html = `<mark class='page-hit' data-hit='${hitCount}'>${match}</mark>`;
      hitCount += 1;
      return html;
    });

    currentHits = Array.from(ui.body.querySelectorAll(".page-hit"));
    currentHitIndex = 0;
    updateHitUi();
    if (currentHits.length) {
      focusHit(0);
    }
  }

  function buildDocHref(id) {
    const p = new URLSearchParams();
    p.set("doc", id);
    p.set("from", from);
    return `${window.ArgSecure.viewPageFor(missionId)}?${p.toString()}`;
  }

  function renderRelated(docs) {
    ui.related.innerHTML = "";

    (currentDoc.relatedIds || []).forEach((id) => {
      const target = docs.find((doc) => doc.id === id);
      if (!target) {
        return;
      }
      if (!window.ArgSearch.isUnlocked(target, window.ArgState.load().viewed_docs)) {
        return;
      }

      const row = document.createElement("li");
      row.innerHTML = `<a href='${buildDocHref(target.id)}'>${window.ArgSearch.escapeHtml(target.title)}</a>`;
      ui.related.append(row);
    });

    if (!ui.related.children.length) {
      const empty = document.createElement("li");
      empty.textContent = "関連資料なし";
      ui.related.append(empty);
    }
  }

  function renderExternal() {
    if (currentDoc.type === "LINK" && currentDoc.externalUrl) {
      ui.externalWrap.hidden = false;
      ui.externalOpen.onclick = () => {
        window.open(currentDoc.externalUrl, "_blank", "noopener");
      };
      return;
    }
    ui.externalWrap.hidden = true;
  }

  function bindEvents() {
    ui.inPageInput.addEventListener("input", () => {
      renderBody(ui.inPageInput.value);
    });

    ui.prevButton.addEventListener("click", () => {
      focusHit(currentHitIndex - 1);
    });

    ui.nextButton.addEventListener("click", () => {
      focusHit(currentHitIndex + 1);
    });

    ui.backButton.addEventListener("click", () => {
      window.location.href = from;
    });

    ui.submitButton.addEventListener("click", () => {
      window.location.href = window.ArgSecure.submitPageFor(missionId);
    });
  }

  window.ArgDocs.loadDocs().then((docs) => {
    const target = docs.find((doc) => doc.id === docId && String(doc.missionId).toLowerCase() === missionId);
    if (!target) {
      window.location.href = window.ArgSecure.searchPageFor(missionId);
      return;
    }

    const latest = window.ArgState.load();
    if (!window.ArgSearch.isUnlocked(target, latest.viewed_docs)) {
      window.location.href = window.ArgSecure.searchPageFor(missionId);
      return;
    }

    currentDoc = target;
    window.ArgState.markDocViewed(target.id);

    ui.title.textContent = target.title;
    ui.type.textContent = `${target.type} / ${target.id}`;

    ui.inPageInput.value = initialQuery;
    renderBody(initialQuery);
    renderRelated(docs);
    renderExternal();
    bindEvents();
  });
})();
