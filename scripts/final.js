(function () {
  if (!window.ArgSecure.requireInvited() || !window.ArgSecure.requireGatePassed()) {
    return;
  }

  const state = window.ArgState.load();
  if (!window.ArgState.canAccessFinal(state)) {
    window.location.href = "portal.html";
    return;
  }

  const ui = {
    status: document.getElementById("finalStatus"),
    keyLine: document.getElementById("keyLine"),
    logList: document.getElementById("activityList"),
    backButton: document.getElementById("backPortalButton")
  };

  ui.status.textContent = "登録完了。評価は開始時点から継続して記録されていました。";
  ui.status.className = "state-text good";
  ui.keyLine.textContent = `KEYS: ${state.keys.key1} / ${state.keys.key2} / ${state.keys.key3}`;

  const activity = state.activity_log || {};
  const rows = [
    `検索回数: ${activity.searchCount || 0}`,
    `閲覧資料数: ${activity.viewCount || 0}`,
    `検索誤入力: ${activity.wrongSearchCount || 0}`,
    `ゲート誤入力: ${activity.wrongGateCount || 0}`,
    `提出失敗: ${activity.wrongSubmitCount || 0}`,
    `クイズ挑戦: ${activity.quizAttempts || 0}`,
    `クイズ正答合計: ${activity.quizCorrect || 0}`,
    `最終検索語: ${(state.last_search_terms || []).slice(0, 5).join(" / ") || "なし"}`
  ];

  ui.logList.innerHTML = rows.map((row) => `<li>${row}</li>`).join("");

  ui.backButton.addEventListener("click", () => {
    window.location.href = "portal.html";
  });
})();
