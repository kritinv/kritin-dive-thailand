import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { acroporaBranch } from "../src/marine/reef/acropora-branch.js";
import { antlers, staghorn } from "../src/marine/reef/colony-models.js";
import { radialCups } from "../src/marine/reef/forms/staghorn-coral.js";

test("radial cup pairs sit on the branch and open obliquely around a recessed pore", () => {
  const cups = [];
  const width = 0.014;
  function ring(n, last, vertex) {
    if (last === undefined) cups.push([]);
    const points = Array.from({ length: n }, (_, i) =>
      new Vector3().fromArray(vertex((i * 2 * Math.PI) / n)),
    );
    const centre = new Vector3();
    for (const p of points) centre.addScaledVector(p, 1 / n);
    return cups.at(-1).push({ centre, radius: points[0].distanceTo(centre) });
  }
  radialCups(ring, (t) => new Vector3(0, 0.2 * t, 0), width, 0.47, 1.5);
  assert.equal(cups.length, 2);
  assert.ok(cups[0][0].centre.y < cups[1][0].centre.y);
  for (const [base, lip, opening, pore] of cups) {
    assert.ok(Math.hypot(base.centre.x, base.centre.z) < width);
    assert.ok(Math.hypot(lip.centre.x, lip.centre.z) > width);
    assert.ok(opening.radius > 0 && opening.radius < lip.radius / 2);
    const axis = lip.centre.clone().sub(pore.centre).normalize();
    assert.ok(axis.y > 0 && axis.y < 1);
    assert.ok(axis.dot(lip.centre.clone().sub(base.centre)) > 0);
  }
});

test("switching to close coral detail preserves every medium branch attachment and tip", () => {
  function skeleton(form, level) {
    const limbs = new Set();
    const ring = () => 1;
    form(level, ring, (a, b, base, tip, shade, light) => {
      limbs.add([...a.toArray(), ...b.toArray()].join(","));
      return acroporaBranch(ring, a, b, base, tip, shade, light, level);
    });
    return limbs;
  }
  for (const form of [antlers, staghorn]) {
    const medium = skeleton(form, 1);
    const close = skeleton(form, 2);
    assert.ok(medium.size > 20 && close.size > medium.size);
    for (const limb of medium) assert.ok(close.has(limb), form.name);
  }
});
