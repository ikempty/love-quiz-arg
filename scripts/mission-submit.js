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
    title: document.getElementById("submitTitle"),
    label: document.getElementById("submitLabel"),
    input: document.getElementById("submitInput"),
    button: document.getElementById("submitButton"),
    message: document.getElementById("submitMessage"),
    toPortal: document.getElementById("toPortalButton"),
    toSearch: document.getElementById("toSearchButton")
  };

  ui.title.textContent = `${config.title} Submit`;
  ui.label.textContent = config.submitLabel;

  function handleSubmit() {
    const value = String(ui.input.value || "").trim();
    if (!value) {
      ui.message.textContent = "入力してください。";
      ui.message.className = "state-text bad";
      return;
    }

    if (value.toUpperCase() !== config.expectedCode.toUpperCase()) {
      window.ArgState.incrementActivity("wrongSubmitCount", 1);
      ui.message.textContent = "不一致。提出は記録されました。";
      ui.message.className = "state-text bad";
      return;
    }

    window.ArgState.missionDone(missionId, config.keyValue);

    const updated = window.ArgState.load();
    ui.message.textContent = `受理: ${config.keyValue} / DOSSIER ${updated.dossier_percent}%`;
    ui.message.className = "state-text good";
  }

  ui.button.addEventListener("click", handleSubmit);
  ui.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
    }
  });

  ui.toPortal.addEventListener("click", () => {
    window.location.href = "portal.html";
  });

  ui.toSearch.addEventListener("click", () => {
    window.location.href = window.ArgSecure.searchPageFor(missionId);
  });
})();
