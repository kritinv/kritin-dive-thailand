import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createEncounters, localMonth } from "../src/marine/encounters.js";
import { createFloor } from "../src/environment/terrain.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createJellies } from "../src/marine/jellyfish.js";
import { createMacro } from "../src/marine/macro.js";
import { sites } from "../src/sites/sites.js";

function chumphon(random = () => 0.99) {
  const site = { ...sites.find((s) => s.index === 6) };
  const settings = { month: 4, showcase: false };
  site.encounters = createEncounters(site, settings, random);
  return { site, settings, scene: new T.Scene(), floor: createFloor(site) };
}

test("Thai seasons roll over at midnight in UTC+7, including New Year", () => {
  assert.equal(localMonth(Date.UTC(2026, 11, 31, 16, 59, 59, 999)), 12);
  assert.equal(localMonth(Date.UTC(2026, 11, 31, 17)), 1);
  assert.equal(localMonth(Date.UTC(2028, 1, 29, 17)), 3);
});

test("Chumphon whale sharks and Koh Bon mantas favor their respective seasons", () => {
  function sightings(index, name, month) {
    // Sample evenly across possible rolls so the test never depends on luck.
    let total = 0;
    for (let i = 0; i < 200; i++) {
      const visits = createEncounters(
        { index },
        { month },
        () => (i + 0.5) / 200,
      );
      total += visits.group(name, 1).count();
    }
    return total;
  }
  const whale = (month) => sightings(6, "Whale shark", month);
  const manta = (month) => sightings(1, "Oceanic manta ray", month);
  assert.ok(whale(4) > whale(8) && whale(11) > whale(8) && whale(8) > 0);
  assert.ok(manta(3) > manta(12) && manta(12) > manta(8) && manta(8) > 0);
});

test("a seasonal jelly encounter controls both the live mesh and close-up view", () => {
  // Select one jelly in October. Any fresh roll would hide it again.
  const rolls = [0.03, 0.5];
  const { site, settings, scene, floor } = chumphon(
    () => rolls.shift() ?? 0.99,
  );
  const update = createJellies(scene, site, floor);
  const mesh = scene.getObjectByName("Box jellyfish");
  function check(time, expected) {
    update(time);
    assert.equal(mesh.visible, expected > 0);
    assert.equal(mesh.count, expected);
    assert.equal(update.view()?.[0], expected ? mesh.name : undefined);
  }
  check(0, 0);
  settings.month = 10;
  check(1, 1);
  settings.month = 4;
  check(2, 0);
  settings.showcase = true;
  check(3, mesh.instanceMatrix.count);
  settings.showcase = false;
  check(4, 0);
  settings.month = 10;
  check(5, 1);
});

test("live Showcase switches keep Chumphon remoras with their whale shark", () => {
  const { site, settings, scene, floor } = chumphon();
  const update = createMarineLife(scene, site, floor);
  const camera = new T.PerspectiveCamera();
  const shark = scene.getObjectByName("Whale shark"),
    remoras = scene.getObjectByName("Remora");
  for (let t = 0; t < 4; t++) {
    settings.showcase = t % 2 === 1;
    update(t, camera);
    assert.equal(shark.count, Number(settings.showcase));
    assert.equal(remoras.visible, settings.showcase);
  }
  update(4, camera, camera.position, undefined, 0);
  assert.equal(shark.count, 0);
  assert.equal(remoras.visible, false);
});

test("Losin pairs share one seasonal visit roll in both sectors", () => {
  for (const index of [38, 39]) {
    for (const [roll, cluster, expected] of [
      [0.096, 0, 0],
      [0.094, 0.5, 1],
      [0.094, 0.1, 2],
    ]) {
      const settings = { month: 9, showcase: false };
      const draws = [roll, cluster, 0.42];
      const encounters = createEncounters({ index }, settings, () =>
        draws.shift(),
      );
      const visit = encounters.group("Whale shark", 2);
      assert.equal(visit.count(), expected);
      settings.showcase = true;
      assert.equal(visit.count(), 2);
      settings.showcase = false;
      assert.equal(visit.count(), expected);
    }
  }
});

test("Losin whale sharks pass independently with their own escorts and chart contacts", () => {
  for (const index of [38, 39]) {
    const site = { ...sites.find((s) => s.index === index) };
    const settings = { month: 9, showcase: true };
    const draws = [0.04, 0.66, 0.5];
    site.encounters = createEncounters(
      site,
      settings,
      () => draws.shift() ?? 0.99,
    );
    const floor = createFloor(site);
    const scene = new T.Scene();
    const marine = createMarineLife(scene, site, floor);
    const camera = new T.PerspectiveCamera();
    const sharks = (density) =>
      marine.contacts(density).filter((c) => c.name === "Whale shark");
    marine(18, camera);
    const pair = sharks();
    assert.equal(pair.length, 2);
    const [larger, smaller] = pair.map((c) => c.group);
    assert.notEqual(larger.spine, smaller.spine);
    assert.notEqual(larger.mesh.material, smaller.mesh.material);
    assert.ok(larger.length > smaller.length);
    const heading = (group) =>
      new T.Vector3().fromArray(group.mesh.instanceMatrix.array).normalize();
    assert.ok(heading(larger).dot(heading(smaller)) < -0.8);
    // The shorter return path should clear the first even after their
    // different cruise speeds have carried them out of phase.
    const track = (group) =>
      Array.from({ length: 144 }, (_, i) => {
        const { x, y, z } = group.lane.sample((2 * Math.PI * i) / 144);
        assert.ok(y < -1 && y > floor(x, z) + 1);
        return new T.Vector3(x, y, z);
      });
    const inner = track(smaller);
    for (const p of track(larger))
      assert.ok(inner.every((q) => p.distanceToSquared(q) > 9));
    for (const [time, showcase, density, count] of [
      [19, false, 1, 1],
      [20, true, 0, 0],
      [21, true, 1, 2],
    ]) {
      settings.showcase = showcase;
      marine(time, camera, camera.position, undefined, density);
      assert.equal(sharks(density).length, count);
      for (const [i, { group }] of pair.entries()) {
        assert.equal(group.mesh.count, Number(i < count));
        for (const { mesh } of group.companions.members)
          assert.equal(mesh.visible, i < count);
      }
    }
  }
});

test("macro markers and animals refresh together even at a stationary camera", () => {
  const { site, settings, scene, floor } = chumphon();
  const update = createMacro(scene, site, floor);
  const camera = new T.PerspectiveCamera();
  settings.showcase = true;
  const [name, x, depth, z] = update.points[0];
  camera.position.set(x, -depth, z);
  const mesh = scene.getObjectByName(name);
  for (let t = 0; t < 3; t++) {
    settings.showcase = t !== 1;
    update(t, camera);
    assert.equal(
      update.points.some(([label]) => label === name),
      settings.showcase,
    );
    assert.equal(mesh.visible && mesh.count > 0, settings.showcase);
  }
});
