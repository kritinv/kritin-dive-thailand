import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createCoral } from "../src/marine/reef/coral.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { sites } from "../src/sites/sites.js";
import {
  boulderCoral,
  fingers,
  lobes,
} from "../src/marine/reef/colony-models.js";
import {
  cauliflower,
  honeycombDome,
  regionalMesh,
} from "../src/marine/reef/hard-corals.js";
import heliopora from "../src/marine/reef/forms/diploastrea-heliopora.js";

test("knobby and massive corals keep a buried foot and a stable silhouette within each distance budget", () => {
  for (const grow of [boulderCoral, lobes, fingers, cauliflower]) {
    const bounds = [0, 1, 2].map((detail) => {
      const mesh = regionalMesh(grow, detail, { index: 2 });
      mesh.computeBoundingBox();
      const { min, max } = mesh.boundingBox;
      assert.ok(min.y < 0 && max.y > 0.3);
      assert.ok(mesh.index.count / 3 <= [160, 1400, 7000][detail]);
      const { normal, color } = mesh.attributes;
      for (let i = 0; i < normal.count; i++) {
        assert.ok(
          Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) > 0.99,
        );
        assert.ok(color.getY(i) > 0);
      }
      mesh.dispose();
      return [min.x, min.z, max.x, max.y, max.z];
    });
    bounds[2].forEach((v, i) => {
      for (const b of bounds) assert.ok(Math.abs(b[i] - v) < 0.085, grow.name);
    });
  }
});

test("cauliflower shoots carry irregular raised verrucae with darker roots on the close mesh", () => {
  const parts = [];
  cauliflower(2, (sides, previous, vertex, cap) => {
    if (previous === undefined) parts.push([]);
    const p = parts.at(-1);
    p.push(
      Array.from({ length: cap ? 1 : sides }, (_, i) =>
        vertex((i * Math.PI * 2) / sides),
      ),
    );
    return p.length;
  });
  const bumps = parts.filter((p) => p.length === 3);
  assert.ok(bumps.length >= 150);
  const heights = bumps.map(([base, lip, [tip]]) => {
    assert.ok(tip[3] > lip[0][3] && lip[0][3] > base[0][3]);
    const delta = [0, 1, 2].map(
      (k) => tip[k] - base.reduce((s, v) => s + v[k] / base.length, 0),
    );
    return Math.hypot(...delta);
  });
  assert.ok(Math.min(...heights) > 0.004 && Math.max(...heights) < 0.06);
  assert.ok(Math.max(...heights) > Math.min(...heights) * 2);
});

test("dome shoulders keep their uneven profile as closer meshes subdivide the same surface", () => {
  for (const grow of [honeycombDome, heliopora]) {
    let previous = new Set();
    for (const detail of [0, 1, 2]) {
      const mesh = regionalMesh(grow, detail, { index: 38 });
      assert.ok(mesh.index.count / 3 <= [160, 1200, 4500][detail]);
      const { position, normal } = mesh.attributes;
      const p = new T.Vector3(),
        n = new T.Vector3();
      const vertices = new Set();
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i);
        vertices.add(p.toArray().join());
        n.fromBufferAttribute(normal, i);
        // The curved skirt still faces outwards, including at the pole.
        assert.ok(p.normalize().dot(n) > 0.8);
      }
      for (const point of previous) assert.ok(vertices.has(point));
      previous = vertices;
      const sides = 12 << detail;
      const mid = sides * (3 << detail);
      const shoulder = Array.from({ length: sides }, (_, i) =>
        position.getY(mid + i),
      );
      const rise = Math.max(...shoulder) - Math.min(...shoulder);
      assert.ok(rise > 0.025 && rise < 0.065);
      mesh.dispose();
    }
  }
});

for (const index of [13, 38]) {
  const site = sites.find((s) => s.index === index);
  test(
    site.name + " dome cups share the filtered reef tile at all distances",
    () => {
      const scene = new T.Scene();
      createCoral(scene, site, createFloor(site), generator(648));
      const domes = scene.children.filter((m) =>
        m.userData.growthForm?.startsWith("Diploastrea"),
      );
      // White Rock includes both the regional form and the named species.
      // Losin uses only the named model and must still load the dome shader.
      assert.equal(domes.length, index === 13 ? 6 : 3);
      const material = domes[0].material;
      assert.ok(domes.every((m) => m.material === material));
      assert.ok(
        scene.children.some(
          (m) => m.material !== material && m.material?.map === material.map,
        ),
      );
      assert.ok(material.map.generateMipmaps);
      assert.equal(material.map.minFilter, T.LinearMipmapLinearFilter);
      const shader = { ...T.ShaderLib.lambert, uniforms: {} };
      material.onBeforeCompile(shader);
      assert.match(shader.fragmentShader, /domeDetail/);
      assert.match(shader.fragmentShader, /dFdx\(phaseUv\)/);
      assert.match(shader.fragmentShader, /dFdy\(phaseUv\)/);
      assert.ok(shader.fragmentShader.match(/texture2D\(map,/g).length <= 4);
    },
  );
}
