import { test } from "node:test";
import assert from "node:assert/strict";
import { Matrix4, Scene, Vector3 } from "three";
import { sites } from "../src/sites/sites.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createExtras } from "../src/marine/extras.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import {
  nightHabit,
  exposedAtNight,
  findRoost,
} from "../src/marine/fish/night.js";
import { shoalRoute } from "../src/marine/fish/paths.js";

test("night habits follow taxa, including no change for the fusilier damselfish", () => {
  const habit = (scientificName) => nightHabit({ scientificName });
  for (const species of [
    "Caesio xanthonota",
    "Pterocaesio tile",
    "Gymnocaesio gymnoptera",
  ])
    assert.equal(habit(species), "shelter");
  for (const species of [
    "Lepidozygus tapeinosoma",
    "Dipterygonotus balteatus",
    "Caranx ignobilis",
  ])
    assert.equal(habit(species), null);
  assert.equal(habit("Caranx sexfasciatus"), "solitary");
  for (const h of [null, "solitary", "shelter"]) {
    assert.equal(exposedAtNight(h, 0), 0);
    for (let count = 1; count < 10000; count += 31)
      assert.ok(exposedAtNight(h, count) <= count);
  }
});

test("each section of a long fusilier stream finds its own shelter in either direction", () => {
  const lane = shoalRoute(
    Array.from({ length: 12 }, (_, i) => {
      const a = (Math.PI * i) / 6;
      return [12 * Math.cos(a), 10, 12 * Math.sin(a)];
    }),
    1.3,
  );
  assert.ok(lane.sections > 2);
  for (const speed of [-0.7, 0.7]) {
    const positions = [];
    for (let i = 0; i < lane.sections; i++) {
      const group = {
        lane,
        motion: { seed: 0, ribbon: true },
        speed,
        delay: (-i * lane.span) / speed,
        fish: { length: 280 },
        length: 0.24,
      };
      // A single tall ledge attracts every section if they search the
      // entire loop. Each should stay near its own strip of seafloor.
      const [spot] = findRoost(group, { radius: 30 }, (x) =>
        x > 11 ? -14 : -16,
      );
      assert.ok(spot);
      const centre = lane.sample((i * lane.span) / lane.radius);
      assert.ok(
        Math.hypot(centre.x - spot.x, centre.z - spot.z) < lane.span / 2,
      );
      for (const other of positions)
        assert.ok(Math.hypot(other.x - spot.x, other.z - spot.z) > 1);
      positions.push(spot);
    }
  }
});

test("the Chumphon chart, wildlife finder and rendered schools agree across lighting changes", () => {
  const site = sites.find((s) => s.index === 6);
  const scene = new Scene();
  const floor = createFloor(site);
  floor.render(scene, () => {});
  const collide = createLandmarks(scene, site, floor, generator(911));
  createCoral(scene, site, floor, generator(648));
  const settings = { night: false },
    cam = { position: new Vector3(0, -12.15, 16) };
  const marine = createMarineLife(scene, site, floor, collide, settings);
  const extras = createExtras(scene, site, floor, settings);
  const eel = scene.getObjectByName("White-eyed moray");
  const jack = "Bigeye trevally",
    fusilier = "Yellowback fusilier";
  const contacts = (name) => marine.contacts().filter((c) => c.name === name);
  const snapshot = () =>
    marine
      .contacts()
      .map((c) => [c.name, c.count])
      .sort();
  marine(1, cam);
  const residents = scene.getObjectByName("Pink anemonefish");
  assert.ok(residents.visible && residents.count > 1 && residents.count <= 96);
  const nearest = new Matrix4();
  residents.getMatrixAt(0, nearest);
  assert.ok(
    new Vector3().setFromMatrixPosition(nearest).distanceTo(cam.position) < 3,
  );
  const day = snapshot();
  assert.ok(contacts(jack).some((c) => c.count > 1));
  assert.ok(contacts(fusilier).some((c) => c.count > 20));
  extras(1, cam);
  const pose = new Matrix4();
  const lengths = () => {
    const result = [];
    for (let i = 0; i < eel.count; i++) {
      eel.getMatrixAt(i, pose);
      const size = pose.getMaxScaleOnAxis();
      assert.ok(size >= 0.48 && size <= 0.661);
      result.push(eel.geometry.attributes.gesture.getY(i));
    }
    return result;
  };
  const daylight = lengths();
  settings.night = true;
  extras(1, cam);
  const search = lengths();
  assert.ok(
    search.length === daylight.length &&
      search.some((v, i) => v > daylight[i] + 0.06),
  );
  marine(1, cam);
  assert.ok(contacts(jack).length > 0);
  assert.ok(contacts(jack).every((c) => c.count === 1));
  const dusk = contacts(fusilier);
  assert.ok(dusk.length > 0);
  assert.ok(dusk.every((c) => c.count <= 12));
  const position = new Vector3();
  const target = marine.contactView(
    dusk[0],
    1,
    cam,
    cam.position,
    new Vector3(),
    1,
  );
  assert.equal(target?.[0], fusilier);
  const group = dusk[0].group;
  const mesh = group.batches?.close ?? group.mesh;
  assert.equal(mesh.count, dusk[0].count);
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, pose);
    position.setFromMatrixPosition(pose);
    assert.ok(position.y > floor(position.x, position.z));
    assert.ok(
      position.distanceTo(group.mesh.boundingSphere.center) <
        group.mesh.boundingSphere.radius,
    );
    assert.equal(mesh.geometry.attributes.effort.getX(i), -1);
  }
  const first = group.roost;
  marine(2, cam);
  assert.equal(first, group.roost);
  assert.deepEqual(marine.contacts(0), []);
  assert.equal(marine.view(jack, 2, cam, cam.position, new Vector3(), 0), null);
  settings.night = false;
  marine(2, cam);
  assert.deepEqual(snapshot(), day);
  assert.ok(
    marine.contactView(dusk[0], 2, cam, cam.position, new Vector3(), 1),
  );
  assert.ok(mesh.visible && mesh.count > 0);
  assert.ok(mesh.geometry.attributes.effort.getX(0) >= 0);
});
