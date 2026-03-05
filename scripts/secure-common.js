(function () {
  function setViewportUnit() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty("--app-vh", `${vh}px`);
  }

  function missionCodeToId(missionCode) {
    return String(missionCode || "").trim().toLowerCase();
  }

  function missionPrefix(missionId) {
    return missionId.replace("m", "M");
  }

  function searchPageFor(missionId) {
    return `mission${missionId.replace("m", "")}_search.html`;
  }

  function viewPageFor(missionId) {
    return `mission${missionId.replace("m", "")}_view.html`;
  }

  function briefPageFor(missionId) {
    return `mission${missionId.replace("m", "")}_brief.html`;
  }

  function submitPageFor(missionId) {
    return `mission${missionId.replace("m", "")}_submit.html`;
  }

  function requireInvited() {
    const state = window.ArgState.load();
    if (!state.invited) {
      window.location.href = "index.html";
      return false;
    }
    return true;
  }

  function requireGatePassed() {
    const state = window.ArgState.load();
    if (!state.gate_passed) {
      window.location.href = "gate.html";
      return false;
    }
    return true;
  }

  window.addEventListener("resize", setViewportUnit, { passive: true });
  setViewportUnit();

  window.ArgSecure = {
    missionCodeToId,
    missionPrefix,
    searchPageFor,
    viewPageFor,
    briefPageFor,
    submitPageFor,
    requireInvited,
    requireGatePassed,
    setViewportUnit
  };
})();
