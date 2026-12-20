import assert from "node:assert/strict";
import test from "node:test";
import { PerspectiveCamera, Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { surfaceDepths } from "../src/ui/chart-relief.js";
import { driftSites, driftViews } from "../src/sites/drift.js";
import { createEncounters } from "../src/marine/encounters.js";
import { defaults } from "../src/controls/conditions.js";
import { diveCurrent } from "../src/controls/current.js";
import { entries } from "../src/sites/entries.js";
import { photoRecord } from "../src/ui/local-photos.js";
import { scientific } from "../src/ui/inspection.js";

const siteFor = (id) => driftSites.find((site) => site.index === id);

test("the Shotgun passage is shallower and faster than the basin, with a sheltered exit", () => {
  const site = siteFor(50),
    floor = createFloor(site);
  assert.ok(floor(4, 0) < -28);
  assert.ok(floor(37, 0) > -12 && floor(37, 0) < -8);
  const settings = defaults(site);
  function flow(x, depth) {
    return diveCurrent(
      new Vector3(),
      site,
      settings,
      new Vector3(x, -depth, 0),
      0,
    );
  }
  const jet = flow(37, 6).x;
  assert.ok(jet > flow(4, 17).x * 1.6);
  assert.ok(jet > flow(70, 4).x * 1.9);
  settings.current = 0;
  assert.equal(flow(37, 6).length(), 0);
  settings.current = 0.5;
  settings.direction = 0;
  assert.equal(flow(37, 6).z, -0.5);
});

test("Castle Rock shields the lee and the shelter changes sides on the reverse tide", () => {
  const site = siteFor(51),
    settings = defaults(site);
  function speed(x) {
    return diveCurrent(
      new Vector3(),
      site,
      settings,
      new Vector3(x, -11, 2),
      0,
    ).length();
  }
  assert.ok(speed(35) < speed(-35) * 0.6);
  settings.direction = 270;
  assert.ok(speed(-35) < speed(35) * 0.6);
});

test("each drift route has a blue water drop, bare rock fixtures and individual shark patrols", () => {
  const expected = new Map([
    [48, 7],
    [49, 3],
    [50, 0],
    [51, 3],
    [52, 3],
  ]);
  for (const site of driftSites) {
    assert.ok(site.drift && !entries[site.index].line);
    const scene = new Scene(),
      floor = createFloor(site);
    floor.render(scene, () => {});
    const collide = createLandmarks(scene, site, floor, generator(911));
    createCoral(scene, site, floor, generator(648));
    assert.ok(site.hookPoints.length >= 2);
    const projection = surfaceDepths(
      scene.userData.landmarkGeometry,
      site.radius,
      640,
    );
    const cell = (v) => Math.floor(((v + site.radius) * 320) / site.radius);
    for (const [x, d, z] of site.hookPoints) {
      // The eye and the chart landing must both be clear of the rock.
      assert.ok(projection[cell(z) * 640 + cell(x)] >= -floor(x, z), site.name);
      for (const dy of [0.34, 1.7]) {
        const p = new Vector3(x, floor(x, z) + dy, z);
        const before = p.clone();
        collide(p);
        assert.ok(p.distanceTo(before) < 0.001, site.name);
      }
      assert.ok(Math.abs(floor(x, z) + d) < 0.05, site.name);
      assert.ok(floor.rock(x, z), site.name);
      assert.ok(
        scene.userData.colonies.every(
          ({ p }) => Math.hypot(p.x - x, p.z - z) > 1.5,
        ),
        site.name,
      );
    }
    createMarineLife(scene, site, floor, collide);
    const patrols = scene.children.filter((m) => m.name === "Grey reef shark");
    assert.equal(patrols.length, expected.get(site.index));
    assert.ok(
      patrols.every((m) => m.count === 1),
      site.name,
    );
  }
  const photo = photoRecord(scientific("Grey reef shark"));
  assert.equal(photo.source, "https://www.inaturalist.org/photos/419875540");
});

test("Rasdhoo's historical school stays offshore and remains visible from the scenic stop", () => {
  const site = { ...siteFor(52) };
  const settings = { showcase: true, month: 3 };
  site.encounters = createEncounters(site, settings, () => 0.5);
  const scene = new Scene(),
    floor = createFloor(site);
  const marine = createMarineLife(scene, site, floor);
  const name = "Scalloped hammerhead shark";
  const sharks = scene.children.filter((m) => m.name === name);
  assert.equal(sharks.length, 32);
  assert.equal(new Set(sharks.map((m) => m.material)).size, 32);
  assert.equal(scientific(name), "Sphyrna lewini");
  assert.equal(photoRecord(scientific(name)).file, "sphyrna-lewini.jpg");
  const [, x, d, z, yaw, pitch] = driftViews[52];
  const camera = new PerspectiveCamera(58, 1.4, 0.05, 200);
  camera.position.set(x, -d, z);
  camera.rotation.set(pitch, -yaw, 0, "YXZ");
  camera.updateMatrixWorld();
  for (let t = 0; t <= 180; t += 5) {
    marine(t, camera);
    const seen = [];
    for (const shark of sharks) {
      if (!shark.visible) continue;
      const p = new Vector3().fromArray(shark.instanceMatrix.array, 12);
      assert.ok(p.y > floor(p.x, p.z) + 15 && p.y < -20);
      assert.ok(seen.every((other) => other.distanceTo(p) > 1));
      seen.push(p);
    }
    const inFrame = seen.filter((p) => {
      if (p.distanceTo(camera.position) > 25) return false;
      p.project(camera);
      return Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && p.z < 1;
    });
    assert.ok(inFrame.length >= 12, "Visible from shortcut at " + t + " s");
  }
  assert.ok(marine.view(name, 5, camera, camera.position));
  settings.showcase = false;
  assert.equal(marine.view(name, 5, camera, camera.position), null);
  // Even a successful Seasonal draw never spawns the rest of the school.
  site.encounters = createEncounters(site, settings, () => 0.001);
  const rare = createMarineLife(new Scene(), site, floor);
  assert.equal(rare.contacts().filter((c) => c.name === name).length, 1);
});
