import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { createCoast } from "../src/environment/coast.js";
import { distantCoast } from "../src/environment/horizon.js";
import { sites } from "../src/sites/sites.js";

function shore(index) {
  const scene = new T.Scene();
  const site = { ...sites.find((s) => s.index === index), dock: [0, -160] };
  const update = createCoast(scene, site, () => -30);
  return { group: scene.userData.coast, site, update };
}

test("Baja has dry coastal relief and an offshore return platform at El Bajo", () => {
  for (const index of [45, 46, 47]) {
    const { group, site, update } = shore(index);
    for (const name of [
      "Canopy",
      "Beach village",
      "Longtail taxi",
      "Palm crowns",
    ]) {
      assert.equal(group.getObjectByName(name), undefined, site.name);
    }
    assert.ok(group.getObjectByName("Outboard panga"));
    const hills = group.getObjectByName("Dry coastal ridges");
    assert.equal(!!hills, index !== 46);
    assert.equal(
      !!group.getObjectByName("Offshore work platform"),
      index === 46,
    );
    if (hills) {
      hills.geometry.computeBoundingBox();
      assert.ok(hills.geometry.boundingBox.max.y > 16);
      assert.ok(hills.geometry.boundingBox.min.y < 0);
    }
    assert.ok(site.coastBlocked(-5, -190));
    assert.equal(site.coastBlocked(0, -140), false);
    update(0.5, { position: { y: -1 } });
    assert.equal(group.visible, false);
    update(0.9, { position: { y: 1 } });
    assert.equal(group.visible, true);
  }
});

test("Baja skylines leave open water and the Thai coast retains palms and longtails", () => {
  for (const [index, bearing] of [
    [45, 0],
    [46, 7],
    [47, 6],
  ]) {
    const { map, profile } = distantCoast({ index });
    const height = (direction) => {
      const start = (4 * map.image.width * (direction % 8)) / 8;
      return (
        (Math.max(...map.image.data.slice(start, start + 3)) * profile.x) / 255
      );
    };
    assert.ok(height(bearing) > 0.01);
    assert.equal(height(bearing + 4), 0);
    if (index === 46) assert.ok(height(bearing) < 0.03);
    map.dispose();
  }
  const { group } = shore(44);
  assert.ok(group.getObjectByName("Palm crowns"));
  assert.ok(group.getObjectByName("Longtail taxi"));
});
