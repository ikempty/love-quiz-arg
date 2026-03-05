(function () {
  if (!window.ArgSecure.requireInvited() || !window.ArgSecure.requireGatePassed()) {
    return;
  }

  const missionId = document.body.dataset.mission;
  const config = window.MISSION_CONFIG[missionId];
  const state = window.ArgState.load();

  if (!config) {
    window.location.href = "portal.html";
    return;
  }

  if (state.missions[missionId] === "locked") {
    window.location.href = "portal.html";
    return;
  }

  document.getElementById("missionTitle").textContent = `${config.title} Brief`;
  document.getElementById("briefHeadline").textContent = config.briefTitle;
  document.getElementById("briefBody").textContent = config.briefCopy;

  document.getElementById("startMissionButton").addEventListener("click", () => {
    window.location.href = window.ArgSecure.searchPageFor(missionId);
  });

  document.getElementById("backPortalButton").addEventListener("click", () => {
    window.location.href = "portal.html";
  });
})();
