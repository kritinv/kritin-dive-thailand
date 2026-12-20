import assert from "node:assert/strict";
import { test } from "node:test";
import { fanTexture, seaFan } from "../src/marine/reef/forms/sea-fan.js";

// Count separate branches across a band of the radial fan texture.
function profile({ data, width, height }, from, to) {
  const first = Math.ceil(height * from);
  const last = Math.ceil(height * to);
  let runs = 0;
  let area = 0;
  for (let y = first; y < last; y++) {
    let solid = false;
    for (let x = 0; x < width; x++) {
      const occupied = data[4 * (width * y + x) + 3] > 0;
      if (occupied && !solid) runs++;
      if (occupied) area++;
      solid = occupied;
    }
  }
  return {
    runs: runs / (last - first),
    coverage: area / (width * (last - first)),
  };
}

test("Andaman fans subdivide into finer open mesh toward the rim", () => {
  for (const site of [0, 4, 26]) {
    const map = fanTexture(site);
    const base = profile(map.image, 0.06, 0.25);
    const rim = profile(map.image, 0.66, 0.85);
    assert.ok(rim.runs > 100 && rim.runs > 3 * base.runs);
    assert.ok(rim.coverage > 0.45 && rim.coverage < base.coverage);
    map.dispose();
  }
});

test("raised sea fan ribs stay within pigmented branches through both close levels", () => {
  for (const site of [0, 18, 26]) {
    const map = fanTexture(site);
    const { width, height, data } = map.image;
    for (const level of [1, 2]) {
      const mesh = seaFan(level, site);
      const { uv } = mesh.attributes;
      let ribs = 0;
      for (let i = 1; i < uv.count; i++) {
        // Only the swept rings share a single UV around their circumference.
        const u = uv.getX(i);
        const v = uv.getY(i);
        if (u !== uv.getX(i - 1) || v !== uv.getY(i - 1)) continue;
        const pixel = Math.floor(u * width) + width * Math.floor(v * height);
        assert.equal(data[4 * pixel + 3], 255);
        ribs++;
      }
      assert.ok(ribs > 0);
      mesh.dispose();
    }
    map.dispose();
  }
});
