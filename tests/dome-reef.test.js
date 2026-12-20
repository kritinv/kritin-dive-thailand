import { test } from "node:test";
import assert from "node:assert/strict";
import {
  boulderCoral,
  fingers,
  lobes,
} from "../src/marine/reef/colony-models.js";
import { cauliflower, regionalMesh } from "../src/marine/reef/hard-corals.js";

test("knobby and massive corals keep a buried foot and a stable silhouette within each distance budget", () => {
  for (const grow of [boulderCoral, lobes, fingers, cauliflower]) {
    const bounds = [0, 1, 2].map((detail) => {
      const mesh = regionalMesh(grow, detail, { index: 2 });
      mesh.computeBoundingBox();
      const { min, max } = mesh.boundingBox;
      assert.ok(min.y < 0 && max.y > 0.3);
      assert.ok(mesh.index.count / 3 <= [160, 1400, 7000][detail]);
      const { normal, color } = mesh.attributes;
      for (let i = 0; i < normal.count; i++) {
        assert.ok(
          Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) > 0.99,
        );
        assert.ok(color.getY(i) > 0);
      }
      mesh.dispose();
      return [min.x, min.z, max.x, max.y, max.z];
    });
    bounds[2].forEach((v, i) => {
      for (const b of bounds) assert.ok(Math.abs(b[i] - v) < 0.085, grow.name);
    });
  }
});

test("cauliflower shoots carry irregular raised verrucae with darker roots on the close mesh", () => {
  const parts = [];
  cauliflower(2, (sides, previous, vertex, cap) => {
    if (previous === undefined) parts.push([]);
    const p = parts.at(-1);
    p.push(
      Array.from({ length: cap ? 1 : sides }, (_, i) =>
        vertex((i * Math.PI * 2) / sides),
      ),
    );
    return p.length;
  });
  const bumps = parts.filter((p) => p.length === 3);
  assert.ok(bumps.length >= 150);
  const heights = bumps.map(([base, lip, [tip]]) => {
    assert.ok(tip[3] > lip[0][3] && lip[0][3] > base[0][3]);
    const delta = [0, 1, 2].map(
      (k) => tip[k] - base.reduce((s, v) => s + v[k] / base.length, 0),
    );
    return Math.hypot(...delta);
  });
  assert.ok(Math.min(...heights) > 0.004 && Math.max(...heights) < 0.06);
  assert.ok(Math.max(...heights) > Math.min(...heights) * 2);
});
