import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { followVelocity } from "../src/marine/fish/schooling.js";
import { sites } from "../src/sites/sites.js";
import { createFloor } from "../src/environment/terrain.js";

test("Sattakut snapper shelter under the gun when the diver crosses the hatch", () => {
  const scene = new T.Scene();
  const site = { ...sites.find((s) => s.index === 11) };
  const marine = createMarineLife(scene, site, createFloor(site));
  const camera = { position: new T.Vector3(0, -23.32, 21.94) };
  const diver = new T.Vector3();
  const matrix = new T.Matrix4();
  const p = new T.Vector3();
  const group = scene.children.find(
    (o) => o.name === "Onespot snapper" && o.instanceMatrix.count === 14,
  );
  assert.ok(group);
  const batches = scene.children.filter(
    (o) => o.boundingSphere === group.boundingSphere,
  );
  for (let i = 0; i < 90; i++) {
    const density = i < 45 ? 1 : i < 89 ? 0.5 : 0;
    diver.set(0, -23.3, 21 - i * 0.055);
    marine(i / 20, camera, diver, undefined, density);
    let count = 0;
    for (const mesh of batches) {
      for (let j = 0; j < mesh.count; j++) {
        mesh.getMatrixAt(j, matrix);
        p.setFromMatrixPosition(matrix);
        assert.ok(p.y < -22.5 && p.y > -24.46, "deck and gun clearance");
        assert.ok(
          Math.abs(p.x) < 0.85 && Math.abs(p.z - 18.65) < 1.4,
          "support clearance",
        );
        count++;
      }
    }
    assert.equal(count, 14 * density);
  }
});

test("approach shoals use local species, bounded batches and the same density slider", () => {
  for (const id of [3, 6, 40, 45, 47]) {
    const scene = new T.Scene();
    const site = { ...sites.find((s) => s.index === id) };
    const marine = createMarineLife(scene, site, createFloor(site));
    const added = scene.children.filter((o) => o.userData.approachSchool);
    assert.ok(added.length > 0 && added.length <= 5, site.name);
    const names = new Set(added.map((o) => o.name));
    assert.ok(names.has(id < 45 ? "Glassfish" : "Scissortail damselfish"));
    if (id === 6) assert.ok(names.has("Yellowstripe scad"));
    for (const o of added) {
      assert.ok(
        scene.children.some(
          (other) =>
            other.name === o.name &&
            other.count > 0 &&
            !other.userData.approachSchool &&
            other.boundingSphere !== o.boundingSphere,
        ),
        o.name,
      );
    }
    const capacity = added.reduce((n, o) => n + o.count, 0);
    assert.ok(capacity > 500 && capacity <= 2300);
    const bounds = new Set(added.map((o) => o.boundingSphere));
    const batches = scene.children.filter((o) => bounds.has(o.boundingSphere));
    assert.equal(batches.length, added.length * 3);
    const camera = { position: new T.Vector3() };
    const diver = new T.Vector3(0, 100, 0);
    marine(0, camera, diver, undefined, 0);
    assert.ok(batches.every((o) => o.count === 0));
  }
});

test("the trailing lens can pass through a shoal without changing its swimming poses", () => {
  const scene = new T.Scene();
  const site = { ...sites.find((s) => s.index === 6) };
  const marine = createMarineLife(scene, site, createFloor(site));
  const school = scene.children.find(
    (o) => o.name === "Yellowback fusilier" && o.count >= 50,
  );
  const camera = { position: new T.Vector3() };
  const diver = new T.Vector3(0, 100, 0);
  const shader = { ...T.ShaderLib.phong, uniforms: {} };
  school.material.onBeforeCompile(shader);
  marine(0, camera, diver);
  camera.position.copy(school.boundingSphere.center);
  const poses = (trailing) => {
    marine(0, camera, diver, undefined, 1, trailing);
    assert.equal(shader.uniforms.chaseCamera.value, trailing);
    return scene.children
      .filter((o) => o.boundingSphere === school.boundingSphere && o.count)
      .map((o) => o.instanceMatrix.array.slice(0, o.count * 16));
  };
  const first = poses(false);
  assert.ok(first.length);
  assert.deepEqual(poses(true), first);
  assert.deepEqual(poses(false), first);
});

test("the nose tracks lateral motion, kicks accelerate and yaw crosses the seam smoothly", () => {
  const p = new T.Vector3();
  const state = new Float32Array(8);
  const tick = (dt) => followVelocity(state, 0, p, dt, 0.45, 0, 0, 0, 0, 0, 13);
  tick(0);
  for (let i = 0; i < 44; i++) {
    p.z += 0.7 / 60;
    p.y += 0.1 / 60;
    tick(1 / 60);
  }
  assert.ok(Math.abs(state[3] + Math.PI / 2) < 0.001);
  assert.ok(Math.abs(state[4] - Math.atan2(0.1, 0.7)) < 0.001);
  assert.ok(state[5] > 0.1 && state[7] > 1);
  for (let i = 0; i < 100; i++) {
    const yaw = -Math.PI / 2 - i * 0.024;
    p.x += (0.45 * Math.cos(yaw)) / 60;
    p.z -= (0.45 * Math.sin(yaw)) / 60;
    const previous = state[3];
    tick(1 / 60);
    assert.ok(Math.abs(state[3] - previous) < 0.08);
  }
  assert.ok(state[3] < -Math.PI);
});

test("a fusilier school keeps each member once across near, distant, zoom and density changes", () => {
  const scene = new T.Scene();
  const site = { ...sites.find((s) => s.index === 6) };
  const marine = createMarineLife(scene, site, createFloor(site));
  const school = scene.children.find(
    (o) => o.name === "Yellowback fusilier" && o.count >= 50,
  );
  const capacity = school.count;
  const members = scene.children.filter(
    (o) => o.boundingSphere === school.boundingSphere,
  );
  assert.equal(members.length, 3);
  const camera = {
    position: new T.Vector3(),
    projectionMatrix: new T.Matrix4(),
  };
  const diver = new T.Vector3(0, 100, 0);
  const m = new T.Matrix4();
  const p = new T.Vector3();
  function sample(density = 1) {
    marine(0, camera, diver, undefined, density);
    const ids = new Set();
    let close = 0;
    for (const b of members) {
      const g = b.geometry;
      for (let i = 0; i < b.count; ++i) {
        const id = g.attributes.beat.getY(i);
        assert.ok(!ids.has(id));
        ids.add(id);
        b.getMatrixAt(i, m);
        p.setFromMatrixPosition(m);
        const lengths = p.distanceTo(camera.position) / m.getMaxScaleOnAxis();
        if (lengths < 10) assert.equal(g.drawRange.start, 0);
        if (lengths < 30) assert.ok(g.drawRange.count > 36);
        if (!g.drawRange.start) close++;
      }
    }
    assert.equal(ids.size, Math.round(capacity * density));
    return { ids, close };
  }
  marine(0, camera, diver);
  camera.position.copy(school.boundingSphere.center);
  camera.position.x += 4.45;
  const first = sample();
  assert.ok(first.close > 0 && first.close < capacity);
  camera.projectionMatrix.elements[5] = 6;
  const zoom = sample();
  assert.ok(zoom.close > first.close);
  assert.deepEqual(zoom.ids, first.ids);
  sample(0.5);
  sample(0);
  camera.projectionMatrix.identity();
  camera.position.x += 11;
  const far = sample();
  assert.equal(far.close, 0);
  assert.deepEqual(far.ids, first.ids);

  // Follow the same individuals by their stable stroke seed while their
  // slots change. Compare actual displacement with local +X, the nose.
  camera.position.copy(school.boundingSphere.center);
  const previous = new Map();
  const dir = new T.Vector3();
  let aligned = 0,
    sampled = 0,
    extraBeat = 0;
  for (let frame = 1; frame <= 24; frame++) {
    marine(frame / 60, camera, diver);
    for (const b of members)
      for (let i = 0; i < b.count; i++) {
        const attr = b.geometry.attributes;
        const id = attr.beat.getY(i);
        b.getMatrixAt(i, m);
        p.setFromMatrixPosition(m);
        if (frame > 15) {
          dir.setFromMatrixColumn(m, 0).normalize();
          const forward = p.clone().sub(previous.get(id)).normalize().dot(dir);
          if (forward > 0.94) aligned++;
          sampled++;
          extraBeat = Math.max(extraBeat, attr.effort.getZ(i));
        }
        previous.set(id, p.clone());
      }
  }
  assert.ok(aligned / sampled > 0.9 && extraBeat > 0);
});
