(function () {
  const STORAGE_KEY = "arg_mock_state_v1";

  const DEFAULT_STATE = {
    invited: false,
    gate_passed: false,
    isSolvedAddress: false,
    finalAccepted: false,
    decisionChoice: null,
    decisionTimestamp: null,
    decisionLatency: null,
    currentStep: 0,
    mission1Status: "open",
    dossier_percent: 12,
    missions: {
      m1: "open",
      m2: "locked",
      m3: "locked"
    },
    keys: {
      key1: null,
      key2: null,
      key3: null
    },
    viewed_docs: [],
    activity_log: {
      searchCount: 0,
      viewCount: 0,
      wrongSearchCount: 0,
      wrongGateCount: 0,
      wrongSubmitCount: 0,
      quizAttempts: 0,
      quizCorrect: 0
    },
    last_search_terms: []
  };

  const MISSION_DONE_CONFIG = {
    m1: {
      keyField: "key1",
      unlockMission: "m2",
      dossier: 38
    },
    m2: {
      keyField: "key2",
      unlockMission: "m3",
      dossier: 67
    },
    m3: {
      keyField: "key3",
      unlockMission: null,
      dossier: 92
    }
  };

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function parseState(raw) {
    if (!raw) {
      return deepClone(DEFAULT_STATE);
    }

    try {
      const parsed = JSON.parse(raw);
      const merged = deepClone(DEFAULT_STATE);

      Object.assign(merged, parsed || {});
      merged.missions = Object.assign({}, DEFAULT_STATE.missions, parsed.missions || {});
      merged.keys = Object.assign({}, DEFAULT_STATE.keys, parsed.keys || {});
      merged.activity_log = Object.assign({}, DEFAULT_STATE.activity_log, parsed.activity_log || {});

      if (!Array.isArray(merged.viewed_docs)) {
        merged.viewed_docs = [];
      }
      if (!Array.isArray(merged.last_search_terms)) {
        merged.last_search_terms = [];
      }

      return merged;
    } catch (_error) {
      return deepClone(DEFAULT_STATE);
    }
  }

  function load() {
    return parseState(window.localStorage.getItem(STORAGE_KEY));
  }

  function save(state) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function update(mutator) {
    const state = load();
    mutator(state);
    save(state);
    return state;
  }

  function reset() {
    const fresh = deepClone(DEFAULT_STATE);
    save(fresh);
    return fresh;
  }

  function setInvited(value) {
    return update((state) => {
      state.invited = Boolean(value);
    });
  }

  function setGatePassed(value) {
    return update((state) => {
      state.gate_passed = Boolean(value);
    });
  }

  function incrementActivity(field, amount = 1) {
    return update((state) => {
      const base = Number(state.activity_log[field] || 0);
      state.activity_log[field] = base + amount;
    });
  }

  function addSearchTerm(term) {
    const normalized = String(term || "").trim();
    if (!normalized) {
      return load();
    }

    return update((state) => {
      state.last_search_terms.unshift(normalized);
      state.last_search_terms = state.last_search_terms.slice(0, 20);
      state.activity_log.searchCount += 1;
    });
  }

  function markDocViewed(docId) {
    const normalized = String(docId || "").trim();
    if (!normalized) {
      return load();
    }

    return update((state) => {
      if (!state.viewed_docs.includes(normalized)) {
        state.viewed_docs.push(normalized);
      }
      state.activity_log.viewCount += 1;
    });
  }

  function missionDone(missionId, keyValue) {
    const config = MISSION_DONE_CONFIG[missionId];
    if (!config) {
      return load();
    }

    return update((state) => {
      state.missions[missionId] = "done";
      if (config.unlockMission && state.missions[config.unlockMission] === "locked") {
        state.missions[config.unlockMission] = "open";
      }
      state.keys[config.keyField] = keyValue;
      state.dossier_percent = Math.max(state.dossier_percent, config.dossier);
    });
  }

  function canAccessFinal(state) {
    const snapshot = state || load();
    return Boolean(snapshot.keys.key1 && snapshot.keys.key2 && snapshot.keys.key3);
  }

  window.ArgState = {
    STORAGE_KEY,
    DEFAULT_STATE,
    load,
    save,
    update,
    reset,
    setInvited,
    setGatePassed,
    incrementActivity,
    addSearchTerm,
    markDocViewed,
    missionDone,
    canAccessFinal
  };
})();
