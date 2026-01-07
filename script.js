const game = {
  mode: "single",
  p1Score: 0,
  p2Score: 0,
  p1Rounds: 0,
  p2Rounds: 0,
  totalRolls: 0,
  totalDraws: 0,
  currentStreak: 0,
  streakPlayer: null,
  currentRound: 1,
  maxRounds: 5,
  targetScore: 20,
  isRolling: false,
};

const diceFaces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

const elements = {
  dice1: document.getElementById("dice1"),
  dice2: document.getElementById("dice2"),
  result: document.getElementById("result"),
  rollBtn: document.getElementById("rollBtn"),
  resetBtn: document.getElementById("resetBtn"),
  p1Score: document.getElementById("p1Score"),
  p2Score: document.getElementById("p2Score"),
  p1Rounds: document.getElementById("p1Rounds"),
  p2Rounds: document.getElementById("p2Rounds"),
  totalRolls: document.getElementById("totalRolls"),
  totalDraws: document.getElementById("totalDraws"),
  currentStreak: document.getElementById("currentStreak"),
  roundIndicator: document.getElementById("roundIndicator"),
  player1: document.getElementById("player1"),
  player2: document.getElementById("player2"),
  p1Name: document.getElementById("p1Name"),
  p2Name: document.getElementById("p2Name"),
  player1NameInput: document.getElementById("player1Name"),
  player2NameInput: document.getElementById("player2Name"),
};

// Update player names when input changes
elements.player1NameInput.addEventListener("input", (e) => {
  const name = e.target.value.trim() || "Player 1";
  elements.p1Name.textContent = name;
});

elements.player2NameInput.addEventListener("input", (e) => {
  const name = e.target.value.trim() || "Player 2";
  elements.p2Name.textContent = name;
});

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    document
      .querySelectorAll(".mode-btn")
      .forEach((b) => b.classList.remove("active"));
    e.target.classList.add("active");
    game.mode = e.target.dataset.mode;
    resetGame();
  });
});

elements.rollBtn.addEventListener("click", rollDice);
elements.resetBtn.addEventListener("click", resetGame);

function rollDice() {
  if (game.isRolling) return;

  if (game.mode === "best-of" && game.currentRound > game.maxRounds) {
    return;
  }

  if (
    game.mode === "target" &&
    (game.p1Score >= game.targetScore || game.p2Score >= game.targetScore)
  ) {
    return;
  }

  game.isRolling = true;
  elements.rollBtn.disabled = true;

  elements.dice1.classList.add("rolling");
  elements.dice2.classList.add("rolling");
  elements.player1.classList.remove("winner");
  elements.player2.classList.remove("winner");

  let rollCount = 0;
  const rollInterval = setInterval(() => {
    elements.dice1.textContent = diceFaces[Math.floor(Math.random() * 6)];
    elements.dice2.textContent = diceFaces[Math.floor(Math.random() * 6)];
    rollCount++;

    if (rollCount >= 10) {
      clearInterval(rollInterval);
      finishRoll();
    }
  }, 50);
}

function finishRoll() {
  const roll1 = Math.floor(Math.random() * 6) + 1;
  const roll2 = Math.floor(Math.random() * 6) + 1;

  elements.dice1.textContent = diceFaces[roll1 - 1];
  elements.dice2.textContent = diceFaces[roll2 - 1];

  setTimeout(() => {
    elements.dice1.classList.remove("rolling");
    elements.dice2.classList.remove("rolling");

    game.p1Score += roll1;
    game.p2Score += roll2;
    game.totalRolls++;

    updateScores();

    if (roll1 > roll2) {
      game.p1Rounds++;
      const p1Name = elements.p1Name.textContent;
      elements.result.textContent = `🏆 ${p1Name} Wins This Round!`;
      elements.player1.classList.add("winner");
      updateStreak(1);
    } else if (roll2 > roll1) {
      game.p2Rounds++;
      const p2Name = elements.p2Name.textContent;
      elements.result.textContent = `🏆 ${p2Name} Wins This Round!`;
      elements.player2.classList.add("winner");
      updateStreak(2);
    } else {
      game.totalDraws++;
      elements.result.textContent = "🤝 It's a Draw!";
      game.currentStreak = 0;
      game.streakPlayer = null;
    }

    if (game.mode === "best-of") {
      game.currentRound++;
    }

    updateStats();
    checkGameEnd();

    game.isRolling = false;
    elements.rollBtn.disabled = false;
  }, 500);
}

function updateStreak(player) {
  if (game.streakPlayer === player) {
    game.currentStreak++;
  } else {
    game.currentStreak = 1;
    game.streakPlayer = player;
  }
}

function updateScores() {
  elements.p1Score.textContent = game.p1Score;
  elements.p2Score.textContent = game.p2Score;
  elements.p1Rounds.textContent = game.p1Rounds;
  elements.p2Rounds.textContent = game.p2Rounds;
}

function updateStats() {
  elements.totalRolls.textContent = game.totalRolls;
  elements.totalDraws.textContent = game.totalDraws;
  elements.currentStreak.textContent = game.currentStreak;

  if (game.mode === "best-of") {
    elements.roundIndicator.textContent = `Round ${game.currentRound - 1} of ${
      game.maxRounds
    }`;
  } else if (game.mode === "target") {
    elements.roundIndicator.textContent = `Race to ${game.targetScore} points!`;
  } else {
    elements.roundIndicator.textContent = "";
  }
}

function checkGameEnd() {
  let gameOver = false;
  let winner = "";
  const p1Name = elements.p1Name.textContent;
  const p2Name = elements.p2Name.textContent;

  if (game.mode === "best-of" && game.currentRound > game.maxRounds) {
    gameOver = true;
    if (game.p1Rounds > game.p2Rounds) {
      winner = `🎉 ${p1Name} Wins the Match!`;
    } else if (game.p2Rounds > game.p1Rounds) {
      winner = `🎉 ${p2Name} Wins the Match!`;
    } else {
      winner = "🤝 Match Tied!";
    }
  } else if (game.mode === "target") {
    if (game.p1Score >= game.targetScore && game.p2Score >= game.targetScore) {
      gameOver = true;
      winner =
        game.p1Score > game.p2Score
          ? `🎉 ${p1Name} Wins!`
          : `🎉 ${p2Name} Wins!`;
    } else if (game.p1Score >= game.targetScore) {
      gameOver = true;
      winner = `🎉 ${p1Name} Reaches Target First!`;
    } else if (game.p2Score >= game.targetScore) {
      gameOver = true;
      winner = `🎉 ${p2Name} Reaches Target First!`;
    }
  }

  if (gameOver) {
    elements.result.textContent = winner;
    elements.rollBtn.disabled = true;
  }
}

function resetGame() {
  game.p1Score = 0;
  game.p2Score = 0;
  game.p1Rounds = 0;
  game.p2Rounds = 0;
  game.totalRolls = 0;
  game.totalDraws = 0;
  game.currentStreak = 0;
  game.streakPlayer = null;
  game.currentRound = 1;
  game.isRolling = false;

  elements.dice1.textContent = "?";
  elements.dice2.textContent = "?";
  elements.result.textContent = "Click Roll to Start!";
  elements.rollBtn.disabled = false;

  elements.player1.classList.remove("winner");
  elements.player2.classList.remove("winner");

  updateScores();
  updateStats();
}

updateStats();
