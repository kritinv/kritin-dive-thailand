import { test } from "node:test";
import assert from "node:assert/strict";
import { BoxGeometry, Raycaster, Scene, Vector3 } from "three";
import { chartRelief, surfaceDepths } from "../src/ui/chart-relief.js";
import { mapCamera } from "../src/ui/site-map.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { extraViews } from "../src/sites/views.js";
import { chartDepth } from "../src/ui/chart-interaction.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { defaults } from "../src/controls/conditions.js";
import { diveCurrent } from "../src/controls/current.js";

const get = (id) => sites.find((s) => s.index === id);
test("top projection uses both triangle windings and leaves empty water untouched", () => {
  const box = new BoxGeometry(4, 2, 6).translate(-1, -9, 1);
  const grid = surfaceDepths(box, 5, 10);
  for (let row = 0; row < 10; row++)
    for (let col = 0; col < 10; col++)
      assert.equal(
        grid[row * 10 + col],
        row >= 3 && row < 9 && col >= 2 && col < 6 ? 8 : Infinity,
      );
  box.dispose();
});

test("Twin Ships chart resolves two wheelhouses and the sand crossing", () => {
  const site = get(44),
    scene = new Scene(),
    floor = createFloor(site);
  createLandmarks(scene, site, floor, generator(911));
  const { depths, obstruction } = chartRelief(
    site,
    floor,
    scene.userData.landmarkGeometry,
    640,
    new Uint8ClampedArray(640 * 640 * 4),
  );
  for (const x of [-15, 15]) {
    assert.ok(Math.abs(obstruction(x, 0) - 14.08) < 0.02);
    assert.ok(Math.abs(obstruction(x, 10) - 16.6) < 0.02);
    assert.equal(obstruction(x, -18), Infinity);
    assert.equal(obstruction(x, 18), Infinity);
    assert.ok(chartDepth(obstruction(x, 0), 19, () => true) < 14);
  }
  assert.equal(obstruction(0, 0), Infinity);
  assert.ok(depths[320 * 640 + 320] > 21);
});

test("Hardeep covers the extended northern apron and resolves the side of the hull", () => {
  const site = get(40),
    scene = new Scene(),
    floor = createFloor(site);
  createLandmarks(scene, site, floor, generator(911));
  const { radius, obstruction } = chartRelief(
    site,
    floor,
    scene.userData.landmarkGeometry,
    640,
    new Uint8ClampedArray(640 * 640 * 4),
  );
  assert.ok(radius > 142);
  const view = mapCamera(site, radius);
  view.resize(1000, 700);
  view.zoom(20);
  const [, x, , z] = extraViews(site)[1];
  view.centre(x, z);
  const point = view.project(x, z);
  assert.ok(Math.abs(point.x - 500) < 0.001 && Math.abs(point.z - 350) < 0.001);
  const hull = Math.min(
    ...Array.from({ length: 17 }, (_, i) => obstruction(i * 0.5 - 4, 4)),
  );
  assert.ok(hull > 14 && hull < 19);
  assert.equal(obstruction(-50, 40), Infinity);
});

test("Losin's aligned depth field and substrate match in the overlapping charts", () => {
  const northwest = createFloor(get(38)),
    south = createFloor(get(39));
  for (let x = -138; x <= 90; x += 1)
    for (let z = -78; z <= 84; z += 1) {
      assert.ok(Math.abs(northwest(x + 48, z + 54) - south(x, z - 61)) < 0.001);
      assert.equal(northwest.rock(x + 48, z + 54), south.rock(x, z - 61));
    }
});
test("Richelieu has a deeper eastern satellite and a sheltered south-facing crescent", () => {
  const site = get(0),
    floor = createFloor(site),
    settings = defaults(site);
  assert.ok(Math.abs(floor(52, -3) + 26) < 0.5);
  assert.equal(settings.direction, 180);
  const sample = (x, z) =>
    diveCurrent(
      new Vector3(),
      site,
      settings,
      new Vector3(x, -12, z),
      0,
    ).length();
  assert.ok(sample(0, 6) < 0.5 * sample(52, -3));
  settings.direction = 0;
  assert.equal(sample(0, 6), sample(52, -3));
});
test("Elephant Head Rock keeps the channel floor and descends below 50 m offshore", () => {
  const floor = createFloor(get(3));
  assert.ok(Math.abs(floor(0, 23) + 26) < 1);
  assert.ok(floor(0, 80) < -50);
  assert.ok(floor(13, 48) > floor(21, 56) && floor(21, 56) > floor(15, 65));
});

test("Miyaru's north cave has a swimmable mouth, a roof and a back wall", () => {
  const site = get(48),
    scene = new Scene(),
    floor = createFloor(site);
  const collide = createLandmarks(scene, site, floor, generator(911));
  const solid = scene.children.find(
    (o) => o.geometry === scene.userData.landmarkGeometry,
  );
  const [[, x, d, z]] = extraViews(site);
  const hit = (p, dir) => new Raycaster(p, dir).intersectObject(solid)[0];
  const up = new Vector3(0, 1, 0);
  const origin = new Vector3(x, -d, z);
  assert.equal(hit(origin, up), undefined);
  for (let i = 0; i <= 10; i += 0.25) {
    const p = new Vector3(x, -d, z - i);
    assert.ok(p.y > floor(p.x, p.z) + 1);
    const before = p.clone();
    collide(p);
    assert.ok(p.distanceTo(before) < 0.001);
    if (i === 8) assert.ok(hit(p, up).distance < 3);
  }
  const end = hit(origin, new Vector3(0, 0, -1));
  assert.ok(end.distance > 10 && end.distance < 13);
});

test("small batfish schools have no empty batches and keep their full headcount", () => {
  for (const [id, count] of [
    [43, 9],
    [0, 17],
  ]) {
    const site = get(id),
      scene = new Scene();
    createMarineLife(scene, site, createFloor(site));
    const school = scene.children.filter(
      (mesh) => mesh.name === "Longfin batfish",
    );
    assert.ok(
      school.every((mesh) => mesh.count > 0),
      site.name,
    );
    assert.equal(
      school.reduce((n, mesh) => n + mesh.count, 0),
      count,
      site.name,
    );
  }
});
