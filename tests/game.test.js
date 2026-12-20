import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createSwimmer, finStroke } from "../src/controls/swimming.js";
import { sites } from "../src/sites/sites.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import {
  createNavigation,
  region,
  regions,
} from "../src/controls/navigation.js";
import { createCoast } from "../src/environment/coast.js";
import { mooring, harbor } from "../src/environment/ocean.js";
import { defaults, typicalFish } from "../src/controls/conditions.js";
import { createMarineLife } from "../src/marine/fish/marine.js";
import { createDivers } from "../src/divers/divers.js";

const stillWater = new T.Vector3();
const siteFor = (id) => ({ ...sites.find((s) => s.index === id) });
function simulation(id) {
  const site = siteFor(id),
    scene = new T.Scene(),
    floor = createFloor(site);
  const collide = createLandmarks(scene, site, floor, generator(911));
  return { site, scene, floor, collide };
}

test("all sites start with full Showcase schools and offer a local Typical preset", () => {
  assert.equal(regions.length, 11);
  assert.equal(sites.length, 53);
  assert.equal(new Set(sites.map((s) => s.index)).size, 53);
  for (const site of sites) {
    assert.ok(regions.includes(region(site)));
    assert.equal(site.points.length, 5);
    const typical = typicalFish[site.index];
    assert.ok(
      Number.isInteger(typical) && typical >= 50 && typical < 100,
      site.name,
    );
    assert.equal(defaults(site).fish, 100, site.name);
    assert.equal(defaults(site).showcase, true, site.name);
    assert.ok(defaults(site).visibility > 0);
  }
  assert.equal(typicalFish[6], 80);
  assert.equal(typicalFish[10], 70);
  const altered = defaults(siteFor(6));
  altered.fish = 0;
  altered.showcase = false;
  assert.equal(defaults(siteFor(6)).fish, 100);
  assert.equal(defaults(siteFor(6)).showcase, true);
  for (const name of regions)
    assert.ok(sites.filter((s) => region(s) === name).length >= 2);
});

function swim(yaw, forward, side, lift, seconds, pitch = 0) {
  const diver = createSwimmer(),
    p = new T.Vector3(0, -15, 0);
  for (let i = 0; i < seconds * 80; i++)
    diver.step(p, 1 / 80, yaw, pitch, forward, side, lift, 1, stillWater);
  return { diver, p };
}
test("swimming, changing depth, backing up, sculling and turning have distinct controls", () => {
  const rise = swim(0, 1, 0, 1, 2),
    sink = swim(0, 1, 0, -1, 2);
  assert.ok(rise.p.y > -14 && rise.p.z < -1);
  assert.ok(sink.p.y < -16 && sink.p.z < -1);
  assert.ok(swim(0, 1, 0, 0, 2, 0.8).p.y > -14);
  assert.ok(swim(0, 1, 0, 0, 2, -0.8).p.y < -16);
  const reverse = swim(0, -1, 0, 0, 3);
  assert.ok(reverse.p.z > 1 && reverse.diver.pitch > 0.18);
  assert.ok(swim(0, 0, 1, 0, 3).p.x > 1);
  assert.ok(swim(0, 0, -1, 0, 3).p.x < -1);
  const turn = swim(Math.PI / 2, 0, 0, 0, 0.5);
  assert.ok(turn.diver.heading > 0.4 && turn.diver.heading < 0.75);
  assert.ok(
    Math.abs(swim(Math.PI / 2, 0, 0, 0, 3).diver.heading - Math.PI / 2) < 0.01,
  );
  assert.ok(
    Math.abs(swim(2 * Math.PI - 0.1, 0, 0, 0, 3).diver.heading + 0.1) < 0.01,
  );
  const back = { ...reverse.diver.stroke, phase: Math.PI };
  const left = finStroke(back, -1),
    right = finStroke(back, 1);
  assert.ok(left.knee < -1.5);
  assert.equal(left.spread, -right.spread);
  assert.equal(left.knee, right.knee);
  assert.notEqual(
    finStroke(turn.diver.stroke, -1).knee,
    finStroke(turn.diver.stroke, 1).knee,
  );
});

test("regulator plumes rise from the player and companions in either camera mode", () => {
  const scene = new T.Scene(),
    diver = new T.Vector3(0, -10, 0),
    camera = new T.PerspectiveCamera();
  const update = createDivers(
    scene,
    siteFor(6),
    () => -40,
    () => {},
  );
  const swimmer = createSwimmer();
  for (const third of [false, true]) {
    camera.position.copy(diver);
    if (third) camera.position.z += 4;
    const offset = third ? 5.7 : 0;
    for (let i = 0; i < 44; i++)
      update(
        i * 0.1 + offset,
        diver,
        0,
        0,
        0,
        third,
        swimmer.stroke,
        stillWater,
        camera,
      );
    const cloud = scene.getObjectByName("Regulator bubbles").geometry;
    let local = 0;
    for (let i = 0; i < cloud.drawRange.count; i++) {
      const point = new T.Vector3().fromBufferAttribute(
        cloud.attributes.position,
        i,
      );
      if (point.distanceTo(diver) < 2 && point.y > diver.y) local++;
    }
    assert.ok(local > 60);
  }
});

test("HTMS Chang has open passages, accessible hatches and a moving mast flag", () => {
  const { scene, collide } = simulation(10);
  const flag = scene.getObjectByName("HTMS Chang · Naval ensign");
  const old = flag.geometry.attributes.position.array.slice();
  scene.userData.updateWreck(2.3, new T.Vector3(0.1, 0, 0.24));
  assert.notDeepEqual(old, flag.geometry.attributes.position.array);
  function clear(a, b) {
    const p = new T.Vector3(),
      origin = new T.Vector3(...a),
      end = new T.Vector3(...b);
    const total = Math.ceil(origin.distanceTo(end) / 0.05);
    for (let i = 0; i <= total; i++) {
      p.lerpVectors(origin, end, i / total);
      const check = p.clone();
      collide(check);
      assert.ok(
        check.distanceTo(p) < 1e-4,
        "blocked at " + p.toArray().join(", "),
      );
    }
  }
  clear([-10, -15.55, -25.15], [10, -15.55, -25.15]);
  clear([-10, -18.6, -29.45], [10, -18.6, -29.45]);
  clear([0, -26, -49], [0, -26, 49]);
  for (const z of [-40.6, -13, 27]) clear([0, -22, z], [0, -26, z]);
});

test("fish control scales the two preview sites all the way down and back up", () => {
  for (const id of [6, 10]) {
    const { scene, site, floor } = simulation(id);
    const fixed = new Set(scene.children);
    const hull = scene.children.filter((o) => o.userData.hullGrowth);
    const before = hull.map((o) => o.count);
    const update = createMarineLife(scene, site, floor),
      camera = new T.PerspectiveCamera();
    camera.position.set(site.spawn[0], -site.spawn[1], site.spawn[2]);
    camera.updateMatrixWorld();
    const count = () =>
      scene.children.reduce(
        (n, o) =>
          n + (!fixed.has(o) && o.visible && o.isInstancedMesh ? o.count : 0),
        0,
      );
    update(1, camera);
    const full = count();
    assert.ok(full > 100);
    const typical = typicalFish[site.index] / 100;
    update(1, camera, camera.position, stillWater, typical);
    assert.ok(Math.abs(count() / full - typical) < 0.05, site.name);
    update(1, camera, camera.position, stillWater, 0);
    assert.equal(count(), 0);
    assert.deepEqual(
      hull.map((o) => o.count),
      before,
    );
    update(1, camera, camera.position, stillWater, 0.5);
    assert.ok(Math.abs(count() / full - 0.5) < 0.05);
    update(1, camera);
    assert.equal(count(), full);
  }
});

test("docks, inter-site passages, in-water exits and keel clearance at all 53 entries", () => {
  for (const next of sites) {
    const { site, scene, floor, collide } = simulation(next.index);
    site.dock = harbor(site, floor);
    site.boat = mooring(site, floor, collide);
    createCoast(scene, site, floor);
    const boat = new T.Group();
    boat.name = "Dive boat";
    scene.add(boat);
    const nav = createNavigation(site, floor, collide, scene);
    const { name } = site;
    function finish() {
      for (let i = 0; nav.pilot && i < 2900; i++) {
        const arrival = nav.update(0.04, 0, 0);
        if (arrival) return arrival;
      }
      assert.equal(nav.pilot, "", name + " stalled");
    }
    function water() {
      const [x, z] = nav.jump();
      assert.ok(
        !nav.underHull(x, z) &&
          floor(x, z) < -2.5 &&
          !site.coastBlocked(x, z, 0.5),
        name + " jump",
      );
      const p = new T.Vector3(site.boat[0], -4, site.boat[1]),
        old = p.clone();
      for (let i = 0; i < 720; i++) {
        old.copy(p);
        p.y = Math.min(0.22, p.y + 0.78 / 80);
        nav.clearHull(p, old, 1 / 80, 1);
      }
      assert.ok(p.y > 0 && nav.nearBoat(p), name + " surface");
    }
    water();
    assert.ok(nav.destination("dock"), name);
    finish();
    assert.ok(nav.docked, name);
    water();
    assert.ok(nav.destination("buoy"), name);
    finish();
    assert.ok(
      Math.hypot(nav.buoy[0] - site.boat[0], nav.buoy[1] - site.boat[1]) < 2,
      name,
    );
    for (const side of [-1, 1]) {
      const target = { index: site.index + side };
      assert.ok(nav.destination("cross", target), name);
      assert.equal(finish(), target, name);
      nav.arrive(target);
      finish();
      assert.ok(
        Math.hypot(nav.buoy[0] - site.boat[0], nav.buoy[1] - site.boat[1]) < 2,
        name + " arrival",
      );
    }
  }
});

import { specials } from "../src/sites/views.js";

test("the 53 highlight views and the Hardeep cargo passage stay accessible", () => {
  assert.equal(Object.keys(specials).length, sites.length);
  for (const site of sites) {
    const { collide, floor } = simulation(site.index);
    const [label, x, d, z, yaw, pitch] = specials[site.index];
    assert.ok(label && [x, d, z, yaw, pitch].every(Number.isFinite), site.name);
    const p = new T.Vector3(x, -d, z),
      q = p.clone();
    collide(q);
    assert.ok(q.distanceTo(p) < 0.001, site.name + " inside solid");
    assert.ok(
      p.y > floor(x, z) + 1.11 && d > 0.25,
      site.name + " below seafloor",
    );
    if (site.index === 40) {
      for (let i = 0; i <= 1040; i++) {
        p.set(1.47, -21.5, -24.1 + i * 0.05);
        q.copy(p);
        collide(q);
        assert.ok(p.distanceTo(q) < 0.0001, "Blocked at " + p.z);
      }
    }
  }
});

test("breathing changes real depth while neutral trim avoids accumulating drift", () => {
  for (const hz of [30, 80, 120]) {
    const motion = createSwimmer(),
      p = new T.Vector3(0, -14, 0);
    let top = -100,
      base = 0;
    for (let i = 0; i < 57 * hz; i++) {
      motion.step(p, 1 / hz, 0, 0, 0, 0, 0, 1, stillWater);
      top = Math.max(top, p.y);
      base = Math.min(base, p.y);
    }
    assert.ok(top - base > 0.21 && top - base < 0.32);
    assert.ok(Math.abs(p.y + 14) < 0.07);
    for (let i = 0; i < hz * 10; i++)
      motion.step(p, 1 / hz, 0, 0, 0, 0, 0, 1, stillWater, 0.12);
    assert.ok(p.y > -13);
    for (let i = 0; i < hz * 10; i++)
      motion.step(p, 1 / hz, 0, 0, 0, 0, 0, 1, stillWater, -0.12);
    assert.ok(p.y < -13.7);
  }
});
