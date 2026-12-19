import { test } from "node:test";
import assert from "node:assert/strict";
import { renderLoop } from "../src/controls/render-loop.js";
function simulation() {
  const callbacks = new Map(),
    frames = [];
  let id = 0;
  const loop = renderLoop(
    (dt) => frames.push(dt),
    (fn) => {
      callbacks.set(++id, fn);
      return id;
    },
    (key) => callbacks.delete(key),
  );
  return {
    loop,
    frames,
    callbacks,
    step(t) {
      for (const [key, fn] of [...callbacks]) {
        callbacks.delete(key);
        fn(t);
      }
    },
  };
}
test("battery saver keeps the same simulation time at 30 fps across displays", () => {
  for (const hz of [60, 90, 120, 144]) {
    const { loop, step, frames } = simulation();
    loop.start();
    for (let i = 0; i <= hz; i++) step((i * 1000) / hz);
    assert.equal(frames.length, 31);
    assert.ok(Math.abs(1 - frames.reduce((a, b) => a + b, 0)) < 1e-6);
  }
});
test("pause releases callbacks and returning from a modal never catches up", () => {
  const { loop, step, frames, callbacks } = simulation();
  loop.cap(false);
  loop.start();
  loop.start();
  assert.equal(callbacks.size, 1);
  step(0);
  step(10);
  loop.stop();
  assert.equal(callbacks.size, 0);
  step(50000);
  loop.start();
  step(80000);
  assert.deepEqual(frames, [0, 0.01, 0]);
  loop.cap(true);
  step(80010);
  step(80015);
  assert.equal(frames.length, 4);
});
