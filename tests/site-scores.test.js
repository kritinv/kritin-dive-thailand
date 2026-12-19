import { test } from "node:test";
import assert from "node:assert/strict";
import { sites } from "../src/sites/sites.js";
import { siteInventory } from "../src/sites/site-inventory.js";
import { scoreSites } from "../src/sites/site-scores.js";

test("Every site has a reproducible dive score independent of map order", () => {
  const scores = scoreSites(sites, siteInventory);
  const reversed = scoreSites([...sites].reverse(), siteInventory);
  assert.equal(scores.size, sites.length);
  assert.equal(Object.keys(siteInventory).length, sites.length);
  for (const { index, name } of sites) {
    const score = scores.get(index);
    assert.deepEqual(score, reversed.get(index), name);
    for (const value of Object.values(score))
      assert.ok(value >= 1 && value <= 5, name);
  }
});

test("The atlas spans the full five-star scale across regions", () => {
  const scores = [...scoreSites(sites, siteInventory).values()].map(
    (s) => s.score,
  );
  assert.equal(Math.min(...scores), 1);
  assert.equal(Math.max(...scores), 5);
  assert.equal(new Set(scores.map(Math.round)).size, 5);
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  assert.ok(Math.abs(mean - 3) < 1e-12);
});

test("Equal rankings share a midpoint and a single site gets a neutral score", () => {
  const scenes = [0, 1, 3].map((index) => ({
    index,
    maxDepth: 30,
    points: [
      ["Shallow", 0, 1],
      ["Deep", 0, 28],
    ],
  }));
  const inventory = {
    0: [12, 500, 300, 7],
    1: [12, 500, 300, 7],
    3: [22, 540, 400, 7],
  };
  const scores = scoreSites(scenes, inventory);
  assert.deepEqual(scores.get(0), scores.get(1));
  assert.equal(scores.get(0).score, 2);
  assert.equal(scores.get(3).score, 5);
  assert.equal(scores.get(3).exploration, 3);
  assert.equal(scoreSites([scenes[0]], inventory).get(0).score, 3);
});

test("Wreck growth and additional chart viewpoints count toward separate dimensions", () => {
  const wreck = sites.find((s) => s.index === 40);
  const clone = { ...wreck, index: 6 };
  const inventory = { 40: [30, 5000, 4000, 7], 6: [30, 5000, 1000, 7] };
  const scores = scoreSites([wreck, clone], inventory);
  const a = scores.get(40),
    b = scores.get(6);
  assert.equal(a.wildlife, b.wildlife);
  assert.equal(a.scenery, 5);
  assert.equal(b.scenery, 1);
  assert.ok(a.exploration > b.exploration);
});
