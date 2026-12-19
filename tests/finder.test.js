import assert from "node:assert/strict";
import { test } from "node:test";
import {
  Scene,
  Vector3,
  InstancedMesh,
  BoxGeometry,
  MeshBasicMaterial,
  Matrix4,
  PerspectiveCamera,
} from "three";
import { findOtherLife, focusMark } from "../src/ui/finder.js";

const diver = new Vector3(0, -7, 0);
const bottom = () => -10;
const site = { radius: 20 };
function cameraFor([, x, depth, z, heading, pitch, fov]) {
  const camera = new PerspectiveCamera(fov, 1, 0.02, 90);
  camera.position.set(x, -depth, z);
  camera.rotation.set(pitch, -heading, 0, "YXZ");
  camera.updateMatrixWorld();
  return camera;
}
function meshAt(scene, name, x, y, z) {
  const mesh = new InstancedMesh(
    new BoxGeometry(0.3, 0.2, 0.1),
    new MeshBasicMaterial(),
    1,
  );
  mesh.name = name;
  mesh.setMatrixAt(0, new Matrix4().makeTranslation(x, y, z));
  scene.add(mesh);
  return mesh;
}
function markOn(name) {
  const element = { style: {}, hidden: true };
  const marker = focusMark(element);
  marker.start(name, 1);
  return { marker, element };
}

test("finder aims at the requested species even outside the reef draw distance and with fish off", () => {
  const scene = new Scene();
  scene.userData.colonies = [
    {
      speciesIndex: 2,
      p: new Vector3(0, -10, -2),
      scientificName: "Acropora humilis",
    },
    {
      speciesIndex: 2,
      transform: new Matrix4().makeTranslation(2, -10, -16),
      scientificName: "Acropora selago",
    },
  ];
  const find = (name, collide) =>
    findOtherLife(name, scene, site, bottom, collide, diver, 0);
  const camera = cameraFor(find("Acropora selago"));
  const subject = new Vector3(2, -9.8, -16).project(camera);
  assert.ok(Math.hypot(subject.x, subject.y) < 1e-6);
  assert.ok(camera.position.y > bottom() + 1);
  assert.ok(find("Branching coral")[3] > -3);
  assert.equal(find("Sea fan"), null);
  assert.equal(
    find("Acropora selago", (p) => {
      p.y += 1;
    }),
    null,
  );
  assert.equal(
    findOtherLife(
      "Acropora selago",
      scene,
      { ...site, coastBlocked: () => true },
      bottom,
      null,
      diver,
    ),
    null,
  );
});

test("only currently present animals and local host anemones are available", () => {
  const scene = new Scene();
  const find = (name, density = 1) =>
    findOtherLife(name, scene, site, bottom, null, diver, density);
  const mesh = meshAt(scene, "Green sea turtle", 0, -8, -3);
  mesh.position.set(2, 1, -1);
  mesh.updateMatrixWorld();
  const camera = cameraFor(find(mesh.name));
  const subject = new Vector3(2, -7, -4).project(camera);
  assert.ok(Math.hypot(subject.x, subject.y) < 1e-6);
  assert.equal(find(mesh.name, 0), null);
  mesh.visible = false;
  assert.equal(find(mesh.name), null);
  mesh.visible = true;
  mesh.count = 0;
  assert.equal(find(mesh.name), null);
  assert.equal(find("Pink anemonefish"), null);
  scene.userData.anemones = [new Vector3(1, -8, -6)];
  assert.ok(find("Pink anemonefish"));
  assert.equal(find("Pink anemonefish", 0), null);
});

test("marker tracks the same swimmer across reordered batches and stops after five seconds", () => {
  const scene = new Scene();
  const camera = cameraFor(["", 0, 7, 0, 0, 0, 65]);
  const mesh = meshAt(scene, "Red lionfish", 0, -7, -3);
  const second = meshAt(scene, mesh.name, 1, -7, -3);
  const { marker, element } = markOn(mesh.name);
  const draw = (t) => marker.draw(scene, camera, t);
  draw(1);
  assert.equal(element.hidden, false);
  assert.equal(element.style.left, "50%");
  mesh.setMatrixAt(0, new Matrix4().makeTranslation(1, -7, -3));
  second.setMatrixAt(0, new Matrix4().makeTranslation(-0.2, -7, -3));
  draw(2);
  assert.ok(parseFloat(element.style.left) < 50);
  second.visible = false;
  mesh.setMatrixAt(0, new Matrix4().makeTranslation(0, -7, 3));
  draw(3);
  assert.equal(element.hidden, true);
  second.visible = true;
  draw(4);
  assert.equal(element.hidden, false);
  draw(6);
  assert.equal(element.hidden, true);
});

test("marker resolves growth forms, regional aliases and explicit clearing", () => {
  const scene = new Scene();
  const mesh = meshAt(scene, "", 0.3, -7, -3);
  mesh.userData = { reefLabel: "Table coral", growthForm: "Acropora selago" };
  const camera = cameraFor(["", 0, 7, 0, 0, 0, 65]);
  for (const label of [
    "Plate or table coral",
    "Acropora selago",
    "Acropora humilis",
  ]) {
    const { marker, element } = markOn(label);
    marker.draw(scene, camera, 1.1);
    assert.equal(element.hidden, label === "Acropora humilis");
    marker.clear();
    marker.draw(scene, camera, 1.3);
    assert.equal(element.hidden, true);
  }
});

test("a coral on a peripheral reef slope can be viewed from inside the swim boundary", () => {
  const scene = new Scene();
  const p = new Vector3(-24, -9.7, 0);
  scene.userData.colonies = [
    { p, speciesIndex: 8, scientificName: "Porites solida" },
  ];
  const slope = (x) => -10 + (x + 24) * 0.85;
  const [name, x, depth, z, ...rotation] = findOtherLife(
    "Porites solida",
    scene,
    site,
    slope,
    null,
    diver,
  );
  assert.ok(Math.hypot(x, z) < site.radius - 0.55);
  assert.ok(-depth > slope(x) + 1);
  const subject = p
    .clone()
    .project(cameraFor([name, x, depth, z, ...rotation]));
  assert.ok(Math.hypot(subject.x, subject.y) < 1e-6);
});
