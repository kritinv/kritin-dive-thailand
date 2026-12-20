import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createDivers } from "../src/divers/divers.js";
import {
  createSwimmer,
  finStroke,
  frogPower,
} from "../src/controls/swimming.js";
import { createDiverContact } from "../src/controls/diver-contact.js";

test("frog kick lifts both heels, flares the ankles and glides without flutter", () => {
  const motion = { ...createSwimmer().stroke, forward: 1 };
  const sample = (t, side = 1) =>
    finStroke({ ...motion, phase: t * 2 * Math.PI }, side);
  for (let i = 0; i < 120; i++) {
    const left = sample(i / 120, -1),
      right = sample(i / 120);
    for (const joint of ["hip", "knee", "ankle", "flex"])
      assert.equal(left[joint], right[joint]);
    for (const joint of ["spread", "roll", "twist", "toe", "sweep"])
      assert.ok(Math.abs(left[joint] + right[joint]) < 1e-8);
  }
  const catchPose = sample(0.14),
    glide = sample(0.55);
  assert.ok(catchPose.knee < -1.45 && glide.knee > -0.4);
  assert.ok(catchPose.toe > 0.5 && Math.abs(glide.toe) < 0.06);
  assert.ok(catchPose.spread > glide.spread + 0.12);
  assert.deepEqual(sample(0.48), sample(0.68));
});

test("the flexible rail unloads, settles, then feathers on the next recovery", () => {
  const swimmer = createSwimmer();
  const pose = (cycle) =>
    finStroke({ ...swimmer.stroke, phase: 2 * Math.PI * cycle, forward: 1 }, 1);
  assert.ok(pose(0.24).flex > 0.12);
  assert.ok(pose(0.4).flex < -0.045 && frogPower(0.8 * Math.PI) === 0);
  assert.equal(pose(0.45).flex, 0);
  // Thigh, shin and boot pitch nearly cancel while the fins trail straight.
  // The blade tips dip before the lower legs sweep back towards the tank.
  const { hip, knee, ankle } = pose(0.8);
  assert.ok(hip + knee + ankle > 0.12);
  assert.ok(pose(0.8).hip > pose(0.45).hip);
});

test("releasing a loaded kick extends the glide until water speed drops", () => {
  const flow = new T.Vector3(0, 0, -1);
  for (const fps of [30, 60, 120]) {
    const swimmer = createSwimmer(),
      p = new T.Vector3(0, -12, 0);
    const step = (drive) =>
      swimmer.step(p, 1 / fps, 0, 0, drive, 0, 0, 1, flow);
    for (let i = 0; i < 3 * fps; i++) step(1);
    for (let i = 0; i < 0.3 * fps; i++) step(0);
    assert.ok(-swimmer.velocity.z > 0.52);
    assert.ok(finStroke(swimmer.stroke, 1).knee > -0.5);
    for (let i = 0; i < 2 * fps; i++) step(0);
    // A following current still carries the diver, even in a parked pose.
    assert.ok(-swimmer.velocity.z < 0.02);
    assert.ok(finStroke(swimmer.stroke, 1).knee < -1.2);
    swimmer.reset(0);
    assert.equal(swimmer.stroke.glide, 0);
  }
});

test("bank follows water-relative motion, reversing for a back kick", () => {
  const movingTurn = (drive, direction) => {
    const s = createSwimmer(),
      p = new T.Vector3(0, -12, 0),
      water = new T.Vector3();
    for (let i = 0; i < 210; i++)
      s.step(p, 1 / 60, i < 180 ? 0 : direction, 0, drive, 0, 0, 1, water);
    return s.stroke.bank;
  };
  const right = movingTurn(1, 1.35);
  assert.ok(right > 0.6);
  assert.equal(movingTurn(1, -1.35), -right);
  assert.equal(movingTurn(0, 1.35), 0);
  assert.ok(movingTurn(-1, 1.35) < -0.25);
});

test("only the loaded sweep adds speed, with five kicks in twelve seconds at cruise", () => {
  const distances = [];
  for (const fps of [30, 60, 120]) {
    const swimmer = createSwimmer(),
      p = new T.Vector3(0, -12, 0),
      flow = new T.Vector3();
    let impulses = 0,
      gliding = 0;
    for (let i = 0; i < fps * 12; i++) {
      const speed = -swimmer.velocity.z;
      swimmer.step(p, 1 / fps, 0, 0, 1, 0, 0, 1, flow);
      const after = -swimmer.velocity.z;
      if (speed < 1 && after >= 1) impulses++;
      if (frogPower(swimmer.stroke.phase) === 0) {
        assert.ok(after <= speed);
        if (i > fps) {
          assert.ok(after > 0.47);
          gliding++;
        }
      }
    }
    assert.equal(impulses, 5);
    assert.ok(gliding > fps * 7);
    assert.ok(Math.abs(swimmer.pitch) < 0.02);
    distances.push(-p.z);
  }
  assert.ok(Math.max(...distances) - Math.min(...distances) < 0.1);
});

test("a back kick brakes during the glide and dropping boost sheds excess speed", () => {
  function afterGlide(pace, direction) {
    const swimmer = createSwimmer(),
      p = new T.Vector3(0, -12, 0);
    const step = (f, speed) =>
      swimmer.step(p, 1 / 60, 0, 0, f, 0, 0, speed, new T.Vector3());
    for (let i = 0; i < 42; i++) step(1, pace);
    assert.ok(-swimmer.velocity.z > 0.8 * pace);
    for (let i = 0; i < 42; i++) step(direction, 1);
    return -swimmer.velocity.z;
  }
  assert.ok(afterGlide(1, 0) > 0);
  assert.ok(afterGlide(1, -1) < -0.2);
  assert.ok(afterGlide(10, 0) < 1);
});

test("player and lead both open their fins horizontally, drive aft and glide together", () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(),
    water = new T.Vector3();
  const p = new T.Vector3(0, -10, 0);
  const stroke = { ...createSwimmer().stroke, forward: 1 };
  scene.userData.party = {
    active: true,
    selected: 1,
    waiting: [null, null],
    states: [{ heading: 0, pitch: 0, speed: 1, stroke }, null],
    positions: [new T.Vector3(0, -10, -5), p],
  };
  const update = createDivers(
    scene,
    {},
    () => -30,
    () => {},
  );
  // Locate the outer corners of the blades on the actual skinned models.
  // A rotation order error can hide the toe sweep even if angles look right.
  const rigs = [scene.userData.player, scene.userData.buddies[0]];
  const tips = rigs.map((m) =>
    [-1, 1].map((sign) => {
      const { position } = m.geometry.attributes;
      let tip = 0;
      for (let j = 0; j < position.count; j++)
        if (
          position.getX(j) * sign > 0.14 &&
          position.getZ(j) > position.getZ(tip)
        )
          tip = j;
      return tip;
    }),
  );
  function pose(t) {
    stroke.phase = t * 2 * Math.PI;
    update(t, p, 0, 0, 1, true, stroke, water, camera);
    return rigs.map((m, i) =>
      tips[i].map((j) => m.getVertexPosition(j, new T.Vector3())),
    );
  }
  const catchPose = pose(0.1),
    push = pose(0.25),
    glide = pose(0.44),
    rest = pose(0.65);
  for (let i = 0; i < rigs.length; i++) {
    const [left, right] = catchPose[i];
    assert.ok(right.x - left.x > 1.3 && Math.abs(right.y - left.y) < 0.02);
    assert.ok(right.z < push[i][1].z && push[i][1].z < glide[i][1].z);
    assert.ok(glide[i][0].distanceTo(glide[i][1]) < 0.55);
    assert.ok(rest[i][1].distanceTo(glide[i][1]) < 0.01);
  }
});

test("the lid closes over each iris while its outer corner and the guide remain still", () => {
  const scene = new T.Scene();
  scene.userData.party = { selected: 1 };
  createDivers(
    scene,
    {},
    () => -30,
    () => {},
  );
  const mesh = scene.userData.player;
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
  const lid = mesh.getObjectByName("Upper eyelids");
  const id = mesh.skeleton.bones.indexOf(lid);
  const p = new T.Vector3(0, 2, 0);
  function pose(time) {
    for (const slot of [0, 1])
      scene.userData.stand(p, 0, true, 0, 0, 0, 0, 0, slot, time);
  }
  pose(0);
  const open = new Map();
  for (let i = 0; i < position.count; i++) {
    if (skinIndex.getY(i) === id)
      open.set(i, mesh.getVertexPosition(i, new T.Vector3()));
  }
  assert.ok(open.size > 120);
  pose(2.46);
  const covered = new Set();
  let fixed = 0;
  for (const [i, point] of open) {
    const d = point.distanceTo(mesh.getVertexPosition(i, new T.Vector3()));
    if (skinWeight.getY(i) === 0) {
      assert.ok(d < 1e-6);
      fixed++;
    }
    if (d > 0.008) covered.add(Math.sign(point.x));
  }
  assert.ok(fixed >= 40);
  assert.equal(covered.size, 2);
  assert.ok(
    Math.abs(
      scene.userData.buddies[0].getObjectByName("Upper eyelids").position.y,
    ) < 1e-6,
  );
  pose(2.75);
  assert.ok(lid.position.length() < 1e-6);
});

test("the lead's hair follows the lead's turn even when the player is still", () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(),
    water = new T.Vector3(),
    p = new T.Vector3(0, -10, 0),
    lead = createSwimmer(),
    player = createSwimmer();
  scene.userData.party = {
    active: true,
    selected: 1,
    waiting: [null, null],
    states: [{ heading: 0, pitch: 0, speed: 0, stroke: lead.stroke }, null],
    positions: [new T.Vector3(0, -10, -5), p],
  };
  const draw = createDivers(
    scene,
    {},
    () => -30,
    () => {},
  );
  const tip = (mesh) =>
    mesh.skeleton.bones.find((b) => b.name.startsWith("Hair ")).rotation.y;
  const pose = () => {
    draw(0.5, p, 0, 0, 0, true, player.stroke, water, camera);
    return [tip(scene.userData.buddies[0]), tip(scene.userData.player)];
  };
  const start = pose();
  lead.stroke.turn = 0.8;
  const after = pose();
  assert.ok(after[0] > start[0] + 0.06);
  assert.equal(after[1], start[1]);
});

test("boost and side strokes cannot pass through the guide or pin a diver to the tank", () => {
  const resolve = createDiverContact(),
    swimmer = createSwimmer();
  const lead = new T.Vector3(0, -10, 0),
    dt = 1 / 64;
  const guide = { heading: 0, pitch: 0 };
  const p = new T.Vector3(0, -10, 4),
    previous = new T.Vector3();
  const advance = () => {
    previous.copy(p);
    p.addScaledVector(swimmer.velocity, dt);
    return resolve(p, previous, swimmer, lead, guide, dt);
  };
  swimmer.velocity.z = -16;
  for (let frame = 0; frame < 40; frame++) advance();
  assert.ok(p.z > 2.05 && p.z < 2.5 && swimmer.velocity.z === 0);
  p.set(-1.3, -10, 0.34);
  swimmer.reset(Math.PI / 2);
  swimmer.velocity.x = 16;
  for (let frame = 0; frame < 20; frame++) advance();
  assert.ok(p.x < -0.59 && swimmer.velocity.x < 0.01);
  swimmer.velocity.set(-1, 0, 0);
  assert.equal(advance(), false);
  assert.ok(p.x < previous.x);
  // A feet-first guide is vertical. There is open water behind the tank.
  guide.pitch = Math.PI / 2;
  p.set(0, -10, 1.6);
  swimmer.reset(0);
  swimmer.velocity.z = -1;
  assert.equal(advance(), false);
});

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
