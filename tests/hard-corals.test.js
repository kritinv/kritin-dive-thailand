import { galaxea } from "../src/marine/reef/forms/galaxea.js";
import digitifera from "../src/marine/reef/forms/acropora-digitifera.js";
import { montipora } from "../src/marine/reef/forms/montipora-shelves.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import {
  fingers,
  plateCoral,
  scrolls,
  staghorn,
  tableAcropora,
} from "../src/marine/reef/colony-models.js";
import {
  cabbage,
  pavona,
  regionalMesh,
} from "../src/marine/reef/hard-corals.js";

function shape(grow, detail, index) {
  const mesh = regionalMesh(grow, detail, { index });
  mesh.computeBoundingBox();
  return mesh;
}

test("each close Acropora arm has a pale fluted lip around a recessed mouth", () => {
  const mesh = shape(digitifera, 2, 13);
  const { color, position } = mesh.attributes;
  let tips = 0,
    pale = 0;
  for (let i = 0; i < color.count; i++) {
    const light = color.getY(i);
    if (light > 2) pale++;
    else {
      if (light < 0.35 && pale >= 6) {
        const rim = new Vector3(),
          neck = new Vector3();
        for (let j = 1; j <= pale; j++) {
          rim.add(new Vector3().fromBufferAttribute(position, i - j));
          neck.add(new Vector3().fromBufferAttribute(position, i - j - pale));
        }
        const pore = new Vector3().fromBufferAttribute(position, i);
        const axis = rim.divideScalar(pale).sub(neck.divideScalar(pale));
        const recess = pore.sub(neck).dot(axis) / axis.lengthSq();
        assert.ok(recess > 0 && recess < 1);
        tips++;
      }
      pale = 0;
    }
  }
  assert.equal(tips, digitifera.arms);
  mesh.dispose();
});

test("the Galaxea calices have raised teeth and recessed throats", () => {
  // Probe the first mound before the other six overlap its margins.
  const parts = [];
  galaxea(2, (sides, last, vertex) => {
    if (last === undefined) parts.push([]);
    const heights = Array.from(
      { length: sides },
      (_, i) => vertex((2 * Math.PI * i) / sides)[1],
    );
    return parts.at(-1).push(heights);
  });
  const cups = parts.slice(
    1,
    parts.findIndex((p, i) => i && p.length === 5),
  );
  assert.ok(cups.length > 30);
  for (const [base, lip, throat, pore] of cups) {
    assert.ok(Math.min(...lip) > Math.max(...base));
    assert.ok(Math.min(...lip) > pore[0]);
    assert.ok(Math.max(...lip) > Math.max(...throat));
  }
});

test("folded and finger corals keep their crown and a buried foot through all detail levels", () => {
  for (const grow of [plateCoral, scrolls, cabbage, fingers, pavona]) {
    const heights = [0, 1, 2].map((detail) => {
      const mesh = shape(grow, detail, 35);
      assert.ok(mesh.index.count / 3 <= [160, 1400, 7000][detail]);
      assert.ok(mesh.boundingBox.min.y < 0);
      assert.ok(mesh.attributes.normal.array.every(Number.isFinite));
      return mesh.boundingBox.max.y;
    });
    assert.ok(Math.max(...heights) - Math.min(...heights) < 0.09, grow.name);
  }
});

test("local growth profiles change shape consistently at every viewing distance", () => {
  for (const detail of [0, 1, 2]) {
    const low = shape(plateCoral, detail, 34);
    const high = shape(plateCoral, detail, 35);
    assert.ok(low.boundingBox.max.y < high.boundingBox.max.y * 0.76);
    assert.ok(low.boundingBox.max.x > high.boundingBox.max.x * 1.2);
    assert.deepEqual(low.index.array, high.index.array);
    const bush = shape(staghorn, detail, 33);
    const branching = shape(staghorn, detail, 2);
    assert.ok(bush.boundingBox.max.y < branching.boundingBox.max.y * 0.7);
    assert.equal(bush.boundingBox.min.y, branching.boundingBox.min.y);
  }
});

test("the tabular crown has a broad canopy, a narrow stem and tips at its rim", () => {
  for (const detail of [1, 2]) {
    const mesh = shape(tableAcropora, detail, 39);
    const p = mesh.attributes.position;
    let stem = 0,
      canopy = 0,
      rim = 0;
    for (let i = 0; i < p.count; i++) {
      const radius = Math.hypot(p.getX(i), p.getZ(i));
      const height = p.getY(i);
      if (height < 0.16) stem = Math.max(stem, radius);
      if (height > 0.28) canopy = Math.max(canopy, radius);
      if (radius > 0.47 && height > 0.43) rim++;
    }
    assert.ok(stem > 0 && canopy > 4 * stem);
    assert.ok(rim > 0);
  }
});

test("Koh Tao shelves and star cups gain detail without raising the foot or moving the crown", () => {
  for (const form of [montipora, galaxea]) {
    let triangles = 0;
    const crowns = [];
    for (const detail of [0, 1, 2]) {
      const mesh = shape(form, detail, 15);
      const { min, max } = mesh.boundingBox;
      assert.ok(mesh.index.count / 3 > triangles);
      triangles = mesh.index.count / 3;
      assert.ok(min.y < 0 && max.y > 0.27 && max.y < 0.84);
      for (const { array } of Object.values(mesh.attributes))
        assert.ok(array.every(Number.isFinite));
      crowns.push(max.y);
      mesh.dispose();
    }
    assert.ok(Math.max(...crowns) - Math.min(...crowns) < 0.091);
  }
});
