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

test("one mipmapped fan tile separates branch relief, raised polyps and open water", () => {
  for (const site of [0, 18, 26]) {
    const map = fanTexture(site);
    const { data, width, height } = map.image;
    assert.ok(map.generateMipmaps);
    assert.equal(data.byteLength, width * height * 4);
    assert.ok(data.byteLength <= 6 * 1024 * 1024);
    let water = 0,
      branches = 0,
      edges = 0,
      crests = 0,
      polyps = 0;
    for (let p = 0; p < data.length; p += 4) {
      const relief = data[p + 1],
        bud = data[p + 2];
      if (!data[p + 3]) {
        // Pigment extends into gaps to prevent black fringes in mipmaps.
        // Extending the other channels would create false raised edges.
        if (!data[p] || relief || bud) assert.fail("invalid fan gap");
        water++;
      } else if (bud) {
        if (bud > 175 && relief > 175) polyps++;
      } else {
        branches++;
        if (relief < 70) edges++;
        if (relief > 170) crests++;
      }
    }
    assert.ok(water > width * height * 0.25);
    assert.ok(edges > branches * 0.01 && crests > branches * 0.25);
    assert.ok(polyps > branches * 0.001 && polyps < branches * 0.1);
    map.dispose();
  }
});

test("sea fan ribs sample around each ring while the membrane keeps its UVs", () => {
  for (const level of [0, 1, 2]) {
    const mesh = seaFan(level, 0);
    const { uv, ribOffset } = mesh.attributes;
    assert.equal(ribOffset.count, uv.count);
    assert.equal(ribOffset.array.byteLength, 3 * uv.count);
    assert.ok(ribOffset.normalized);
    let rings = 0;
    for (let i = 0; i < uv.count; ) {
      if (!ribOffset.getZ(i)) {
        assert.equal(ribOffset.getX(i), 0);
        assert.equal(ribOffset.getY(i), 0);
        i++;
        continue;
      }
      // A single UV repeated around a rib stretches one polyp into a band.
      const start = i,
        samples = new Set();
      do {
        assert.equal(ribOffset.getZ(i), 1);
        samples.add([ribOffset.getX(i), ribOffset.getY(i)].join());
        i++;
      } while (
        i < uv.count &&
        uv.getX(i) === uv.getX(start) &&
        uv.getY(i) === uv.getY(start)
      );
      assert.ok(samples.size >= 3);
      assert.equal(samples.size, i - start);
      rings++;
    }
    assert.equal(rings > 0, level > 0);
    mesh.dispose();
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
