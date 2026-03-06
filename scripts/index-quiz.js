(function () {
  "use strict";

  const PASS_SCORE = 7;
  const MATCH_QUESTION_COUNT = 10;
  const QUESTION_POOL_SIZE = 100;
  const ROUND_DURATION_MS = 10000;
  const READ_INTERVAL_MS = 220;
  const MATCHING_STEP_MS = 620;

  const OPPONENT_NAMES_NICK = [
    "そら",
    "ひなた",
    "みなと",
    "さつき",
    "こはる",
    "れん",
    "あおい",
    "ゆず",
    "しおり",
    "かなで",
    "なつ",
    "つむぎ",
    "いおり",
    "ゆう",
    "まひろ",
    "りん",
    "あかり",
    "のあ",
    "ひより",
    "るい",
    "さく",
    "みお",
    "ことね",
    "あさひ",
    "すず",
    "はる",
    "ゆい",
    "ほのか",
    "かい",
    "なぎ"
  ];

  const FALLBACK_QUESTIONS = [
    {
      text: "日本の首都はどこ？",
      choices: ["大阪", "東京", "京都", "横浜"],
      correct: 1
    },
    {
      text: "水の化学式は？",
      choices: ["CO2", "H2O", "O2", "NaCl"],
      correct: 1
    },
    {
      text: "3の平方は？",
      choices: ["6", "9", "12", "27"],
      correct: 1
    },
    {
      text: "goodの比較級は？",
      choices: ["gooder", "better", "best", "more good"],
      correct: 1
    },
    {
      text: "選挙で投票できる年齢は日本では原則何歳以上？",
      choices: ["16", "18", "20", "25"],
      correct: 1
    },
    {
      text: "「AED」は主に何のための機器？",
      choices: ["消火", "自動体外式除細動", "血圧測定", "体温測定"],
      correct: 1
    }
  ];

  const ui = {
    matchingView: document.getElementById("matchingView"),
    matchingStatus: document.getElementById("matchingStatus"),
    matchingHint: document.getElementById("matchingHint"),
    matchingMeterBar: document.getElementById("matchingMeterBar"),
    matchedCard: document.getElementById("matchedCard"),
    matchedName: document.getElementById("matchedName"),
    startBattleButton: document.getElementById("startBattleButton"),
    battleView: document.getElementById("battleView"),
    youScore: document.getElementById("youScore"),
    rivalScore: document.getElementById("rivalScore"),
    rivalName: document.getElementById("rivalName"),
    roundText: document.getElementById("roundText"),
    timerText: document.getElementById("timerText"),
    battleStatus: document.getElementById("battleStatus"),
    questionText: document.getElementById("questionText"),
    buzzButton: document.getElementById("buzzButton"),
    eventLine: document.getElementById("eventLine"),
    choiceGrid: document.getElementById("choiceGrid"),
    nextButton: document.getElementById("nextButton"),
    resultCard: document.getElementById("resultCard"),
    resultText: document.getElementById("resultText"),
    toHomeButton: document.getElementById("toHomeButton"),
    retryButton: document.getElementById("retryButton")
  };

  const state = {
    opponentName: "",
    opponentSkill: 0.65,
    quizSet: [],
    roundIndex: 0,
    playerScore: 0,
    opponentScore: 0,
    playerStreak: 0,
    maxStreak: 0,
    round: {
      ended: false,
      playerCanAnswer: false,
      buzzOwner: null,
      readTimer: null,
      countdownTimer: null,
      opponentBuzzTimer: null,
      roundStartMs: 0,
      countdownStarted: false,
      remainingMs: ROUND_DURATION_MS,
      revealIndex: 0,
      plan: null
    },
    matchingTimer: null
  };

  function randomChoice(list, except) {
    const pool = except ? list.filter((item) => item !== except) : list.slice();
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function shuffle(array) {
    const next = array.slice();
    for (let i = next.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
  }

  function createQuizSet() {
    const rawBank = (window.QuestionBank && Array.isArray(window.QuestionBank.QUESTION_BANK))
      ? window.QuestionBank.QUESTION_BANK
      : [];

    const normalizedBank = rawBank
      .filter((item) => item && typeof item.text === "string" && Array.isArray(item.choices))
      .map((item) => ({
        text: item.text,
        choices: item.choices.slice(0, 4),
        correct: Number(item.correctIndex)
      }))
      .filter((item) => Number.isInteger(item.correct) && item.correct >= 0 && item.correct < item.choices.length);

    const source = normalizedBank.length >= MATCH_QUESTION_COUNT ? normalizedBank : FALLBACK_QUESTIONS;
    const poolSize = Math.max(
      MATCH_QUESTION_COUNT,
      Math.min(QUESTION_POOL_SIZE, source.length)
    );

    const pool = shuffle(source).slice(0, poolSize);
    return shuffle(pool).slice(0, Math.min(MATCH_QUESTION_COUNT, pool.length));
  }

  function setViewportUnit() {
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty("--app-vh", `${vh}px`);
  }

  function clearRoundTimers() {
    clearInterval(state.round.readTimer);
    clearInterval(state.round.countdownTimer);
    clearTimeout(state.round.opponentBuzzTimer);
    state.round.readTimer = null;
    state.round.countdownTimer = null;
    state.round.opponentBuzzTimer = null;
  }

  function setEvent(text, type) {
    ui.eventLine.textContent = text;
    ui.eventLine.className = `state-text${type ? ` ${type}` : ""}`;
  }

  function setStatus(text, type) {
    ui.battleStatus.textContent = text;
    ui.battleStatus.className = `battle-status${type ? ` ${type}` : ""}`;
  }

  function updateScoreUi() {
    ui.youScore.textContent = String(state.playerScore);
    ui.rivalScore.textContent = String(state.opponentScore);
    ui.roundText.textContent = `ROUND ${state.roundIndex + 1} / ${state.quizSet.length}`;
  }

  function updateTimerUi(ms) {
    const seconds = (ms / 1000).toFixed(1);
    ui.timerText.textContent = `残り ${seconds}s`;
    ui.timerText.classList.toggle("danger", ms <= 3000);
  }

  function renderQuestionPartial() {
    const question = state.quizSet[state.roundIndex];
    ui.questionText.textContent = question.text.slice(0, state.round.revealIndex);
  }

  function renderChoices() {
    const question = state.quizSet[state.roundIndex];
    ui.choiceGrid.hidden = false;
    ui.choiceGrid.innerHTML = "";

    question.choices.forEach((choice, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-choice";
      btn.textContent = `${idx + 1}. ${choice}`;
      btn.addEventListener("click", () => handlePlayerAnswer(idx));
      ui.choiceGrid.append(btn);
    });
  }

  function disableChoices() {
    Array.from(ui.choiceGrid.querySelectorAll("button")).forEach((button) => {
      button.disabled = true;
    });
  }

  function setChoicesEnabled(enabled) {
    Array.from(ui.choiceGrid.querySelectorAll("button")).forEach((button) => {
      button.disabled = !enabled;
    });
  }

  function ensureChoicesVisible() {
    if (ui.choiceGrid.hidden || ui.choiceGrid.children.length === 0) {
      renderChoices();
    }
  }

  function paintOpponentAnswer(isCorrect, answerIndex, revealCorrect = true) {
    const question = state.quizSet[state.roundIndex];
    const buttons = Array.from(ui.choiceGrid.querySelectorAll("button"));
    buttons.forEach((button, idx) => {
      button.classList.remove("opponent-pick");
      if (revealCorrect && idx === question.correct) {
        button.classList.add("correct");
      }
      if (idx === answerIndex) {
        button.classList.add("opponent-pick");
        if (!isCorrect && idx !== question.correct) {
          button.classList.add("wrong");
        }
      }
    });
  }

  function createOpponentPlan(question) {
    const willBuzz = Math.random() < (0.72 + (state.opponentSkill - 0.5) * 0.35);
    const buzzAtMs = willBuzz
      ? Math.floor(1300 + Math.random() * 3600)
      : null;

    const correct = Math.random() < state.opponentSkill;
    const choices = question.choices.length;
    const answerIndex = correct
      ? question.correct
      : (() => {
          const candidate = Math.floor(Math.random() * choices);
          return candidate === question.correct
            ? (candidate + 1) % choices
            : candidate;
        })();

    return {
      buzzAtMs,
      thinkMs: 700 + Math.random() * 1500,
      correct,
      answerIndex
    };
  }

  function startCountdownIfNeeded() {
    if (state.round.countdownStarted || state.round.ended) {
      return;
    }
    state.round.roundStartMs = Date.now();
    state.round.countdownStarted = true;
    state.round.remainingMs = ROUND_DURATION_MS;
    updateTimerUi(ROUND_DURATION_MS);
  }

  function endRound(finalEvent) {
    if (state.round.ended) {
      return;
    }
    state.round.ended = true;
    clearRoundTimers();
    ui.buzzButton.disabled = true;
    ui.choiceGrid.hidden = ui.choiceGrid.children.length === 0;
    if (finalEvent) {
      setEvent(finalEvent.text, finalEvent.type);
      if (finalEvent.status) {
        setStatus(finalEvent.status, finalEvent.type);
      }
    }
    updateScoreUi();
    ui.nextButton.hidden = false;
  }

  function handlePlayerAnswer(selectedIndex) {
    if (state.round.ended || !state.round.playerCanAnswer) {
      return;
    }

    state.round.playerCanAnswer = false;
    disableChoices();

    const question = state.quizSet[state.roundIndex];
    const buttons = Array.from(ui.choiceGrid.querySelectorAll("button"));
    buttons.forEach((button, idx) => {
      if (idx === question.correct) {
        button.classList.add("correct");
      }
      if (idx === selectedIndex && idx !== question.correct) {
        button.classList.add("wrong");
      }
    });

    if (selectedIndex === question.correct) {
      state.playerScore += 1;
      state.playerStreak += 1;
      state.maxStreak = Math.max(state.maxStreak, state.playerStreak);
      endRound({
        text: "○ 正解",
        type: "good",
        status: "○ あなたが正解"
      });
      return;
    }

    state.playerStreak = 0;
    setStatus("× あなたが誤答", "bad");
    setEvent("相手の再判定を待機中...", "bad");
    followAfterPlayerWrong();
  }

  function followAfterPlayerWrong() {
    const willOpponentTry = Math.random() < 0.82;
    const waitMs = 1550 + Math.random() * 1450;

    state.round.opponentBuzzTimer = setTimeout(() => {
      if (state.round.ended) {
        return;
      }

      if (!willOpponentTry) {
        endRound({
          text: "× 決着なし",
          status: "相手は押しませんでした"
        });
        return;
      }

      setStatus("相手が押した！", "bad");
      setEvent("相手が解答中...", "");
      ensureChoicesVisible();
      setChoicesEnabled(false);

      state.round.opponentBuzzTimer = setTimeout(() => {
        if (state.round.ended) {
          return;
        }

        const question = state.quizSet[state.roundIndex];
        const correct = Math.random() < (state.opponentSkill - 0.05);
        const answerIndex = correct
          ? question.correct
          : (() => {
              const candidate = Math.floor(Math.random() * question.choices.length);
              return candidate === question.correct
                ? (candidate + 1) % question.choices.length
                : candidate;
            })();

        paintOpponentAnswer(correct, answerIndex);

        if (correct) {
          state.opponentScore += 1;
          endRound({
            text: "× 相手が正解",
            type: "bad",
            status: "あなたが誤答 / 相手 +1"
          });
          return;
        }

        endRound({
          text: "× 相手も誤答",
          status: "あなたが誤答 / 相手も失敗"
        });
      }, 700 + Math.random() * 1300);
    }, waitMs);
  }

  function handleOpponentBuzz() {
    if (state.round.ended || state.round.buzzOwner) {
      return;
    }

    state.round.buzzOwner = "opponent";
    clearInterval(state.round.readTimer);
    ui.buzzButton.disabled = true;
    setStatus("相手が押した！", "bad");
    setEvent("相手が解答中...", "");
    ensureChoicesVisible();
    setChoicesEnabled(false);

    state.round.opponentBuzzTimer = setTimeout(() => {
      if (state.round.ended) {
        return;
      }

      paintOpponentAnswer(
        state.round.plan.correct,
        state.round.plan.answerIndex,
        state.round.plan.correct
      );

      if (state.round.plan.correct) {
        state.playerStreak = 0;
        state.opponentScore += 1;
        endRound({
          text: "× 相手が正解",
          type: "bad",
          status: "相手が先取"
        });
        return;
      }

      state.round.buzzOwner = null;
      state.round.playerCanAnswer = true;
      ui.buzzButton.disabled = true;
      setChoicesEnabled(true);
      startCountdownIfNeeded();
      setStatus("相手が誤答。あなたに解答権", "good");
      setEvent("4択から選択してください", "good");
    }, state.round.plan.thinkMs);
  }

  function handlePlayerBuzz() {
    if (state.round.ended || state.round.buzzOwner || state.round.playerCanAnswer) {
      return;
    }

    state.round.buzzOwner = "player";
    clearInterval(state.round.readTimer);
    clearTimeout(state.round.opponentBuzzTimer);
    state.round.playerCanAnswer = true;
    setStatus("あなたが早押し！", "good");
    setEvent("4択から選択してください", "good");
    renderChoices();
    setChoicesEnabled(true);
    ui.buzzButton.disabled = true;
  }

  function startRound() {
    clearRoundTimers();

    state.round.ended = false;
    state.round.playerCanAnswer = false;
    state.round.buzzOwner = null;
    state.round.revealIndex = 0;
    state.round.roundStartMs = 0;
    state.round.countdownStarted = false;
    state.round.remainingMs = ROUND_DURATION_MS;
    state.round.plan = createOpponentPlan(state.quizSet[state.roundIndex]);

    updateScoreUi();
    updateTimerUi(ROUND_DURATION_MS);
    ui.choiceGrid.innerHTML = "";
    ui.choiceGrid.hidden = true;
    ui.nextButton.hidden = true;
    ui.buzzButton.disabled = false;
    setStatus("問題読み上げ中");
    setEvent("先に押した方が解答権を取れます", "");
    ui.questionText.textContent = "";

    state.round.readTimer = setInterval(() => {
      if (state.round.ended || state.round.buzzOwner) {
        return;
      }

      const text = state.quizSet[state.roundIndex].text;
      state.round.revealIndex = Math.min(text.length, state.round.revealIndex + 1);
      renderQuestionPartial();

      if (state.round.revealIndex >= text.length) {
        clearInterval(state.round.readTimer);
        state.round.readTimer = null;
        setStatus("読み上げ完了。残り10秒");
        startCountdownIfNeeded();
      }
    }, READ_INTERVAL_MS);

    if (state.round.plan.buzzAtMs) {
      state.round.opponentBuzzTimer = setTimeout(handleOpponentBuzz, state.round.plan.buzzAtMs);
    }

    state.round.countdownTimer = setInterval(() => {
      if (!state.round.countdownStarted || state.round.ended) {
        return;
      }

      const elapsed = Date.now() - state.round.roundStartMs;
      const remaining = Math.max(0, ROUND_DURATION_MS - elapsed);
      state.round.remainingMs = remaining;
      updateTimerUi(remaining);

      if (remaining > 0) {
        return;
      }

      state.playerStreak = 0;
      endRound({
        text: "時間切れ",
        status: "このラウンドは決着なし"
      });
    }, 100);
  }

  function finishBattle() {
    clearRoundTimers();
    ui.matchingView.hidden = true;
    ui.battleView.hidden = true;
    ui.resultCard.hidden = false;

    const passed = state.playerScore >= PASS_SCORE && state.playerScore > state.opponentScore;
    window.ArgState.update((snapshot) => {
      snapshot.activity_log.quizAttempts += 1;
      snapshot.activity_log.quizCorrect += state.playerScore;
      if (passed) {
        snapshot.invited = true;
      }
    });

    if (state.playerScore > state.opponentScore) {
      ui.resultText.textContent = `対戦終了: あなた ${state.playerScore} - ${state.opponentScore} ${state.opponentName}（勝利）`;
    } else if (state.playerScore < state.opponentScore) {
      ui.resultText.textContent = `対戦終了: あなた ${state.playerScore} - ${state.opponentScore} ${state.opponentName}（敗北）`;
    } else {
      ui.resultText.textContent = `対戦終了: あなた ${state.playerScore} - ${state.opponentScore} ${state.opponentName}（引き分け）`;
    }
  }

  function beginBattle() {
    ui.matchingView.hidden = true;
    ui.resultCard.hidden = true;
    ui.battleView.hidden = false;
    ui.rivalName.textContent = state.opponentName;
    state.roundIndex = 0;
    state.playerScore = 0;
    state.opponentScore = 0;
    state.playerStreak = 0;
    state.maxStreak = 0;
    state.quizSet = createQuizSet();
    startRound();
  }

  function startMatching() {
    clearInterval(state.matchingTimer);
    clearRoundTimers();

    ui.resultCard.hidden = true;
    ui.battleView.hidden = true;
    ui.matchingView.hidden = false;
    ui.startBattleButton.hidden = true;
    ui.matchedCard.hidden = true;
    ui.matchingStatus.textContent = "対戦相手を探索中...";
    ui.matchingHint.textContent = "マッチング中です。";
    ui.matchingMeterBar.style.width = "5%";

    const selected = randomChoice(OPPONENT_NAMES_NICK);
    state.opponentName = selected;
    state.opponentSkill = 0.5 + Math.random() * 0.35;

    let step = 0;
    state.matchingTimer = setInterval(() => {
      step += 1;
      ui.matchingMeterBar.style.width = `${Math.min(100, 8 + step * 14)}%`;

      if (step < 7) {
        return;
      }

      clearInterval(state.matchingTimer);
      state.matchingTimer = null;
      ui.matchingMeterBar.style.width = "100%";
      ui.matchingStatus.textContent = "MATCH!";
      ui.matchingHint.textContent = "対戦相手が決定しました。";
      ui.matchedName.textContent = state.opponentName;
      ui.matchedCard.hidden = false;
      ui.startBattleButton.hidden = false;
    }, MATCHING_STEP_MS);
  }

  function toNextRound() {
    if (state.roundIndex >= state.quizSet.length - 1) {
      finishBattle();
      return;
    }

    state.roundIndex += 1;
    startRound();
  }

  ui.startBattleButton.addEventListener("click", beginBattle);
  ui.buzzButton.addEventListener("click", handlePlayerBuzz);
  ui.nextButton.addEventListener("click", toNextRound);
  ui.toHomeButton.addEventListener("click", () => {
    window.location.href = "index.html";
  });
  ui.retryButton.addEventListener("click", startMatching);

  window.addEventListener("resize", setViewportUnit, { passive: true });
  setViewportUnit();
  startMatching();
})();
