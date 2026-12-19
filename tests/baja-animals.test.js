import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { bajaSites } from "../src/sites/baja.js";
import { createFloor } from "../src/environment/terrain.js";
import { createBajaAnimals } from "../src/marine/baja/animals.js";
import { createEncounters } from "../src/marine/encounters.js";

const species = {
  45: { "California sea lion": 8 },
  46: { "Munk's pygmy devil ray": 36, "Bottlenose dolphin": 5 },
  47: { "Humpback whale": 1, "Bottlenose dolphin": 5 },
};

function dive(index, encounters) {
  const site = { ...bajaSites.find((row) => row.index === index), encounters };
  const scene = new T.Scene();
  const floor = createFloor(site);
  const update = createBajaAnimals(scene, site, floor);
  const animals = scene.children.filter((m) => m.isInstancedMesh);
  const camera = new T.PerspectiveCamera(58, 1.5, 0.04, 600);
  const [x, d, z] = site.spawn;
  camera.position.set(x, -d, z);
  camera.rotation.set(site.pitch, (-site.heading * Math.PI) / 180, 0, "YXZ");
  camera.updateMatrixWorld();
  return { site, scene, floor, update, animals, camera };
}

const matrix = new T.Matrix4();
function position(mesh, i = 0) {
  mesh.getMatrixAt(i, matrix);
  return new T.Vector3().setFromMatrixPosition(matrix);
}

for (const index of [45, 46, 47]) {
  test(`Baja ${index} loads articulated, instanced animals in the entry view`, () => {
    const { animals, update, camera } = dive(index);
    assert.deepEqual(Object.fromEntries(update.counts), species[index]);
    assert.equal(animals.length, update.counts.size);
    update(1.2, camera);
    for (const mesh of animals) {
      assert.equal(mesh.count, species[index][mesh.name]);
      assert.equal(mesh.userData.bajaAnimal, true);
      const { position: xyz, limb, gesture } = mesh.geometry.attributes;
      assert.ok(xyz.array.every(Number.isFinite));
      assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite));
      assert.ok(new Set(limb.array).size >= 5);
      const glsl = { ...T.ShaderLib.phong };
      mesh.material.onBeforeCompile(glsl);
      assert.match(glsl.vertexShader, /float stroke=gesture.x/);
      assert.match(glsl.fragmentShader, /diffuseColor.rgb=paint/);
      assert.ok(
        Array.from({ length: mesh.count }, (_, i) =>
          position(mesh, i).project(camera),
        ).some(
          (q) => Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)) < 1,
        ),
        mesh.name,
      );
      const time = gesture.getX(0);
      const old = position(mesh);
      update(1.5, camera);
      assert.notEqual(gesture.getX(0), time);
      assert.ok(old.distanceTo(position(mesh)) > 0.1);
      update(1.2, camera);
      assert.deepEqual(
        old,
        position(mesh),
        "Seeking a shared time restores the same pose",
      );
    }
  });
  test(`Baja ${index} tracks stay in water and shortcuts face the live animals`, () => {
    const { site, floor, animals, update, camera } = dive(index);
    const last = new Map();
    for (let t = 0; t < 225; t += 0.5) {
      update(t, camera);
      for (const mesh of animals) {
        for (let i = 0; i < mesh.count; i++) {
          const p = position(mesh, i);
          assert.ok(p.y > floor(p.x, p.z) + 0.5 && p.y < 0);
          assert.ok(Math.hypot(p.x, p.z) < site.radius);
          const id = mesh.name + i;
          if (last.has(id))
            assert.ok(
              last.get(id).distanceTo(p) < 3,
              "No snapping at rolls or turns",
            );
          last.set(id, p);
        }
        const [name, x, depth, z, yaw, pitch] = update.view(mesh.name);
        assert.equal(name, mesh.name);
        assert.ok(depth > 0 && -depth > floor(x, z));
        const facing = new T.Vector3(0, 0, -1).applyEuler(
          new T.Euler(pitch, -yaw, 0, "YXZ"),
        );
        const toward = position(mesh)
          .sub(new T.Vector3(x, -depth, z))
          .normalize();
        assert.ok(facing.dot(toward) > 0.999);
      }
    }
  });
}

test("Seasonal group draws and density gate the view without replacing the meshes", () => {
  let present = false;
  const groups = [];
  const { update, animals, camera } = dive(46, {
    group(name, n, kind) {
      groups.push([name, n, kind]);
      return { count: () => (present ? n : 0), offset: 17 };
    },
  });
  assert.deepEqual(
    groups,
    Object.entries(species[46]).map(([name, n]) => [name, n, "baja"]),
  );
  assert.equal(update.view(), null);
  present = true;
  update(0, camera, 0.5);
  assert.deepEqual(
    animals.map((m) => m.count),
    [18, 3],
  );
  assert.equal(update.view("Bottlenose dolphin")[0], "Bottlenose dolphin");
  update(0, camera, 0);
  assert.ok(animals.every((m) => !m.visible && m.count === 0));
  assert.equal(update.view(), null);
  update(0, camera, 1);
  assert.deepEqual(
    animals.map((m) => m.count),
    [36, 5],
  );
});

test("Marine mammals surface, descend and avoid breathing through the hull", () => {
  for (const [index, name, t] of [
    [45, "California sea lion", 10.3],
    [46, "Bottlenose dolphin", 8.25],
    [47, "Humpback whale", 19.4],
  ]) {
    const { site, update, camera, scene } = dive(index);
    const animal = scene.getObjectByName(name);
    const spout = scene.children.find((m) => m.isPoints);
    update(t, camera);
    if (index === 47) assert.equal(spout.visible, false);
    camera.position.y = 3;
    update(t, camera);
    const surface = position(animal);
    assert.ok(surface.y > (index === 47 ? -1 : -0.18));
    if (index === 47) assert.ok(spout.visible && spout.position.y > 0);
    site.boat = [surface.x, surface.z];
    update(t, camera);
    assert.ok(position(animal).y < surface.y - 1);
    if (index === 47) assert.equal(spout.visible, false);
    update(t + 15, camera);
    assert.ok(position(animal).y < surface.y - 1);
  }
});

test("Thai dives have no Baja animal meshes or view overrides", () => {
  const scene = new T.Scene();
  const update = createBajaAnimals(scene, { index: 0 }, () => -18);
  update(1, null);
  assert.equal(scene.children.length, 0);
  assert.equal(update.counts.size, 0);
  assert.equal(update.view(), null);
});

test("Winter and Showcase open a whale view on the same summer dive", () => {
  const settings = { month: 8, showcase: false };
  const encounters = createEncounters({ index: 47 }, settings, () => 0.001);
  const { update, camera } = dive(47, encounters);
  const whale = "Humpback whale";
  assert.equal(update.view(whale), null);
  settings.month = 1;
  update(5, camera);
  assert.equal(update.view(whale)[0], whale);
  settings.month = 8;
  update(5, camera);
  assert.equal(update.view(whale), null);
  settings.showcase = true;
  update(5, camera);
  assert.equal(update.view(whale)[0], whale);
});
