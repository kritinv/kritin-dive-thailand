import assert from "node:assert/strict";
import { test } from "node:test";
import { LinearMipmapLinearFilter, RepeatWrapping } from "three";
import { colonyMesh, softCoral } from "../src/marine/reef/colony-models.js";
import { plumeTexture } from "../src/marine/reef/soft-tissue.js";

test("octocoral relief has eight open arms, a continuous centre and gaps between arms", () => {
  const first = plumeTexture();
  const second = plumeTexture();
  assert.notEqual(first, second);
  assert.equal(first.image.data, second.image.data);
  assert.equal(first.minFilter, LinearMipmapLinearFilter);
  assert.ok(first.generateMipmaps);
  assert.equal(first.wrapS, RepeatWrapping);
  assert.equal(first.wrapT, RepeatWrapping);
  const { data, width: n } = first.image;
  function alpha(angle, radius) {
    const x = Math.floor(0.5 * n * (1 + radius * Math.cos(angle)));
    const y = Math.floor(0.5 * n * (1 + radius * Math.sin(angle)));
    return data[4 * (x + n * y) + 3];
  }
  for (let arm = 0; arm < 8; arm++) {
    const a = (arm * Math.PI) / 4;
    assert.equal(alpha(a, 0.12), 255);
    assert.ok(alpha(a, 0.5) > 200);
    assert.ok(alpha(a + Math.PI / 8, 0.5) < 20);
  }
  let rods = 0,
    flesh = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] > 120) rods++;
    if (data[i + 3] > 124) flesh++;
  }
  assert.ok(rods > 0.025 * n * n && rods < 0.19 * n * n);
  assert.ok(flesh > 0.18 * n * n && flesh < 0.35 * n * n);
  first.dispose();
  second.dispose();
});

test("the feather cutout applies to complete near crowns and never cuts through a stem", () => {
  for (const id of [0, 4, 5, 7, 24]) {
    for (const level of [0, 1, 2]) {
      const mesh = colonyMesh(softCoral, level, id);
      const uv = mesh.getAttribute("uv");
      const index = mesh.index.array;
      const centres = new Set();
      let solid = 0;
      for (let i = 0; i < index.length; i += 3) {
        const a = index[i],
          b = index[i + 1],
          c = index[i + 2];
        const open = uv.getX(a) >= 0;
        assert.equal(open, uv.getX(b) >= 0);
        assert.equal(open, uv.getX(c) >= 0);
        if (!open) {
          solid++;
          continue;
        }
        assert.equal(uv.getX(b), 0.5);
        assert.equal(uv.getY(b), 0.5);
        centres.add(b);
      }
      assert.ok(solid > 100);
      assert.ok(level === 2 ? centres.size >= 160 : !centres.size);
      mesh.dispose();
    }
  }
});
