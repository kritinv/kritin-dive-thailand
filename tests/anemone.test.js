import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { anemone, colonyMesh } from "../src/marine/reef/colony-models.js";

test("anemone tips close on a shared tangent after current displacement", () => {
  for (const site of [6, 41, 42]) {
    for (const level of [0, 1, 2]) {
      const mesh = colonyMesh(anemone, level, site);
      const { position, uv, strand } = mesh.attributes;
      assert.ok(position.count <= [160, 920, 10600][level]);
      const center = new Vector3(),
        axis = new Vector3(),
        point = new Vector3(),
        direction = new Vector3();
      let caps = 0;
      for (let i = 0; i < position.count; i++) {
        if (!strand.getW(i)) continue;
        const t = uv.getX(i);
        if (t === 1) {
          center.fromBufferAttribute(position, i);
          axis.fromBufferAttribute(strand, i);
        } else if (t > 1) {
          direction.fromBufferAttribute(strand, i);
          assert.ok(direction.dot(axis) > 0.9999);
          point
            .fromBufferAttribute(position, i)
            .addScaledVector(direction, -Math.abs(strand.getW(i)) * (t - 1));
          assert.ok(point.distanceTo(center) < 1e-6);
          if (t === 2) caps++;
        }
      }
      assert.equal(caps, 2 * [16, 86, 416][level]);
      mesh.dispose();
    }
  }
});
