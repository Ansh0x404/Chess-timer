// Game state
let gameState = {
  player1Time: 300, // in seconds
  player2Time: 300,
  currentPlayer: 1,
  isPaused: true,
  isGameOver: false,
  intervalId: null,
  configuredMinutes: 5,
  configuredSeconds: 0,
};

// DOM elements
const configScreen = document.getElementById("config-screen");
const gameScreen = document.getElementById("game-screen");
const gameoverScreen = document.getElementById("gameover-screen");

const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");
const startGameBtn = document.getElementById("start-game");

const player1Section = document.getElementById("player1-section");
const player2Section = document.getElementById("player2-section");
const player1Timer = document.getElementById("player1-timer");
const player2Timer = document.getElementById("player2-timer");

const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");

const winnerText = document.getElementById("winner-text");
const newGameBtn = document.getElementById("new-game");
const reconfigureGameBtn = document.getElementById("reconfigure-game-btn");
const reconfigureGameoverBtn = document.getElementById("reconfigure-gameover-btn");

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  setupEventListeners();
});

function setupEventListeners() {
  startGameBtn.addEventListener("click", startGame);

  player1Section.addEventListener("click", () => switchPlayer(1));
  player2Section.addEventListener("click", () => switchPlayer(2));

  pauseBtn.addEventListener("click", togglePause);
  resetBtn.addEventListener("click", resetGame);

  newGameBtn.addEventListener("click", newGame);
  reconfigureGameBtn.addEventListener("click", reconfigure);
  reconfigureGameoverBtn.addEventListener("click", reconfigure);
}

function startGame() {
  const minutes = parseInt(minutesInput.value) || 0;
  const seconds = parseInt(secondsInput.value) || 0;

  if (minutes === 0 && seconds === 0) {
    alert("Please set a time greater than 0");
    return;
  }

  const totalSeconds = minutes * 60 + seconds;

  gameState.player1Time = totalSeconds;
  gameState.player2Time = totalSeconds;
  gameState.configuredMinutes = minutes;
  gameState.configuredSeconds = seconds;
  gameState.currentPlayer = 1;
  gameState.isPaused = true;
  gameState.isGameOver = false;

  updateDisplay();
  showScreen("game");
  updatePlayerStates();
  updateControlsVisibility();
}

function switchPlayer(clickedPlayer) {
  if (gameState.isGameOver) return;

  // If game hasn't started yet (both players haven't moved)
  if (gameState.isPaused && gameState.currentPlayer === 1) {
    if (clickedPlayer === 1) {
      // Player 1 starts the game
      gameState.isPaused = false;
      startTimer();
      updatePlayerStates();
      updateControlsVisibility();
    }
    return;
  }

  // During active game
  if (!gameState.isPaused && clickedPlayer === gameState.currentPlayer) {
    // Switch to other player
    gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;
    updatePlayerStates();
  }
}

function startTimer() {
  if (gameState.intervalId) {
    clearInterval(gameState.intervalId);
  }

  gameState.intervalId = setInterval(() => {
    if (gameState.isPaused || gameState.isGameOver) return;

    if (gameState.currentPlayer === 1) {
      gameState.player1Time--;
      if (gameState.player1Time <= 0) {
        gameState.player1Time = 0;
        endGame(2);
      }
    } else {
      gameState.player2Time--;
      if (gameState.player2Time <= 0) {
        gameState.player2Time = 0;
        endGame(1);
      }
    }

    updateDisplay();
    updateWarningState();
  }, 1000);
}

function togglePause() {
  if (gameState.isGameOver) return;

  gameState.isPaused = !gameState.isPaused;
  pauseBtn.textContent = gameState.isPaused ? "Resume" : "Pause";

  if (!gameState.isPaused) {
    startTimer();
  }

  updatePlayerStates();
  updateControlsVisibility();
}

function resetGame() {
  const totalSeconds = gameState.configuredMinutes * 60 + gameState.configuredSeconds;

  if (gameState.intervalId) {
    clearInterval(gameState.intervalId);
  }

  gameState.player1Time = totalSeconds;
  gameState.player2Time = totalSeconds;
  gameState.currentPlayer = 1;
  gameState.isPaused = true;
  gameState.isGameOver = false;

  pauseBtn.textContent = "Pause";

  updateDisplay();
  updatePlayerStates();
  updateControlsVisibility();
}

function endGame(winner) {
  gameState.isGameOver = true;
  gameState.isPaused = true;

  if (gameState.intervalId) {
    clearInterval(gameState.intervalId);
  }

  winnerText.textContent = `Player ${winner} Wins!`;
  showScreen("gameover");
}

function newGame() {
  resetGame();
  showScreen("game");
}

function reconfigure() {
  if (gameState.intervalId) {
    clearInterval(gameState.intervalId);
  }

  gameState.isPaused = true;
  gameState.isGameOver = false;

  showScreen("config");
}

function updateDisplay() {
  player1Timer.textContent = formatTime(gameState.player1Time);
  player2Timer.textContent = formatTime(gameState.player2Time);
}

function updatePlayerStates() {
  player1Section.classList.remove("active", "inactive");
  player2Section.classList.remove("active", "inactive");

  if (!gameState.isPaused && !gameState.isGameOver) {
    if (gameState.currentPlayer === 1) {
      player1Section.classList.add("active");
      player2Section.classList.add("inactive");
    } else {
      player2Section.classList.add("active");
      player1Section.classList.add("inactive");
    }
  }
}
function updateControlsVisibility() {
  if (gameState.isPaused) {
    resetBtn.classList.remove("hidden");
    reconfigureGameBtn.classList.remove("hidden");
  } else {
    resetBtn.classList.add("hidden");
    reconfigureGameBtn.classList.add("hidden");
  }
}

function updateWarningState() {
  // Add warning animation when time is less than 10 seconds
  if (gameState.player1Time <= 10 && gameState.player1Time > 0) {
    player1Section.classList.add("time-warning");
  } else {
    player1Section.classList.remove("time-warning");
  }

  if (gameState.player2Time <= 10 && gameState.player2Time > 0) {
    player2Section.classList.add("time-warning");
  } else {
    player2Section.classList.remove("time-warning");
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

function showScreen(screen) {
  configScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  gameoverScreen.classList.add("hidden");

  if (screen === "config") {
    configScreen.classList.remove("hidden");
  } else if (screen === "game") {
    gameScreen.classList.remove("hidden");
  } else if (screen === "gameover") {
    gameoverScreen.classList.remove("hidden");
  }
}
