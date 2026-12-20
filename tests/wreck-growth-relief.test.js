import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4, Raycaster, Scene, Triangle, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { crustRelief, finishWreck } from "../src/sites/wrecks/encrustation.js";
import { preloadWreck } from "../src/sites/wrecks/growth.js";
import { sites } from "../src/sites/sites.js";

test("wreck crust and tubes have upright skins with one recessed foot", () => {
  for (const tube of [false, true]) {
    const { index, attributes } = crustRelief(40, tube);
    const { position, normal } = attributes;
    assert.ok(index.count / 3 <= (tube ? 47 : 43));
    const triangle = new Triangle();
    const edges = new Map();
    let top = 0;
    for (let i = 0; i < index.count; i += 3) {
      const [a, b, c] = index.array.subarray(i, i + 3);
      triangle.setFromAttributeAndIndices(position, a, b, c);
      assert.ok(triangle.getArea() > 1e-9);
      for (const [u, v] of [
        [a, b],
        [b, c],
        [c, a],
      ]) {
        if (position.getY(u) > position.getY(top)) top = u;
        const key = u * position.count + v;
        assert.ok(!edges.has(key), "repeated directed edge");
        edges.set(key, [u, v]);
      }
    }
    assert.ok(position.getY(top) > 0 && normal.getY(top) > 0);
    const foot = new Map();
    for (const [u, v] of edges.values()) {
      if (edges.has(v * position.count + u)) continue;
      assert.ok(position.getY(u) < 0 && !foot.has(u));
      foot.set(u, v);
    }
    assert.ok(foot.size >= 3);
    const start = foot.keys().next().value;
    let current = start;
    do {
      const next = foot.get(current);
      assert.ok(foot.delete(current), "broken foot perimeter");
      current = next;
    } while (current !== start);
    assert.equal(foot.size, 0);
  }
});

const budgets = [
  [9, 5590],
  [10, 5544],
  [11, 4365],
  [40, 6787],
  [44, 2496],
];
test("fixed wreck relief is rooted on the actual steel with clear insignia and no distant blocks", () => {
  const matrix = new Matrix4(),
    anchor = new Vector3();
  const ray = new Raycaster();
  ray.far = 0.025;
  for (const [id, count] of budgets) {
    const scene = new Scene(),
      site = sites.find((s) => s.index === id);
    createLandmarks(scene, site, createFloor(site), generator(911));
    const meshes = scene.children.filter((m) => m.userData.hullGrowth);
    const steel = scene.children.find(
      (m) => m.geometry === scene.userData.landmarkGeometry,
    );
    assert.equal(
      meshes.reduce((sum, m) => sum + m.count, 0),
      count,
      site.name,
    );
    assert.equal(new Set(meshes.map((m) => m.material)).size, 1);
    // The fragment stage must receive its own marker. Three injects
    // USE_INSTANCING only into the vertex shader.
    finishWreck(scene, id, {});
    const skin = meshes[0].material;
    const metal = scene.children.find((m) => m.userData.wreckDetails).material;
    assert.equal(skin.defines?.HULL_GROWTH, 1);
    assert.equal(metal.defines?.HULL_GROWTH, undefined);
    const shader = {
      uniforms: {},
      vertexShader: "#include <begin_vertex>",
      fragmentShader: "#include <normal_fragment_maps>",
    };
    skin.onBeforeCompile(shader);
    assert.match(shader.fragmentShader, /#ifdef HULL_GROWTH/);
    assert.doesNotMatch(shader.fragmentShader, /USE_INSTANCING/);
    assert.ok(
      meshes.some((m) => m.geometry.attributes.margin.array.some((v) => v > 0)),
    );
    for (const { geometry } of meshes)
      assert.equal(
        geometry.attributes.margin.count,
        geometry.attributes.position.count,
      );
    const pieces = scene.children.filter(
      (m) => m.material === steel.material || m.userData.hullGrowth,
    );
    const prior = pieces.map((m) => m.frustumCulled);
    assert.throws(
      () =>
        preloadWreck(scene, () => {
          assert.ok(pieces.every((m) => !m.frustumCulled));
          throw new Error("interrupted render");
        }),
      /interrupted render/,
    );
    assert.deepEqual(
      pieces.map((m) => m.frustumCulled),
      prior,
    );
    assert.ok(meshes.length <= 15);
    assert.ok(
      meshes.reduce(
        (sum, m) => sum + (m.count * m.geometry.index.count) / 3,
        0,
      ) < 450000,
    );
    for (const m of meshes) {
      assert.ok(
        m.isInstancedMesh && m.frustumCulled && !m.material.transparent,
      );
      for (const a of Object.values(m.geometry.attributes))
        assert.ok(a.array.every(Number.isFinite));
      // The frame's +Y points away from the sampled triangle, even on
      // Sattakut's tilted decks and the port side of the rolled hull.
      m.getMatrixAt(Math.floor(m.count / 2), matrix);
      anchor.setFromMatrixPosition(matrix);
      ray.ray.direction.setFromMatrixColumn(matrix, 1).normalize().negate();
      ray.ray.origin.copy(anchor).addScaledVector(ray.ray.direction, -0.01);
      const hits = ray.intersectObject(steel, false);
      assert.ok(
        hits.some((h) => h.point.distanceTo(anchor) < 0.00005),
        site.name,
      );
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, matrix);
        const { x, y, z } = anchor.setFromMatrixPosition(matrix);
        const side = Math.abs(x);
        if (id === 9) {
          assert.ok(
            side > 5 || Math.abs(y + 17.95) > 0.6 || Math.abs(z - 29.24) > 0.1,
          );
          assert.ok(
            Math.abs(side - 10.47) > 0.15 ||
              Math.abs(y + 20.46) > 0.6 ||
              Math.abs(z + 21.1) > 5,
          );
        } else if (id === 10) {
          assert.ok(
            side < 7 || Math.abs(z - 32) > 1.8 || Math.abs(y + 24.62) > 0.7,
          );
          assert.ok(y < -9 || Math.abs(z + 30) > 3);
        } else if (id === 11) {
          const level = y + (z + 9) / 32;
          assert.ok(side < 4.61);
          assert.ok(
            side < 3 || Math.abs(z + 14) > 1.8 || Math.abs(level + 24.76) > 0.7,
          );
        } else if (id === 40) assert.ok(Math.abs(z) < 35.01 && side < 6);
        else {
          assert.ok(Math.abs(side - 15) < 3.01);
          assert.ok(Math.abs(z + 10.9) > 1 || Math.abs(y + 17.42) > 0.8);
        }
      }
    }
  }
});
