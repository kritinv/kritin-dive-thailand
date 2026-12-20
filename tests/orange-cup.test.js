import { test } from "node:test";
import assert from "node:assert/strict";
import { cupGeometry } from "../src/marine/reef/forms/orange-cup-coral.js";

test("orange cup crowns retract into individual cups while the skeleton stays fixed", () => {
  for (const detail of [0, 1, 2]) {
    const mesh = cupGeometry(detail);
    const { position, extension } = mesh.attributes;
    assert.equal(extension.count, position.count);
    assert.ok(mesh.index.count / 3 <= [130, 1000, 12500][detail]);
    let tips = 0;
    for (let i = 0; i < position.count; i++) {
      const t = extension.getW(i);
      assert.ok(t >= 0 && t <= 1);
      assert.ok(Number.isFinite(position.getY(i) - extension.getY(i)));
      if (t === 0) {
        assert.equal(extension.getX(i), 0);
        assert.equal(extension.getY(i), 0);
        assert.equal(extension.getZ(i), 0);
      }
      if (t === 1) {
        assert.ok(extension.getY(i) > 0.04);
        assert.ok(position.getY(i) - extension.getY(i) > 0);
        tips++;
      }
    }
    assert.equal(tips, [0, 12 * 8, 12 * 24][detail]);
    mesh.dispose();
  }
});
