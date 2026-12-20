import assert from "node:assert/strict";
import { test } from "node:test";
import { Color, Matrix4, Vector3 } from "three";
import { fillReef } from "../src/marine/reef/juvenile-colonies.js";

test("young stands inherit the local form, avoid sand and hooks and stay rooted", () => {
  const site = { index: 0, spawn: [0, 10, 10], hookPoints: [[0, 10, 0]] };
  const floor = (x, z) => -10 + 0.04 * x - 0.03 * z;
  floor.rock = (x, z) => x > -0.5 && z < 10.3;
  function grow() {
    const colonies = [];
    for (let i = -6; i <= 8; i++)
      for (let j = -5; j <= 5; j++) {
        const x = i * 2,
          z = j * 2;
        colonies.push({
          p: new Vector3(x, floor(x, z), z),
          scale: 1,
          tint: new Color(0xe67a89),
          speciesIndex: 0,
          renderIndex: 17,
          scientificName: "Test species",
        });
      }
    const n = colonies.length;
    fillReef(site, floor, colonies, n, { 17: { depthRange: [9.5, 10.1] } });
    return colonies.slice(n);
  }
  const a = grow();
  assert.ok(a.length > 10);
  assert.deepEqual(a, grow());
  for (const { p, scale, transform, renderIndex, scientificName } of a) {
    assert.equal(scientificName, "Test species");
    assert.ok(-p.y >= 9.5 && -p.y <= 10.1);
    assert.ok(floor.rock(p.x, p.z));
    assert.equal(p.y, floor(p.x, p.z));
    assert.ok(Math.hypot(p.x, p.z) >= 1.7);
    assert.ok(p.distanceTo(new Vector3(0, -10, 10)) >= 2);
    assert.ok(new Vector3().setFromMatrixPosition(transform).equals(p));
    assert.ok(renderIndex === 17 && scale > 0 && scale < 1);
  }
  const empty = [];
  fillReef({ index: 40 }, floor, empty, 0);
  assert.equal(empty.length, 0);
});
