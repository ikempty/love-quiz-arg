(function () {
  function setViewportUnit() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty("--app-vh", `${vh}px`);
  }

  const proceedButton = document.getElementById("proceedButton");
  const backButton = document.getElementById("backButton");
  const state = window.ArgState.load();

  if (!state.invited) {
    window.location.href = "index.html";
    return;
  }

  proceedButton.addEventListener("click", () => {
    window.location.href = "gate.html";
  });

  if (backButton) {
    backButton.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  window.addEventListener("resize", setViewportUnit, { passive: true });
  setViewportUnit();
})();
