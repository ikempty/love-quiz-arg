const gameData = window.GameData || {};
const { GAME_CONFIG, OPPONENTS, OPPONENT_NAMES, NOTICE_COPY, pickQuestionSet } = gameData;

if (
  !GAME_CONFIG ||
  !Array.isArray(OPPONENTS) ||
  !Array.isArray(OPPONENT_NAMES) ||
  typeof pickQuestionSet !== "function"
) {
  throw new Error("GameDataの読み込みに失敗しました。index.htmlのscript順序を確認してください。");
}

const ui = {
  matchingScreen: document.getElementById("matchingScreen"),
  battleScreen: document.getElementById("battleScreen"),
  matchingStatus: document.getElementById("matchingStatus"),
  matchingTitle: document.getElementById("matchingTitle"),
  matchingStep: document.getElementById("matchingStep"),
  startMatchButton: document.getElementById("startMatchButton"),
  matchingProgress: document.getElementById("matchingProgress"),
  opponentReveal: document.getElementById("opponentReveal"),
  matchName: document.getElementById("matchName"),
  beginBattleButton: document.getElementById("beginBattleButton"),
  playerScore: document.getElementById("playerScore"),
  enemyScore: document.getElementById("enemyScore"),
  roundLabel: document.getElementById("roundLabel"),
  roundTimer: document.getElementById("roundTimer"),
  enemyName: document.getElementById("enemyName"),
  questionText: document.getElementById("questionText"),
  battleSignal: document.getElementById("battleSignal"),
  eventLine: document.getElementById("eventLine"),
  buzzButton: document.getElementById("buzzButton"),
  choiceGrid: document.getElementById("choiceGrid"),
  turnBadge: document.getElementById("turnBadge"),
  playerCol: document.getElementById("playerCol"),
  enemyCol: document.getElementById("enemyCol"),
  roundOverlay: document.getElementById("roundOverlay"),
  overlayTitle: document.getElementById("overlayTitle"),
  overlayDetail: document.getElementById("overlayDetail"),
  nextRoundButton: document.getElementById("nextRoundButton"),
  noticeBell: document.getElementById("noticeBell"),
  noticeBanner: document.getElementById("noticeBanner"),
  noticeOpen: document.getElementById("noticeOpen"),
  noticeModal: document.getElementById("noticeModal"),
  noticeProceed: document.getElementById("noticeProceed")
};

const state = {
  opponent: null,
  roundIndex: 0,
  playerScore: 0,
  enemyScore: 0,
  playerCorrect: 0,
  enemyCorrect: 0,
  currentQuestion: null,
  currentEnemyAction: null,
  buzzerOwner: null,
  roundResolved: false,
  roundTimeLeft: GAME_CONFIG.defaultRoundTimeSec,
  readIntervalId: null,
  roundClockId: null,
  roundTimers: [],
  overlayAction: null,
  noticeUnlocked: false,
  noticeTriggered: false,
  matchIntervals: [],
  questionSet: [],
  matchStarted: false,
  battleStarted: false,
  signalResetId: null
};

const MATCH_STEPS = ["対戦相手を検索中...", "候補を照合中...", "マッチング最終確認..."];

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomInt(min, max) {
  const safeMin = Math.ceil(min);
  const safeMax = Math.floor(max);
  return Math.floor(Math.random() * (safeMax - safeMin + 1)) + safeMin;
}

function setViewportUnit() {
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty("--app-vh", `${vh}px`);
}

function trackRoundTimeout(callback, delayMs) {
  const id = window.setTimeout(callback, delayMs);
  state.roundTimers.push(id);
  return id;
}

function clearRoundRuntime() {
  if (state.readIntervalId) {
    window.clearInterval(state.readIntervalId);
    state.readIntervalId = null;
  }
  if (state.roundClockId) {
    window.clearInterval(state.roundClockId);
    state.roundClockId = null;
  }
  state.roundTimers.forEach((id) => window.clearTimeout(id));
  state.roundTimers = [];
  if (state.signalResetId) {
    window.clearTimeout(state.signalResetId);
    state.signalResetId = null;
  }
}

function clearMatchRuntime() {
  state.matchIntervals.forEach((id) => {
    window.clearInterval(id);
    window.clearTimeout(id);
  });
  state.matchIntervals = [];
}

function resetNoticeUi() {
  ui.noticeBell.hidden = true;
  ui.noticeBell.classList.remove("ring");
  ui.noticeBanner.hidden = true;
  ui.noticeBanner.classList.remove("show");
}

function returnToTopAfterMatch() {
  clearRoundRuntime();
  clearMatchRuntime();
  hideOverlay();

  state.roundIndex = 0;
  state.playerScore = 0;
  state.enemyScore = 0;
  state.playerCorrect = 0;
  state.enemyCorrect = 0;
  state.currentQuestion = null;
  state.currentEnemyAction = null;
  state.buzzerOwner = null;
  state.roundResolved = false;
  state.questionSet = [];

  document.body.dataset.screen = "match";
  ui.battleScreen.hidden = true;
  ui.matchingScreen.hidden = false;

  setupMatchingStart();
  renderScore();
  resetNoticeUi();
  state.noticeTriggered = false;

  if (state.noticeUnlocked) {
    triggerNotice();
  }
}

function setTurn(owner) {
  ui.playerCol.classList.toggle("active-turn", owner === "player");
  ui.enemyCol.classList.toggle("active-turn", owner === "enemy");
  if (owner === "player") {
    ui.turnBadge.textContent = "あなた回答権";
  } else if (owner === "enemy") {
    ui.turnBadge.textContent = "相手回答権";
  } else {
    ui.turnBadge.textContent = "待機";
  }
}

function setEventLine(message, status = "") {
  ui.eventLine.textContent = message;
  ui.eventLine.classList.remove("is-correct", "is-wrong", "is-alert", "is-mark-correct", "is-mark-wrong");
  if (status) {
    ui.eventLine.classList.add(`is-${status}`);
  }
  const normalized = (message || "").trim();
  if (normalized.startsWith("○")) {
    ui.eventLine.classList.add("is-mark-correct");
  } else if (normalized.startsWith("×")) {
    ui.eventLine.classList.add("is-mark-wrong");
  }
}

function setBattleSignal(message, kind = "neutral", autoResetMs = 0) {
  if (!ui.battleSignal) {
    return;
  }

  if (state.signalResetId) {
    window.clearTimeout(state.signalResetId);
    state.signalResetId = null;
  }

  ui.battleSignal.textContent = message;
  ui.battleSignal.className = `battle-signal ${kind}`;

  if (autoResetMs > 0) {
    state.signalResetId = window.setTimeout(() => {
      ui.battleSignal.textContent = "次の動きを待機中";
      ui.battleSignal.className = "battle-signal neutral";
      state.signalResetId = null;
    }, autoResetMs);
  }
}

function markChoiceResult(selectedIndex, correctIndex) {
  ui.choiceGrid.querySelectorAll(".choice-btn").forEach((node) => {
    const index = Number(node.dataset.index);
    node.classList.remove("is-correct", "is-wrong");
    if (index === correctIndex) {
      node.classList.add("is-correct");
      return;
    }
    if (index === selectedIndex) {
      node.classList.add("is-wrong");
    }
  });
}

function renderScore() {
  ui.playerScore.textContent = String(state.playerScore);
  ui.enemyScore.textContent = String(state.enemyScore);
}

function renderChoices(question, enabled) {
  ui.choiceGrid.innerHTML = "";
  question.choices.forEach((choice, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.textContent = `${index + 1}. ${choice}`;
    btn.dataset.index = String(index);
    btn.disabled = !enabled;
    btn.addEventListener("click", onChoiceSelect);
    ui.choiceGrid.append(btn);
  });
}

function setChoicesEnabled(enabled) {
  ui.choiceGrid.querySelectorAll(".choice-btn").forEach((node) => {
    node.disabled = !enabled;
  });
}

function disableAllActions() {
  ui.buzzButton.disabled = true;
  setChoicesEnabled(false);
}

function updateRoundTimer() {
  const secondsLeft = Math.max(0, Math.ceil(state.roundTimeLeft));
  ui.roundTimer.textContent = String(secondsLeft);
  ui.roundTimer.classList.toggle("danger", secondsLeft <= 5);
  ui.roundTimer.classList.toggle("critical", secondsLeft <= 3);
}

function startRoundClock() {
  updateRoundTimer();
  state.roundClockId = window.setInterval(() => {
    if (state.roundResolved) {
      return;
    }

    state.roundTimeLeft = Math.max(0, state.roundTimeLeft - 0.1);
    updateRoundTimer();

    if (state.roundTimeLeft <= 0) {
      setBattleSignal("時間切れ", "wrong", 1400);
      resolveRound("×", "× 時間切れ");
    }
  }, 100);
}

function startQuestionRead(text) {
  ui.questionText.textContent = "";
  let cursor = 0;

  state.readIntervalId = window.setInterval(() => {
    if (state.roundResolved) {
      return;
    }

    cursor += 1;
    ui.questionText.textContent = text.slice(0, cursor);
    if (cursor >= text.length) {
      window.clearInterval(state.readIntervalId);
      state.readIntervalId = null;
      if (!state.buzzerOwner) {
        setEventLine("読み上げ完了。先に押した側が回答します。");
      }
    }
  }, GAME_CONFIG.readCharIntervalMs);
}

function interruptRead() {
  if (!state.readIntervalId) {
    return;
  }
  window.clearInterval(state.readIntervalId);
  state.readIntervalId = null;

  const full = state.currentQuestion.text;
  if (ui.questionText.textContent.length < full.length) {
    ui.questionText.textContent = `${ui.questionText.textContent} ...`;
  }
}

function startRound() {
  if (state.roundIndex >= state.questionSet.length) {
    openFinalSummary();
    return;
  }

  state.roundResolved = false;
  state.buzzerOwner = null;
  state.roundTimeLeft = GAME_CONFIG.defaultRoundTimeSec;
  state.currentQuestion = state.questionSet[state.roundIndex];
  state.currentEnemyAction = state.opponent.behaviorScript[state.roundIndex] || {
    buzzMs: null,
    answerDelayMs: 0,
    result: "skip"
  };

  ui.roundLabel.textContent = `ROUND ${state.roundIndex + 1} / ${GAME_CONFIG.totalRounds}`;
  setEventLine("問題データを同期しています。");
  setBattleSignal("ラウンド開始", "neutral", 1200);
  ui.buzzButton.disabled = false;
  setTurn(null);
  renderChoices(state.currentQuestion, false);

  clearRoundRuntime();
  startRoundClock();
  startQuestionRead(state.currentQuestion.text);

  trackEnemyBuzz();
}

function trackEnemyBuzz() {
  const action = state.currentEnemyAction;
  if (!action || action.buzzMs === null) {
    return;
  }

  trackRoundTimeout(() => {
    if (state.roundResolved || state.buzzerOwner) {
      return;
    }

    state.buzzerOwner = "enemy";
    setTurn("enemy");
    ui.buzzButton.disabled = true;
    interruptRead();
    setEventLine("相手が押した! 回答を判定しています。", "alert");
    setBattleSignal("相手が早押し!", "enemy-buzz");
    resolveEnemyAnswer(action);
  }, action.buzzMs);
}

function resolveEnemyAnswer(action) {
  trackRoundTimeout(() => {
    if (state.roundResolved) {
      return;
    }

    if (action.result === "correct") {
      state.enemyScore += 20;
      state.enemyCorrect += 1;
      renderScore();
      setBattleSignal("相手が正解", "enemy-correct", 1800);
      resolveRound("×", `× ${state.opponent.name} が正解`);
      return;
    }

    if (action.result === "wrong") {
      setEventLine("相手が誤答。あなたに回答権が移りました。", "alert");
      setBattleSignal("相手が誤答", "enemy-wrong");
      state.buzzerOwner = "player";
      setTurn("player");
      setChoicesEnabled(true);
      return;
    }

    setEventLine("相手は見送りました。先に押してください。");
    setBattleSignal("相手は見送り", "neutral", 1300);
    state.buzzerOwner = null;
    setTurn(null);
    ui.buzzButton.disabled = false;
  }, action.answerDelayMs);
}

function onBuzz() {
  if (state.roundResolved || state.buzzerOwner) {
    return;
  }

  state.buzzerOwner = "player";
  setTurn("player");
  ui.buzzButton.disabled = true;
  interruptRead();
  setEventLine("あなたが先に押しました。選択肢を回答してください。");
  setBattleSignal("あなたが早押し!", "player-buzz");
  setChoicesEnabled(true);
}

function enemyCounterAfterPlayerMiss() {
  const action = state.currentEnemyAction;
  const enemyWillBuzz = Boolean(action && action.buzzMs !== null && action.result !== "skip");

  state.buzzerOwner = null;
  setTurn(null);
  setEventLine("相手が考えています...", "alert");
  setBattleSignal("相手 思考中...", "neutral");

  const reactionDelayMs = enemyWillBuzz
    ? (() => {
        if (action.buzzMs <= 1700) {
          return randomInt(260, 900);
        }
        if (action.buzzMs <= 2600) {
          return randomInt(850, 1600);
        }
        return randomInt(1500, 2600);
      })()
    : randomInt(900, 2300);

  trackRoundTimeout(() => {
    if (state.roundResolved) {
      return;
    }

    if (!enemyWillBuzz) {
      setBattleSignal("相手は見送り", "neutral", 1200);
      resolveRound("×", "× 相手は見送り");
      return;
    }

    state.buzzerOwner = "enemy";
    setTurn("enemy");
    setEventLine("相手が押しました。判定しています。", "alert");
    setBattleSignal("相手が早押し!", "enemy-buzz");

    const answerDelayMs = Math.max(650, action.answerDelayMs + randomInt(-120, 420));
    trackRoundTimeout(() => {
      if (state.roundResolved) {
        return;
      }

      if (action.result === "correct") {
        state.enemyScore += 20;
        state.enemyCorrect += 1;
        renderScore();
        setBattleSignal("相手が正解", "enemy-correct", 1700);
        resolveRound("×", "× 相手が正解");
        return;
      }

      setBattleSignal("相手が不一致", "enemy-wrong", 1700);
      resolveRound("×", "× 相手も不一致");
    }, answerDelayMs);
  }, reactionDelayMs);
}

function onChoiceSelect(event) {
  if (state.roundResolved || state.buzzerOwner !== "player") {
    return;
  }

  const selected = Number(event.currentTarget.dataset.index);
  const isCorrect = selected === state.currentQuestion.correctIndex;

  setChoicesEnabled(false);
  markChoiceResult(selected, state.currentQuestion.correctIndex);

  if (isCorrect) {
    state.playerScore += 20;
    state.playerCorrect += 1;
    renderScore();
    resolveRound("○", "○ 20ポイント獲得");
    return;
  }

  clearRoundRuntime();
  disableAllActions();
  setTurn(null);
  setBattleSignal("誤答", "wrong", 1400);
  showOverlay({
    title: "×",
    detail: "× 回答不一致",
    buttonText: "相手の判定へ",
    onClick: () => {
      hideOverlay();
      enemyCounterAfterPlayerMiss();
    }
  });
}

function resolveRound(title, detail) {
  if (state.roundResolved) {
    return;
  }

  state.roundResolved = true;
  clearRoundRuntime();
  disableAllActions();
  setTurn(null);

  showOverlay({
    title,
    detail,
    buttonText: "次の問題へ",
    onClick: () => {
      hideOverlay();
      state.roundIndex += 1;
      startRound();
    }
  });
}

function showOverlay({ title, detail, buttonText, onClick }) {
  const normalizedTitle = String(title || "").trim();
  const normalizedDetail = String(detail || "").trim();
  const isMarkTitle = normalizedTitle === "○" || normalizedTitle === "×";
  const isDuplicateMarkLine =
    isMarkTitle &&
    (normalizedDetail === normalizedTitle || normalizedDetail.startsWith(`${normalizedTitle} `));
  const isCorrectMarkDetail = normalizedDetail.startsWith("○");
  const isWrongMarkDetail = normalizedDetail.startsWith("×");

  ui.overlayDetail.classList.remove("overlay-result-correct", "overlay-result-wrong");
  if (isCorrectMarkDetail) {
    ui.overlayDetail.classList.add("overlay-result-correct");
  } else if (isWrongMarkDetail) {
    ui.overlayDetail.classList.add("overlay-result-wrong");
  }

  if (isDuplicateMarkLine) {
    ui.overlayTitle.hidden = true;
    ui.overlayDetail.hidden = false;
    ui.overlayDetail.textContent = normalizedDetail;
  } else {
    ui.overlayTitle.hidden = false;
    ui.overlayTitle.textContent = title;
    ui.overlayDetail.hidden = false;
    ui.overlayDetail.textContent = detail;
  }

  ui.nextRoundButton.textContent = buttonText;
  state.overlayAction = onClick;
  ui.roundOverlay.hidden = false;
}

function hideOverlay() {
  ui.roundOverlay.hidden = true;
  ui.overlayTitle.hidden = false;
  ui.overlayDetail.hidden = false;
  ui.overlayDetail.classList.remove("overlay-result-correct", "overlay-result-wrong");
  state.overlayAction = null;
}

function unlockNoticeCondition() {
  return state.playerScore >= GAME_CONFIG.unlockRule.minScore || state.playerCorrect >= GAME_CONFIG.unlockRule.minCorrect;
}

function triggerNotice() {
  if (state.noticeTriggered) {
    return;
  }

  state.noticeTriggered = true;
  ui.noticeBell.hidden = false;
  ui.noticeBell.classList.add("ring");

  ui.noticeBanner.hidden = false;
  ui.noticeBanner.querySelector("p").innerHTML = `<strong>追加チャレンジ</strong> ${NOTICE_COPY.banner}`;
  requestAnimationFrame(() => {
    ui.noticeBanner.classList.add("show");
  });

  document.body.classList.add("signal-glitch");
  window.setTimeout(() => {
    document.body.classList.remove("signal-glitch");
  }, 180);
}

function openNoticeModal() {
  if (typeof ui.noticeModal.showModal === "function") {
    ui.noticeModal.showModal();
  } else {
    ui.noticeModal.setAttribute("open", "true");
  }
}

function openFinalSummary() {
  const win = state.playerScore > state.enemyScore;
  const draw = state.playerScore === state.enemyScore;
  let title = "MATCH END";

  if (win) {
    title = "YOU WIN";
  } else if (draw) {
    title = "DRAW";
  }

  const detail = `最終スコア あなた ${state.playerScore} - ${state.enemyScore} ${state.opponent.name}`;
  state.noticeUnlocked = unlockNoticeCondition();
  showOverlay({
    title,
    detail,
    buttonText: "TOPへ戻る",
    onClick: returnToTopAfterMatch
  });
}

function transitionToBattle() {
  if (state.battleStarted) {
    return;
  }

  state.battleStarted = true;
  clearMatchRuntime();
  document.body.classList.remove("match-found");
  document.body.dataset.screen = "battle";
  ui.matchingScreen.hidden = true;
  ui.battleScreen.hidden = false;
  state.questionSet = pickQuestionSet(GAME_CONFIG.totalRounds);

  ui.enemyName.textContent = state.opponent.name;

  renderScore();
  startRound();
}

function setupMatchingStart() {
  state.matchStarted = false;
  state.battleStarted = false;
  state.opponent = null;
  document.body.classList.remove("match-found");

  ui.matchingStatus.textContent = "1 VS 1 の早押しバトル";
  ui.matchingTitle.textContent = "READY";
  ui.matchingStep.textContent = "「対戦をはじめる」を押してください。";
  ui.matchingProgress.style.width = "0%";
  ui.startMatchButton.disabled = false;
  ui.startMatchButton.hidden = false;
  ui.opponentReveal.hidden = true;
  ui.beginBattleButton.hidden = true;
}

function finalizeMatch(opponent) {
  clearMatchRuntime();
  document.body.classList.add("match-found");

  ui.matchingProgress.style.width = "100%";
  ui.matchingStatus.textContent = "マッチ成立！";
  ui.matchingTitle.textContent = "MATCH!";
  ui.matchingStep.textContent = "下の「対戦開始」を押してください。";
  ui.opponentReveal.hidden = false;
  ui.startMatchButton.hidden = true;
  ui.matchName.textContent = opponent.name;
  ui.beginBattleButton.hidden = false;
}

function startMatchingSequence() {
  if (state.matchStarted) {
    return;
  }

  state.matchStarted = true;
  const behaviorProfile = randomFrom(OPPONENTS);
  const displayName = randomFrom(OPPONENT_NAMES);
  state.opponent = {
    ...behaviorProfile,
    name: displayName || behaviorProfile.name
  };
  ui.startMatchButton.disabled = true;
  ui.matchingStatus.textContent = "対戦相手をマッチング中...";
  ui.matchingTitle.textContent = "MATCHING";

  const startTs = performance.now();
  const durationMs = 3200;

  const tick = window.setInterval(() => {
    const elapsed = performance.now() - startTs;
    const ratio = Math.min(1, elapsed / durationMs);
    const stepIndex = Math.min(MATCH_STEPS.length - 1, Math.floor(ratio * MATCH_STEPS.length));
    ui.matchingProgress.style.width = `${Math.floor(ratio * 100)}%`;
    ui.matchingStep.textContent = MATCH_STEPS[stepIndex];

    if (ratio >= 1) {
      finalizeMatch(state.opponent);
    }
  }, 120);

  state.matchIntervals.push(tick);
}

function registerEvents() {
  ui.startMatchButton.addEventListener("click", startMatchingSequence);
  ui.beginBattleButton.addEventListener("click", transitionToBattle);
  ui.buzzButton.addEventListener("click", onBuzz);
  ui.nextRoundButton.addEventListener("click", () => {
    if (typeof state.overlayAction === "function") {
      state.overlayAction();
    }
  });

  const openNotice = () => {
    if (!state.noticeTriggered) {
      return;
    }
    openNoticeModal();
  };

  ui.noticeBell.addEventListener("click", openNotice);
  ui.noticeOpen.addEventListener("click", openNotice);

  ui.noticeModal.addEventListener("close", () => {
    if (ui.noticeModal.returnValue === "default") {
      window.location.href = "phase2.html";
    }
  });

  ui.noticeProceed.addEventListener("click", () => {
    if (typeof ui.noticeModal.showModal !== "function") {
      window.location.href = "phase2.html";
    }
  });

  window.addEventListener("resize", setViewportUnit, { passive: true });
}

function initNoticeCopy() {
  const modalText = ui.noticeModal.querySelector(".modal-text");
  if (modalText) {
    modalText.textContent = NOTICE_COPY.modal;
  }
}

function init() {
  setViewportUnit();
  registerEvents();
  initNoticeCopy();
  setupMatchingStart();
}

init();













