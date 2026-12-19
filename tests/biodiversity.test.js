import { losinFish } from "../src/marine/fish/losin/index.js";
import { checklist } from "../src/marine/fish/checklist/index.js";
import { regionalFishes } from "../src/marine/fish/regional/index.js";
import { barracudas } from "../src/marine/fish/barracudas/index.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { coralSpecies } from "../src/marine/reef/coral-species.js";
import { regionalMesh } from "../src/marine/reef/hard-corals.js";
import { labrids } from "../src/marine/fish/labrids/index.js";
import { discResidents } from "../src/marine/fish/disc/index.js";
import { reefSchools } from "../src/marine/fish/reef-schools/index.js";
import { residents } from "../src/marine/fish/fish-species.js";

const fish = [
  ...labrids,
  ...discResidents,
  ...reefSchools,
  ...barracudas,
  ...regionalFishes,
  ...checklist,
  ...losinFish,
];

test("Thai fish and coral extensions use distinct identities and local habitat lists", () => {
  assert.equal(fish.length, 615);
  assert.equal(coralSpecies.length, 150);
  const models = [...fish, ...coralSpecies];
  assert.equal(
    new Set(models.map((f) => f.scientificName)).size,
    models.length,
  );
  for (const profile of models) {
    assert.match(profile.scientificName, /^[A-Z][a-z]+ [a-z]+$/);
    assert.ok(profile.sites.length > 0);
    for (const id of profile.sites)
      assert.ok(
        Number.isInteger(id) && id >= 0 && id < 45,
        profile.scientificName,
      );
  }
  assert.equal(new Set(fish.map((f) => f.paint)).size, fish.length);
  assert.equal(new Set(fish.flatMap((f) => f.sites)).size, 45);
  for (const f of fish) {
    assert.equal(residents.filter((r) => r.name === f.name).length, 1, f.name);
    assert.ok(residents.includes(f));
    assert.ok(f.length > 0 && f.count > 0);
  }
});

test("coral skeletons add detail at each distance and have finite surfaces", () => {
  for (const grow of coralSpecies) {
    let triangles = 0;
    for (const level of [0, 1, 2]) {
      const mesh = regionalMesh(grow, level, { index: grow.sites[0] });
      for (const attribute of Object.values(mesh.attributes))
        assert.ok(attribute.array.every(Number.isFinite), grow.scientificName);
      assert.ok(mesh.index.count / 3 > triangles, grow.scientificName);
      triangles = mesh.index.count / 3;
      mesh.dispose();
    }
  }
});
