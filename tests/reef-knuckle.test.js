import { test } from "node:test";
import assert from "node:assert/strict";
import { Mesh, Raycaster, Triangle, Vector3 } from "three";
import { reefKnuckle } from "../src/environment/reef-knuckle.js";
import { generator } from "../src/environment/terrain.js";
import { reefProfile } from "../src/marine/reef/reef-profiles.js";

test("distant reef geometry samples the same closed skin as the near mesh", () => {
  const bed = reefProfile(7);
  const face = new Triangle();
  for (let form = 0; form < 6; form++) {
    const samples = new Set();
    for (const coarse of [false, true]) {
      const g = reefKnuckle(form, bed, coarse);
      const pos = g.attributes.position;
      const indices = g.index.array;
      assert.ok(indices.length / 3 <= (coarse ? 160 : 850));
      assert.ok(g.attributes.honeycomb.array.every((v) => v === 0));
      for (const attr of Object.values(g.attributes))
        assert.ok(attr.array.every(Number.isFinite));
      for (let i = 0; i < pos.count; i++) {
        const point = new Vector3().fromBufferAttribute(pos, i);
        assert.ok(
          Math.abs(point.x) < 0.65 && Math.abs(point.z) < 0.5 && point.y < 0.84,
        );
        const key = point.toArray().join(",");
        if (!coarse) samples.add(key);
        else assert.ok(samples.has(key));
      }
      const edges = new Set();
      for (let i = 0; i < indices.length; i += 3) {
        face.setFromAttributeAndIndices(
          pos,
          indices[i],
          indices[i + 1],
          indices[i + 2],
        );
        assert.ok(face.getArea() > 1e-8);
        for (let j = 0; j < 3; j++) {
          edges.add(indices[i + j] * pos.count + indices[i + ((j + 1) % 3)]);
        }
      }
      assert.equal(edges.size, indices.length);
      for (const edge of edges)
        assert.ok(
          edges.has(
            (edge % pos.count) * pos.count + Math.floor(edge / pos.count),
          ),
        );
      assert.equal(pos.count - edges.size / 2 + indices.length / 3, 2);
    }
  }
});

test("the near skin supports each fixed cup colony without burying the whole cluster", () => {
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  for (let form = 2; form < 6; form++) {
    const mesh = new Mesh(reefKnuckle(form, reefProfile(7)));
    const height = 0.25 + generator(16361 + 233 * form)() * 0.17;
    let visible = 0;
    for (let i = 0; i < 10; i++) {
      const r = 0.045 * Math.sqrt(i);
      ray.ray.origin.set(
        0.175 * Math.cos(1.54 * form) + r * Math.cos(2.4 * i),
        1,
        0.086 * Math.sin(1.54 * form) + r * Math.sin(2.4 * i),
      );
      const y = ray.intersectObject(mesh)[0].point.y;
      const root = height * 0.84 - 0.015;
      assert.ok(y > root - 0.025);
      if (y < root + 0.025) visible++;
    }
    assert.ok(visible >= 8);
  }
});
