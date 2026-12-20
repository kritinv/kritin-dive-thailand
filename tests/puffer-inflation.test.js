import assert from "node:assert/strict";
import { test } from "node:test";
import { Box3, Scene, Vector3 } from "three";
import { createSurge } from "../src/divers/surge.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { residents } from "../src/marine/fish/fish-species.js";
import {
  canInflate,
  fullness,
  laneDelay,
  pufferGeometry,
  startInflation,
} from "../src/marine/fish/puffer-inflation.js";

test("only the puffer and porcupine profiles get paired inflation poses", () => {
  const eligible = residents.filter((f) => canInflate(f.scientificName));
  assert.ok(eligible.length >= 14);
  assert.deepEqual(
    eligible,
    residents.filter((f) => f.gait?.[0] === "puffer"),
  );
  for (const id of [
    "Ostracion cubicus",
    "Balistoides viridescens",
    "Arothronus test",
    undefined,
  ])
    assert.equal(canInflate(id), false);
  for (const f of eligible) {
    const g = pufferGeometry(f.scientificName);
    const { position, puffPosition, normal, puffNormal } = g.attributes;
    const extent = (a) => new Box3().setFromBufferAttribute(a);
    const slim = extent(position),
      full = extent(puffPosition);
    assert.equal(full.min.x, slim.min.x);
    assert.equal(full.max.x, slim.max.x);
    assert.ok(full.min.y < slim.min.y - 0.2 && full.max.z > slim.max.z + 0.14);
    assert.equal(position.count, puffPosition.count);
    const a = new Vector3(),
      b = new Vector3();
    for (let i = 0; i < normal.count; i++) {
      a.fromBufferAttribute(normal, i);
      b.fromBufferAttribute(puffNormal, i);
      assert.ok(
        a.dot(b) > -0.98,
        "No collapsed lighting normal during inflation",
      );
      // The final two beak rings and caudal fan stay put. Midpoints
      // between the expanding jaw and beak follow the loft's spline.
      if (position.getX(i) > 0.491 || position.getX(i) < -0.33)
        assert.ok(
          a
            .fromBufferAttribute(position, i)
            .equals(b.fromBufferAttribute(puffPosition, i)),
          "The beak and caudal fin stay rigid",
        );
    }
    g.dispose();
  }
  const low = (name) => extentOf(name).min.y;
  function extentOf(name) {
    const g = pufferGeometry(name);
    const box = new Box3().setFromBufferAttribute(g.attributes.puffPosition);
    g.dispose();
    return box;
  }
  assert.ok(low("Diodon holocanthus") < low("Cyclichthys orbicularis") - 0.05);
  assert.ok(low("Cyclichthys orbicularis") < low("Arothron hispidus") - 0.02);
});

test("a close unobstructed push starts one defence, then steering and girth recover", () => {
  const fish = {},
    position = new Vector3(0, -10, -2);
  const pulse = { origin: new Vector3(0, -10, 0), power: 1 };
  startInflation(fish, 2, pulse, position, () => false);
  startInflation(fish, 3, pulse, position.clone().setZ(-4), () => true);
  assert.equal(fish.inflatedAt, undefined);
  startInflation(fish, 4, pulse, position, () => true);
  startInflation(fish, 6, pulse, position, () => true);
  assert.equal(fish.inflatedAt, 4);
  assert.ok(laneDelay(2) > 1.5);
  assert.equal(laneDelay(9), 0);
  assert.equal(fullness(0), 0);
  assert.equal(fullness(1), 1);
  for (let i = 0; i < 90; i++) {
    const t = i / 10;
    assert.ok(fullness(t) >= 0 && fullness(t) <= 1);
    if (t > 2) assert.ok(fullness(t) <= fullness(t - 0.1));
  }
  assert.equal(fullness(7), 0);
  startInflation(fish, 14, pulse, position, () => true);
  assert.equal(fish.inflatedAt, 14);
});

test("a real hand sweep at Sattakut inflates only the puffer under the lens", () => {
  const site = sites.find((s) => s.index === 11);
  const scene = new Scene(),
    floor = createFloor(site);
  const collide = createLandmarks(scene, site, floor, generator(911));
  const surge = createSurge(scene);
  const marine = createMarineLife(scene, site, floor, collide);
  const flow = new Vector3(),
    camera = { position: new Vector3(0, -14, 0) };
  const name = "White-spotted puffer";
  marine(0, camera, camera.position, flow);
  const [, x, d, z, yaw, pitch] = marine.view(name, 5, camera);
  const pos = camera.position.set(x, -d, z);
  const fish = scene.children.filter((m) => m.name === name);
  assert.ok(fish.length > 1);
  const swelling = () =>
    fish.filter((m) => m.geometry.attributes.effort.getW(0) > 0);
  for (let i = 0; i <= 216; i++) {
    const t = 5 + i / 30;
    if (i === 1) surge.push(t, pos, yaw, pitch);
    surge.update(t, flow);
    marine(t, camera, pos, flow);
    if (i === 0 || i === 216) assert.equal(swelling().length, 0);
    if (i === 48) {
      assert.equal(swelling().length, 1);
      assert.equal(swelling()[0].geometry.attributes.effort.getW(0), 1);
    }
  }
});
