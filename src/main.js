import {
  GRID_SIZE,
  TICK_MS,
  advanceState,
  createInitialState,
  positionsEqual
} from "./snake-logic.js";

const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const statusElement = document.querySelector("#status");
const messageElement = document.querySelector("#message");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const directionButtons = document.querySelectorAll("[data-direction]");

const cells = [];
let state = createInitialState();
let queuedDirection = state.direction;
let intervalId = null;

function buildBoard() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    fragment.appendChild(cell);
    cells.push(cell);
  }

  boardElement.appendChild(fragment);
}

function getCellIndex({ x, y }) {
  return y * GRID_SIZE + x;
}

function render() {
  for (const cell of cells) {
    cell.className = "cell";
  }

  state.snake.forEach((segment, index) => {
    const cell = cells[getCellIndex(segment)];
    if (!cell) {
      return;
    }

    cell.classList.add("snake");
    if (index === 0) {
      cell.classList.add("head");
    }
  });

  if (state.food) {
    const foodCell = cells[getCellIndex(state.food)];
    foodCell?.classList.add("food");
  }

  scoreElement.textContent = String(state.score);
  statusElement.textContent =
    state.status === "game-over" ? "Game Over" : state.status === "paused" ? "Paused" : "Running";
  messageElement.textContent =
    state.status === "game-over"
      ? "Game over. Restart to play again."
      : state.status === "paused"
        ? "Paused. Press Space or Pause to resume."
        : "Eat food, grow longer, and avoid walls or yourself.";
  pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";
}

function startLoop() {
  stopLoop();
  intervalId = window.setInterval(() => {
    state = advanceState(state, queuedDirection);
    queuedDirection = state.direction;

    if (state.food === null && state.status === "running") {
      state = { ...state, status: "game-over" };
    }

    if (state.status === "game-over") {
      stopLoop();
    }

    render();
  }, TICK_MS);
}

function stopLoop() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function setDirection(nextDirection) {
  queuedDirection = nextDirection;
}

function restartGame() {
  state = createInitialState();
  queuedDirection = state.direction;
  render();
  startLoop();
}

function togglePause() {
  if (state.status === "game-over") {
    return;
  }

  if (state.status === "paused") {
    state = { ...state, status: "running" };
    render();
    startLoop();
    return;
  }

  state = { ...state, status: "paused" };
  stopLoop();
  render();
}

function handleKeydown(event) {
  const keyToDirection = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    W: "up",
    a: "left",
    A: "left",
    s: "down",
    S: "down",
    d: "right",
    D: "right"
  };

  if (event.code === "Space") {
    event.preventDefault();
    togglePause();
    return;
  }

  const nextDirection = keyToDirection[event.key];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();

  if (state.status === "game-over") {
    restartGame();
  }

  if (state.status === "paused") {
    togglePause();
  }

  setDirection(nextDirection);
}

buildBoard();
render();
startLoop();

document.addEventListener("keydown", handleKeydown);
pauseButton.addEventListener("click", togglePause);
restartButton.addEventListener("click", restartGame);

directionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const { direction } = button.dataset;
    if (!direction) {
      return;
    }

    if (state.status === "game-over") {
      restartGame();
    }

    if (state.status === "paused") {
      togglePause();
    }

    setDirection(direction);
  });
});
