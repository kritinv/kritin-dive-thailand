import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { additionalCorals } from "../src/marine/reef/additional-corals.js";
import { coralSpecies } from "../src/marine/reef/coral-species.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { regionalMesh } from "../src/marine/reef/hard-corals.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { sites } from "../src/sites/sites.js";

test("hard coral profiles are distinct at all three detail levels", () => {
  assert.equal(additionalCorals.length, 75);
  for (const level of [0, 1, 2]) {
    const shapes = new Set();
    for (const form of additionalCorals) {
      const mesh = regionalMesh(form, level, { index: form.sites[0] });
      mesh.computeBoundingBox();
      assert.ok(mesh.boundingBox.min.y < 0 && mesh.boundingBox.max.y > 0);
      assert.ok(mesh.index.count / 3 <= [200, 1200, 4500][level]);
      shapes.add(mesh.attributes.position.array.join(","));
      mesh.dispose();
    }
    assert.equal(shapes.size, additionalCorals.length);
  }
});

test("Thai profiles use mapped habitats and do not spill onto Baja reefs", () => {
  const andaman = new Set([
    0, 1, 2, 3, 4, 5, 8, 9, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
  ]);
  const westOnly = new Set([
    "Acropora echinata",
    "Acropora listeri",
    "Acropora microclados",
    "Acropora wallaceae",
    "Astreopora cucullata",
    "Leptoseris incrustans",
  ]);
  for (const form of additionalCorals) {
    assert.ok(coralSpecies.includes(form));
    assert.ok(
      form.depthRange[0] > 0 && form.depthRange[1] > form.depthRange[0],
    );
    assert.equal(new Set(form.sites).size, form.sites.length);
    for (const index of form.sites) {
      assert.ok(index < 45 && sites.some((site) => site.index === index));
      if (westOnly.has(form.scientificName)) assert.ok(andaman.has(index));
    }
  }
});

test("reef buffers respect local populations and remain large enough during transitions", () => {
  const site = sites.find((s) => s.index === 25);
  const scene = new T.Scene();
  const draw = createCoral(scene, site, createFloor(site), generator(648));
  const profiles = new Map(
    additionalCorals.map((form) => [form.scientificName, form]),
  );
  const counts = new Map();
  for (const { scientificName, p } of scene.userData.colonies) {
    const form = profiles.get(scientificName);
    if (!form) continue;
    assert.ok(form.sites.includes(site.index));
    assert.ok(-p.y >= form.depthRange[0] && -p.y <= form.depthRange[1]);
    counts.set(scientificName, (counts.get(scientificName) ?? 0) + 1);
  }
  assert.ok(counts.size > 3);
  const camera = new T.PerspectiveCamera(70, 1, 0.05, 150);
  const subject = scene.userData.colonies.find((c) =>
    counts.has(c.scientificName),
  );
  let visible = 0;
  for (const dz of [27, 16, 10, 5, 2]) {
    camera.position.copy(subject.p).add(new T.Vector3(0, 2, dz));
    camera.lookAt(subject.p);
    draw(camera);
    for (const mesh of scene.children) {
      if (!mesh.isInstancedMesh) continue;
      const capacity = mesh.instanceMatrix.count;
      assert.ok(mesh.count <= capacity);
      const n = counts.get(mesh.userData.growthForm);
      if (n) {
        assert.ok(capacity <= n);
        visible += mesh.count;
      }
    }
  }
  assert.ok(visible > 0);
});
