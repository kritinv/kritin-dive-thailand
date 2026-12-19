import { test } from "node:test";
import assert from "node:assert/strict";
import { createDeck, stride, entryDuration } from "../src/boats/deck.js";
import { region } from "../src/controls/navigation.js";
import { sites } from "../src/sites/sites.js";
import { extraViews } from "../src/sites/views.js";

function walk(deck, n, forward, side, docked) {
  for (let step = 0; step < n; step++)
    if (deck.update(0.025, forward, side, 0, docked)) return true;
  return false;
}

test("A new dive starts on the aft platform. Helm and stride both use the centre aisle", () => {
  const d = createDeck();
  assert.equal(d.driving, false);
  assert.equal(d.engine, false);
  assert.ok(d.z > 7.5 && d.z < 8.9);
  walk(d, 300, 0, -1, false);
  assert.ok(d.x > -0.7);
  d.walkTo("wheel");
  walk(d, 240, 0, 0, false);
  assert.equal(d.driving, true);
  assert.ok(d.z < -2);
  d.walkTo("entry");
  assert.ok(walk(d, 270, 0, 0, false));
  assert.ok(d.z > 8.5 && d.z < 8.9);
  assert.ok(Math.cos(d.yaw) < -0.96);
});

test("Walk ashore, explore the pontoon and return via the gangway", () => {
  for (const target of ["entry", "wheel"]) {
    const d = createDeck();
    walk(d, 144, 0, -1, true);
    assert.ok(d.onPier());
    walk(d, 265, 1, 0, true);
    assert.ok(d.z < 1);
    walk(d, 60, 0, 1, true);
    assert.ok(d.onPier());
    d.walkTo(target);
    assert.equal(walk(d, 720, 0, 0, true), target === "entry");
    assert.ok(!d.onPier());
    assert.equal(d.driving, target === "wheel");
  }
});

test("The giant stride clears the platform, closes the legs and settles into trim", () => {
  for (const start of [2.46, 2.69, 2.86]) {
    let prev = stride(0, start);
    for (let i = 1; i <= 120; i++) {
      const pose = stride((entryDuration * i) / 120, start);
      assert.ok(pose.height <= prev.height);
      assert.ok(pose.travel >= prev.travel);
      if (pose.height < 1.53) assert.ok(8.68 + 2.67 * pose.travel > 9.58);
      prev = pose;
    }
    assert.ok(Math.abs(prev.height + 1.12) < 0.001);
    assert.equal(prev.trim, 1);
    assert.equal(prev.split, 0);
  }
});

test("Separate selector regions and named wreck viewpoints", () => {
  const get = (id) => sites.find((site) => site.index === id);
  assert.equal(region(get(6)), "Chumphon");
  assert.equal(region(get(11)), "Koh Tao");
  for (const id of [9, 10, 11])
    assert.match(extraViews(get(id))[0][0], /grouper/);
  assert.equal(extraViews(get(40)).length, 3);
});
