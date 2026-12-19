import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { createSurge } from "../src/divers/surge.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createDefense, reaction } from "../src/marine/fish/defense.js";

function encounter(counters) {
  const site = sites.find((s) => s.index === 13);
  const scene = new Scene();
  const floor = createFloor(site);
  const collide = createLandmarks(scene, site, floor, generator(911));
  const surge = createSurge(scene);
  const marine = createMarineLife(scene, site, floor, collide);
  const flow = new Vector3();
  const [x, depth, z] = site.spawn;
  const camera = { position: new Vector3(x, -depth, z) };
  marine(0, camera, camera.position, flow);
  const target = scene.getObjectByName("Titan triggerfish");
  const center = () => new Vector3().fromArray(target.instanceMatrix.array, 12);
  const diver = center().add(new Vector3(0, 0.56, 2.2));
  const events = [];
  for (let i = 1; i <= 173; i++) {
    const t = i / 30;
    if (i === 2 || (counters && (i === 49 || i === 95))) {
      const delta = center().sub(diver);
      const yaw = Math.atan2(delta.x, -delta.z);
      const pitch = Math.atan2(delta.y, Math.hypot(delta.x, delta.z));
      surge.push(t, diver, yaw, pitch);
      surge.push(t, diver, yaw, pitch);
    }
    surge.update(t, flow);
    marine(t, camera, diver, flow);
    const event = marine.defense();
    if (event) events.push({ ...event, time: t });
    assert.equal(marine.defense(), null);
  }
  assert.equal(scene.userData.pulse.id, counters ? 3 : 1);
  return { events, target, marine, camera, diver };
}

test("a Titan lunges after a directed push, warning before biting with a cooldown", () => {
  const { events, target } = encounter(false);
  assert.deepEqual(
    events.map((e) => e.kind),
    ["warning", "bite", "bite"],
  );
  assert.equal(events[0].damage, 0);
  assert.ok(events[1].time - events[0].time > 1.25);
  assert.ok(events[2].time - events[1].time >= 2.59);
  assert.equal(events[1].damage, 12);
  assert.equal(target.count, 1);
});

test("two fresh counters drive off only the charging Titan", () => {
  const { events, target, marine, camera, diver } = encounter(true);
  assert.deepEqual(
    events.map((e) => e.kind),
    ["warning", "repelled", "defeated"],
  );
  assert.ok(events.every((e) => !e.damage));
  assert.equal(target.count, 0);
  marine(6, camera, diver, undefined, 0);
  marine(6.1, camera, diver, undefined, 1);
  assert.equal(target.count, 0);
});

test("pushing away or through a barrier cannot provoke a guard and swimming away ends pursuit", () => {
  const species = { name: "Yellowmargin triggerfish", gait: ["trigger"] };
  const group = {
    species,
    response: reaction(species),
    fish: [{ size: 0.37 }],
  };
  let wall = true;
  const guard = createDefense(
    () => -20,
    (p) => {
      if (wall && Math.abs(p.z + 1) < 0.3) p.z = 0;
    },
  );
  const diver = new Vector3(0, -10, 0),
    position = new Vector3(0, -10, -2);
  const pulse = {
    id: 1,
    power: 1,
    center: position,
    radius: 1,
    forward: new Vector3(0, 0, -1),
  };
  const push = () => guard.engage(group, 0, 0, position, 0, 0, diver, pulse);
  push();
  assert.equal(guard.take(), null);
  wall = false;
  pulse.forward.negate();
  push();
  assert.equal(guard.take(), null);
  pulse.forward.negate();
  push();
  assert.equal(guard.take().kind, "warning");
  guard.begin(0.1, diver, null, () => 1, 1);
  diver.z = 12;
  guard.begin(0.2, diver, null, () => 1, 1);
  assert.equal(guard.take().kind, "escaped");
  assert.equal(
    reaction({ name: "Redtooth triggerfish", gait: ["trigger"] }).territory,
    undefined,
  );
});

test("the live finder groups repeat schools and finds barracudas and triggerfish", () => {
  const site = sites.find((s) => s.index === 6);
  const scene = new Scene(),
    floor = createFloor(site);
  const marine = createMarineLife(scene, site, floor);
  const names = marine.residents().map((f) => f.name);
  assert.equal(new Set(names).size, names.length);
  assert.deepEqual(marine.residents(0), []);
  const camera = { position: new Vector3(400, 0, 400) };
  for (const name of [
    "Titan triggerfish",
    "Chevron barracuda",
    "Yellowtail barracuda",
  ]) {
    assert.ok(names.includes(name), name);
    const pose = marine.view(name, 5, camera);
    assert.equal(pose?.[0], name);
    assert.ok(pose.slice(1).every(Number.isFinite));
    assert.equal(marine.defense(), null);
  }
});
