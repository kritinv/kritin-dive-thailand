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
