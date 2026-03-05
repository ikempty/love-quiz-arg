(function () {
  const PASS_SCORE = 8;
  const PASS_STREAK = 5;
  const ROUND_DURATION_MS = 12000;
  const READ_INTERVAL_MS = 220;
  const MATCHING_STEP_MS = 620;

  const OPPONENT_NAMES = [
    "佐藤 太郎",
    "鈴木 花子",
    "高橋 健太",
    "田中 美咲",
    "伊藤 翔太",
    "渡辺 優奈",
    "山本 大輔",
    "中村 彩花",
    "小林 直樹",
    "加藤 里奈",
    "吉田 悠人",
    "山田 萌",
    "佐々木 拓海",
    "山口 奈々",
    "松本 海斗",
    "井上 結衣",
    "木村 蓮",
    "林 葵",
    "清水 亮介",
    "斎藤 紗季"
  ];

  const QUESTIONS = [
    {
      text: "「類義語」の意味として正しいものはどれ？",
      choices: ["反対の意味の言葉", "似た意味の言葉", "音が同じ言葉", "外国語の言葉"],
      correct: 1
    },
    {
      text: "「敬語」のうち、相手を高めて表すのはどれ？",
      choices: ["尊敬語", "謙譲語", "丁寧語", "俗語"],
      correct: 0
    },
    {
      text: "日本の首都はどこ？",
      choices: ["大阪", "東京", "京都", "横浜"],
      correct: 1
    },
    {
      text: "食物連鎖で最初にエネルギーを取り込むのは？",
      choices: ["消費者", "分解者", "生産者", "捕食者"],
      correct: 2
    },
    {
      text: "国会は何を行う機関？",
      choices: ["法律を作る", "裁判をする", "行政を行う", "警察を動かす"],
      correct: 0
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
      text: "good の比較級は？",
      choices: ["gooder", "better", "best", "more good"],
      correct: 1
    },
    {
      text: "選挙で投票できる年齢は日本では原則何歳以上？",
      choices: ["16歳", "18歳", "20歳", "25歳"],
      correct: 1
    },
    {
      text: "「AED」は主に何のための機器？",
      choices: ["消火", "自動体外式除細動", "血圧測定", "体温測定"],
      correct: 1
    },
    {
      text: "日本で一番面積が大きい都道府県は？",
      choices: ["北海道", "岩手県", "長野県", "新潟県"],
      correct: 0
    },
    {
      text: "空気中で最も多い気体は？",
      choices: ["酸素", "窒素", "二酸化炭素", "水素"],
      correct: 1
    },
    {
      text: "2, 4, 8, 16… 次の数は？",
      choices: ["18", "24", "30", "32"],
      correct: 3
    },
    {
      text: "「I have a pen.」の意味は？",
      choices: ["私はペンを持っています", "私はペンを買います", "私はペンが好きです", "私はペンをなくしました"],
      correct: 0
    },
    {
      text: "地震のとき机の下に入る主な目的は？",
      choices: ["眠るため", "落下物から身を守る", "逃げ遅れるため", "声を出すため"],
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

  function updateTimerUi(remainingMs) {
    const sec = Math.max(0, remainingMs) / 1000;
    ui.timerText.textContent = `残り ${sec.toFixed(1)}s`;
    if (sec <= 3) {
      ui.timerText.classList.add("danger");
    } else {
      ui.timerText.classList.remove("danger");
    }
  }

  function renderQuestionPartial() {
    const question = state.quizSet[state.roundIndex];
    ui.questionText.textContent = question.text.slice(0, state.round.revealIndex);
  }

  function createOpponentPlan(question) {
    const textLen = question.text.length;
    const readEndMs = textLen * READ_INTERVAL_MS;
    const willBuzz = Math.random() < (0.54 + state.opponentSkill * 0.35);
    const earlyBias = Math.random();
    let buzzAtMs = null;

    if (willBuzz) {
      if (earlyBias < 0.45) {
        buzzAtMs = 1200 + Math.random() * Math.min(3000, readEndMs);
      } else if (earlyBias < 0.85) {
        buzzAtMs = 2200 + Math.random() * 4200;
      } else {
        buzzAtMs = 4600 + Math.random() * 2500;
      }
      buzzAtMs = Math.min(buzzAtMs, ROUND_DURATION_MS - 2500);
    }

    return {
      buzzAtMs,
      thinkMs: 700 + Math.random() * 1500,
      correct: Math.random() < state.opponentSkill
    };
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
        text: "○ +1",
        type: "good",
        status: "○ あなたが正解"
      });
      return;
    }

    state.playerStreak = 0;
    setStatus("× あなたが不正解", "bad");
    setEvent("相手の回答待ち...", "bad");
    followAfterPlayerWrong();
  }

  function followAfterPlayerWrong() {
    const willOpponentTry = Math.random() < 0.82;
    const waitMs = 550 + Math.random() * 1450;

    state.round.opponentBuzzTimer = setTimeout(() => {
      if (state.round.ended) {
        return;
      }

      if (!willOpponentTry) {
        endRound({
          text: "× ノーポイント",
          status: "相手は押しませんでした"
        });
        return;
      }

      setStatus("相手が押した！", "bad");
      setEvent("相手が考え中...", "");

      state.round.opponentBuzzTimer = setTimeout(() => {
        if (state.round.ended) {
          return;
        }

        const correct = Math.random() < (state.opponentSkill - 0.05);
        if (correct) {
          state.opponentScore += 1;
          endRound({
            text: "× 相手が正解",
            type: "bad",
            status: "× あなたが不正解 / 相手+1"
          });
          return;
        }

        endRound({
          text: "× 相手も不正解",
          status: "× あなたが不正解 / 相手も失敗"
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
    setEvent("相手が考え中...", "");

    state.round.opponentBuzzTimer = setTimeout(() => {
      if (state.round.ended) {
        return;
      }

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
      renderChoices();
      setStatus("相手が誤答。あなたに回答権", "good");
      setEvent("4択から回答してください", "good");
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
    setEvent("4択から回答してください", "good");
    renderChoices();
    ui.buzzButton.disabled = true;
  }

  function startRound() {
    clearRoundTimers();

    state.round.ended = false;
    state.round.playerCanAnswer = false;
    state.round.buzzOwner = null;
    state.round.revealIndex = 0;
    state.round.roundStartMs = Date.now();
    state.round.remainingMs = ROUND_DURATION_MS;
    state.round.plan = createOpponentPlan(state.quizSet[state.roundIndex]);

    updateScoreUi();
    updateTimerUi(ROUND_DURATION_MS);
    ui.choiceGrid.innerHTML = "";
    ui.choiceGrid.hidden = true;
    ui.nextButton.hidden = true;
    ui.buzzButton.disabled = false;
    setStatus("問題読み上げ中");
    setEvent("先に押した方が回答権を取ります。", "");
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
        setStatus("読み上げ完了。回答受付中");
      }
    }, READ_INTERVAL_MS);

    if (state.round.plan.buzzAtMs) {
      state.round.opponentBuzzTimer = setTimeout(handleOpponentBuzz, state.round.plan.buzzAtMs);
    }

    state.round.countdownTimer = setInterval(() => {
      const elapsed = Date.now() - state.round.roundStartMs;
      const remaining = Math.max(0, ROUND_DURATION_MS - elapsed);
      state.round.remainingMs = remaining;
      updateTimerUi(remaining);

      if (remaining > 0 || state.round.ended) {
        return;
      }

      state.playerStreak = 0;
      endRound({
        text: "時間切れ",
        status: "このラウンドはノーポイント"
      });
    }, 100);
  }

  function finishBattle() {
    clearRoundTimers();
    ui.matchingView.hidden = true;
    ui.battleView.hidden = true;
    ui.resultCard.hidden = false;

    const passed = state.playerScore >= PASS_SCORE || state.maxStreak >= PASS_STREAK;
    window.ArgState.update((snapshot) => {
      snapshot.activity_log.quizAttempts += 1;
      snapshot.activity_log.quizCorrect += state.playerScore;
      if (passed) {
        snapshot.invited = true;
      }
    });

    if (passed) {
      ui.resultText.textContent = `あなた ${state.playerScore} - ${state.opponentScore} ${state.opponentName} で勝利。通知ボックスに招待が届きました。`;
    } else {
      ui.resultText.textContent = `あなた ${state.playerScore} - ${state.opponentScore} ${state.opponentName}。今回は条件未達です。`;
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
    state.quizSet = shuffle(QUESTIONS).slice(0, 10);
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
    ui.matchingStatus.textContent = "対戦相手を検索中...";
    ui.matchingHint.textContent = "マッチング中です。";
    ui.matchingMeterBar.style.width = "5%";

    const selected = randomChoice(OPPONENT_NAMES);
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
