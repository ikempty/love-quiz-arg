(function () {
  const EXPECTED = "956";
  let flowLocked = false;

  function setViewportUnit() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty("--app-vh", `${vh}px`);
  }

  const input = document.getElementById("gateInput");
  const submit = document.getElementById("gateSubmit");
  const back = document.getElementById("gateBack");
  const message = document.getElementById("gateMessage");
  const verifyBlock = document.getElementById("gateVerifyBlock");
  const verifyLabel = document.getElementById("gateVerifyLabel");
  const verifyMeter = document.getElementById("gateVerifyMeter");
  const confirmDialog = document.getElementById("gateConfirmDialog");
  const confirmProceed = document.getElementById("gateConfirmProceed");
  const confirmCancel = document.getElementById("gateConfirmCancel");

  const state = window.ArgState.load();
  if (!state.invited) {
    window.location.href = "index.html";
    return;
  }

  function setControlsEnabled(enabled) {
    input.disabled = !enabled;
    submit.disabled = !enabled;
    back.disabled = !enabled;
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function openConfirmDialog() {
    if (!confirmDialog) {
      return;
    }
    if (typeof confirmDialog.showModal === "function") {
      confirmDialog.showModal();
    } else {
      confirmDialog.setAttribute("open", "true");
    }
  }

  function closeConfirmDialog() {
    if (!confirmDialog) {
      return;
    }
    if (typeof confirmDialog.close === "function") {
      confirmDialog.close();
    } else {
      confirmDialog.removeAttribute("open");
    }
  }

  async function runVerification() {
    verifyBlock.hidden = false;
    verifyLabel.textContent = "照合中...";
    verifyLabel.classList.remove("done");
    verifyMeter.style.width = "0%";

    let progress = 0;
    while (progress < 100) {
      await wait(90);
      progress = Math.min(100, progress + 8 + Math.floor(Math.random() * 10));
      verifyMeter.style.width = `${progress}%`;
    }

    verifyLabel.textContent = "照合完了";
    verifyLabel.classList.add("done");
  }

  async function handleSubmit() {
    if (flowLocked) {
      return;
    }

    const value = String(input.value || "").trim().toUpperCase();
    if (value === EXPECTED) {
      flowLocked = true;
      message.textContent = "照合シーケンスを開始";
      message.className = "state-text";
      setControlsEnabled(false);

      await runVerification();
      await wait(220);

      message.textContent = "最終確認待機";
      message.className = "state-text";
      openConfirmDialog();
      return;
    }

    window.ArgState.incrementActivity("wrongGateCount", 1);
    message.textContent = "REJECTED: INVALID KEYWORD";
    message.className = "state-text bad";
    input.focus();
    input.select();
  }

  function resetAfterCancel() {
    flowLocked = false;
    verifyBlock.hidden = true;
    verifyLabel.textContent = "照合中...";
    verifyLabel.classList.remove("done");
    verifyMeter.style.width = "0%";
    message.textContent = "待機中";
    message.className = "state-text";
    setControlsEnabled(true);
    input.focus();
    input.select();
  }

  submit.addEventListener("click", () => {
    void handleSubmit();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      void handleSubmit();
    }
  });

  if (confirmProceed) {
    confirmProceed.addEventListener("click", () => {
      if (!flowLocked) {
        return;
      }
      closeConfirmDialog();
      window.ArgState.setGatePassed(true);
      message.textContent = "照合完了";
      message.className = "state-text good";
      window.location.href = "portal.html";
    });
  }

  if (confirmCancel) {
    confirmCancel.addEventListener("click", () => {
      closeConfirmDialog();
      resetAfterCancel();
    });
  }

  back.addEventListener("click", () => {
    window.location.href = "index.html";
  });

  window.addEventListener("resize", setViewportUnit, { passive: true });
  setViewportUnit();
})();
