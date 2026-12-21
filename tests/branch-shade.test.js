import { test } from "node:test";
import assert from "node:assert/strict";
import { PlaneGeometry } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bakeBranchShade } from "../src/marine/reef/branch-shade.js";
import {
  antlers,
  colonyMesh,
  staghorn,
  tableAcropora,
} from "../src/marine/reef/colony-models.js";

function patch(width, segments, y) {
  return new PlaneGeometry(width, width, segments, segments)
    .rotateX(-Math.PI / 2)
    .translate(0, y, 0);
}

test("the same shelter reaches a distant fork when fine overlying growth is omitted", () => {
  const low = patch(1, 4, 0);
  const high = mergeGeometries([patch(1, 16, 0), patch(0.45, 8, 0.14)]);
  const position = high.attributes.position.array.slice();
  bakeBranchShade([low, high]);
  const coarse = low.attributes.branchShade,
    fine = high.attributes.branchShade;
  assert.equal(coarse.getX(12), fine.getX(8 * 17 + 8));
  assert.ok(coarse.getX(12) > coarse.getX(10) + 0.2);
  assert.ok(coarse.getX(12) > fine.getX(17 * 17 + 4 * 9 + 4) + 0.2);
  assert.deepEqual(high.attributes.position.array, position);
});

test("branch shelter uses one repeatable byte per vertex across all reef detail levels", () => {
  for (const form of [antlers, staghorn, tableAcropora]) {
    const meshes = [0, 1, 2].map((d) => colonyMesh(form, d));
    bakeBranchShade(meshes);
    const original = meshes.map((m) => m.attributes.branchShade.array.slice());
    bakeBranchShade(meshes);
    for (const [i, mesh] of meshes.entries()) {
      const { position, branchShade } = mesh.attributes;
      assert.ok(
        branchShade.normalized && branchShade.array instanceof Uint8Array,
      );
      assert.equal(branchShade.array.length, position.count);
      assert.deepEqual(branchShade.array, original[i]);
      assert.ok(branchShade.array.some((v) => v < 90));
      assert.ok(branchShade.array.some((v) => v > 120));
    }
  }
});

test("antler bases keep a low irregular skirt below the curved stems", () => {
  for (const detail of [0, 1, 2]) {
    const foot = [];
    let reachedStem = false;
    antlers(
      detail,
      (n, last, vertex) => {
        if (!reachedStem)
          for (let i = 0; i < n; i++) foot.push(vertex((i * 2 * Math.PI) / n));
        return 1;
      },
      (a, b) => {
        reachedStem = true;
        return (t) => a.clone().lerp(b, t);
      },
    );
    assert.ok(foot.some(([, y]) => y < 0));
    assert.ok(Math.max(...foot.map(([, y]) => y)) < 0.16);
    const radii = foot
      .filter(([, y]) => y < 0)
      .map(([x, , z]) => Math.hypot(x, z));
    assert.ok(Math.max(...radii) - Math.min(...radii) > 0.045);
  }
});
