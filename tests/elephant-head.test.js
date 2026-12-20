import assert from "node:assert/strict";
import { test } from "node:test";
import { Scene, Vector3 } from "three";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { elephantWindow } from "../src/sites/elephant-window.js";
import { sites } from "../src/sites/sites.js";

const site = sites.find((s) => s.index === 3);
const scene = new Scene();
const floor = createFloor(site);
floor.render(scene, () => {});
const collide = createLandmarks(scene, site, floor, generator(911));
createCoral(scene, site, floor, generator(648));
const [channel, window, east] = site.points.map(
  ([, x, depth, z]) => new Vector3(x, -depth, z),
);

test("Window faces form a closed shell with outward-facing coral roots", () => {
  const { geometry, anchor } = elephantWindow();
  const edges = new Map();
  const indices = geometry.index.array;
  for (let i = 0; i < indices.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = indices[i + j],
        b = indices[i + ((j + 1) % 3)];
      const key =
        Math.min(a, b) * geometry.attributes.position.count + Math.max(a, b);
      const count = edges.get(key) ?? 0;
      edges.set(key, count + (a < b ? 1 : -1));
    }
  }
  assert.ok([...edges.values()].every((v) => v === 0));
  for (let i = 0; i < 128; i++) {
    for (const front of [false, true]) {
      const { p, n } = anchor((2 * Math.PI * (i + 0.75)) / 128, front, 0.8);
      assert.ok(Math.abs(n.length() - 1) < 1e-6);
      assert.ok((p.z - 1) * (front ? 1 : -1) > 1);
      assert.ok(n.z * (front ? 1 : -1) > 0);
    }
  }
  geometry.dispose();
});

test("Elephant Head Rock leaves a continuous swim through the southern window and east passage", () => {
  // Follow the modeled route in docs/site-review.md through the chart markers.
  const path = [
    new Vector3(0, -18, 23),
    channel,
    new Vector3(0, -16, 11),
    window,
    new Vector3(0, -19, -6),
    east,
  ];
  const probe = new Vector3();
  const target = new Vector3();
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const steps = Math.ceil(a.distanceTo(b) / 0.1);
    // Leave a little room to steer either side of the route.
    const lateral = new Vector3(b.z - a.z, 0, a.x - b.x).normalize();
    for (const offset of [-0.3, 0, 0.3]) {
      for (let j = 0; j <= steps; j++) {
        target.lerpVectors(a, b, j / steps).addScaledVector(lateral, offset);
        const { x, y, z } = target;
        assert.ok(y > floor(x, z) + 0.68, "Seabed at " + target.toArray());
        assert.ok(
          !scene.userData.reefContact.contains(target),
          "Coral at " + target.toArray(),
        );
        collide(probe.copy(target));
        assert.ok(probe.equals(target), "Granite at " + target.toArray());
      }
    }
  }
});

test("the rock window has a collidable rim above, below and on both sides", () => {
  // A missing wall would also let a diver complete the route.
  for (const axis of ["x", "y"]) {
    for (const sign of [-1, 1]) {
      const p = window.clone();
      let blocked = false;
      for (let i = 1; i <= 30; i++) {
        p[axis] += sign * 0.1;
        const requested = p[axis];
        collide(p);
        if ((requested - p[axis]) * sign > 0.001) {
          blocked = true;
          break;
        }
      }
      assert.ok(blocked, "Missing rim in " + axis + " direction " + sign);
    }
  }
});
