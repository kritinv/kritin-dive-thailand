import assert from "node:assert/strict";
import { test } from "node:test";
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { animalGeometry } from "../src/marine/fish/fish-geometry.js";
import { jack } from "../src/marine/fish/species/bigeye-trevally.js";

test("bigeye lenses project from both cheeks and blend into the face", () => {
  const geometry = animalGeometry(jack.build);
  const material = new MeshBasicMaterial({ side: DoubleSide });
  const mesh = new Mesh(geometry, material);
  const ray = new Raycaster();
  for (const side of [-1, 1]) {
    function depth(x, y) {
      ray.set(new Vector3(x, y, side), new Vector3(0, 0, -side));
      return ray.intersectObject(mesh).map(({ point }) => point.z * side);
    }
    const [lens, cheek, back] = depth(0.386, 0.008);
    assert.ok(lens - cheek > 0.007 && lens - cheek < 0.015);
    assert.ok(back > 0 && back < cheek, "lens embedded in cheek");
    assert.equal(depth(0.386, 0.041).length, 2, "smooth brow above iris");
    assert.ok(depth(0.264, 0.052)[0] > 0.06, "opercular spot on gill cover");
    assert.ok(depth(0.499, -0.052).length > 0, "lower lip");
    assert.equal(depth(0.499, -0.04).length, 0, "recess above lower lip");
  }
  geometry.dispose();
  material.dispose();
});

test("bigeye pectorals sweep up and aft while the shoal keeps its tiny silhouette", () => {
  for (const keepFins of [false, true]) {
    const geometry = animalGeometry(jack.build, keepFins);
    const { position, section, normal } = geometry.attributes;
    const { detail, medium } = geometry.userData;
    assert.ok(position.count <= (keepFins ? 960 : 720));
    assert.ok(medium / 3 <= (keepFins ? 180 : 120));
    assert.equal((geometry.index.count - detail - medium) / 3, 12);
    assert.ok(geometry.index.array.every((index) => index < position.count));
    const v = new Vector3();
    const tips = new Set();
    for (let i = 0; i < position.count; i++) {
      const length = v.fromBufferAttribute(normal, i).length();
      assert.ok(Math.abs(length - 1) < 1e-5);
      if (section.getX(i) !== 2) continue;
      v.fromBufferAttribute(position, i);
      if (Math.abs(v.z) < jack.gait[3] - 1e-5) continue;
      assert.ok(v.x < 0 && v.y > 0, "slender upturned tip");
      tips.add(Math.sign(v.z));
    }
    assert.equal(tips.size, 2);
    geometry.dispose();
  }
});
