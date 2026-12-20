import assert from "node:assert/strict";
import { test } from "node:test";
import {
  colonyMesh,
  plateCoral,
  scrolls,
  tableAcropora,
} from "../src/marine/reef/colony-models.js";

test("short table shoots have open, recessed cups on both the crown and fringe", () => {
  const geometry = colonyMesh(tableAcropora, 2);
  const { position, color } = geometry.attributes;
  const valence = new Uint16Array(position.count);
  for (const index of geometry.index.array) valence[index]++;
  let inner = 0,
    outer = 0;
  // Each small cup ends in a dark centre enclosed by four bright vertices.
  // Exclude side buds and the larger axial corallites.
  for (let i = 4; i < position.count; i++) {
    if (valence[i] !== 4 || color.getY(i) > 0.28 || position.getY(i) < 0.3)
      continue;
    let lip = 0;
    for (let j = i - 4; j < i; j++)
      if (color.getY(j) > 1.7 && position.getY(j) > position.getY(i)) lip++;
    if (lip !== 4) continue;
    if (Math.hypot(position.getX(i), position.getZ(i)) < 0.44) inner++;
    else outer++;
  }
  assert.ok(inner > 80 && outer > 100);
  geometry.dispose();
});

test("plate and scroll tiers share a narrow foot and brighten out of the shade", () => {
  for (const form of [plateCoral, scrolls]) {
    for (const level of [1, 2]) {
      const geometry = colonyMesh(form, level);
      const { position, color } = geometry.attributes;
      let base = 0,
        reach = 0;
      const inside = [],
        outside = [];
      for (let i = 0; i < position.count; i++) {
        const radius = Math.hypot(position.getX(i), position.getZ(i));
        const y = position.getY(i);
        if (y <= 0) base = Math.max(base, radius);
        if (y > 0.08 && y < 0.29 && radius < 0.24) inside.push(color.getY(i));
        if (radius > 0.44 && y > 0.1) {
          reach = Math.max(reach, radius);
          outside.push(color.getY(i));
        }
      }
      const average = (values) =>
        values.reduce((a, b) => a + b, 0) / values.length;
      assert.ok(base > 0 && reach > 2.4 * base);
      assert.ok(average(outside) > 1.7 * average(inside));
      geometry.dispose();
    }
  }
});
