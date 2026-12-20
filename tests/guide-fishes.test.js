import assert from "node:assert/strict";
import test from "node:test";
import { ShaderLib, Scene, PerspectiveCamera, Vector3, Matrix4 } from "three";
import { sites } from "../src/sites/sites.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { guideFishes } from "../src/marine/fish/guide/index.js";
import { animalGeometry } from "../src/marine/fish/fish-geometry.js";
import { residents, skin } from "../src/marine/fish/fish-species.js";
import { mantaSwim } from "../src/marine/fish/species/oceanic-manta-ray.js";
import { createSharkSpine, sharkSwim } from "../src/marine/fish/shark-swim.js";
import { fishSwim } from "../src/marine/fish/locomotion.js";
import { canonical } from "../src/marine/fish-names.js";
import { fishIndex } from "../src/ui/fish-index.js";
import { habitat } from "../src/marine/thailand-habitats.js";
import { natureNote } from "../src/ui/nature-notes.js";
import { createEncounters } from "../src/marine/encounters.js";

test("guide species are sourced Thai fish with distinct identities and size records", () => {
  const index = fishIndex();
  assert.ok(guideFishes.length >= 87);
  assert.equal(
    new Set(guideFishes.map((f) => f.paint)).size,
    guideFishes.length,
  );
  for (const f of guideFishes) {
    const id = f.scientificName,
      row = index.bySpecies.get(id);
    assert.match(id, /^[A-Z][a-z]+ [a-z]+$/);
    assert.ok(row.fish && (row.galleries.length || row.sheets.length), id);
    assert.notEqual(habitat(id), "Freshwater");
    // The guide profiles hold Thai site IDs. Separate, source-backed
    // crossings on the drift maps reuse these two animal models.
    const drift =
      {
        "Aetobatus ocellatus": [48, 49, 52],
        "Triaenodon obesus": [48, 49, 50, 51, 52],
      }[id] ?? [];
    assert.deepEqual(
      new Set(row.sites.keys()),
      new Set([...f.sites, ...drift]),
      id,
    );
    assert.equal(
      residents.filter((r) => canonical(r.scientificName) === id).length,
      1,
      id,
    );
    assert.ok(f.sites.length && f.sites.every((s) => s >= 0 && s < 45));
    assert.match(f.evidence, /^(FishBase TH|Andaman p\. \d+|Gulf checklist)$/);
    assert.ok(f.reefRange[0] < f.reefRange[1]);
    const note = natureNote(f.name, id);
    assert.ok(
      note.url.endsWith("/" + f.fishBase) && !note.text.includes("undefined"),
      id,
    );
    assert.ok(f.length > 0 && f.length * 100 <= f.maximum[0], id);
  }
});

test("guide silhouettes are finite at all levels and switch to dedicated shark and ray animation", () => {
  const strokes = new Map();
  for (const f of guideFishes) {
    const geo = animalGeometry(f.build, true);
    assert.ok(geo.attributes.position.array.every(Number.isFinite), f.name);
    assert.ok(geo.attributes.normal.array.every(Number.isFinite), f.name);
    assert.ok(
      geo.userData.medium > 0 && geo.userData.detail > geo.userData.medium,
      f.name,
    );
    geo.dispose();
    const spine = f.spine ? createSharkSpine(f.spine) : null;
    const mat = skin(f, { value: 0 }, spine);
    const shader = { ...ShaderLib.phong, uniforms: {} };
    mat.onBeforeCompile(shader);
    const motion = spine ? sharkSwim : f.wings ? mantaSwim : fishSwim;
    assert.ok(shader.vertexShader.includes(motion), f.name);
    assert.ok(shader.fragmentShader.includes(f.paint), f.name);
    const key = mat.customProgramCacheKey();
    if (strokes.has(key)) assert.equal(strokes.get(key), motion);
    strokes.set(key, motion);
    mat.dispose();
  }
});

test("showcase retains full group capacity while seasonal weights favor common shoals", () => {
  const settings = { showcase: false, month: 3 };
  function sample(name) {
    const f = guideFishes.find((f) => f.name === name);
    return createEncounters({ index: f.sites[0] }, settings, () => 0.25).group(
      f.name,
      f.count,
      "resident",
      f.likelihood,
    );
  }
  const school = sample("Hardyhead silverside"),
    shark = sample("Bull shark");
  assert.equal(school.count(), 96);
  assert.equal(shark.count(), 0);
  settings.showcase = true;
  assert.equal(shark.count(), 1);
});

test("the zebra moray at Koh Dok Mai stays clear of the crag and can be viewed from above", () => {
  const site = sites.find((s) => s.index === 23);
  const scene = new Scene();
  const floor = createFloor(site);
  floor.render(scene, () => {});
  const collide = createLandmarks(scene, site, floor, generator(911));
  createCoral(scene, site, floor, generator(648));
  const marine = createMarineLife(scene, site, floor, collide);
  const camera = new PerspectiveCamera(58, 1.5, 0.048, 650);
  const contact = marine.contacts(1).find((c) => c.name === "Zebra moray");
  assert.ok(contact);
  for (const time of [1.2, 1.5, 2, 2.5, 3, 4.8, 5, 10, 30]) {
    const pose = marine.contactView(
      contact,
      time,
      camera,
      camera.position,
      null,
      1,
    );
    assert.ok(pose, "No camera at " + time);
    const matrix = new Matrix4();
    contact.group.mesh.getMatrixAt(0, matrix);
    const subject = new Vector3().setFromMatrixPosition(matrix);
    const after = subject.clone();
    collide(after);
    assert.ok(subject.distanceTo(after) < 0.02);
    assert.equal(scene.userData.reefContact.contains(subject), false);
    const lens = new Vector3(pose[1], -pose[2], pose[3]);
    assert.equal(scene.userData.reefContact.contains(lens), false);
  }
});
