import assert from "node:assert/strict";
import { test } from "node:test";
import { createSharkSpine } from "../src/marine/fish/shark-swim.js";
import { animalGeometry } from "../src/marine/fish/fish-geometry.js";
import { whale } from "../src/marine/fish/species/whale-shark.js";

const profile = whale.spine;
const fps = 60;

test("the whale shark has a broad snout, swept dorsal and five sculpted gills per side", () => {
  const geometry = animalGeometry(whale.build, true);
  const { position, section, normal } = geometry.attributes;
  assert.ok(normal.array.every(Number.isFinite));
  const flanks = [[], []];
  let snout = 0;
  let dorsal = 0;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    if (section.getX(i) === 0) {
      if (x >= 0.49) snout = Math.max(snout, Math.abs(z));
      if (Math.abs(y) < 0.004 && x > 0.21 && x < 0.33)
        flanks[Number(z > 0)].push([x, Math.abs(z)]);
    } else if (section.getX(i) === 1 && x > -0.15 && x < 0)
      dorsal = Math.max(dorsal, y);
  }
  assert.ok(snout > 0.065);
  assert.ok(dorsal > 0.15);
  for (const flank of flanks) {
    for (let i = 0; i < 5; i++) {
      const centre = 0.226 + 0.022 * i;
      const at = (x) => flank.find(([p]) => Math.abs(p - x) < 0.0005)?.[1];
      assert.ok(at(centre + 0.00462) > at(centre) + 0.004, "gill " + i);
    }
  }
  geometry.dispose();
});

test("whale shark turns and climbs preserve body length and unit joint axes", () => {
  const spine = createSharkSpine(profile);
  const { bones } = spine;
  const segments = bones.length / 4 - 1;
  assert.equal(segments, 40);
  for (let frame = 0; frame < 4 * fps; frame++) {
    const t = frame / fps;
    spine.update(
      t,
      0.8,
      7,
      0.9 + 0.4 * Math.sin(t),
      0.3 * Math.cos(t),
      Math.sin(2 * t),
    );
    for (let i = 0; i < bones.length; i += 4) {
      const norm = Math.hypot(bones[i + 2], bones[i + 3]);
      assert.ok(Math.abs(norm - 1) < 1e-6);
      if (i === 0) continue;
      const length = Math.hypot(
        bones[i] - bones[i - 4],
        bones[i + 1] - bones[i - 3],
      );
      assert.ok(
        Math.abs(length - 1 / segments) < 1e-6,
        "Stretch at joint " + i / 4,
      );
    }
  }
});

function stroke(slope) {
  const spine = createSharkSpine(profile);
  const shoulder = [],
    rear = [],
    tail = [];
  const sample = new Float32Array(4);
  for (let frame = 0; frame < 3 * fps; frame++) {
    spine.update(frame / fps, 0.9, profile.size, 0.8, slope, 0);
    shoulder.push(spine.sample(0.25, sample)[1]);
    rear.push(spine.sample(-0.25, sample)[1]);
    tail.push(spine.sample(-0.5, sample)[1]);
  }
  return { shoulder, rear, tail };
}

const range = (values) => Math.max(...values) - Math.min(...values);
const peak = (values) => values.indexOf(Math.max(...values));

test("whale shark stroke travels aft and grows toward the tail", () => {
  const { shoulder, rear, tail } = stroke(0);
  assert.ok(range(tail) > 0.1, "Tail should sweep across both flanks");
  assert.ok(range(tail) > range(rear));
  assert.ok(range(rear) > range(shoulder));
  const lag = (peak(tail) - peak(rear)) / fps;
  assert.ok(
    lag > 0 && lag < whale.period / 2,
    "Tail should follow the rear trunk within the stroke",
  );
});

test("coasting downhill reduces the whale shark tail sweep without freezing it", () => {
  const coast = range(stroke(-0.3).tail);
  assert.ok(coast > 0.005 && coast < range(stroke(0).tail) * 0.6);
});

test("whale shark steering eases into a turn instead of snapping to it", () => {
  const spine = createSharkSpine(profile);
  const turn = (frame, input) => {
    spine.update(frame / fps, 0, profile.size, 0.8, 0, input);
    return spine.controls[1];
  };
  assert.equal(turn(0, 0), 0);
  const first = turn(1, 1);
  const sustained = turn(30, 1);
  assert.ok(first > 0 && first < sustained && sustained < 1);
  assert.ok(turn(31, -1) > 0);
  assert.ok(turn(60, -1) < 0);
});
