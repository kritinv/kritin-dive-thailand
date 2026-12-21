import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4, Mesh, PlaneGeometry, Scene, Vector3 } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bakeRockShade } from "../src/environment/rock-shade.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";

function wall(segments, count = 1) {
  const scene = new Scene();
  const surface = new PlaneGeometry(4, 4, segments, segments);
  const other = surface.clone().rotateY(Math.PI).translate(0, 0, -0.04);
  const geometry = mergeGeometries([surface, other]);
  scene.add(new Mesh(geometry));
  scene.userData.landmarkGeometry = geometry;
  scene.userData.rockColonies = Array(count).fill({
    p: new Vector3(),
    scale: 1,
    transform: new Matrix4(),
  });
  return scene;
}

test("a wall root shades its own side, even when the colony grows along the wall", () => {
  const scene = wall(32);
  bakeRockShade(scene, 2);
  const attr = scene.userData.landmarkGeometry.attributes.rootShade;
  const centre = 16 * 33 + 16;
  assert.ok(attr.normalized && attr.array instanceof Uint8Array);
  assert.ok(attr.getX(centre) > 0.8);
  assert.ok(attr.getX(centre) > attr.getX(centre + 3));
  assert.ok(attr.getX(centre + 3) > 0);
  assert.equal(attr.getX(centre + 3), attr.getX(centre + 3 * 33));
  assert.equal(attr.getX(centre + 8), 0);
  assert.ok(!attr.array.subarray(33 * 33).some(Boolean));
  assert.equal(scene.children[0].material.userData.rootShade, true);
  const overlap = wall(32, 32);
  bakeRockShade(overlap, 2);
  assert.equal(
    overlap.userData.landmarkGeometry.attributes.rootShade.getX(centre),
    1,
  );
});

test("a stone under a thin ledge shades only the face its base grows out of", () => {
  const scene = wall(32, 0);
  const paint = bakeRockShade(scene, 2);
  const shade = scene.userData.landmarkGeometry.attributes.rootShade;
  const centre = 16 * 33 + 16;
  const root = new Vector3(0, 0, -0.04);
  paint(
    root,
    0.55,
    new Matrix4().makeRotationX(-Math.PI / 2).setPosition(root),
    true,
  );
  assert.ok(!shade.array.subarray(0, 33 * 33).some(Boolean));
  assert.ok(shade.getX(centre + 33 * 33) > 0.5);
});

test("sparse faces don't stretch the footprint over an entire triangle and wrecks are excluded", () => {
  const scene = wall(2);
  bakeRockShade(scene, 2);
  assert.ok(
    scene.userData.landmarkGeometry.attributes.rootShade.getX(4) < 0.15,
  );
  for (const site of [9, 10, 11, 40, 44]) {
    const ship = wall(4);
    bakeRockShade(ship, site);
    assert.equal(
      ship.userData.landmarkGeometry.attributes.rootShade,
      undefined,
    );
    assert.equal(ship.children[0].material.userData.rootShade, undefined);
  }
});

test("Koh Tachai granite receives baked contact without moving any collision or root positions", () => {
  const site = sites.find((s) => s.index === 2);
  const scene = new Scene();
  createLandmarks(scene, site, createFloor(site), generator(911));
  const { landmarkGeometry, rockColonies } = scene.userData;
  const vertices = landmarkGeometry.attributes.position.array.slice();
  const roots = rockColonies.map((c) => c.p.clone());
  const draws = scene.children.length;
  bakeRockShade(scene, site.index);
  assert.equal(scene.children.length, draws);
  assert.deepEqual(vertices, landmarkGeometry.attributes.position.array);
  assert.deepEqual(
    roots,
    rockColonies.map((c) => c.p),
  );
  const values = landmarkGeometry.attributes.rootShade.array;
  assert.ok(values.filter((v) => v > 100).length > 50);
  assert.ok(values.filter((v) => !v).length > values.length / 2);
});
