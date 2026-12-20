import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createDeck,
  stride,
  entryDuration,
  entryLimit,
  ladderOffset,
  railSpread,
} from "../src/boats/deck.js";
import { Scene, ShaderLib } from "three";
import { createBoat } from "../src/boats/boat.js";
import { region } from "../src/controls/navigation.js";
import { sites } from "../src/sites/sites.js";
import { extraViews } from "../src/sites/views.js";

function walk(deck, n, forward, side, docked) {
  for (let step = 0; step < n; step++)
    if (deck.update(0.025, forward, side, 0, docked)) return true;
  return false;
}

test("A new dive starts on the aft platform. Helm and stride both clear the equipment station", () => {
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

test("Forward walking through the stern flows into a centred stride, including touch input", () => {
  for (const docked of [false, true]) {
    for (const [forward, side, x, yaw] of [
      [1, 0, 0, Math.PI],
      [1, 0, -entryLimit, Math.PI],
      [1, 0, entryLimit, Math.PI],
      [0.56, 0.08, -0.22, Math.PI + 0.15],
      [0.76, -0.07, 0.24, -Math.PI + 0.12],
    ]) {
      const d = createDeck();
      Object.assign(d, { x, yaw });
      let launched = false;
      for (let i = 0; i < 80 && !launched; i++) {
        const before = d.x;
        launched = d.update(0.025, forward, side, 0, docked);
        assert.ok(Math.abs(d.x - before) < 0.037, "no sideways snap");
        assert.equal(d.target, "");
      }
      assert.ok(launched);
      assert.equal(d.z, 8.68);
      assert.equal(d.x, 0);
      assert.ok(Math.cos(d.yaw) < -0.999);
    }
  }
});

test("Both ladders leave the whole stride lane open above and below the platform", () => {
  const scene = new Scene();
  createBoat(scene, { boat: [0, 0] });
  const { position } = scene
    .getObjectByName("Dive boat")
    .children.find((m) => m.geometry?.attributes.lampPower).geometry.attributes;
  const rungs = [new Set(), new Set()];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    if ((z > 9.02 && y < 1.9) || (z > 8.15 && y > 1.2 && y < 3.1))
      assert.ok(
        Math.abs(x) > entryLimit + 0.32,
        `obstruction at ${x}, ${y}, ${z}`,
      );
    if (z < 9.02 || y > 1.02) continue;
    const lane = Math.abs(Math.abs(x) - ladderOffset);
    if (lane > railSpread - 0.03 || lane < 0.26) continue;
    const iStep = Math.round((y + 1.17) / 0.304);
    if (Math.abs(y + 1.17 - iStep * 0.304) < 0.05) rungs[+(x > 0)].add(iStep);
  }
  for (const ladder of rungs)
    assert.deepEqual(ladder, new Set([0, 1, 2, 3, 4, 5, 6, 7]));
});

test("Boarding chooses the nearer side, climbs clear and crosses on deck", () => {
  for (const sign of [-1, 1])
    for (const heading of [0, Math.PI / 2, -1.87, Math.PI]) {
      const d = createDeck();
      d.reboard(
        sign * 3 * Math.cos(heading) - 11 * Math.sin(heading),
        sign * 3 * Math.sin(heading) + 11 * Math.cos(heading),
        heading,
      );
      assert.equal(d.ladderSide, sign);
      const start = d.boardingPose();
      assert.equal(start.x, sign * ladderOffset);
      assert.ok(start.z > 9.58 && start.drop > 2.5);
      while (d.climb > 0) {
        const p = d.boardingPose();
        if (p.z > 8.25) assert.equal(p.x, sign * ladderOffset);
        if (p.z < 8.98) assert.equal(p.drop, 0);
        assert.ok(!d.update(0.025, 0, 0, 0, true));
      }
      const end = d.boardingPose();
      assert.ok(end.x === 0);
      assert.ok(Math.abs(end.z - d.z) < 0.001);
      assert.ok(!d.onPier());
    }
});

test("Reboarding and pausing at the edge never carry the diver into the water", () => {
  const d = createDeck();
  d.yaw = Math.PI;
  d.climb = 1.32;
  assert.equal(walk(d, 52, 1, 0, false), false);
  assert.equal(d.z, 7.96);
  assert.equal(walk(d, 19, 1, 0, false), false);
  const edge = d.z;
  assert.ok(edge > 8.5);
  assert.equal(walk(d, 100, 0, 0, false), false);
  assert.equal(d.z, edge);
  assert.equal(walk(d, 5, 1, 0, false), true);
});

test("Backing up, strafing, approaching diagonally, and using the helm cannot launch a stride", () => {
  const d = createDeck();
  assert.equal(walk(d, 40, -1, 0, false), false);
  assert.equal(d.z, 8.68);
  d.yaw = Math.PI / 2;
  assert.equal(walk(d, 30, 0, 1, false), false);
  for (const side of [-1, 1]) {
    d.x = side * 0.54;
    d.z = 7.96;
    d.yaw = Math.PI + side * 0.82;
    assert.equal(walk(d, 45, 1, 0, false), false);
  }
  d.walkTo("wheel");
  assert.equal(walk(d, 280, 1, 0, false), false);
  assert.ok(d.driving);
  d.walkTo("");
  d.yaw = Math.PI;
  assert.ok(walk(d, 330, 1, 0, false));
});

test("The port gate routes a docked walker in front of both ladder posts", () => {
  const d = createDeck();
  d.z = 8.36;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 140; i++) {
      assert.ok(!d.update(0.025, 0, side, 0, true));
      for (const edge of [-1, 1])
        assert.ok(
          Math.hypot(d.x + ladderOffset + edge * railSpread, d.z - 8.36) > 0.33,
        );
    }
    assert.equal(d.onPier(), side < 0);
  }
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

test("Manual and guided walks skirt both sides of the rack without blocking the stern", () => {
  for (const guided of [false, true])
    for (const sign of [-1, 1]) {
      const d = createDeck();
      d.x = sign * 0.27;
      if (guided) d.walkTo("wheel");
      let crossed = 0;
      for (let i = 0; i < 400 && d.z > -2.3; i++) {
        d.update(0.025, 1, 0, 0, false);
        if (d.z > 2 && d.z < 5.2) {
          assert.ok(sign * d.x >= 0.87 && sign * d.x < 1.4);
          assert.ok(d.cameraReach(d.z, 0, -1, 2.43) > 1.06);
          crossed++;
        }
      }
      assert.ok(crossed > 40);
      assert.equal(d.z, -2.3);
      if (guided) d.walkTo("entry");
      else d.yaw = Math.PI;
      assert.ok(walk(d, 400, 1, 0, false));
      assert.equal(d.x, 0);
    }
});

test("A backward stride reverses foot travel, a side step rotates the body, and the rack blocks a crossing", () => {
  const d = createDeck();
  d.x = 1.12;
  d.z = 3.6;
  walk(d, 5, -1, 0, false);
  assert.ok(d.phase < 0);
  walk(d, 5, 0, -1, false);
  assert.ok(d.bodyOffset < -0.4);
  walk(d, 90, 0, -1, false);
  assert.ok(d.x >= 0.87);
  assert.ok(Math.abs(d.bodyOffset) < 0.01);
  assert.ok(d.effort < 0.01);
});

test("The widened hull clears the existing waterline collision boundary", () => {
  const scene = new Scene();
  createBoat(scene, { boat: [0, 0] });
  const p = scene.getObjectByName("Painted hull").geometry.attributes.position;
  let beam = 0;
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i));
    beam = Math.max(beam, x * 2);
    if (p.getY(i) <= 0) assert.ok(x < 3.08);
  }
  assert.ok(beam >= 6.3 && beam < 6.6);
});

test("night lights follow the boat without extra lights or shadow passes", () => {
  const scene = new Scene();
  createBoat(scene, { boat: [6, -5] });
  const boat = scene.getObjectByName("Dive boat");
  const equipment = boat.children.filter(
    (m) => m.geometry?.attributes.lampPower,
  );
  assert.equal(equipment.length, 1);
  assert.equal(scene.getObjectsByProperty("isLight", true).length, 0);
  const [fixed] = equipment;
  assert.ok(fixed.castShadow && fixed.receiveShadow);
  const { lampPower, position, color } = fixed.geometry.attributes;
  const fixtures = new Set();
  for (let i = 0; i < lampPower.count; i++) {
    if (!lampPower.getX(i)) continue;
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    if (y > 0) {
      assert.ok(Math.abs(y - 3.38) < 0.06 && Math.abs(x) < 0.36);
      const station = Math.round(z / 5) * 5;
      assert.ok(Math.abs(z - station) < 0.75);
      assert.ok(color.getX(i) > color.getZ(i));
      fixtures.add(station);
    } else {
      assert.ok(Math.abs(x) > 0.77 && y < -0.1 && z > 8.75);
      assert.ok(color.getZ(i) > color.getX(i));
      fixtures.add(x < 0 ? "port" : "starboard");
    }
  }
  assert.deepEqual(fixtures, new Set([-5, 0, 5, 10, "port", "starboard"]));
  const shader = { ...ShaderLib.phong, uniforms: {} };
  fixed.material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /totalEmissiveRadiance \+= litLens/);
  const { workLights } = shader.uniforms;
  assert.equal(workLights.value, 0);
  scene.userData.boatLights(true);
  assert.equal(workLights.value, 1);
  scene.userData.boatLights(false);
  assert.equal(workLights.value, 0);
});
