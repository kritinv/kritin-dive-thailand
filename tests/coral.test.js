import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createCoral } from "../src/marine/reef/coral.js";
import {
  antlers,
  colonyMesh,
  plateCoral,
  staghorn,
  tableAcropora,
  tubeSponge,
} from "../src/marine/reef/colony-models.js";
import { sites } from "../src/sites/sites.js";
import { createFloor, generator } from "../src/environment/terrain.js";

function verticalProfile(mesh, x) {
  return new T.Raycaster(new T.Vector3(x, 1, 0.021), new T.Vector3(0, -1, 0))
    .intersectObject(mesh)
    .map((hit) => hit.point.y);
}

test("medium and near coral models preserve thin shelves and a hollow sponge", () => {
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide });
  for (const detail of [1, 2]) {
    const plates = new T.Mesh(colonyMesh(plateCoral, detail), material);
    const [top, underside, lower] = verticalProfile(plates, 0.36);
    assert.ok(top - underside > 0.01 && top - underside < 0.04);
    assert.ok(
      underside - lower > 0.1,
      "There should be open water between shelves",
    );
    const sponge = new T.Mesh(colonyMesh(tubeSponge, detail), material);
    const [rim] = verticalProfile(sponge, 0.29);
    const [base] = verticalProfile(sponge, 0);
    assert.ok(rim - base > 0.35, "Vase should have a deep opening");
  }
});

test("branching coral crowns keep their height across detail levels within the mesh budget", () => {
  for (const form of [staghorn, antlers, tableAcropora]) {
    const heights = [0, 1, 2].map((detail) => {
      const geometry = colonyMesh(form, detail);
      assert.ok(
        geometry.index.count / 3 <= [160, 1400, 25000][detail],
        form.name,
      );
      geometry.computeBoundingBox();
      return geometry.boundingBox.max.y;
    });
    assert.ok(Math.abs(heights[1] - heights[2]) < 0.1, form.name);
    assert.ok(Math.abs(heights[0] - heights[2]) < 0.12, form.name);
  }
});

test("a wall-mounted sponge retains its orientation when the diver approaches", () => {
  const scene = new T.Scene();
  const site = sites.find((s) => s.index === 42);
  const floor = () => -20;
  floor.rock = () => false;
  const p = new T.Vector3(0, -12, -3);
  const transform = new T.Matrix4().makeRotationX(Math.PI / 2).setPosition(p);
  scene.userData.rockColonies = [
    { p, speciesIndex: 3, scale: 1, tint: new T.Color(0xd08452), transform },
  ];
  const update = createCoral(scene, site, floor, generator(911));
  const camera = new T.PerspectiveCamera();
  const counts = [20, 10, 0].map((z) => {
    camera.position.set(0, -12, z);
    update(camera);
    const visible = scene.children.filter((mesh) => mesh.count);
    assert.equal(visible.length, 1);
    const actual = new T.Matrix4();
    visible[0].getMatrixAt(0, actual);
    assert.deepEqual(actual.elements, transform.elements.map(Math.fround));
    return visible[0].geometry.index.count;
  });
  assert.ok(counts[0] < counts[1] && counts[1] < counts[2]);
});

test("a stationary reef responds to lens changes and skips unchanged instance uploads", () => {
  const scene = new T.Scene(),
    site = sites.find((s) => s.index === 6);
  const floor = createFloor(site),
    update = createCoral(scene, site, floor, generator(648)),
    camera = new T.PerspectiveCamera(58, 16 / 9, 0.048, 650);
  const batches = scene.children.filter(
    (m) => m.geometry?.attributes?.coverage,
  );
  const [x, d, z] = site.spawn,
    rot = (-site.heading * Math.PI) / 180;
  camera.position.set(x, -d, z);
  camera.rotation.set((site.pitch ?? -0.17) + 0.0035, rot, 0, "YXZ");
  const attributes = batches.flatMap((mesh) => [
    mesh.instanceMatrix,
    mesh.instanceColor,
    mesh.geometry.attributes.coverage,
  ]);
  function view() {
    camera.updateProjectionMatrix();
    update(camera);
    return batches.map((mesh) => mesh.count);
  }

  const initial = view();
  assert.ok(initial.some((count) => count > 0));
  const versions = attributes.map((a) => a.version);
  for (const a of attributes) a.onUploadCallback();
  // Changing only the far plane forces a visibility pass beyond all reef detail.
  camera.far = 500;
  assert.deepEqual(view(), initial);
  assert.deepEqual(
    attributes.map((a) => a.version),
    versions,
  );
  assert.ok(attributes.every((a) => !a.updateRanges.length));

  camera.zoom = 2;
  const zoomed = view();
  assert.notDeepEqual(zoomed, initial);
  camera.fov = 24;
  const macro = view();
  assert.notDeepEqual(macro, zoomed);
  camera.aspect = 0.73;
  assert.notDeepEqual(view(), macro);
  camera.zoom = 1;
  camera.fov = 58;
  camera.aspect = 16 / 9;
  assert.deepEqual(view(), initial);

  // Several passes may run before a draw. Each pending range must cover
  // the final changed values, including a batch that left and re-entered.
  for (const a of attributes) a.onUploadCallback();
  const before = attributes.map((a) => a.array.slice());
  for (const yaw of [0.24, 1.5, 0.43]) {
    camera.rotation.y = rot + yaw;
    view();
  }
  for (const [i, a] of attributes.entries()) {
    const pending = before[i];
    for (const { start, count } of a.updateRanges)
      pending.set(a.array.subarray(start, start + count), start);
    assert.deepEqual(pending, a.array);
  }
});
