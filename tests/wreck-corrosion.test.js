import assert from "node:assert/strict";
import { test } from "node:test";
import { LinearMipmapLinearFilter, Scene, ShaderLib } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";

function hullMaterial(index) {
  const scene = new Scene();
  const site = sites.find((s) => s.index === index);
  createLandmarks(scene, site, createFloor(site), generator(911));
  return scene.children.find(
    (child) => child.geometry === scene.userData.landmarkGeometry,
  ).material;
}

test("all five wrecks use opaque steel and distinct shader cache keys", () => {
  const keys = new Set();
  for (const index of [9, 10, 11, 40, 44]) {
    const material = hullMaterial(index);
    const shader = { ...ShaderLib.lambert, uniforms: {} };
    material.onBeforeCompile(shader);
    keys.add(material.customProgramCacheKey());
    assert.equal(material.transparent, false);
    assert.doesNotMatch(shader.fragmentShader, /#include <map_fragment>/);
    assert.match(shader.fragmentShader, /float patchiness=shellPatch\(/);
    assert.equal(shader.fragmentShader.split("pitRelief(").length, 3);
    assert.equal("toHull" in shader.uniforms, index === 11);
    // The old freighter has a separate iron crust and rivet pattern.
    if (index !== 40) {
      assert.match(shader.fragmentShader, /flakes\.a/);
      assert.match(shader.fragmentShader, /dFdx\(-vViewPosition\)/);
    }
  }
  assert.equal(keys.size, 5);
});

test("rock weathering still uses the alpha channel for opacity", () => {
  const { data } = hullMaterial(6).map.image;
  assert.ok(data.every((value, i) => i % 4 !== 3 || value === 255));
});

test("oxidation tiles continuously and forms broad fronts beneath finer grain", () => {
  const { map } = hullMaterial(11);
  assert.equal(map.generateMipmaps, true);
  assert.equal(map.minFilter, LinearMipmapLinearFilter);
  const { data, width, height } = map.image;
  let intact = 0;
  let exposed = 0;
  let fronts = 0;
  let grain = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = 4 * (x + width * y);
      const a = data[i + 3];
      if (a < 95) intact++;
      if (a > 160) exposed++;
      for (const j of [
        4 * (((x + 1) % width) + width * y),
        4 * (x + width * ((y + 1) % height)),
      ]) {
        const change = Math.abs(a - data[j + 3]);
        assert.ok(change < 28, "discontinuity across adjacent texels");
        fronts += change;
        grain += Math.abs(data[i + 1] - data[j + 1]);
      }
    }
  }
  assert.ok(Math.min(intact, exposed) > width * height * 0.15);
  assert.ok(fronts < grain / 3);
});
