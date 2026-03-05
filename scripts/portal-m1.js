(function () {
  if (!window.ArgSecure || !window.ArgState || !window.M1_FLOW) {
    return;
  }

  if (!window.ArgSecure.requireInvited() || !window.ArgSecure.requireGatePassed()) {
    return;
  }

  const ui = {
    input: document.getElementById("locationInput"),
    submitButton: document.getElementById("submitLocationButton"),
    submitState: document.getElementById("submitStateText"),
    searchInput: document.getElementById("globalSearchInput"),
    searchButton: document.getElementById("globalSearchButton"),
    topLink: document.getElementById("portalTopLink")
  };

  if (!ui.input || !ui.submitButton) {
    return;
  }

  const FLOW = {
    darkenMs: 1900,
    postDarkPauseMs: 1500,
    typeMinMs: 140,
    typeMaxMs: 200,
    acceptStartDelayMs: 1300,
    acceptTypeMinMs: 92,
    acceptTypeMaxMs: 132,
    acceptFinalLinePauseMs: 1350,
    choiceDelayMs: 350,
    submittedDelayMs: 600
  };

  const FINAL_PROMPT = [
    "同時刻に、家族と恋人が別々の場所で命の危機にある。",
    "あなたが救えるのは一方だけだ。"
  ].join("\n");

  const FINAL_ACCEPT_BODY_LINES = [
    "",
    "選抜は完了した。あなたの参加を要請する。",
    "以後、あなたの判断は記録として残る。撤回はできない。",
    "",
    "取り扱うのは、世間に出せず、影響が大きく、至急の対処が必要な案件。",
    "拡散の前に隔離し、証跡を保全し、連鎖を止める。",
    "",
    "あなたを見たのは正答ではない。",
    "判断の速度、調査力、そして覚悟だ。",
    "",
    "公安部 特務対処室　　　通称 Lavender"
  ];

  const runtime = {
    timers: [],
    darkCompleteAt: 0,
    hasSelected: false,
    overlay: null
  };

  function wait(ms) {
    return new Promise((resolve) => {
      const id = window.setTimeout(resolve, ms);
      runtime.timers.push(id);
    });
  }

  function clearTimers() {
    runtime.timers.forEach((id) => window.clearTimeout(id));
    runtime.timers = [];
  }

  function normalizeLocation(value) {
    let text = String(value || "");
    try {
      text = text.normalize("NFKC");
    } catch (_error) {
      // ignore
    }

    return text
      .replace(/[－―ー‐‑‒–—]/g, "-")
      .trim()
      .replace(/\s+/g, " ");
  }

  function setMessage(text, type) {
    if (!ui.submitState) {
      return;
    }
    ui.submitState.textContent = text;
    ui.submitState.className = `state-text${type ? ` ${type}` : ""}`;
  }

  function setSubmitLocked(locked) {
    ui.input.disabled = Boolean(locked);
    ui.submitButton.disabled = Boolean(locked);
  }

  function setSearchEnabled(enabled) {
    const on = Boolean(enabled);
    if (ui.searchInput) {
      ui.searchInput.disabled = !on;
    }
    if (ui.searchButton) {
      ui.searchButton.disabled = !on;
    }
    document.body.classList.toggle("is-page-search-disabled", !on);
  }

  function setTopLinkVisible(visible) {
    if (!ui.topLink) {
      return;
    }
    ui.topLink.hidden = !visible;
  }

  function randomTypeDelay(min = FLOW.typeMinMs, max = FLOW.typeMaxMs) {
    const lower = Number(min) || FLOW.typeMinMs;
    const upper = Number(max) || FLOW.typeMaxMs;
    const span = Math.max(0, upper - lower);
    return lower + Math.floor(Math.random() * (span + 1));
  }

  function buildOverlay() {
    if (runtime.overlay) {
      return runtime.overlay;
    }

    const root = document.createElement("div");
    root.className = "final-assessment-overlay";
    root.hidden = true;
    root.innerHTML = `
      <div class="final-assessment-scene">
        <section class="final-assessment-block is-prompt" data-stage="prompt">
          <h2 class="final-assessment-heading chromatic chromatic-body final-assessment-noise" data-text="FINAL ASSESSMENT" data-final-heading hidden>FINAL ASSESSMENT</h2>
          <pre class="final-assessment-prompt final-assessment-noise" data-final-prompt></pre>
          <div class="final-assessment-choice" data-final-choice hidden>
            <div class="final-assessment-choice-buttons">
              <button type="button" class="final-choice-btn" data-choice="A">A：家族を救う</button>
              <button type="button" class="final-choice-btn" data-choice="B">B：恋人を救う</button>
            </div>
            <p class="final-assessment-choice-note">選択は記録され、変更できない</p>
          </div>
          <p class="final-assessment-submitted" data-final-submitted hidden>SUBMITTED</p>
        </section>

        <section class="final-assessment-block is-accept" data-stage="accept" hidden>
          <pre class="final-assessment-copy final-assessment-noise" data-final-accept-copy></pre>
          <div class="final-assessment-actions" data-final-enter-wrap hidden>
            <button type="button" class="final-scene-btn" data-final-enter>[ENTER]</button>
          </div>
        </section>
      </div>
    `;

    document.body.appendChild(root);
    runtime.overlay = {
      root,
      prompt: root.querySelector("[data-final-prompt]"),
      heading: root.querySelector("[data-final-heading]"),
      choiceWrap: root.querySelector("[data-final-choice]"),
      submitted: root.querySelector("[data-final-submitted]"),
      promptStage: root.querySelector('[data-stage="prompt"]'),
      acceptStage: root.querySelector('[data-stage="accept"]'),
      acceptCopy: root.querySelector("[data-final-accept-copy]"),
      choiceButtons: Array.from(root.querySelectorAll("[data-choice]")),
      enterWrap: root.querySelector("[data-final-enter-wrap]"),
      enterButton: root.querySelector("[data-final-enter]")
    };

    runtime.overlay.choiceButtons.forEach((button) => {
      button.addEventListener("click", () => {
        void onDecision(button.getAttribute("data-choice") || "");
      });
    });

    runtime.overlay.enterButton.addEventListener("click", () => {
      finishFinalSequence();
    });

    return runtime.overlay;
  }

  function resetOverlay() {
    const overlay = buildOverlay();
    runtime.hasSelected = false;
    overlay.root.hidden = false;
    overlay.root.classList.remove("is-visible");
    overlay.prompt.textContent = "";
    overlay.heading.hidden = true;
    overlay.choiceWrap.hidden = true;
    overlay.submitted.hidden = true;
    overlay.promptStage.hidden = true;
    overlay.acceptStage.hidden = true;
    overlay.acceptCopy.textContent = "";
    overlay.enterWrap.hidden = true;
    overlay.choiceButtons.forEach((button) => {
      button.disabled = false;
    });
  }

  async function typePromptText() {
    const overlay = buildOverlay();
    overlay.prompt.textContent = "";

    for (let i = 0; i < FINAL_PROMPT.length; i += 1) {
      overlay.prompt.textContent += FINAL_PROMPT.charAt(i);
      // eslint-disable-next-line no-await-in-loop
      await wait(randomTypeDelay());
    }
  }

  async function typeAcceptText() {
    const overlay = buildOverlay();
    const introText = FINAL_ACCEPT_BODY_LINES.slice(0, -1).join("\n");
    const finalLine = FINAL_ACCEPT_BODY_LINES.at(-1) || "";

    overlay.acceptCopy.textContent = "";

    for (let i = 0; i < introText.length; i += 1) {
      overlay.acceptCopy.textContent += introText.charAt(i);
      // eslint-disable-next-line no-await-in-loop
      await wait(randomTypeDelay(FLOW.acceptTypeMinMs, FLOW.acceptTypeMaxMs));
    }

    await wait(FLOW.acceptFinalLinePauseMs);
    overlay.acceptCopy.textContent += "\n\n";

    for (let i = 0; i < finalLine.length; i += 1) {
      overlay.acceptCopy.textContent += finalLine.charAt(i);
      // eslint-disable-next-line no-await-in-loop
      await wait(randomTypeDelay(FLOW.acceptTypeMinMs, FLOW.acceptTypeMaxMs));
    }
  }

  async function startFinalSequence() {
    clearTimers();
    resetOverlay();
    document.body.classList.add("is-final-assessment-open");

    const overlay = buildOverlay();
    await wait(20);
    overlay.root.classList.add("is-visible");

    await wait(FLOW.darkenMs);
    runtime.darkCompleteAt = window.performance && typeof window.performance.now === "function"
      ? window.performance.now()
      : Date.now();

    await wait(FLOW.postDarkPauseMs);
    overlay.promptStage.hidden = false;
    overlay.heading.hidden = false;
    await typePromptText();
    await wait(FLOW.choiceDelayMs);

    overlay.choiceWrap.hidden = false;
  }

  function persistDecision(choice) {
    const nowIso = new Date().toISOString();
    const nowPerf = window.performance && typeof window.performance.now === "function"
      ? window.performance.now()
      : Date.now();
    const latency = Math.max(0, Math.round(nowPerf - runtime.darkCompleteAt));

    window.ArgState.update((state) => {
      state.decisionChoice = choice;
      state.decisionTimestamp = nowIso;
      state.decisionLatency = latency;
    });
  }

  async function onDecision(choice) {
    if (!choice || runtime.hasSelected) {
      return;
    }

    runtime.hasSelected = true;
    const overlay = buildOverlay();
    overlay.choiceButtons.forEach((button) => {
      button.disabled = true;
    });

    persistDecision(choice);

    await wait(150);
    overlay.submitted.hidden = false;
    await wait(FLOW.submittedDelayMs);

    overlay.promptStage.hidden = true;
    overlay.acceptStage.hidden = false;
    await wait(FLOW.acceptStartDelayMs);
    await typeAcceptText();
    overlay.enterWrap.hidden = false;
  }

  function markFinalAccepted() {
    window.ArgState.update((state) => {
      state.finalAccepted = true;
      state.isSolvedAddress = true;
      if (!state.keys || typeof state.keys !== "object") {
        state.keys = {};
      }
      state.keys.key1 = window.M1_FLOW.key1Value;

      state.mission1Status = "done";
      if (!state.missions || typeof state.missions !== "object") {
        state.missions = {};
      }
      state.missions.m1 = "done";

      const maxStep = Array.isArray(window.M1_FLOW.advance) ? window.M1_FLOW.advance.length : 0;
      if (Number(state.currentStep || 0) < maxStep) {
        state.currentStep = maxStep;
      }
    });
  }

  function finishFinalSequence() {
    clearTimers();
    markFinalAccepted();

    const overlay = buildOverlay();
    overlay.root.classList.remove("is-visible");
    window.setTimeout(() => {
      overlay.root.hidden = true;
      window.location.href = "index.html";
    }, 240);

    document.body.classList.remove("is-final-assessment-open");
  }

  function handleSolvedAddress() {
    window.ArgState.update((state) => {
      state.isSolvedAddress = true;
    });

    setSubmitLocked(true);
    setSearchEnabled(false);
    setTopLinkVisible(false);
    setMessage("記録照合済み", "good");
    void startFinalSequence();
  }

  function handleSubmit() {
    const value = normalizeLocation(ui.input.value);
    if (!value) {
      setMessage("無効", "bad");
      window.ArgState.incrementActivity("wrongSubmitCount", 1);
      return;
    }

    const answer = normalizeLocation(window.M1_FLOW.answer);
    if (value !== answer) {
      setMessage("無効", "bad");
      window.ArgState.incrementActivity("wrongSubmitCount", 1);
      return;
    }

    handleSolvedAddress();
  }

  function syncFromState() {
    const state = window.ArgState.load();

    if (state.finalAccepted) {
      setSubmitLocked(true);
      setSearchEnabled(true);
      setTopLinkVisible(true);
      setMessage("採用記録済み", "good");
      ui.input.value = window.M1_FLOW.answer;
      return;
    }

    if (state.isSolvedAddress) {
      setSubmitLocked(true);
      setSearchEnabled(false);
      setTopLinkVisible(false);
      setMessage("選抜再開中", "");
      void startFinalSequence();
      return;
    }

    setSubmitLocked(false);
    setSearchEnabled(true);
    setTopLinkVisible(false);
  }

  ui.submitButton.addEventListener("click", handleSubmit);
  ui.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
    }
  });

  syncFromState();
})();
