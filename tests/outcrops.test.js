import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Float32BufferAttribute,
  Frustum,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Triangle,
  Vector3,
} from "three";
import { createOutcrops, sampleOutcrops } from "../src/environment/outcrops.js";
import { outcropShape } from "../src/environment/outcrop-shapes.js";
import { reefProfile } from "../src/marine/reef/reef-profiles.js";
import { sites } from "../src/sites/sites.js";

function face(kind = "reefWall", angle = 0) {
  const scene = new Scene();
  const geometry = new PlaneGeometry(10, 10, 20, 20)
    .rotateX(angle)
    .translate(0, -10, 0);
  const mesh = new Mesh(geometry);
  if (typeof kind === "string") mesh.material.userData[kind] = true;
  else
    geometry.setAttribute(
      "rockAmount",
      new Float32BufferAttribute(
        new Float32Array(geometry.attributes.position.count).fill(kind),
        1,
      ),
    );
  scene.add(mesh);
  return scene;
}

function count(bins) {
  return [...bins.values()].reduce((n, bin) => n + bin.length / 11, 0);
}

test("steep terrain and overhangs get reproducible, site-dependent relief, avoiding sand and steel", () => {
  const wall = face(),
    bins = sampleOutcrops(wall, 7);
  assert.deepEqual(sampleOutcrops(wall, 7), bins);
  assert.ok(count(bins) > count(sampleOutcrops(wall, 3)) * 3);
  assert.ok(
    count(sampleOutcrops(face(1), 7)) >
      count(sampleOutcrops(face(1, -Math.PI / 2), 7)) * 2,
  );
  for (const bin of sampleOutcrops(face("caveWall", Math.PI / 2), 7).values()) {
    for (let r = 0; r < bin.length; r += 11) {
      assert.ok(Math.abs(bin[r + 1] + 10) < 0.0001);
      assert.ok(bin[r + 4] < -0.99);
    }
  }
  assert.equal(sampleOutcrops(face(0), 7).size, 0);
  assert.equal(sampleOutcrops(face("steel"), 7).size, 0);
  for (const site of sites)
    assert.ok(count(sampleOutcrops(wall, site.index)) > 0, site.name);
});

test("both relief tiers have closed, nondegenerate surfaces inside diver clearance", () => {
  const tri = new Triangle();
  for (const fine of [true, false])
    for (let form = 0; form < 6; form++) {
      const g = outcropShape(form, reefProfile(7), fine);
      const pos = g.attributes.position,
        indices = g.index.array;
      for (const a of Object.values(g.attributes))
        assert.ok(a.array.every(Number.isFinite));
      const edges = new Map();
      for (let i = 0; i < indices.length; i += 3) {
        tri.setFromAttributeAndIndices(
          pos,
          indices[i],
          indices[i + 1],
          indices[i + 2],
        );
        assert.ok(tri.getArea() > 1e-11);
        for (let j = 0; j < 3; j++) {
          const a = indices[i + j],
            b = indices[i + ((j + 1) % 3)];
          const key = Math.min(a, b) * pos.count + Math.max(a, b);
          edges.set(key, (edges.get(key) ?? 0) + 1);
        }
      }
      assert.ok([...edges.values()].every((n) => n === 2));
      g.computeBoundingBox();
      assert.ok(g.boundingBox.min.y < 0 && g.boundingBox.max.y * 0.55 < 0.48);
    }
});

test("the same wall roots drive camera culling, macro clearance and sideways contact", () => {
  const scene = face(),
    relief = createOutcrops(scene, 7, {});
  const batches = scene.children.filter((m) => m.isInstancedMesh);
  const camera = new PerspectiveCamera(60, 1, 0.04, 100);
  function draw(z) {
    camera.position.set(0, -10, z);
    camera.updateMatrixWorld();
    relief.draw(
      camera,
      new Frustum().setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      ),
    );
    return batches.filter((m) => m.visible);
  }
  assert.equal(draw(12).length, 0);
  assert.ok(draw(7).every((m) => m.name === "Broken ledges"));
  const near = draw(2);
  assert.ok(near.some((m) => m.name === "Reef encrustation"));
  const matrix = new Matrix4();
  near[0].getMatrixAt(0, matrix);
  const anchor = new Vector3().setFromMatrixPosition(matrix);
  const old = anchor.clone();
  old.z = 0.3;
  const end = anchor.clone();
  end.x += 0.03;
  end.z = 0.08;
  relief.slide(end, old);
  assert.ok(end.z > 0.08 && end.z <= old.z);
  assert.ok(Math.abs(end.x - old.x - 0.03) < 1e-6);
  const outward = end.clone();
  outward.z += 0.06;
  relief.slide(outward, end);
  assert.ok(outward.z > end.z + 0.0599);
  relief.reserve(anchor, 0.31);
  for (const mesh of draw(2)) {
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      assert.ok(
        new Vector3().setFromMatrixPosition(matrix).distanceTo(anchor) > 0.31,
      );
    }
  }
  assert.equal(draw(-2).length, 0);
});
