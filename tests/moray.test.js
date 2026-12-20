import assert from "node:assert/strict";
import test from "node:test";
import { Matrix4, Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createExtras } from "../src/marine/extras.js";
import { createDefense } from "../src/marine/fish/defense.js";
import {
  formSchool,
  steerSchool,
  scatter,
} from "../src/marine/fish/schooling.js";
import { findOtherLife } from "../src/ui/finder.js";
import { sites } from "../src/sites/sites.js";
import malabar from "../src/marine/fish/regional/epinephelus-malabaricus.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { likelihood } from "../src/ui/sightings.js";

import { giantMoray } from "../src/marine/animals/giant-moray.js";
import { whiteEyedMoray } from "../src/marine/animals/white-eyed-moray.js";
import { animal } from "../src/marine/animals/shared/body.js";

test("both morays keep their eye domes and jaw parts in one instanced body", () => {
  for (const species of [giantMoray, whiteEyedMoray]) {
    const scene = new Scene();
    const mesh = animal(scene, species, 4);
    assert.equal(scene.children.length, 1);
    assert.equal(mesh.count, 4);
    const { position, normal, limb } = mesh.geometry.attributes;
    assert.ok(position.count < 4200);
    assert.ok(position.array.every(Number.isFinite));
    assert.ok(normal.array.every(Number.isFinite));
    mesh.geometry.computeBoundingBox();
    const { min, max } = mesh.geometry.boundingBox;
    assert.ok(Math.abs(max.x - min.x - 1) < 0.005);
    const eyes = [];
    for (let i = 0; i < position.count; i++)
      if (limb.getX(i) === 5) eyes.push(position.getZ(i));
    assert.ok(Math.max(...eyes) > 0.037 && Math.min(...eyes) < -0.037);
    assert.ok(Math.abs(Math.max(...eyes) + Math.min(...eyes)) < 1e-6);
  }
});

test("every tooth starts in its own gum and curves back into the mouth", () => {
  const teeth = (species) => {
    const jaws = [],
      heights = [];
    species.build(
      (part, axis, rings) => {
        if (part < 2) jaws[part] = rings;
        if (part !== 6 && part !== 7) return;
        assert.equal(axis, "y");
        const lower = part === 7;
        const jaw = jaws[lower ? 1 : 0];
        const [root, , tip] = lower ? rings : [...rings].reverse();
        for (const [row, embedded] of [
          [root, true],
          [tip, false],
        ]) {
          const [y, hi, lo, , z] = row;
          const x = (hi + lo) / 2;
          const n = jaw.findIndex(([u]) => u >= x);
          assert.ok(n > 0);
          const a = jaw[n - 1],
            b = jaw[n];
          const t = (x - a[0]) / (b[0] - a[0]);
          const [, top, bottom, width] = a.map((v, j) => v + (b[j] - v) * t);
          const inside =
            ((2 * y - top - bottom) / (top - bottom)) ** 2 + (z / width) ** 2;
          assert.equal(inside < 1, embedded);
        }
        assert.ok(tip[1] + tip[2] < root[1] + root[2]);
        const height = (tip[0] - root[0]) * (lower ? 1 : -1);
        assert.ok(height > 0);
        heights.push(height);
      },
      () => {},
    );
    return heights;
  };
  const cones = teeth(whiteEyedMoray);
  const canines = teeth(giantMoray);
  assert.ok(cones.length > canines.length);
  assert.ok(Math.max(...canines) > Math.max(...cones) * 1.4);
});

test("Tachai morays occupy separate dens with clear views of the neck and moving jaws", () => {
  const site = sites.find((s) => s.index === 2);
  const scene = new Scene();
  const floor = createFloor(site);
  floor.render(scene, () => {});
  const collide = createLandmarks(scene, site, floor, generator(911));
  createCoral(scene, site, floor, generator(648));
  const extras = createExtras(scene, site, floor);
  const [x, d, z] = site.spawn;
  const camera = { position: new Vector3(x, -d, z) };
  const name = "Giant moray";
  const mesh = scene.getObjectByName(name);
  assert.equal(likelihood(site, name), "Recorded");
  const g = mesh.geometry.attributes.gesture;
  const widths = [],
    ventilations = [];
  const m = new Matrix4();
  for (const t of [0, 1, 3, 6, 9, 12, 15, 18]) {
    extras(t, camera);
    assert.equal(mesh.count, 6);
    widths.push(g.getY(0));
    ventilations.push(Math.sin(g.getX(0)));
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      const p = new Vector3(0.411, 0.025, 0).applyMatrix4(m);
      assert.ok(p.y > floor(p.x, p.z) + 0.05);
    }
  }
  assert.ok(Math.max(...widths) - Math.min(...widths) > 0.16);
  assert.ok(Math.max(...ventilations) - Math.min(...ventilations) > 1);
  const dens = new Set();
  for (let i = 0; i < 6; i++) {
    const view = findOtherLife(
      name,
      scene,
      site,
      floor,
      collide,
      camera.position,
    );
    assert.ok(view);
    camera.position.set(view[1], -view[2], view[3]);
    dens.add(scene.userData.lastDen.index);
  }
  assert.equal(dens.size, 6);
  const marine = createMarineLife(scene, site, floor, collide);
  assert.ok(marine.view(malabar.name, 0, camera));
  scene.getObjectByName(malabar.name).getMatrixAt(0, m);
  assert.ok(m.getMaxScaleOnAxis() >= 0.92 && m.getMaxScaleOnAxis() <= 1.19);
});

test("a close hand stroke makes one unobstructed contact and a new stroke can hit again", () => {
  const hand = new Vector3(0, -5, 0);
  const point = hand.clone().add(new Vector3(0, 0, -0.85));
  const pulse = {
    id: 1,
    origin: hand,
    center: point,
    forward: new Vector3(0, 0, -1),
  };
  let blocked = true;
  const guard = createDefense(
    () => -9,
    (p) => {
      if (blocked) p.z += 1;
    },
  );
  const strike = () => guard.strike("Scad", point, 0.2, hand, pulse);
  assert.equal(strike(), false);
  blocked = false;
  assert.equal(strike(), true);
  assert.equal(guard.take().kind, "hit");
  assert.equal(strike(), false);
  pulse.id++;
  assert.equal(strike(), true);
  assert.equal(guard.take().kind, "hit");
  pulse.id++;
  pulse.forward.negate();
  assert.equal(strike(), false);
});

test("fish finish their escape after a fast hand sweep and can scatter again", () => {
  const school = formSchool(
    [{ size: 0.16, phase: 0.3, along: 0, side: 0, up: 0 }],
    2,
    0.8,
    0.4,
    1,
    2,
    false,
  );
  const fish = school.fish[0];
  const pulse = {
    id: 1,
    origin: new Vector3(0, -4, 0),
    center: new Vector3(0, -4, -3),
    forward: new Vector3(0, 0, -1),
    radius: 2.45,
    power: 1,
  };
  steerSchool(school, 0, 1);
  scatter(fish, 0.42, -4, -3, 1, 0, pulse, 0.033);
  for (let i = 1; i <= 6; i++) steerSchool(school, i / 30, 1);
  assert.ok(fish.scatterSide > 1);
  const first = fish.scatterSide;
  pulse.id++;
  scatter(fish, 0.42 + first, -4, -3, 1, 0, pulse, 0.033);
  assert.equal(fish.escape.id, 2);
  for (let i = 7; i <= 13; i++) steerSchool(school, i / 30, 1);
  assert.ok(fish.scatterSide > first);
});
