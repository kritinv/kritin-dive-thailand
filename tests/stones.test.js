import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { createFloor } from "../src/environment/terrain.js";
import { sites } from "../src/sites/sites.js";

test("Granite detail follows the camera without moving or duplicating placements", () => {
  const site = sites.find((s) => s.index === 6);
  const floor = createFloor(site);
  const scene = new Scene();
  floor.render(scene, () => {});
  const stones = scene.children.filter((mesh) => mesh.isInstancedMesh);
  function placements() {
    const items = [];
    for (const mesh of stones)
      for (let i = 0; i < mesh.count; i++)
        items.push(mesh.instanceMatrix.array.slice(i * 16, i * 16 + 16).join());
    return items;
  }
  const original = new Set(placements());
  // The full scatter is present when macro subjects reserve their spots.
  assert.equal(original.size, 518);
  for (const { geometry } of stones) {
    const { normal, position } = geometry.attributes;
    assert.ok(position.count < geometry.index.count / 3);
    for (let i = 0; i < normal.count; i++) {
      const n = new Vector3().fromBufferAttribute(normal, i);
      assert.ok(Math.abs(n.length() - 1) < 1e-5);
    }
  }
  const eye = new Vector3().fromArray(stones[0].instanceMatrix.array, 12);
  const near = () =>
    stones.filter((mesh) => mesh.count && mesh.geometry.index.count > 240);
  floor.cull(eye, 12);
  assert.ok(near().length);
  const visible = placements();
  assert.ok(visible.length < original.size);
  assert.equal(visible.length, new Set(visible).size);
  assert.ok(visible.every((item) => original.has(item)));
  const versions = () => stones.map((mesh) => mesh.instanceMatrix.version);
  const previous = versions();
  floor.cull(eye, 12);
  assert.deepEqual(versions(), previous);
  floor.cull(new Vector3(300, -20, 300), 12);
  assert.equal(placements().length, 0);
  floor.cull(eye, 12);
  assert.deepEqual(placements(), visible);
});
