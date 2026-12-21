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
import { bedrock } from "../src/environment/bedrock.js";
import { outcropShape } from "../src/environment/outcrop-shapes.js";
import { reefProfile } from "../src/marine/reef/reef-profiles.js";
import { sites } from "../src/sites/sites.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { createFloor, generator } from "../src/environment/terrain.js";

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

test("exposed granite leaves more bare rock at Boulder City than Tachai", () => {
  const surface = face("graniteWall");
  const sparse = sampleOutcrops(surface, 26);
  const mixed = sampleOutcrops(surface, 2);
  assert.ok(count(sparse) > 0 && count(sparse) < count(mixed));
  assert.ok(count(mixed) < count(sampleOutcrops(face(), 2)));
  for (const bin of mixed.values())
    for (let i = 7; i < bin.length; i += 11) assert.ok(bin[i] < 0.58);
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

test("only surviving outcrop bases shade their own terrain or wall", () => {
  const scene = face();
  const bottom = face(1, -Math.PI / 2).children[0];
  scene.add(bottom);
  const expected = [new Set(), new Set()];
  const reserved = new Vector3(0, -10, 0);
  for (const bin of sampleOutcrops(scene, 7).values()) {
    for (let r = 0; r < bin.length; r += 11) {
      const wall = Math.abs(bin[r + 5]) > 0.9;
      if (bin[r + 7] < (wall ? 0.16 : 0.34)) continue;
      const point = new Vector3().fromArray(bin, r);
      expected[Number(wall)].add(point.toArray().join());
      if (wall) reserved.copy(point);
    }
  }
  const relief = createOutcrops(scene, 7, {});
  relief.reserve(reserved, 0.12);
  const seen = [0, 0];
  const sample = (side) => (p, width, matrix, stone) => {
    assert.ok(stone && width > 0);
    assert.ok(p.equals(new Vector3().setFromMatrixPosition(matrix)));
    assert.ok(expected[side].delete(p.toArray().join()));
    assert.ok(!p.equals(reserved));
    seen[side]++;
  };
  relief.shadeFeet(sample(0), sample(1));
  assert.ok(seen.every((count) => count > 15));
  assert.ok(expected[1].has(reserved.toArray().join()));
  relief.shadeFeet(assert.fail, assert.fail);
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
  assert.equal(draw(34).length, 0);
  const far = draw(19);
  assert.ok(far.length > 0 && far.every((m) => m.name === "Reef silhouettes"));
  const middle = draw(7);
  assert.ok(middle.some((m) => m.name === "Broken ledges"));
  assert.ok(middle.some((m) => m.name === "Reef crowns"));
  assert.ok(middle.every((m) => m.name !== "Reef encrustation"));
  const near = draw(2);
  assert.ok(near.some((m) => m.name === "Reef encrustation"));
  const matrix = new Matrix4();
  const support = near.find((m) => m.name === "Broken ledges");
  support.getMatrixAt(0, matrix);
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

test("clear water reveals the wall earlier, including during the stride", () => {
  const scene = face(),
    reef = createOutcrops(scene, 7, {});
  const camera = new PerspectiveCamera(60, 1.78, 0.04, 100);
  const frustum = new Frustum();
  function countAt(z, visibility, y) {
    camera.position.set(0, y, z);
    camera.lookAt(0, -10, 0);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    );
    reef.draw(camera, frustum, visibility);
    return scene.children
      .filter((m) => m.isInstancedMesh)
      .reduce((n, m) => n + m.count, 0);
  }
  assert.equal(countAt(34, 12, -10), 0);
  assert.ok(countAt(34, 26, -10) > 30);
  assert.ok(countAt(12, 26, 1.6) > 30);
  assert.equal(countAt(34, 12, -10), 0);
});

test("Sail Rock keeps both sides of the detail blend on approaches and turns", () => {
  const site = sites.find((s) => s.index === 7);
  const scene = new Scene(),
    floor = createFloor(site);
  floor.render(scene, () => {});
  createLandmarks(scene, site, floor, generator(911));
  const reef = createOutcrops(scene, 7, {}, site.terrainFrame);
  const camera = new PerspectiveCamera(60, 1.78, 0.04, 115);
  const frustum = new Frustum(),
    world = new Matrix4(),
    p = new Vector3();
  const [x, depth, z] = site.spawn;
  const heading = (site.heading * Math.PI) / 180;
  const approach = new Vector3(
    Math.sin(heading),
    -0.28,
    -Math.cos(heading),
  ).normalize();
  camera.rotation.set(-0.28, -heading, 0, "YXZ");
  const shells = scene.children.filter(
    (m) => m.name === "Reef silhouettes" || m.name === "Broken ledges",
  );
  let previous;
  function sample(metres, yaw = 0) {
    camera.position.set(x, -depth, z).addScaledVector(approach, metres);
    camera.rotation.y = -heading - (yaw * Math.PI) / 180;
    camera.updateMatrixWorld();
    reef.draw(
      camera,
      frustum.setFromProjectionMatrix(
        world.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      ),
      25,
    );
    const next = new Map();
    for (const mesh of shells) {
      assert.ok(mesh.count <= mesh.instanceMatrix.count);
      for (let i = 0; i < mesh.count; i++) {
        p.fromArray(mesh.instanceMatrix.array, 16 * i + 12);
        const key = p.toArray().join(",");
        const mask = mesh.geometry.attributes.coverage.getX(i);
        const opacity =
          (next.get(key)?.opacity ?? 0) + (mask < 0 ? 1 + mask : mask);
        p.project(camera);
        const central =
          Math.abs(p.x) < 0.75 && Math.abs(p.y) < 0.75 && Math.abs(p.z) < 1;
        next.set(key, { central, opacity });
      }
    }
    if (!yaw) assert.ok(next.size > 4500);
    if (previous) {
      // Ignore natural entries through the edges of the view.
      for (const [key, rock] of next)
        if (rock.central)
          assert.ok(
            Math.abs(rock.opacity - (previous.get(key)?.opacity ?? 0)) < 0.6,
            key,
          );
      for (const [key, rock] of previous)
        if (rock.central && rock.opacity > 0.6) assert.ok(next.has(key), key);
    }
    previous = next;
  }
  // Cross a former 4 m cell boundary with nearly full instance pools.
  for (let step = 68; step <= 73; step++) sample(step * 0.1);
  // Swing away from the wall and back as the silhouette pools free up.
  previous = undefined;
  for (let yaw = 0; yaw <= 45; yaw += 5) sample(7.1, yaw);
  for (let yaw = 40; yaw >= 0; yaw -= 5) sample(7.1, yaw);
});

test("loading primes every reef mesh without leaving a phantom rock behind", () => {
  const scene = face();
  const reef = createOutcrops(scene, 7, {});
  const meshes = scene.children.filter((m) => m.isInstancedMesh);
  assert.equal(meshes.length, 22);
  reef.preload(() => {
    for (const m of meshes) {
      assert.ok(m.visible && m.count === 1);
      assert.equal(m.geometry.attributes.coverage.getX(0), 0);
    }
  });
  assert.ok(meshes.every((m) => !m.visible && m.count === 0));
  assert.throws(
    () =>
      reef.preload(() => {
        throw new Error("render failure");
      }),
    /render failure/,
  );
  assert.ok(meshes.every((m) => !m.visible && m.count === 0));
});

test("long spurs follow the bedrock folds and stop the diver above the wall", () => {
  const scene = face();
  const reef = createOutcrops(scene, 7, {});
  const camera = new PerspectiveCamera(102, 1, 0.04, 100);
  camera.position.set(0, -10, 5);
  camera.updateMatrixWorld();
  reef.draw(
    camera,
    new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    ),
  );
  const matrix = new Matrix4(),
    root = new Vector3(),
    scale = new Vector3();
  const tangent = new Vector3(),
    peak = new Vector3();
  let low = Infinity,
    high = 0,
    slender = 0,
    aligned = 0,
    broad = 0;
  for (const mesh of scene.children) {
    if (mesh.name !== "Broken ledges") continue;
    const top = mesh.geometry.boundingBox.max.y;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      root.setFromMatrixPosition(matrix);
      if (root.z > 0.0001) continue; // Only test roots on the actual wall.
      scale.setFromMatrixScale(matrix);
      const height = top * scale.y;
      low = Math.min(low, height);
      if (height > high) {
        high = height;
        peak.copy(root);
      }
      const { x, y } = root;
      const seam = Math.abs(bedrock(x, y, 0, 7));
      const aspect = scale.x / scale.z;
      if (seam > 0.46 && aspect < 1.25) broad++;
      if (seam > 0.16 || aspect < 2 || height < 0.7) continue;
      slender++;
      tangent.setFromMatrixColumn(matrix, 0).normalize();
      // Measure the slope independently in the reference wall's XY plane.
      const dx = bedrock(x + 0.08, y, 0, 7) - bedrock(x - 0.08, y, 0, 7);
      const dy = bedrock(x, y + 0.08, 0, 7) - bedrock(x, y - 0.08, 0, 7);
      if (Math.abs(dx * tangent.x + dy * tangent.y) < 0.3 * Math.hypot(dx, dy))
        aligned++;
    }
  }
  assert.ok(high > 1.1 && low < high * 0.18);
  assert.ok(broad > 50 && slender > 8 && aligned > slender * 0.7);
  // A lookup restricted to one metre would miss this shoulder entirely.
  const old = peak.clone();
  old.z = high + 0.18;
  const next = peak.clone();
  next.z = high - 0.3;
  reef.slide(next, old);
  assert.ok(next.z > high - 0.16 && next.z <= old.z);
  const away = next.clone();
  away.z += 0.06;
  reef.slide(away, next);
  assert.ok(away.z >= next.z + 0.0599);
});

test("formation poses stay fixed throughout approach and both meshes share the transition", () => {
  const scene = face(),
    reef = createOutcrops(scene, 7, {});
  const camera = new PerspectiveCamera(75, 1, 0.04, 100);
  const matrix = new Matrix4();
  const poses = new Map();
  let shared = 0,
    close = 0,
    stacked = 0;
  for (const depth of [15, 12, 10, 9, 8, 7, 5, 3, 2]) {
    camera.position.set(0, -10, depth);
    camera.updateMatrixWorld();
    reef.draw(
      camera,
      new Frustum().setFromProjectionMatrix(
        new Matrix4().multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      ),
    );
    const hidden = new Map();
    for (const m of scene.children) {
      if (!m.visible || !m.isInstancedMesh) continue;
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, matrix);
        const offset = matrix.elements.slice(12, 15);
        const key = offset.join(",");
        const mask = m.geometry.attributes.coverage.getX(i);
        assert.ok(mask !== 0 && Math.abs(mask) <= 1);
        if (offset[2] > 0.04) stacked++;
        if (poses.has(key)) {
          assert.deepEqual(poses.get(key), matrix.elements);
          if (depth === 2) close++;
        } else poses.set(key, matrix.elements.slice());
        if (m.name === "Reef silhouettes" && mask < 0) hidden.set(key, -mask);
        if (m.name === "Broken ledges" && mask < 1) {
          assert.equal(hidden.get(key), mask);
          shared++;
        }
      }
    }
  }
  assert.ok(stacked > 0 && shared > 25 && close > 25);
});

test("the reef grows once in world space and releases its volume on site change", () => {
  const volume = (id) => {
    const scene = face();
    scene.userData.polypMap = { id };
    const local = new Map([[id, { id }]]);
    createOutcrops(scene, id, { microAt: (index) => local.get(index) });
    const material = scene.children.find((m) => m.isInstancedMesh).material;
    const shader = {
      uniforms: {},
      vertexShader: "#include <begin_vertex>",
      fragmentShader:
        "#include <clipping_planes_fragment>\\n#include <normal_fragment_maps>",
    };
    material.onBeforeCompile(shader);
    assert.equal(shader.uniforms.microTile.value, local.get(id));
    assert.equal(shader.uniforms.tissueTile.value, scene.userData.polypMap);
    assert.match(shader.fragmentShader, /rockSkin\(diffuseColor\.rgb,chips/);
    // Both projections must stay fixed when the foot meets the wall.
    // A vertex-varying slab mask here stretches the texture into stripes.
    assert.match(
      shader.fragmentShader,
      /textureAt\(lithic,diveWorld\*\.44,w\)/,
    );
    assert.match(shader.fragmentShader, /textureAt\(liveSkin,parent,w\)/);
    assert.doesNotMatch(
      shader.vertexShader,
      /cameraPosition|retract|drawRange/,
    );
    const texture = shader.uniforms.reefField.value;
    let released = false;
    texture.addEventListener("dispose", () => (released = true));
    material.dispose();
    assert.ok(released);
    return texture.image.data;
  };
  const a = volume(7);
  assert.ok(a.some((v) => v === 0) && a.some((v) => v > 240));
  assert.deepEqual(a, volume(7));
  assert.notDeepEqual(a, volume(6));
});

test("distant colony crowns keep their close-up surface and pigment", () => {
  for (let form = 2; form < 6; form++) {
    const near = outcropShape(form, reefProfile(7), true);
    const far = outcropShape(form, reefProfile(7), true, true);
    assert.ok(far.index.count > 0 && far.index.count < near.index.count / 6);
    for (const name of ["position", "normal", "color", "growth"]) {
      const field = far.attributes[name].array;
      assert.deepEqual(
        field,
        near.attributes[name].array.subarray(0, field.length),
      );
    }
    near.dispose();
    far.dispose();
  }
});
