import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { colonyMesh } from "../src/marine/reef/colony-models.js";
import { coralSpecies } from "../src/marine/reef/coral-species.js";
import grandis from "../src/marine/reef/forms/acropora-grandis.js";
import verrucosa from "../src/marine/reef/forms/pocillopora-verrucosa.js";
import hystrix from "../src/marine/reef/forms/seriatopora-hystrix.js";
import caliendrum from "../src/marine/reef/forms/seriatopora-caliendrum.js";

// The ring builder emits one contiguous run of indexed triangles per
// stem, fork or corallite. Read the actual geometry the camera will see.
function parts(form, detail) {
  const mesh = colonyMesh(form, detail);
  const { position } = mesh.attributes;
  const indices = mesh.index.array;
  const starts = [];
  let last = -1;
  for (let i = 0; i < indices.length; i += 3) {
    if (indices[i] > last) starts.push(indices[i]);
    last = Math.max(last, indices[i], indices[i + 1], indices[i + 2]);
  }
  const vertices = Array.from({ length: position.count }, (_, i) =>
    new Vector3().fromBufferAttribute(position, i),
  );
  mesh.dispose();
  return starts.map((start, i) => vertices.slice(start, starts[i + 1]));
}

function centre(points) {
  return points
    .reduce((sum, v) => sum.add(v), new Vector3())
    .divideScalar(points.length);
}

test("switching to a close view preserves fork attachments on bent stems", () => {
  const medium = parts(grandis, 1);
  const near = parts(grandis, 2);
  // Primary arms have more rings than the forks. Each one begins a run
  // of radial cups followed by its first daughter branch.
  const midArms = medium.filter((v) => v.length === 13);
  const nearArms = near.filter((v) => v.length === 49);
  assert.equal(midArms.length, grandis.arms);
  assert.equal(nearArms.length, grandis.arms);
  for (let i = 0; i < grandis.arms; i++) {
    const midFork = medium[medium.indexOf(midArms[i]) + 1];
    const nearFork = near
      .slice(near.indexOf(nearArms[i]) + 1)
      .find((v) => v.length > 9);
    const origin = centre(midFork.slice(0, 3));
    assert.ok(origin.distanceTo(centre(nearFork.slice(0, 5))) < 1e-6);
  }
});

test("Acropora has open radial cups and Pocillopora verrucosa has solid bumps", () => {
  for (const form of [grandis, verrucosa]) {
    const buds = [];
    let onArm = false;
    for (const part of parts(form, 2)) {
      // Count the small outgrowths between each arm and its first fork.
      if (onArm && part.length === 9) buds.push(part);
      else onArm = part.length > 40;
    }
    assert.ok(buds.length > 2 * form.arms);
    for (const bud of buds) {
      const base = centre(bud.slice(0, 4));
      const lip = centre(bud.slice(4, 8));
      const inset = bud[8].clone().sub(lip).dot(lip.sub(base));
      assert.ok(form === grandis ? inset < 0 : inset > 0);
    }
  }
});

test("pointed bird's nest and blunt Seriatopora branches retain distinct tapers", () => {
  for (const form of [hystrix, caliendrum]) {
    const arm = parts(form, 1)[1];
    const girth = (points) => centre(points).distanceTo(points[0]);
    const ratio = girth(arm.slice(8, 12)) / girth(arm.slice(0, 4));
    assert.ok(form === hystrix ? ratio < 0.2 : ratio > 0.8);
  }
});

test("named branching corals stay within their shared triangle budgets", () => {
  for (const form of coralSpecies.filter((f) => f.category === 2)) {
    for (const level of [0, 1, 2]) {
      const mesh = colonyMesh(form, level);
      assert.ok(
        mesh.index.count / 3 <= [200, 1200, 4500][level],
        form.scientificName,
      );
      mesh.dispose();
    }
  }
});
