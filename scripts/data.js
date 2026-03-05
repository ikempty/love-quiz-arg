(function () {
const questionBank = window.QuestionBank || {};
const QUESTION_BANK = questionBank.QUESTION_BANK || [];
const pickQuestionSet =
  questionBank.pickQuestionSet ||
  ((count) => {
    const size = Math.max(1, Math.min(count, QUESTION_BANK.length));
    return QUESTION_BANK.slice(0, size);
  });

const GAME_CONFIG = {
  totalRounds: 5,
  readCharIntervalMs: 84,
  defaultRoundTimeSec: 12,
  overlayAutoDelayMs: 1300,
  unlockRule: {
    minScore: 60,
    minCorrect: 3
  }
};

// 表示名はこの20名からランダムに選択。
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

// behaviorScript は問題ごとの相手行動設定。buzzMs=null で押さない。
const OPPONENTS = [
  {
    id: "o1",
    name: "水城 レン",
    behaviorScript: [
      { buzzMs: 2500, answerDelayMs: 1100, result: "correct" },
      { buzzMs: 2200, answerDelayMs: 900, result: "wrong" },
      { buzzMs: 3000, answerDelayMs: 1200, result: "correct" },
      { buzzMs: null, answerDelayMs: 0, result: "skip" },
      { buzzMs: 2600, answerDelayMs: 1000, result: "correct" }
    ]
  },
  {
    id: "o2",
    name: "東雲 ユイ",
    behaviorScript: [
      { buzzMs: 1700, answerDelayMs: 900, result: "correct" },
      { buzzMs: 1400, answerDelayMs: 1000, result: "correct" },
      { buzzMs: 2100, answerDelayMs: 800, result: "wrong" },
      { buzzMs: 1600, answerDelayMs: 900, result: "correct" },
      { buzzMs: 1800, answerDelayMs: 1000, result: "correct" }
    ]
  },
  {
    id: "o3",
    name: "神谷 ソラ",
    behaviorScript: [
      { buzzMs: null, answerDelayMs: 0, result: "skip" },
      { buzzMs: 3200, answerDelayMs: 1300, result: "wrong" },
      { buzzMs: 3400, answerDelayMs: 1200, result: "correct" },
      { buzzMs: 2900, answerDelayMs: 1100, result: "correct" },
      { buzzMs: 2800, answerDelayMs: 1300, result: "wrong" }
    ]
  }
];

const NOTICE_COPY = {
  banner: "追加チャレンジ: 通常キュー外セッションが1件あります。",
  modal: "通常モード外の検証タスクが1件キューされています。続行しますか。"
};

window.GameData = {
  GAME_CONFIG,
  OPPONENT_NAMES,
  OPPONENTS,
  NOTICE_COPY,
  QUESTION_BANK,
  pickQuestionSet
};

})();

