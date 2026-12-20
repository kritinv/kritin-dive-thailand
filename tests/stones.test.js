import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3, Triangle } from "three";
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
  const triangles = stones
    .map(({ geometry }) => geometry.index.count / 3)
    .sort((a, b) => a - b);
  assert.deepEqual(triangles.slice(0, 6), [80, 80, 80, 720, 720, 720]);
  assert.ok(triangles.slice(6).every((n) => n > 3920 && n < 8500));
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
  assert.ok(
    stones.some(
      (mesh) => mesh.geometry.index.count > 720 * 3 && mesh.count > 0,
    ),
    "a stone within reach resolves the chipped lip",
  );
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

test("refined boulders have sealed seams, recessed joints and shadow below projecting lips", () => {
  const floor = createFloor(sites.find((s) => s.index === 2));
  const scene = new Scene();
  floor.render(scene, () => {});
  const shapes = scene.children.filter(
    (m) => m.isInstancedMesh && m.geometry.index.count > 720 * 3,
  );
  assert.equal(shapes.length, 3);
  const triangle = new Triangle(),
    normal = new Vector3(),
    center = new Vector3();
  for (const { geometry } of shapes) {
    const { position, color } = geometry.attributes;
    const indices = geometry.index.array,
      edges = new Map();
    let recesses = 0,
      ledges = 0;
    assert.equal(indices.length / 3, 2 * position.count - 4);
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2];
      triangle.setFromAttributeAndIndices(position, a, b, c);
      triangle.getNormal(normal);
      triangle.getMidpoint(center);
      assert.ok(
        normal.dot(triangle.a) > 0,
        "faces point outward without folds",
      );
      for (const [from, to] of [
        [a, b],
        [b, c],
        [c, a],
      ]) {
        const key = Math.min(from, to) * position.count + Math.max(from, to);
        edges.set(key, (edges.get(key) ?? 0) + 1);
      }
      // Look for a shaded downward facing surface above the equator and
      // a transition from an exposed rim into a genuinely recessed vertex.
      if (center.y > 0.03 && normal.y < -0.35 && color.getY(a) < 0.46) ledges++;
      if (
        triangle.a.length() - triangle.b.length() > 0.075 &&
        color.getY(a) - color.getY(b) > 0.25
      )
        recesses++;
    }
    for (const uses of edges.values())
      assert.equal(uses, 2, "adjacent faces share the same split edge");
    assert.ok(ledges > 30, "undercuts cast a shadow");
    assert.ok(recesses > 20, "fissures have physical depth");
  }
});

test("gully shadowing and stone footprints preserve the rendered collision surface", () => {
  for (const id of [0, 2]) {
    const floor = createFloor(sites.find((s) => s.index === id));
    const scene = new Scene();
    floor.render(scene, () => {});
    const samples = new Map();
    let stitched = 0;
    for (const tile of scene.children) {
      if (tile.isInstancedMesh) continue;
      const { position: p, color: c } = tile.geometry.attributes;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        const rgb = [c.getX(i), c.getY(i), c.getZ(i)];
        assert.ok(rgb.every((v) => Number.isFinite(v) && v >= 0));
        if (i % 51 === 0) assert.ok(Math.abs(floor(x, z) - y) < 0.0001);
        const width = tile.geometry.parameters.widthSegments + 1;
        if (
          i >= width &&
          i < p.count - width &&
          i % width !== 0 &&
          i % width !== width - 1
        )
          continue;
        const key = x + "," + z;
        if (samples.has(key)) {
          stitched++;
          assert.deepEqual(samples.get(key), rgb);
        } else samples.set(key, rgb);
      }
    }
    assert.ok(stitched > 0);
  }
});
