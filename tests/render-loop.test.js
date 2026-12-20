import { test } from "node:test";
import assert from "node:assert/strict";
import { renderLoop } from "../src/controls/render-loop.js";
function simulation(advance) {
  const callbacks = new Map(),
    timers = new Map(),
    frames = [];
  let id = 0,
    now = 0;
  const loop = renderLoop(
    (dt) => frames.push(dt),
    (fn) => {
      callbacks.set(++id, fn);
      return id;
    },
    (key) => callbacks.delete(key),
    advance,
    {
      performance: { now: () => now },
      setInterval(fn, delay) {
        assert.equal(delay, 1000);
        timers.set(++id, fn);
        return id;
      },
      clearInterval: (key) => timers.delete(key),
    },
  );
  return {
    loop,
    frames,
    callbacks,
    timers,
    // Deliver a single coalesced tick, regardless of how long the browser
    // has gone without firing this interval.
    tick(t) {
      now = t;
      for (const fn of [...timers.values()]) fn();
    },
    step(t) {
      now = t;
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

test("a hidden dive advances without rendering and flushes the fraction left on return", () => {
  const steps = [];
  const { loop, frames, callbacks, timers, step, tick } = simulation((dt) =>
    steps.push(dt),
  );
  loop.start();
  step(100);
  loop.background(true);
  assert.equal(callbacks.size, 0);
  step(600);
  loop.background(true);
  loop.start();
  assert.equal(timers.size, 1);
  tick(1475);
  assert.deepEqual(steps, Array(11).fill(0.125));
  step(1640);
  assert.deepEqual(frames, [0]);
  loop.background(false);
  loop.background(false);
  assert.equal(timers.size, 0);
  assert.equal(callbacks.size, 1);
  assert.ok(Math.abs(steps.reduce((a, b) => a + b, 0) - 1.54) < 1e-9);
  step(1660);
  step(1700);
  assert.deepEqual(frames, [0, 0, 0.04]);
  assert.equal(callbacks.size, 1);
});

test("starting hidden bounds work after sleep and discards the excess time", () => {
  let seconds = 0;
  const { loop, callbacks, timers, tick } = simulation((dt) => {
    assert.ok(dt > 0 && dt <= 0.125);
    seconds += dt;
  });
  loop.background(true);
  assert.equal(timers.size, 0);
  loop.start();
  assert.equal(timers.size, 1);
  assert.equal(callbacks.size, 0);
  tick(3600000);
  assert.equal(seconds, 60);
  tick(3601000);
  assert.equal(seconds, 61);
});

test("an explicit pause survives tab switches and cancels queued timer work", () => {
  let seconds = 0;
  const { loop, callbacks, timers, tick, step } = simulation((dt) => {
    seconds += dt;
  });
  loop.background(true);
  loop.start();
  tick(1000);
  const [queued] = timers.values();
  loop.stop();
  assert.equal(timers.size, 0);
  step(35000);
  queued();
  loop.background(false);
  assert.equal(callbacks.size, 0);
  loop.background(true);
  assert.equal(timers.size, 0);
  assert.equal(seconds, 1);
  loop.start();
  tick(36000);
  assert.equal(seconds, 2);
});

test("ending a dive during an interval or visibility change halts the current batch", () => {
  for (const returning of [false, true]) {
    let count = 0;
    const { loop, callbacks, timers, step, tick } = simulation(() => {
      count++;
      loop.stop();
    });
    loop.start();
    loop.background(true);
    if (returning) step(900);
    else tick(1000);
    loop.background(false);
    assert.equal(count, 1);
    assert.equal(timers.size, 0);
    assert.equal(callbacks.size, 0);
  }
});
