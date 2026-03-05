const PHASE2_CONFIG = {
  messages: [
    "追加セッションへのアクセスが許可されました。",
    "次の手順を完了してください。",
    "3つのキーを入力後、最終評価へ進めます。"
  ],
  keys: [
    {
      id: "key01",
      label: "Key 01",
      answer: "relay",
      docUrl: "materials/key01.html"
    },
    {
      id: "key02",
      label: "Key 02",
      answer: "ledger",
      docUrl: "materials/key02.html"
    },
    {
      id: "key03",
      label: "Key 03",
      answer: "harbor",
      docUrl: "materials/key03.html"
    }
  ],
  finalExamUrl: "final-exam.html",
  messageRotateMs: 3800
};

const STATUS = {
  empty: { label: "未入力", className: "is-empty" },
  filled: { label: "入力済", className: "is-filled" },
  correct: { label: "照合済", className: "is-correct" },
  mismatch: { label: "不一致", className: "is-mismatch" }
};

const ui = {
  messageList: document.getElementById("messageList"),
  messageIndex: document.getElementById("messageIndex"),
  keywordCount: document.getElementById("keywordCount"),
  finalStateText: document.getElementById("finalStateText"),
  finalExamButton: document.getElementById("finalExamButton"),
  connection: document.getElementById("secureConnection")
};

const state = {
  activeMessageIndex: 0,
  messageTimerId: null,
  rows: new Map()
};

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function setConnection(label, statusClass) {
  ui.connection.textContent = label;
  ui.connection.classList.remove("online", "warn");
  ui.connection.classList.add(statusClass);
}

function setRowStatus(rowState, status) {
  const def = STATUS[status] || STATUS.empty;
  rowState.status = status;
  rowState.root.classList.remove("is-empty", "is-filled", "is-correct", "is-mismatch");
  rowState.root.classList.add(def.className);
  rowState.stateNode.textContent = def.label;
}

function evaluateRow(rowState, mode) {
  const value = normalize(rowState.input.value);

  if (!value) {
    setRowStatus(rowState, "empty");
    return;
  }

  if (mode === "typing") {
    setRowStatus(rowState, "filled");
    return;
  }

  if (value === rowState.answer) {
    setRowStatus(rowState, "correct");
    setConnection("LINK NOMINAL", "online");
    return;
  }

  setRowStatus(rowState, "mismatch");
  setConnection("RECHECK", "warn");
}

function countCorrect() {
  let count = 0;
  state.rows.forEach((rowState) => {
    if (rowState.status === "correct") {
      count += 1;
    }
  });
  return count;
}

function canProceedFinalExam() {
  return countCorrect() === PHASE2_CONFIG.keys.length;
}

function updateFinalState() {
  const correctCount = countCorrect();
  const ready = canProceedFinalExam();

  ui.keywordCount.textContent = `${correctCount} / ${PHASE2_CONFIG.keys.length}`;
  ui.finalExamButton.disabled = !ready;
  ui.finalExamButton.classList.toggle("is-ready", ready);
  ui.finalStateText.textContent = ready ? "最終試験への遷移が可能です" : "キー照合待機中";

  if (ready) {
    setConnection("PHASE READY", "online");
  }
}

function setupMessageArea() {
  const items = ui.messageList.querySelectorAll(".message-item");

  items.forEach((item, index) => {
    const line = item.querySelector(".message-line");
    line.textContent = PHASE2_CONFIG.messages[index] || "";
    item.addEventListener("click", () => {
      setActiveMessage(index);
      restartMessageRotation();
    });
  });

  setActiveMessage(0);
}

function setActiveMessage(index) {
  const items = ui.messageList.querySelectorAll(".message-item");
  const max = PHASE2_CONFIG.messages.length;
  const safeIndex = ((index % max) + max) % max;
  state.activeMessageIndex = safeIndex;

  items.forEach((item, idx) => {
    item.classList.toggle("is-active", idx === safeIndex);
  });

  ui.messageIndex.textContent = `${String(safeIndex + 1).padStart(2, "0")} / ${String(max).padStart(2, "0")}`;
}

function restartMessageRotation() {
  if (state.messageTimerId) {
    window.clearInterval(state.messageTimerId);
  }

  state.messageTimerId = window.setInterval(() => {
    setActiveMessage(state.activeMessageIndex + 1);
  }, PHASE2_CONFIG.messageRotateMs);
}

function setupKeyRows() {
  PHASE2_CONFIG.keys.forEach((keyConfig, index) => {
    const root = document.querySelector(`.key-row[data-key-id="${keyConfig.id}"]`);
    if (!root) {
      return;
    }

    const label = root.querySelector(".key-label");
    const input = root.querySelector(".key-input");
    const stateNode = root.querySelector(".key-state");
    const docButton = root.querySelector(".doc-btn");

    label.textContent = keyConfig.label;

    const rowState = {
      id: keyConfig.id,
      label: keyConfig.label,
      answer: normalize(keyConfig.answer),
      status: "empty",
      root,
      input,
      stateNode,
      docButton,
      docUrl: keyConfig.docUrl
    };

    setRowStatus(rowState, "empty");
    state.rows.set(keyConfig.id, rowState);

    input.addEventListener("input", () => {
      evaluateRow(rowState, "typing");
      updateFinalState();
    });

    input.addEventListener("blur", () => {
      evaluateRow(rowState, "commit");
      updateFinalState();
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        evaluateRow(rowState, "commit");
        updateFinalState();

        const nextConfig = PHASE2_CONFIG.keys[index + 1];
        if (nextConfig) {
          const next = state.rows.get(nextConfig.id);
          if (next) {
            next.input.focus();
          }
        }
      }
    });

    docButton.addEventListener("click", () => {
      root.classList.add("is-doc-read");
      docButton.textContent = "資料確認済";
      window.location.href = rowState.docUrl;
    });
  });
}

function bindEvents() {
  ui.finalExamButton.addEventListener("click", () => {
    if (!canProceedFinalExam()) {
      return;
    }
    window.location.href = PHASE2_CONFIG.finalExamUrl;
  });
}

function init() {
  setupMessageArea();
  restartMessageRotation();
  setupKeyRows();
  bindEvents();
  updateFinalState();
}

init();
