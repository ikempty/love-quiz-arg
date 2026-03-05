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

  const ui = {
    title: document.getElementById("searchTitle"),
    input: document.getElementById("searchInput"),
    button: document.getElementById("searchButton"),
    typeFilter: document.getElementById("typeFilter"),
    results: document.getElementById("searchResults"),
    submitButton: document.getElementById("toSubmitButton"),
    backButton: document.getElementById("toPortalButton")
  };

  let docs = [];

  ui.title.textContent = `${config.title} Search`;

  function buildLink(doc, query) {
    const params = new URLSearchParams();
    params.set("doc", doc.id);
    params.set("from", window.ArgSecure.searchPageFor(missionId));
    if (query) {
      params.set("q", query);
    }
    return `${window.ArgSecure.viewPageFor(missionId)}?${params.toString()}`;
  }

  function renderResults(results, query) {
    ui.results.innerHTML = "";

    if (!results.length) {
      const row = document.createElement("li");
      row.className = "search-item";
      row.innerHTML = "<p class='search-snippet'>該当資料なし</p>";
      ui.results.append(row);
      return;
    }

    results.forEach((result) => {
      const item = document.createElement("li");
      item.className = "search-item";

      const title = document.createElement("h4");
      title.innerHTML = `<a href='${buildLink(result.doc, query)}'>${window.ArgSearch.highlight(result.doc.title, result.terms)}</a>`;

      const meta = document.createElement("p");
      meta.className = "search-meta";
      meta.textContent = `${result.doc.type} / ${result.doc.id}`;

      const body = document.createElement("p");
      body.className = "search-snippet";
      body.innerHTML = window.ArgSearch.highlight(result.snippet, result.terms);

      item.append(title, meta, body);
      ui.results.append(item);
    });
  }

  function runSearch(logTerm) {
    const current = window.ArgState.load();
    const query = ui.input.value.trim();
    const typeFilter = ui.typeFilter.value;

    if (logTerm && query) {
      window.ArgState.addSearchTerm(query);
    }

    const missionDocs = docs.filter((doc) => String(doc.missionId).toLowerCase() === missionId);

    const results = window.ArgSearch.searchDocuments({
      docs: missionDocs,
      query,
      missionFilter: "all",
      typeFilter,
      viewedDocs: current.viewed_docs
    });

    renderResults(results, query);
  }

  ui.button.addEventListener("click", () => runSearch(true));
  ui.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runSearch(true);
    }
  });

  ui.typeFilter.addEventListener("change", () => runSearch(false));

  ui.submitButton.addEventListener("click", () => {
    window.location.href = window.ArgSecure.submitPageFor(missionId);
  });

  ui.backButton.addEventListener("click", () => {
    window.location.href = "portal.html";
  });

  window.ArgDocs.loadDocs().then((loaded) => {
    docs = loaded;
    runSearch(false);
  });
})();
