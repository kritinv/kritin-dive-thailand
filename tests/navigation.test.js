import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene } from "three";
import { createNavigation } from "../src/controls/navigation.js";

function berth() {
  const site = {
    index: 40,
    radius: 100,
    dock: [0, -138],
    boat: [55, -25],
    coastBlocked: () => false,
  };
  const nav = createNavigation(
    site,
    () => -30,
    () => {},
    new Scene(),
  );
  const advance = (seconds, throttle = 0, rudder = 0) => {
    for (let i = 0; i < seconds * 25; i++) nav.update(0.04, throttle, rudder);
  };
  assert.ok(nav.destination("dock"));
  advance(30);
  assert.ok(nav.docked);
  return { nav, site, advance };
}

test("Short walk-offs stay in the open lane even with one landing obstructed", () => {
  const site = {
    index: 40,
    radius: 100,
    boat: [0, 0],
    dock: [0, -138],
    coastBlocked: () => false,
  };
  const nav = createNavigation(
    site,
    () => -20,
    () => {},
    new Scene(),
  );
  assert.deepEqual(nav.jump(0.51), [0.51, 11.35]);
  site.coastBlocked = (x, z) => x > 0.4 && z > 10;
  assert.deepEqual(nav.jump(0.51), [0, 11.35]);
});

test("holding forward backs clear of the pier and turns seaward before accelerating", () => {
  const { nav, site, advance } = berth();
  advance(1, 0, 1);
  assert.ok(nav.docked);
  let lastZ = site.boat[1];
  for (let i = 0; i < 350; i++) {
    const heading = nav.yaw;
    nav.update(0.04, 1, 0);
    assert.ok(!nav.docked && site.boat[1] >= lastZ);
    assert.ok(Math.abs(nav.yaw - heading) < 0.052);
    if (nav.yaw > 0) assert.ok(site.boat[1] - site.dock[1] > 26);
    lastZ = site.boat[1];
  }
  assert.ok(
    !nav.castingOff && nav.speed > 9 && site.boat[1] - site.dock[1] > 50,
  );
  assert.equal(nav.yaw, Math.PI);
});

test("astern, stop and resumed casting off preserve the player's chosen direction", () => {
  const { nav, site, advance } = berth();
  advance(1, 1);
  assert.ok(nav.castingOff);
  nav.anchor();
  const paused = [...site.boat];
  advance(2);
  assert.deepEqual(site.boat, paused);
  assert.ok(!nav.castingOff);
  advance(10, -1);
  assert.ok(nav.speed < -3 && !nav.castingOff && !nav.docked);
  assert.equal(nav.yaw, 0);
});

test("an automatic destination takes over a manual departure", () => {
  const { nav, site, advance } = berth();
  advance(8, 1);
  assert.ok(nav.castingOff && nav.yaw > 0);
  assert.ok(nav.destination("buoy"));
  advance(30);
  assert.ok(nav.anchored && !nav.castingOff);
  assert.ok(
    Math.hypot(site.boat[0] - nav.buoy[0], site.boat[1] - nav.buoy[1]) < 2,
  );
});
