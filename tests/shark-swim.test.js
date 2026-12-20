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

test("the whale shark mouth narrows behind the lip and opens without pulling the fins", () => {
  const geometry = animalGeometry(whale.build, true);
  const { position, section, normal, jawPose } = geometry.attributes;
  assert.equal(jawPose.count, position.count);
  const width = [],
    closed = [],
    open = [];
  let innerWidth = 0,
    rear = 1;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const travel = jawPose.getX(i);
    if (section.getX(i) > 0 || x < 0.23) assert.equal(Math.abs(travel), 0);
    if (section.getX(i) < 0) {
      rear = Math.min(rear, x);
      if (Math.abs(x - 0.472) < 0.0001 && Math.abs(z) < 0.0001) {
        closed.push(y);
        open.push(y + travel);
      }
      if (Math.abs(x - 0.471) < 0.001)
        innerWidth = Math.max(innerWidth, 2 * Math.abs(z));
    } else if (x > 0.487) width.push(z);
    // Opposing normals would cancel during the transition and yield a
    // zero-length vector when the shader interpolates the two poses.
    const dot =
      normal.getX(i) * jawPose.getY(i) +
      normal.getY(i) * jawPose.getZ(i) +
      normal.getZ(i) * jawPose.getW(i);
    assert.ok(dot > 0);
  }
  assert.ok(rear < 0.4);
  assert.ok(range(width) > 0.17 && range(width) < 0.2);
  assert.ok(innerWidth > 0.11 && innerWidth < 0.13);
  assert.ok(range(closed) < 0.008);
  assert.ok(range(open) > 0.05 && range(open) < 0.07);
  geometry.dispose();
});

test("paired whale sharks sustain different feeding postures with smooth transitions", () => {
  const first = createSharkSpine(profile),
    second = createSharkSpine(profile);
  let independent = 0,
    glide = 0,
    filter = 0,
    longestGlide = 0,
    longestFilter = 0;
  for (let frame = 0; frame <= 65 * fps; frame++) {
    const previous = first.feeding.value;
    first.update(frame / fps, 2.625, 6.2, 0.8, 0, 0);
    second.update(frame / fps, 3.176, 4.2, 0.9, 0, 0);
    const value = first.feeding.value;
    assert.ok(value >= 0 && value <= 1);
    if (frame) assert.ok(Math.abs(value - previous) < 0.015);
    if (Math.abs(value - second.feeding.value) > 0.8) independent++;
    glide = value < 0.05 ? glide + 1 : 0;
    filter = value > 0.86 ? filter + 1 : 0;
    longestGlide = Math.max(longestGlide, glide);
    longestFilter = Math.max(longestFilter, filter);
  }
  assert.ok(
    independent > 10 * fps &&
      longestGlide > 15 * fps &&
      longestFilter > 5 * fps,
  );
  const resumed = createSharkSpine(profile);
  resumed.update(65, 2.625, 6.2, 0.8, 0, 0);
  assert.equal(resumed.feeding.value, first.feeding.value);
});
