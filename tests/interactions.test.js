import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createSurge } from "../src/divers/surge.js";
import { createBubbles } from "../src/divers/breathing.js";
import { createDivers } from "../src/divers/divers.js";
import {
  cruiseClock,
  formSchool,
  scatter,
  steerSchool,
} from "../src/marine/fish/schooling.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createExtras } from "../src/marine/extras.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { wreckViews } from "../src/sites/views.js";
import { defaults, typicalFish } from "../src/controls/conditions.js";

const smallSchool = () =>
  formSchool(
    [0.2, 1.7, 2.8].map((phase, i) => ({
      phase,
      size: 0.14,
      along: i * 0.1,
      side: 0,
      up: 0,
    })),
    4,
    1.4,
    0.63,
    0.98,
    44,
    false,
  );

test("a hand sweep startles nearby fish, disperses, then the shoal recovers", () => {
  const scene = new T.Scene(),
    swirl = createSurge(scene),
    origin = new T.Vector3(0, -8, 0),
    current = new T.Vector3(0.12, 0, 0);
  const g = smallSchool(),
    pulse = scene.userData.pulse;
  swirl.push(0, origin, 0, 0);
  for (let i = 0; i < 60; i++) {
    const time = i / 60;
    swirl.update(time, current);
    const dt = steerSchool(g, time, 3);
    scatter(g.fish[0], 0.24, -8, -2.55, 1, 0, pulse, dt);
    scatter(g.fish[1], -0.24, -8, -2.55, 1, 0, pulse, dt);
    scatter(g.fish[2], 0, -8, 3, 1, 0, pulse, dt);
  }
  assert.ok(g.fish[0].scatterSide > 0.1 && g.fish[1].scatterSide < -0.1);
  assert.equal(g.fish[2].scatterSide, 0);
  for (let i = 60; i < 420; i++) {
    swirl.update(i / 60, current);
    steerSchool(g, i / 60, 3);
  }
  assert.ok(g.fish.every((f) => Math.abs(f.scatterSide) < 0.002));
  assert.equal(pulse.stroke, 0);
  assert.equal(pulse.power, 0);
});

test("both cameras see the released spray and its expanding curl", () => {
  const scene = new T.Scene(),
    swirl = createSurge(scene),
    origin = new T.Vector3(4, -10, 3),
    flow = new T.Vector3(0.18, 0, 0),
    cloud = scene.getObjectByName("Water push spray"),
    ripple = scene.getObjectByName("Water push ripples");
  assert.equal(cloud.visible, false);
  const pitch = -0.14,
    heading = 0.62;
  assert.equal(swirl.push(1, origin, heading, pitch), true);
  assert.equal(swirl.push(1.02, origin, 0, 0), false);
  swirl.update(1.1, flow);
  const width = ripple.scale.x;
  swirl.update(1.45, flow);
  assert.ok(cloud.visible && ripple.scale.x > width);
  scene.updateMatrixWorld();
  const point = new T.Vector3();
  for (const trailing of [false, true]) {
    const camera = new T.PerspectiveCamera(66, 16 / 9, 0.04, 800);
    camera.position.copy(origin);
    camera.rotation.set(pitch, -heading, 0, "YXZ");
    if (trailing) {
      camera.translateZ(3.25);
      camera.position.y += 0.45;
      camera.lookAt(origin);
    }
    camera.updateMatrixWorld();
    const spray = cloud.geometry.attributes.position;
    let left = 0,
      right = 0;
    for (let i = 0; i < spray.count; i++) {
      point
        .fromBufferAttribute(spray, i)
        .applyMatrix4(cloud.matrixWorld)
        .project(camera);
      if (
        Math.abs(point.x) < 1 &&
        Math.abs(point.y) < 1 &&
        Math.abs(point.z) < 1
      ) {
        if (point.x < -0.08) left++;
        if (point.x > 0.08) right++;
      }
    }
    assert.ok(
      left > 100 && right > 100,
      "Both sides of the jet should be visible",
    );
  }
  swirl.reset();
  assert.equal(cloud.visible, false);
  assert.equal(scene.userData.pulse.power, 0);
});

test("a surface push makes one impact and a deep push makes none", () => {
  const scene = new T.Scene(),
    swirl = createSurge(scene),
    flow = new T.Vector3(),
    hits = [];
  scene.userData.splash = (x, z) => hits.push([x, z]);
  for (const y of [-10, 0.2]) {
    swirl.push(0, new T.Vector3(0, y, 0), Math.PI / 2, 0);
    for (let i = 1; i <= 60; i++) swirl.update(i / 30, flow);
    assert.equal(hits.length, y > 0 ? 1 : 0);
  }
  assert.ok(hits[0][0] > 0.5 && Math.abs(hits[0][1]) < 0.01);
});

test("a broadside shoal splits several metres ahead but not behind the diver", () => {
  for (const fps of [20, 60, 120]) {
    const scene = new T.Scene(),
      swirl = createSurge(scene),
      flow = new T.Vector3(),
      school = smallSchool();
    swirl.push(0, new T.Vector3(0, -8, 0), 0, 0);
    for (let i = 0; i <= fps * 1.25; i++) {
      const t = i / fps;
      swirl.update(t, flow);
      const dt = steerSchool(school, t, 3);
      for (const f of school.fish)
        scatter(
          f,
          (f.index === 1 ? -0.36 : 0.36) + f.scatterAlong,
          -8 + f.scatterUp,
          (f.index === 2 ? 0.05 : -6.35) - f.scatterSide,
          0,
          1,
          scene.userData.pulse,
          dt,
        );
    }
    const [right, left, behind] = school.fish;
    assert.ok(right.scatterAlong > 0.75 && left.scatterAlong < -0.75);
    assert.equal(behind.scatterAlong, 0);
    for (let i = 1; i < fps * 6; i++) steerSchool(school, 1.25 + i / fps, 3);
    assert.ok(school.fish.every((f) => Math.abs(f.scatterAlong) < 0.001));
  }
});

test("feeding speed changes without reversing, ribbon sections stay linked", () => {
  const group = smallSchool(),
    ribbon = smallSchool();
  ribbon.ribbon = true;
  let slow = 1,
    fast = 0,
    previous = 0;
  for (let i = 0; i < 1800; i++) {
    const time = i / 30;
    const travel = cruiseClock(group, time, true);
    assert.ok(travel >= previous && travel - previous <= 0.046);
    previous = travel;
    slow = Math.min(slow, group.rate);
    fast = Math.max(fast, group.rate);
    assert.equal(cruiseClock(ribbon, time, false), time);
  }
  assert.ok(slow < 0.5 && fast > 1.08);
});

test("first-person regulator bubbles enter from beneath the frame at several fields of view", () => {
  for (const fov of [22, 58, 70]) {
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(fov, 1.33, 0.04, 650);
    camera.position.set(0, -12, 0);
    camera.updateMatrixWorld();
    const bubble = createBubbles(scene, [{ mesh: { visible: false } }]);
    const cloud = scene.getObjectByName("Regulator bubbles").geometry;
    const current = new T.Vector3();
    let born = false,
      entered = false;
    for (let i = 0; i < 140; i++) {
      bubble(2.5 + i / 120, current, camera);
      if (!cloud.drawRange.count) continue;
      const p = new T.Vector3()
        .fromBufferAttribute(cloud.attributes.position, 0)
        .project(camera);
      if (!born) {
        assert.ok(p.y < -1);
        born = true;
      }
      if (p.y >= -1 && p.y < 0) entered = true;
    }
    assert.ok(born && entered);
  }
});

test("exhaust follows the port axis at release, drifts independently and expands with depth change", () => {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(58, 1.65, 0.04, 650);
  camera.position.set(0, -12, 0);
  camera.rotation.y = Math.PI / 2;
  const rig = { mesh: { visible: false } };
  const update = createBubbles(scene, [rig]);
  const cloud = scene.getObjectByName("Regulator bubbles").geometry;
  const current = new T.Vector3();
  for (let i = 0; i <= 270; i++) update(i / 60, current, camera);
  const { position, size } = cloud.attributes;
  const count = cloud.drawRange.count;
  const sample = () =>
    Array.from({ length: count }, (_, i) => ({
      x: position.getX(i),
      y: position.getY(i),
      z: position.getZ(i),
      r: size.getX(i),
    }));
  const before = sample();
  assert.ok(count > 200);
  assert.ok(before.filter((p) => p.z < -0.17).length > count / 4);
  assert.ok(before.filter((p) => p.z > 0.17).length > count / 4);
  rig.regulatorOut = true;
  camera.position.x = 30;
  camera.rotation.y = 0;
  current.x = 0.22;
  for (let i = 271; i <= 390; i++) update(i / 60, current, camera);
  assert.equal(cloud.drawRange.count, count);
  sample().forEach((p, i) => {
    const start = before[i];
    assert.ok(p.x - start.x > 0.25 && p.x - start.x < 0.65);
    assert.ok(p.y > start.y && p.r > start.r);
    const ratio = (p.r / start.r) ** 3;
    assert.ok(Math.abs(ratio - (10.06 - start.y) / (10.06 - p.y)) < 1e-5);
  });
});

test("Hardeep has clear viewpoints, hull growth, sheltered groupers, one lionfish and a ray", () => {
  const site = { ...sites.find((s) => s.index === 40) };
  const scene = new T.Scene(),
    floor = createFloor(site);
  const collide = createLandmarks(scene, site, floor, generator(911));
  const marine = createMarineLife(scene, site, floor);
  const extras = createExtras(scene, site, floor);
  const rig = createDivers(scene, site, floor, collide);
  const camera = new T.PerspectiveCamera(58, 1.6, 0.04, 650);
  const conditions = defaults(site);
  assert.equal(conditions.visibility, 8);
  assert.equal(conditions.fish, 100);
  assert.equal(typicalFish[site.index], 60);
  assert.equal(scene.getObjectByName("Red lionfish").count, 1);
  assert.equal(scene.getObjectByName("Bluespotted ribbontail ray").count, 1);
  assert.ok(
    scene.children
      .filter((o) => o.userData.hullGrowth)
      .reduce((n, o) => n + o.count, 0) > 6000,
  );
  assert.equal(wreckViews.length, 3);
  for (const [name, x, depth, z] of wreckViews) {
    const p = new T.Vector3(x, -depth, z),
      q = p.clone();
    collide(q);
    assert.ok(q.distanceTo(p) < 1e-4 && p.y > floor(x, z) + 1, name);
  }
  camera.position.set(1, -21.5, -17);
  camera.rotation.y = -Math.PI;
  camera.updateMatrixWorld();
  marine(1.2, camera);
  extras(1.2, camera);
  const fish = scene.children.filter(
    (o) => o.name === "Brown-marbled grouper" && o.visible,
  );
  assert.ok(
    fish.some((o) => {
      const m = new T.Matrix4();
      o.getMatrixAt(0, m);
      const p = new T.Vector3().setFromMatrixPosition(m);
      return p.distanceTo(camera.position) < 5 && p.z > camera.position.z;
    }),
  );
  rig(0, camera.position, 0, 0, 0, true, null, new T.Vector3(), camera);
  const scale = scene.getObjectByName("Player").scale.z;
  assert.ok(
    Math.abs(scale * (0.123 + 0.763 + 0.42 + 0.395 + 0.055) - 1.65) < 0.0001,
  );
});

test("Hardeep view 8 frames both WWII bomb remnants in default visibility", () => {
  const site = sites.find((s) => s.index === 40);
  const scene = new T.Scene(),
    floor = createFloor(site);
  createLandmarks(scene, site, floor, generator(911));
  const [solid] = scene.children;
  const [label, x, depth, z, yaw, pitch] = wreckViews[1];
  assert.match(label, /bomb/i);

  // Inspect the solid geometry itself. The camera is farther from the hull
  // than either object, so using its position would miss placement errors.
  const { position } = solid.geometry.attributes;
  const boxes = [new T.Box3(), new T.Box3()];
  const p = new T.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    if (p.z > 100) boxes[p.z > 138 ? 0 : 1].expandByPoint(p);
  }
  const camera = new T.PerspectiveCamera(58, 16 / 9, 0.048, 650);
  camera.position.set(x, -depth, z);
  camera.rotation.set(pitch, -yaw, 0, "YXZ");
  camera.updateMatrixWorld();
  const centers = boxes.map((box) => {
    assert.ok(box.getSize(p).x > 1.8);
    const center = box.getCenter(new T.Vector3());
    const distance = Math.hypot(center.x, center.z - 34.06);
    assert.ok(distance >= 100 && distance <= 150);
    const ray = new T.Raycaster(
      camera.position,
      center.clone().sub(camera.position).normalize(),
      0,
      defaults(site).visibility,
    );
    const [hit] = ray.intersectObject(solid);
    assert.ok(hit && box.containsPoint(hit.point));
    for (let i = 0; i < 40; i++) {
      ray.ray.at((hit.distance * i) / 40, p);
      assert.ok(p.y > floor(p.x, p.z), "sand obscures the casing");
    }
    return center;
  });
  for (const [fov, aspect] of [
    [58, 16 / 9],
    [70, 0.46],
  ]) {
    camera.fov = fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const projected = centers.map((c) => c.clone().project(camera));
    assert.ok(
      projected.every((p) => Math.abs(p.x) < 0.65 && Math.abs(p.y) < 0.65),
    );
    assert.ok(Math.abs(projected[0].y - projected[1].y) > 0.25);
  }
});

import { createSilt } from "../src/divers/silt.js";

test("fins raise silt near a soft bottom and the plume disperses", () => {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(),
    current = new T.Vector3(0.1, 0, 0);
  const update = createSilt(scene, () => -15);
  const diver = new T.Vector3(0, -14, 0);
  camera.position.copy(diver);
  const swimmer = {
    pitch: 0,
    heading: 0,
    stroke: { phase: 0, lift: 0, forward: 1, side: 0 },
  };
  const points = scene.getObjectByName("Disturbed sediment");
  update(0.1, diver, swimmer, current, camera);
  assert.equal(
    points.geometry.drawRange.count,
    0,
    "unloaded fins do not disturb sand",
  );
  swimmer.stroke.phase = 2 * Math.PI * 0.23;
  update(0.2, diver, swimmer, current, camera);
  assert.ok(points.visible && points.geometry.drawRange.count > 0);
  diver.y = -6;
  for (let i = 3; i < 85; i++) update(i * 0.1, diver, swimmer, current, camera);
  assert.equal(points.geometry.drawRange.count, 0);
});

test("exhaust, spray and curl use the same live water lighting in both camera modes", async () => {
  const { createWater } = await import("../src/environment/water.js");
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(70, 1.6, 0.04, 600);
  camera.position.set(0, -13, 0);
  const lamp = (scene.userData.diveLamp = {
    lens: new T.Vector3(0.19, -13, -0.36),
    axis: new T.Vector3(0, 0, -1),
  });
  const player = { mesh: { visible: false }, head: new T.Object3D() };
  player.head.position.copy(camera.position);
  player.head.updateMatrixWorld();
  const flow = new T.Vector3();
  const exhaust = createBubbles(scene, [player]);
  const spray = createSurge(scene);
  const water = createWater(scene, { index: 6, heading: 10, fog: 0.04 });
  const sea = scene.getObjectByName("Ocean surface").material.uniforms;
  for (const [i, night, light] of [
    [0, false, true],
    [1, true, false],
    [2, true, true],
  ]) {
    player.mesh.visible = i === 1;
    const t = 3.1 + i * 0.2;
    spray.push(t - 0.13, camera.position, 0, 0);
    exhaust(t, flow, camera);
    spray.update(t, flow);
    water(
      t,
      camera,
      light,
      { night, visibility: 18, sun: 68, color: 0x027083, particles: 42 },
      flow,
    );
    for (const name of [
      "Regulator bubbles",
      "Water push spray",
      "Water push ripples",
    ]) {
      const material = scene.getObjectByName(name).material;
      const u = material.uniforms;
      assert.equal(u.diveNight.value, Number(night));
      assert.equal(u.torch.value, Number(light));
      assert.equal(u.beamAxis.value, lamp.axis);
      assert.equal(u.underwaterSun, sea.underwaterSun);
      assert.equal(u.lagoon, sea.lagoon);
      assert.equal(material.depthWrite, false);
    }
  }
});
