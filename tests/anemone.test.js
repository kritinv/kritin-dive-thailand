import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import {
  anemone,
  carpetTexture,
  colonyMesh,
} from "../src/marine/reef/colony-models.js";

test("short tentacle slopes match the relief across seams and survive site changes", () => {
  const first = carpetTexture();
  const { data, width, height } = first.image;
  first.dispose();
  const second = carpetTexture();
  assert.notEqual(second, first);
  assert.equal(second.image.data, data);
  const pixel = (x, y) =>
    4 * (((x + width) % width) + ((y + height) % height) * width);
  let raised = 0;
  for (const x of [0, 63, 529, width - 1]) {
    for (let y = 0; y < height; y++) {
      const k = pixel(x, y);
      const dx = data[pixel(x + 1, y)] - data[pixel(x - 1, y)];
      const dy = data[pixel(x, y + 1)] - data[pixel(x, y - 1)];
      assert.equal(data[k + 2], Math.floor(128 + dx / 2));
      assert.equal(data[k + 3], Math.floor(128 + dy / 2));
      if (Math.abs(dx) + Math.abs(dy) > 64) raised++;
    }
  }
  assert.ok(raised > 200);
  second.dispose();
});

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
