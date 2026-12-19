import { wallGrowth } from "../src/marine/reef/wall-growth.js";
import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { species } from "../src/marine/reef/colony-models.js";
import { createCoral } from "../src/marine/reef/coral.js";
import {
  localGrowth,
  reefProfile,
  separateCrowns,
} from "../src/marine/reef/reef-profiles.js";
import { sites } from "../src/sites/sites.js";

const siteFor = (index) => sites.find((site) => site.index === index);
const branch = 2,
  sponge = 3,
  plate = 4,
  anemone = 5,
  urchin = 6,
  dome = 8;

function colony(speciesIndex, x, y, z, scale = 1) {
  const p = new T.Vector3(x, y, z);
  return {
    p,
    speciesIndex,
    scale,
    tint: new T.Color(0xd08452),
    transform: new T.Matrix4().makeScale(scale, scale, scale).setPosition(p),
  };
}

test("all 48 sites have a usable substrate, habitat and growth palette", () => {
  assert.equal(new Set(sites.map((s) => s.index)).size, 48);
  const validColor = (n) => Number.isInteger(n) && n >= 0 && n <= 0xffffff;
  for (const site of sites) {
    const profile = reefProfile(site.index);
    const { stone, crust, sand, cover, depth, crown, ledge, pigments } =
      profile;
    assert.ok([stone, crust, sand].every(validColor), site.name);
    assert.ok(cover >= 0 && cover <= 1, site.name);
    assert.ok(Number.isFinite(depth) && depth > 0, site.name);
    const wreck = [9, 10, 11, 40, 44].includes(site.index);
    for (const kind of [crown, ledge]) {
      if (wreck) assert.equal(kind, null, site.name);
      else assert.ok(species[kind], site.name);
    }
    assert.ok(Object.keys(pigments).length > 0, site.name);
    for (const [kind, colors] of Object.entries(pigments)) {
      assert.ok(species[kind], site.name);
      assert.ok(colors.length && colors.every(validColor), site.name);
    }
    // Reweighting must not fill a cleared patch or turn an animal into coral.
    const habitat = localGrowth(site, () => -6);
    for (const kind of [-1, urchin]) {
      assert.equal(habitat.zone(-8, 4, 6, kind, 0), kind, site.name);
    }
  }
});

test("attached sponge color follows the site while its wall mounting stays fixed", () => {
  const floor = () => -20;
  floor.rock = () => false;
  const camera = new T.PerspectiveCamera(58, 1, 0.05, 100);
  camera.position.set(0, -12, 0);
  const colors = new Set();
  for (const index of [6, 10, 42]) {
    const scene = new T.Scene();
    const mount = colony(sponge, 0, -12, -3, 1.25);
    mount.transform.multiply(new T.Matrix4().makeRotationX(Math.PI / 2));
    const original = mount.transform.clone();
    const initialTint = mount.tint.getHex();
    scene.userData.rockColonies = [mount];
    const update = createCoral(scene, siteFor(index), floor, generator(911));
    update(camera);
    const visible = scene.children.filter((mesh) => mesh.count > 0);
    assert.equal(visible.length, 1);
    const matrix = new T.Matrix4(),
      tint = new T.Color();
    visible[0].getMatrixAt(0, matrix);
    visible[0].getColorAt(0, tint);
    assert.deepEqual(matrix.elements, original.elements.map(Math.fround));
    assert.equal(mount.scale, 1.25);
    assert.notEqual(tint.getHex(), initialTint);
    colors.add(tint.getHex());
  }
  assert.equal(colors.size, 3);
});

test("a solid dome displaces crossing branches but admits nearby thickets and higher ledges", () => {
  // The overlap straddles both a positive and a negative grid boundary.
  const head = colony(dome, 5.96, -10, -0.04, 2);
  const through = colony(branch, 6.04, -10, 0.04, 0.75);
  const above = colony(branch, 6.04, -6, 0.04);
  const a = colony(branch, 9, -10, 0.04);
  const b = colony(branch, 9.15, -10, 0.04);
  for (const pair of [
    [head, through],
    [through, head],
  ]) {
    const accepted = separateCrowns([...pair, above, a, b], 38);
    assert.deepEqual(new Set(accepted), new Set([head, above, a, b]));
  }
});

test("the shallow Hin Phloeng reef has western plates and an eastern anemone bed", () => {
  const site = siteFor(32);
  const scene = new T.Scene();
  createCoral(scene, site, createFloor(site), generator(911));
  const shallows = scene.userData.colonies.filter(({ p }) => p.y > -12);
  const east = shallows.filter(({ p }) => p.x > 2);
  const west = shallows.filter(({ p }) => p.x < -2);
  const share = (bed, kind) =>
    bed.filter((c) => c.speciesIndex === kind).length / bed.length;
  assert.ok(east.length && west.length);
  assert.ok(share(west, plate) > 2 * share(east, plate));
  assert.ok(share(east, anemone) > 2 * share(west, anemone));
});

test("low sponge patches follow a wall normal, avoid sand and repeat across dives", () => {
  const scene = new T.Scene();
  const geometry = new T.PlaneGeometry(12, 8, 8, 6).translate(0, -12, -3);
  const wall = new T.Mesh(geometry, new T.MeshLambertMaterial());
  scene.add(wall);
  assert.equal(wallGrowth(scene, 43).length, 0);
  wall.material.userData.reefWall = true;
  const clusters = wallGrowth(scene, 43);
  assert.ok(clusters.length > 20 && clusters.every((c) => c.crust));
  assert.deepEqual(
    clusters.map((c) => c.p),
    wallGrowth(scene, 43).map((c) => c.p),
  );
  for (const { p, transform } of clusters) {
    assert.ok(p.z < -3 && p.z > -3.02 && Math.abs(p.x) <= 6);
    assert.ok(new T.Vector3(0, 1, 0).transformDirection(transform).z > 0.999);
  }
  assert.ok(
    wallGrowth(scene, 23).some((c) => !c.crust && c.speciesIndex === 0),
  );
  assert.equal(wallGrowth(scene, 39).length, 0);
  wall.material.userData.reefWall = false;
  geometry.setAttribute(
    "rockAmount",
    new T.Float32BufferAttribute(
      new Float32Array(geometry.attributes.position.count),
      1,
    ),
  );
  assert.equal(wallGrowth(scene, 43).length, 0);
});
