import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createDivers } from "../src/divers/divers.js";
import { createSwimmer, finStroke } from "../src/controls/swimming.js";

function buddies(floor = () => -40, collide = () => {}) {
  const site = { spawn: [0, 10, 0], heading: 0 };
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(65, 1.5, 0.04, 650);
  const player = new T.Vector3(0, -10, 0);
  const swimmer = createSwimmer();
  const update = createDivers(scene, site, floor, collide);
  const group = scene.children.filter((o) => o.name.startsWith("Buddy"));
  const current = new T.Vector3();
  function move(time, heading) {
    camera.position.copy(player);
    camera.rotation.set(0, -heading, 0, "YXZ");
    camera.updateMatrixWorld();
    update(time, player, heading, 0, 0, false, swimmer.stroke, current, camera);
  }
  move(0, 0);
  return { group, player, current, move, camera };
}

test("buddies turn, coast, reverse and follow without snapping to the player", () => {
  const { group, player, move, camera } = buddies();
  assert.equal(group.length, 4);
  const samples = group.map((o) => {
    const screen = o.position.clone().project(camera);
    assert.ok(
      o.visible &&
        Math.abs(screen.x) < 1 &&
        Math.abs(screen.y) < 1 &&
        screen.z < 1,
    );
    return { p: o.position.clone(), v: new T.Vector3(), yaw: o.rotation.y };
  });
  let coast = false,
    back = false,
    scull = false;
  const dt = 1 / 40;
  for (let frame = 1; frame < 1500; frame++) {
    if (frame === 830) player.set(30, -6, 12);
    move(frame * dt, frame < 200 ? 0 : frame < 500 ? Math.PI : -Math.PI / 4);
    group.forEach((o, i) => {
      const sample = samples[i],
        yaw = o.rotation.y;
      const v = o.position.clone().sub(sample.p).divideScalar(dt);
      assert.ok(v.length() < 1.98);
      assert.ok(Math.abs(sample.yaw - yaw) < 1.47 * dt);
      assert.ok(v.distanceTo(sample.v) < 5.8 * dt);
      if (frame > 60 && v.length() < 0.16) coast = true;
      if (-v.x * Math.sin(yaw) - v.z * Math.cos(yaw) < -0.24) back = true;
      if (Math.abs(v.x * Math.cos(yaw) - v.z * Math.sin(yaw)) > 0.29)
        scull = true;
      sample.p.copy(o.position);
      sample.v.copy(v);
      sample.yaw = yaw;
    });
  }
  assert.ok(coast && back && scull);
  assert.ok(group[0].position.distanceTo(player) < 25);
  assert.ok(group[3].position.distanceTo(player) > 25);
});

test("companions avoid a wall across the entry and respond to current", () => {
  const floor = (x, z) => (x > 5 && z < -1 ? -3 : -22);
  const { group, move, current } = buddies(floor, (p) => {
    if (p.z < -10.5 && p.z > -11.5) p.z = p.z < -11 ? -11.5 : -10.5;
  });
  const start = group[0].position.clone();
  current.set(-0.39, 0, -0.18);
  for (let frame = 1; frame <= 400; frame++) {
    move(frame / 20, Math.sin(frame * 0.01));
    for (const o of group) {
      const { x, y, z } = o.position;
      assert.ok(o.visible && y >= floor(x, z) + 0.65 && z >= -10.5);
    }
  }
  assert.ok(group[0].position.distanceTo(start) > 1);
});

test("a feet-first descent eases into swimming trim as forward drive joins", () => {
  const s = createSwimmer(),
    p = new T.Vector3(0, 0.1, 0),
    water = new T.Vector3();
  s.reset(0, 1.04);
  let peak = 0;
  for (let frame = 0; frame < 300; frame++) {
    const pitch = s.pitch;
    s.step(p, 1 / 60, 0, 0, frame < 120 ? 0 : 1, 0, -1, 1, water);
    peak = Math.max(peak, 60 * Math.abs(pitch - s.pitch));
    if (frame === 119) {
      assert.ok(s.stroke.vent > 0.95 && s.pitch > 0.95);
      assert.ok(Math.abs(s.pitch + s.stroke.tilt) < 0.1);
      assert.ok(p.y < -1.2 && Math.abs(p.z) < 0.01);
    }
  }
  assert.ok(peak <= 1.581);
  assert.ok(s.pitch < -0.31 && s.stroke.vent < 0.01);
  assert.ok(p.y < -2.8 && p.z < -1.5);
  s.reset(0.39);
  s.step(p, 1 / 60, 0.39, 0, 0, 0, 0, 1, water);
  assert.ok(Math.abs(s.velocity.y) < 0.02 && Math.abs(s.pitch) < 0.01);
});

test("lateral strokes tuck the inside leg, feather the blades and swap sides", () => {
  const movement = { ...createSwimmer().stroke, forward: 0, turn: 0, side: 1 };
  const at = (phase, side, sign) =>
    finStroke({ ...movement, phase, side }, sign);
  const power = at(Math.PI * 0.5, 1, 1),
    recovery = at(Math.PI * 1.5, 1, 1);
  assert.ok(power.roll > recovery.roll + 0.8);
  assert.ok(power.knee > recovery.knee + 0.32);
  assert.ok(at(0, 1, 1).spread > at(Math.PI, 1, 1).spread + 0.32);
  assert.ok(at(Math.PI, 1, -1).knee < at(Math.PI, 1, 1).knee - 0.2);
  for (let phase = 0; phase < 2 * Math.PI; phase += 0.19) {
    const a = at(phase, 1, 1),
      b = at(phase, -1, -1);
    for (const joint of ["roll", "toe", "sweep", "spread", "twist"])
      assert.ok(Math.abs(a[joint] + b[joint]) < 1e-6);
  }
});

test("dyeing garment panels leaves mask glass, equipment and guide unchanged", () => {
  const scene = new T.Scene();
  scene.userData.party = {};
  const update = createDivers(
    scene,
    {},
    () => -30,
    () => {},
  );
  const player = scene.userData.player,
    guide = scene.userData.buddies[0];
  const { color, finish } = player.geometry.attributes;
  const original = color.array.slice(),
    buddy = guide.geometry.attributes.color.array.slice();
  update.setGear({ suit: "#de5c36" });
  const suit = color.array.slice();
  update.setGear({ mask: 0x78e099 });
  let maskChanges = 0,
    suitChanges = 0;
  for (let i = 0; i < color.count; i++) {
    if (suit[i * 3] !== original[i * 3]) {
      suitChanges++;
      assert.equal(color.getX(i), suit[i * 3]);
      assert.equal(finish.getX(i), 0);
    }
    if (suit[i * 3] !== color.getX(i)) {
      maskChanges++;
      assert.equal(finish.getX(i), 1);
    }
  }
  assert.ok(suitChanges > 1500 && maskChanges > 300);
  assert.deepEqual(guide.geometry.attributes.color.array, buddy);
  update.setGear({ suit: null, mask: null });
  assert.deepEqual(color.array, original);
});

test("regulator stays on its hose and recovers manually or after dive time elapses", () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(68, 1.54, 0.04, 550);
  const position = new T.Vector3(0, -13, 0),
    water = new T.Vector3();
  scene.userData.party = {
    active: true,
    selected: 1,
    waiting: [null, null],
    states: [null, null],
    positions: [new T.Vector3(0, -4, -99), position],
  };
  const update = createDivers(
    scene,
    {},
    () => -30,
    () => {},
  );
  const mouth = scene.getObjectByName("Player second stage");
  const guide = scene.getObjectByName("Buddy 1 second stage");
  const released = scene.getObjectByName("Released regulator");
  const cloud = scene.getObjectByName("Regulator bubbles").geometry;
  const rest = mouth.position.clone();
  const swimmer = createSwimmer();
  function draw(t, third = false) {
    camera.position.copy(position);
    camera.rotation.set(-0.57, 0.63, 0.15, "YXZ");
    camera.updateMatrixWorld();
    update(t, position, 0, 0, 0, third, swimmer.stroke, water, camera);
  }
  draw(0);
  assert.equal(update.regulatorOut, false);
  assert.equal(update.toggleRegulator(), true);
  for (let i = 1; i <= 90; i++) draw(i / 30);
  assert.ok(update.regulatorOut && released.visible);
  assert.ok(
    mouth.position.distanceTo(rest) > 0.23 &&
      mouth.position.distanceTo(rest) < 0.43,
  );
  assert.ok(guide.position.equals(rest));
  assert.equal(cloud.drawRange.count, 0);
  for (const aspect of [0.56, 1.7]) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    draw(3);
    const point = released.position.clone().project(camera);
    assert.ok(
      point.x > 0.2 && point.x < 0.86 && point.y > -0.84 && point.y < -0.3,
    );
  }
  draw(3.01, true);
  assert.ok(!released.visible && scene.userData.player.visible);
  assert.equal(update.toggleRegulator(), false);
  draw(3.31, true);
  assert.ok(mouth.position.distanceTo(rest) > 0.04);
  draw(3.82, true);
  assert.ok(mouth.position.equals(rest));
  assert.ok(cloud.drawRange.count > 0);
  update.toggleRegulator();
  draw(8.4);
  for (let i = 0; i < 120; i++) draw(8.4);
  assert.ok(update.regulatorOut);
  draw(10.61);
  assert.ok(
    !update.regulatorOut && !released.visible && mouth.position.equals(rest),
  );
  update.toggleRegulator();
  draw(11.2);
  update.recoverRegulator();
  assert.ok(!released.visible && mouth.position.equals(rest));
});
