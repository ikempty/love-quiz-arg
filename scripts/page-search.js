(function () {
  if (!window.ArgState || !window.M1_FLOW) {
    return;
  }

  const input = document.getElementById("globalSearchInput");
  const button = document.getElementById("globalSearchButton");
  const stateText = document.getElementById("globalSearchState");

  if (!input || !button) {
    return;
  }

  let stateTimer = null;

  function normalizeKeyword(value) {
    let text = String(value || "");
    try {
      text = text.normalize("NFKC");
    } catch (_error) {
      // ignore
    }
    return text.trim().replace(/\s+/g, " ").toLowerCase();
  }

  function normalizeRaw(value) {
    let text = String(value || "");
    try {
      text = text.normalize("NFKC");
    } catch (_error) {
      // ignore
    }
    return text.trim().replace(/\s+/g, " ");
  }

  const sideLookup = Object.entries(window.M1_FLOW.side || {}).reduce((acc, [keyword, pageId]) => {
    acc[normalizeKeyword(keyword)] = pageId;
    return acc;
  }, {});

  function setInlineState(text) {
    if (!stateText) {
      return;
    }
    stateText.hidden = false;
    stateText.textContent = text;
    clearTimeout(stateTimer);
    stateTimer = setTimeout(() => {
      stateText.hidden = true;
    }, 1200);
  }

  function pushSearchLog(raw) {
    const normalized = normalizeRaw(raw);
    window.ArgState.update((state) => {
      state.activity_log.searchCount = Number(state.activity_log.searchCount || 0) + 1;
      if (normalized) {
        state.last_search_terms.unshift(normalized);
        state.last_search_terms = state.last_search_terms.slice(0, 20);
      }
    });
  }

  function openPage(pageId) {
    window.location.href = `record.html?page=${encodeURIComponent(pageId)}`;
  }

  function findUnlockedAdvance(normalizedKeyword, currentStep) {
    return (window.M1_FLOW.advance || []).find((item, index) => {
      return index < currentStep && normalizeKeyword(item.keyword) === normalizedKeyword;
    });
  }

  function runSearch() {
    const raw = input.value;
    const normalized = normalizeKeyword(raw);
    if (!normalized) {
      setInlineState("入力してください");
      return;
    }

    pushSearchLog(raw);

    const state = window.ArgState.load();
    const step = Number(state.currentStep || 0);
    const expected = window.M1_FLOW.advance[step];
    const expectedWord = expected ? normalizeKeyword(expected.keyword) : "";

    if (expected && normalized === expectedWord) {
      window.ArgState.update((next) => {
        next.currentStep = step + 1;
      });
      openPage(expected.pageId);
      return;
    }

    const unlocked = findUnlockedAdvance(normalized, step);
    if (unlocked) {
      openPage(unlocked.pageId);
      return;
    }

    const sidePageId = sideLookup[normalized];
    if (sidePageId) {
      openPage(sidePageId);
      return;
    }

    window.ArgState.incrementActivity("wrongSearchCount", 1);
    setInlineState("無効");
  }

  button.addEventListener("click", runSearch);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runSearch();
    }
  });
})();
