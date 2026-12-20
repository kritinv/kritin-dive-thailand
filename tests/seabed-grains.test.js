import { test } from "node:test";
import assert from "node:assert/strict";
import { LinearMipmapLinearFilter, RepeatWrapping } from "three";
import { seabedGrains } from "../src/environment/seabed-grains.js";

test("shell shadows and open cups remain distinct at the second mip level", () => {
  const tile = seabedGrains();
  const { data, width, height } = tile.image;
  assert.equal(tile.wrapS, RepeatWrapping);
  assert.equal(tile.wrapT, RepeatWrapping);
  assert.equal(tile.generateMipmaps, true);
  assert.equal(tile.minFilter, LinearMipmapLinearFilter);
  let shadows = 0,
    rims = 0,
    brightest = 0;
  for (let y = 0; y < height; y += 4)
    for (let x = 0; x < width; x += 4) {
      let grit = 0,
        light = 0,
        rim = 0,
        mouth = 0;
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const k = 4 * (x + i + (y + j) * width);
          grit += data[k] / 16;
          light += data[k + 1] / 16;
          rim += data[k + 2] / 16;
          mouth += data[k + 3] / 16;
          // The opening displaces the wall wherever a cup overlaps another.
          assert.ok(data[k + 2] + data[k + 3] <= 255);
        }
      if (grit < 25 && light < 108) shadows++;
      if (grit > 100 && light > 150) brightest++;
      if (mouth > 90 && rim > 30) rims++;
    }
  assert.ok(shadows > 100, "contact shadows survive averaging");
  assert.ok(brightest > 100, "exposed shell chips remain raised");
  assert.ok(rims > 100, "openings and raised lips remain in the same patch");
  tile.dispose();
});
