import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { fieldMarks, pickLife, scientific } from "../src/ui/inspection.js";
import { createImpactMeter } from "../src/controls/impact.js";
import { skin } from "../src/marine/fish/fish-species.js";
import { lutjanusMonostigma } from "../src/marine/fish/reef-schools/onespot-snapper.js";
import { siteRosters } from "../src/sites/site-inventory.js";
import { coralSpecies } from "../src/marine/reef/coral-species.js";

function dive() {
  const camera = new T.PerspectiveCamera(58, 1, 0.05, 90);
  camera.position.y = -12;
  camera.updateMatrixWorld();
  const scene = new T.Scene();
  const box = new T.BoxGeometry();
  const material = new T.MeshBasicMaterial();
  function add(dist) {
    const group = new T.InstancedMesh(box, material, 1);
    group.setMatrixAt(0, new T.Matrix4().makeTranslation(0, -12, -dist));
    scene.add(group);
    return group;
  }
  const fish = add(4);
  fish.name = "Great barracuda";
  const coral = add(7);
  coral.userData.reefLabel = "Branching coral";
  coral.userData.growthForm = "Acropora humilis";
  return { scene, fish, coral, camera };
}

test("inspection picks the nearest visible animal or colony within range", () => {
  const { scene, camera, fish, coral } = dive();
  const look = (range) => pickLife(scene, camera, 0, 0, range);
  assert.equal(look().name, "Great barracuda");
  assert.equal(look().distance, 3.5);
  assert.equal(look().depth, 12);
  assert.equal(look(2), null);
  fish.count = 0;
  assert.equal(look().form, "Acropora humilis");
  fish.count = 1;
  fish.visible = false;
  assert.equal(look().reef, "Branching coral");
  coral.visible = false;
  assert.equal(look(), null);
});

test("corals remain selectable when the coarser mesh dominates a transition", () => {
  const { scene, camera, fish, coral } = dive();
  fish.count = 0;
  const coverage = new T.InstancedBufferAttribute(new Float32Array(1), 1);
  coral.geometry.setAttribute("coverage", coverage);
  for (const value of [-0.1, -0.5, 0.45, 1, -0.9, 0.1, 0]) {
    coverage.setX(0, value);
    const hit = pickLife(scene, camera, 0, 0);
    if (value >= 0.35 || (value < 0 && value >= -0.65))
      assert.equal(hit?.form, "Acropora humilis");
    else assert.equal(hit, null);
  }
});

test("a masked fish cannot steal a coral click in the trailing camera", () => {
  const { scene, camera, fish } = dive();
  const chase = { value: true };
  fish.name = lutjanusMonostigma.name;
  fish.material = skin(lutjanusMonostigma, { value: 0 }, null, chase);
  fish.setMatrixAt(0, new T.Matrix4().makeTranslation(0, -12, -0.9));
  const target = () => pickLife(scene, camera, 0, 0).name;
  assert.equal(target(), "Branching coral");
  chase.value = false;
  assert.equal(target(), "Onespot snapper");
  chase.value = true;
  fish.setMatrixAt(0, new T.Matrix4().makeTranslation(0, -12, -1.6));
  assert.equal(target(), "Onespot snapper");
});

test("opaque hull geometry blocks a species label", () => {
  const { scene, camera } = dive();
  const wall = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial());
  wall.position.set(0, -12, -2);
  scene.add(wall);
  scene.updateMatrixWorld();
  assert.equal(pickLife(scene, camera, 0, 0), null);
  wall.visible = false;
  assert.equal(pickLife(scene, camera, 0, 0).name, "Great barracuda");
});

test("every site has a roster and all expanded profiles are discoverable", () => {
  const rosters = Object.values(siteRosters);
  assert.equal(rosters.length, 53);
  for (const [swimmers, macro, reef] of rosters) {
    assert.ok(swimmers.length > 0 && reef.length > 0);
    for (const entries of [swimmers, macro, reef])
      assert.equal(new Set(entries).size, entries.length);
  }
  const coral = new Set(rosters.flatMap((r) => r[2]));
  for (const { scientificName } of coralSpecies) {
    assert.ok(coral.has(scientificName), scientificName);
    assert.ok(fieldMarks(scientificName));
  }
  const fish = new Set(rosters.flatMap((r) => r[0]));
  const family = [...fish].filter((name) =>
    scientific(name).startsWith("Sphyraena "),
  );
  assert.equal(family.length, 7);
  assert.equal(new Set(family.map(scientific)).size, 7);
  assert.equal(new Set(family.map(fieldMarks)).size, 7);
  for (const name of family) assert.ok(fieldMarks(name), name);
  for (const name of [
    "Bigeye barracuda",
    "Chevron barracuda",
    "Great barracuda",
  ])
    assert.ok(siteRosters[8][0].includes(name));
  assert.ok(siteRosters[3][0].includes("Great barracuda"));
  for (const i of [0, 5, 22])
    assert.ok(siteRosters[i][0].includes("Bigeye snapper"));
});

test("bite damage cannot heal the diver or run below zero", () => {
  const hp = createImpactMeter();
  assert.equal(hp.bite(12), 12);
  for (const n of [NaN, -4, Infinity, 0]) assert.equal(hp.bite(n), 0);
  assert.equal(hp.hp, 88);
  assert.equal(hp.bite(110), 88);
  assert.equal(hp.bite(1), 0);
  assert.equal(hp.hp, 0);
  hp.reset();
  assert.equal(hp.hp, 100);
});

import { natureNote } from "../src/ui/nature-notes.js";
import { referenceName } from "../src/ui/species-card.js";
import { photoExamples } from "../src/ui/photo-examples.js";
test("all catalog entries resolve offline notes, and group examples use an explicit photo", () => {
  const labels = new Set(Object.values(siteRosters).flat(2));
  for (const label of labels)
    assert.ok(natureNote(label, scientific(label))?.url, label);
  assert.equal(referenceName("Bigeye trevally", {}), "Caranx sexfasciatus");
  assert.equal(referenceName("Leopard shark", {}), "Zebra shark");
  assert.equal(
    referenceName("Soft coral", { reef: "Soft coral" }),
    "Alcyonacea",
  );
  assert.equal(
    referenceName("Acropora humilis", { reef: "Branching coral" }),
    "Acropora humilis",
  );
  assert.equal(referenceName("Glassfish", {}), "Parapriacanthus");
  for (const label of [
    "Anemone",
    "Soft coral",
    "Massive coral",
    "Tuna",
    "Glassfish",
  ])
    assert.ok(photoExamples[label]?.image);
});
