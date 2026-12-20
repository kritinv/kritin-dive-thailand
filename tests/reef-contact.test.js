import { test } from "node:test";
import assert from "node:assert/strict";
import { Matrix4, BoxGeometry, Mesh, Vector3 } from "three";
import { reefContact } from "../src/controls/reef-contact.js";

function contact(kind = 2) {
  const mesh = new Mesh(new BoxGeometry(2, 0.4, 2));
  const transform = new Matrix4().makeTranslation(1.95, -8, 0);
  return reefContact(
    [{ speciesIndex: kind, renderIndex: 0, transform }],
    [{ mesh }],
  );
}
test("solid colony stops inward movement across a cell boundary and permits sliding", () => {
  const p = new Vector3(2.95, -8, 0.1);
  contact()(p, new Vector3(3.05, -8, 0));
  assert.equal(p.x, 3.05);
  assert.equal(p.z, 0.1);
});
test("the underside of a thin plate stays open, swimmers already inside can leave", () => {
  const resolve = contact(4);
  for (const [x, y, start] of [
    [2.9, -8.7, 3.1],
    [2.15, -8, 2.1],
  ]) {
    const p = new Vector3(x, y, 0);
    resolve(p, new Vector3(start, y, 0));
    assert.equal(p.x, x);
  }
});
test("soft forms give way sooner and sea whips do not trap the diver", () => {
  for (const form of [0, 5, 7]) {
    const p = new Vector3(2.85, -8, 0);
    contact(form)(p, new Vector3(3.05, -8, 0));
    assert.equal(p.x, 2.85);
  }
});

test("bottom fish clear coral tops, follow nearby sand and stay below overhead ledges", () => {
  const reef = contact(4);
  assert.ok(Math.abs(reef.substrate(1.95, 0, -8.3, 0.35) + 7.8) < 1e-6);
  assert.equal(reef.substrate(1.95, 0, -12, 0.35), -12);
  assert.equal(reef.substrate(4, 0, -8.3, 0.35), -8.3);
  assert.ok(reef.substrate(3.32, 0, -8.3, 0.35) > -8.3);
  assert.ok(reef.substrate(3.32, 0, -8.3, 0.35) < -7.8);
});
