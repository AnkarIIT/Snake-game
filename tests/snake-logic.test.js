import test from "node:test";
import assert from "node:assert/strict";

import {
  advanceState,
  createFoodPosition,
  createInitialState,
  getNextDirection,
  isOutOfBounds
} from "../src/snake-logic.js";

test("initial state starts with a three segment snake and food away from the snake", () => {
  const state = createInitialState(() => 0, 8);

  assert.equal(state.snake.length, 3);
  assert.deepEqual(state.snake[0], { x: 4, y: 4 });
  assert.notDeepEqual(state.food, state.snake[0]);
  assert.equal(state.status, "running");
});

test("snake moves forward one cell per tick", () => {
  const state = {
    size: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    direction: "right",
    queuedDirection: "right",
    food: { x: 7, y: 7 },
    score: 0,
    status: "running"
  };

  const nextState = advanceState(state, "right", () => 0);

  assert.deepEqual(nextState.snake, [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 2, y: 3 }
  ]);
  assert.equal(nextState.score, 0);
});

test("snake cannot reverse into itself in one move", () => {
  assert.equal(getNextDirection("right", "left"), "right");
  assert.equal(getNextDirection("up", "left"), "left");
});

test("eating food grows the snake and increases score", () => {
  const state = {
    size: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    direction: "right",
    queuedDirection: "right",
    food: { x: 4, y: 3 },
    score: 0,
    status: "running"
  };

  const nextState = advanceState(state, "right", () => 0);

  assert.equal(nextState.score, 1);
  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 4, y: 3 });
});

test("wall collisions end the game", () => {
  const state = {
    size: 5,
    snake: [
      { x: 4, y: 2 },
      { x: 3, y: 2 },
      { x: 2, y: 2 }
    ],
    direction: "right",
    queuedDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running"
  };

  const nextState = advanceState(state, "right", () => 0);

  assert.equal(nextState.status, "game-over");
});

test("self collisions end the game", () => {
  const state = {
    size: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 }
    ],
    direction: "up",
    queuedDirection: "up",
    food: { x: 5, y: 5 },
    score: 2,
    status: "running"
  };

  const nextState = advanceState(state, "right", () => 0);

  assert.equal(nextState.status, "game-over");
});

test("food placement only uses free cells", () => {
  const food = createFoodPosition(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 }
    ],
    () => 0,
    2
  );

  assert.deepEqual(food, { x: 1, y: 1 });
});

test("bounds helper reports positions outside the board", () => {
  assert.equal(isOutOfBounds({ x: -1, y: 0 }, 6), true);
  assert.equal(isOutOfBounds({ x: 5, y: 5 }, 6), false);
});
