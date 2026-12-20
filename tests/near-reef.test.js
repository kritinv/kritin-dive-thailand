import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Triangle, Vector3 } from "three";
import { createFloor } from "../src/environment/terrain.js";

// Both summits sit at four-tile junctions. The last tile is only 12 m wide.
function reef() {
  const floor = createFloor({
    index: 80,
    radius: 9,
    maxDepth: 22,
    reefs: [
      [-6, -6, 10, 12, 8],
      [22, 22, 10, 12, 8],
    ],
  });
  const scene = new Scene();
  floor.render(scene, () => {});
  const tiles = scene.children
    .filter((m) => !m.isInstancedMesh)
    .map((m) => m.geometry);
  const original = tiles.map((tile) => tile.index.array.slice());
  const look = (x, z, y = floor(x, z) + 1, enabled = true) => {
    floor.cull(new Vector3(x, y, z), 25, enabled);
    return scene.getObjectByName("Near reef");
  };
  function checkBase(center) {
    for (const [i, tile] of tiles.entries()) {
      const p = tile.attributes.position,
        indices = tile.index.array;
      for (let j = 0; j < indices.length; j += 6) {
        const corner = original[i][j];
        const x = p.getX(corner) - center,
          z = p.getZ(corner) - center;
        const covered = x >= -6 && x < 6 && z >= -6 && z < 6;
        for (let k = j; k < j + 6; k++)
          assert.equal(indices[k], covered ? 0 : original[i][k]);
      }
    }
  }
  return { floor, look, checkBase };
}

test("near reef stitches to the parent cells without folds or rounding off steep ledges", () => {
  const { floor, look, checkBase } = reef();
  for (const center of [-6, 28]) {
    const { geometry } = look(center, center);
    checkBase(center);
    const { position: p, normal, color, rockAmount } = geometry.attributes;
    for (const attribute of [normal, color, rockAmount])
      assert.ok(attribute.array.every(Number.isFinite));
    const tri = new Triangle(),
      n = new Vector3(),
      c = new Vector3(),
      rim = new Set();
    const indices = geometry.index.array;
    let area = 0;
    for (let i = 0; i < indices.length; i += 3) {
      tri.setFromAttributeAndIndices(
        p,
        indices[i],
        indices[i + 1],
        indices[i + 2],
      );
      tri.getNormal(n);
      assert.ok(n.y >= 0);
      area += n.y * tri.getArea();
      tri.getMidpoint(c);
      assert.ok(Math.abs(floor(c.x, c.z) - c.y) < 0.00001);
    }
    for (const a of indices) {
      if (
        Math.max(Math.abs(p.getX(a) - center), Math.abs(p.getZ(a) - center)) ===
        6
      )
        rim.add(a);
    }
    assert.equal(area, 144);
    assert.equal(rim.size, 24 * 4);
    for (const i of rim)
      assert.ok(
        Number.isInteger(p.getX(i) * 2) && Number.isInteger(p.getZ(i) * 2),
      );
  }
});

test("one patch follows the diver, skips small movements and restores every vacated triangle", () => {
  const { look, checkBase } = reef();
  assert.equal(look(-6, -6, -7, false), undefined);
  assert.equal(look(27, -20), undefined, "bare sand needs no patch");
  const patch = look(-6, -6);
  const position = patch.geometry.attributes.position;
  const array = position.array,
    version = position.version;
  assert.ok(patch.visible);
  look(-5.1, -5.2);
  assert.equal(
    position.version,
    version,
    "camera bob does not upload another grid",
  );
  assert.equal(look(22, 22), patch);
  assert.equal(patch.geometry.attributes.position.array, array);
  assert.ok(position.version > version);
  checkBase(22);
  for (const exit of [
    () => look(22, 22, -7, false),
    () => look(22, 22, 1),
    () => look(22, 22, -28),
    () => look(29, 29),
  ]) {
    assert.ok(look(22, 22).visible);
    exit();
    assert.equal(patch.visible, false);
    checkBase();
  }
});
