import assert from "node:assert/strict";
import { test } from "node:test";
import { Scene, Vector3 } from "three";
import { createHookRig } from "../src/controls/reef-hook.js";
import { mapCamera } from "../src/ui/site-map.js";
import { sites } from "../src/sites/sites.js";
import { createSurge } from "../src/divers/surge.js";
import { referenceName } from "../src/ui/species-card.js";
import { photoRecord } from "../src/ui/local-photos.js";

test("panning, resizing and zooming preserve chart coordinates on all sites", () => {
  for (const site of sites) {
    const map = mapCamera(site);
    map.resize(910, 518);
    map.fit(site.points.map(([, x, , z]) => [x, z]));
    for (const [, x, , z] of site.points) {
      const pos = map.project(x, z);
      assert.ok(
        pos.x >= 0 && pos.x < map.width && pos.z >= 0 && pos.z < map.height,
        site.name,
      );
      map.zoom(1.1, pos.x, pos.z);
      const pointer = map.inverse(pos.x, pos.z);
      assert.ok(Math.hypot(pointer.x - x, pointer.z - z) < 1e-6, site.name);
      map.zoom(1 / 1.1, pos.x, pos.z);
    }
    map.resize(390, 590);
    map.pan(41, 93);
    const p = map.project(-9, 6),
      q = map.inverse(p.x, p.z);
    assert.ok(Math.hypot(q.x + 9, q.z - 6) < 1e-6);
  }
});
test("the lanyard retains tangential motion, holds against flow and releases", () => {
  const site = sites.find((s) => s.index === 48),
    scene = new Scene();
  const rig = createHookRig(scene, site, () => -21);
  const eye = rig.points[0].eye;
  const pos = eye.clone().add(new Vector3(0, 1.5, 0));
  const velocity = new Vector3(1, 3, 0);
  assert.ok(!rig.attach(eye.clone().addScalar(4)));
  assert.ok(rig.attach(pos));
  pos.y += 2;
  rig.constrain(pos, velocity);
  assert.ok(Math.abs(pos.distanceTo(eye) - 1.6) < 1e-6);
  assert.equal(velocity.x, 1);
  assert.equal(velocity.y, 0);
  rig.draw(pos, 0, velocity);
  const line = scene.getObjectByName("Drift lanyard");
  assert.ok(line.visible);
  rig.release();
  assert.ok(!line.visible);
  pos.x += 10;
  const end = pos.clone();
  rig.constrain(pos, velocity);
  assert.ok(pos.equals(end));
});
test("a new water push can interrupt the previous stroke", () => {
  const scene = new Scene(),
    jet = createSurge(scene),
    here = new Vector3(0, -10, 0);
  for (let n = 0; n < 6; n++) {
    assert.equal(jet.push(n * 0.15, here, 0, 0), true);
    jet.update(n * 0.15 + 0.04, new Vector3());
    assert.ok(scene.userData.pulse.power > 0);
  }
  assert.equal(scene.userData.pulse.id, 6);
});
test("ambiguous plate and table coral names point to checked reef photos", () => {
  for (const [name, id] of [
    ["Plate coral", "Montipora capricornis"],
    ["Table coral", "Acropora hyacinthus"],
  ]) {
    assert.equal(referenceName(name, {}), id);
    assert.ok(photoRecord(id).file.endsWith(".jpg"));
  }
});

import { createDivers } from "../src/divers/divers.js";
import { PerspectiveCamera } from "three";
import { createSwimmer } from "../src/controls/swimming.js";
test("hair tips stream underwater while suit dye leaves skin and hair unchanged", () => {
  const scene = new Scene(),
    camera = new PerspectiveCamera(),
    pos = new Vector3(0, -12, 0);
  const rig = createDivers(
    scene,
    { spawn: [0, 12, 0], heading: 0 },
    () => -34,
    () => {},
  );
  const player = scene.userData.player;
  const locks = player.skeleton.bones.filter((b) => b.name.startsWith("Hair "));
  assert.equal(locks.length, 5);
  const motion = createSwimmer().stroke;
  const pose = (t) => {
    rig(t, pos, 0, 0, 0.5, true, motion, new Vector3(0.12, 0, 0), camera);
    return locks.map((b) => b.rotation.x);
  };
  assert.notDeepEqual(pose(1), pose(1.2));
  const { finish, color } = player.geometry.attributes;
  const before = color.array.slice();
  rig.setGear({ suit: "#c20a00", mask: "#dba900" });
  const seen = new Set();
  for (let i = 0; i < finish.count; i++) {
    if (finish.getX(i) < 4) continue;
    seen.add(finish.getX(i));
    assert.equal(color.getX(i), before[i * 3]);
  }
  assert.deepEqual([...seen].sort(), [4, 5]);
});
