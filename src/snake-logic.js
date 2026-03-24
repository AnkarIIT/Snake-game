export const GRID_SIZE = 16;
export const TICK_MS = 140;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const OPPOSITE_DIRECTION = {
  up: "down",
  down: "up",
  left: "right",
  right: "left"
};

export function createInitialState(random = Math.random, size = GRID_SIZE) {
  const center = Math.floor(size / 2);
  const snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center }
  ];

  return {
    size,
    snake,
    direction: "right",
    queuedDirection: "right",
    food: createFoodPosition(snake, random, size),
    score: 0,
    status: "running"
  };
}

export function advanceState(state, requestedDirection = state.queuedDirection, random = Math.random) {
  if (state.status !== "running") {
    return state;
  }

  const direction = getNextDirection(state.direction, requestedDirection);
  const vector = DIRECTIONS[direction];
  const nextHead = {
    x: state.snake[0].x + vector.x,
    y: state.snake[0].y + vector.y
  };

  const ateFood = positionsEqual(nextHead, state.food);
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);

  if (isOutOfBounds(nextHead, state.size) || bodyToCheck.some((segment) => positionsEqual(segment, nextHead))) {
    return {
      ...state,
      direction,
      queuedDirection: direction,
      status: "game-over"
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!ateFood) {
    nextSnake.pop();
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    queuedDirection: direction,
    food: ateFood ? createFoodPosition(nextSnake, random, state.size) : state.food,
    score: ateFood ? state.score + 1 : state.score
  };
}

export function getNextDirection(currentDirection, requestedDirection) {
  if (!requestedDirection) {
    return currentDirection;
  }

  return OPPOSITE_DIRECTION[currentDirection] === requestedDirection ? currentDirection : requestedDirection;
}

export function createFoodPosition(snake, random = Math.random, size = GRID_SIZE) {
  const freeCells = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.min(freeCells.length - 1, Math.floor(random() * freeCells.length));
  return freeCells[index];
}

export function positionsEqual(first, second) {
  return Boolean(first) && Boolean(second) && first.x === second.x && first.y === second.y;
}

export function isOutOfBounds(position, size = GRID_SIZE) {
  return position.x < 0 || position.y < 0 || position.x >= size || position.y >= size;
}
