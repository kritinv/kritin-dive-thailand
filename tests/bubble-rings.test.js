import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createBubbleRings } from "../src/divers/bubble-rings.js";

function fixture() {
  const scene = new T.Scene();
  const origin = new T.Vector3(0, -8, 0),
    forward = new T.Vector3(0, 0, -1);
  const rings = createBubbleRings(scene);
  const tube = scene.getObjectByName("Air vortex rings");
  const drops = scene.getObjectByName("Air vortex bubbles");
  const section = tube.geometry.attributes.startCore;
  function center() {
    const p = new T.Vector3(),
      mean = new T.Vector3();
    const n = tube.geometry.instanceCount;
    for (let i = 0; i < n; i++) mean.add(p.fromBufferAttribute(section, i));
    return mean.multiplyScalar(1 / n);
  }
  return { scene, rings, origin, forward, tube, drops, section, center };
}

const still = new T.Vector3();

test("air vortex leaves the mask, spreads, tips and drifts independently of the diver", () => {
  const { rings, tube, origin, forward, section, center } = fixture();
  rings.update(0.1, still);
  assert.equal(tube.visible, false);
  assert.ok(rings.emit(origin, forward));
  origin.set(45, 0, 30);
  forward.negate();
  const current = new T.Vector3(0.3, 0, 0);
  rings.update(0.2, current);
  const launch = center(),
    radius = section.getX(0) - launch.x,
    width = section.getW(0);
  assert.ok(launch.y < -8 && launch.z < -0.3);
  assert.ok(Math.abs(launch.x - 0.06) < 0.001);
  rings.update(1.5, current);
  const later = center();
  assert.ok(later.y > launch.y && later.z < launch.z);
  assert.ok(section.getX(0) - later.x > radius * 2 && section.getW(0) < width);
  assert.ok(tube.geometry.attributes.axis.getY(0) > 0.3);
  assert.ok(Math.abs(later.x - 0.51) < 0.001);
});

test("a forward push tumbles the ring and brings its breakup forward", () => {
  const { rings, tube, origin, forward, drops, center } = fixture();
  rings.emit(origin, forward);
  rings.update(0.43, still);
  assert.equal(rings.push(origin, new T.Vector3(1, 0, 0)), false);
  assert.equal(rings.push(new T.Vector3(0, -8, 6), forward), false);
  assert.equal(rings.push(origin, forward), true);
  const start = center();
  rings.update(0.4, still);
  assert.ok(center().z < start.z - 1);
  rings.update(0.7, still);
  assert.equal(tube.visible, false);
  assert.ok(drops.visible && drops.geometry.drawRange.count > 100);
  assert.equal(rings.push(origin, forward), false);
  rings.update(6, still);
  assert.equal(drops.visible, false);
});

test("breakup positions agree across frame rates, including vertical releases", () => {
  function sample(steps) {
    const { rings, origin, drops, tube } = fixture();
    rings.emit(origin, new T.Vector3(0, 1, 0));
    const flow = new T.Vector3(-0.25, 0, 0.35);
    for (let i = 0; i < steps; i++) rings.update(3.5 / steps, flow);
    assert.equal(tube.visible, false);
    assert.ok(drops.visible);
    const data = drops.geometry.attributes.position;
    return data.array.slice(0, drops.geometry.drawRange.count * 3);
  }
  const coarse = sample(1),
    fine = sample(210);
  assert.equal(coarse.length, fine.length);
  assert.ok(coarse.every((n, i) => Math.abs(n - fine[i]) < 1e-5));
});

test("repeated rings reuse both batches and follow the live lighting", () => {
  const { scene, rings, tube, drops, origin, forward, section } = fixture();
  const ocean = new T.Mesh();
  ocean.name = "Ocean surface";
  const uniforms = {
    underwaterSun: { value: new T.Vector3(0, 1, 0) },
    diveNight: { value: 1 },
  };
  ocean.material.uniforms = uniforms;
  scene.add(ocean);
  assert.equal(rings.emit(new T.Vector3(), forward), false);
  for (let i = 0; i < 20; i++) {
    rings.emit(origin, forward);
    rings.update(0.085, still);
  }
  assert.equal(scene.children.length, 3);
  assert.equal(tube.geometry.instanceCount, section.count);
  assert.equal(tube.material.uniforms.diveNight, uniforms.diveNight);
  assert.equal(drops.material.uniforms.diveNight, uniforms.diveNight);
  assert.ok(section.array.every(Number.isFinite));
  assert.ok(drops.geometry.drawRange.count > 0);
  rings.update(12, still);
  assert.equal(tube.geometry.instanceCount, 0);
  assert.equal(drops.geometry.drawRange.count, 0);
});
