import assert from "node:assert/strict";
import { test } from "node:test";
import { PerspectiveCamera, Scene, Vector3 } from "three";
import { createSwimmer } from "../src/controls/swimming.js";
import { createDivers } from "../src/divers/divers.js";
import { panel } from "../src/divers/gear.js";

function finTracker() {
  const scene = new Scene();
  const camera = new PerspectiveCamera();
  const p = new Vector3(0, -12, 0);
  const water = new Vector3();
  const swimmer = createSwimmer();
  scene.userData.party = {
    active: true,
    selected: 1,
    waiting: [null, null],
    states: [null, null],
    positions: [new Vector3(0, -12, -99), p],
  };
  const update = createDivers(
    scene,
    {},
    () => -40,
    () => {},
  );
  const player = scene.userData.player;
  const { position, gearPanel } = player.geometry.attributes;
  // Track both outer rails on the skinned mesh, including the blade bend.
  const corners = [-1, 1].map((side) => {
    let tip = -1;
    for (let i = 0; i < position.count; i++) {
      if (gearPanel.getX(i) < panel.blade || position.getX(i) * side <= 0.14)
        continue;
      if (tip < 0 || position.getZ(i) > position.getZ(tip)) tip = i;
    }
    assert.ok(tip >= 0);
    return tip;
  });
  let frame = 0;
  return (forward, lift) => {
    swimmer.step(p, 1 / 60, 0, 0, forward, 0, lift, 1, water);
    update(
      ++frame / 60,
      p,
      0,
      swimmer.pitch,
      swimmer.velocity.length(),
      true,
      swimmer.stroke,
      water,
      camera,
    );
    // Include changes in trim, but remove the translation of the whole body.
    return corners.map((tip) =>
      player
        .getVertexPosition(tip, new Vector3())
        .applyMatrix4(player.matrixWorld)
        .sub(p),
    );
  };
}

for (const [move, forward, lift] of [
  ["reverse", -1, 0],
  ["descend", 0, -1],
]) {
  test(`both fins move continuously when switching from forward to ${move}`, () => {
    const step = finTracker();
    let largest = 0;
    let settling = 0;
    // Interrupt the catch, sweep, glide and recovery on different frames.
    for (const frames of [152, 172, 203, 232, 255]) {
      let previous;
      for (let i = 0; i < frames; i++) previous = step(1, 0);
      for (let i = 0; i < 60; i++) {
        const tips = step(forward, lift);
        for (const side of [0, 1]) {
          const distance = tips[side].distanceTo(previous[side]);
          largest = Math.max(largest, distance);
          if (i >= 30) settling = Math.max(settling, distance);
        }
        previous = tips;
      }
    }
    assert.ok(largest < 0.112, `fin moved ${largest} m in 1/60 s`);
    // Half a second into a feet-first drop the remaining trim turn can
    // move a 2.1 m fin tip ~5.5 cm per frame. Parking the kick must not
    // abruptly reopen the fins as the last forward effort fades out.
    if (lift) assert.ok(settling < 0.07, `late fin jump of ${settling} m`);
  });
}

test("a vertical buoyancy change keeps the resting fins near each other", () => {
  const step = finTracker();
  for (const lift of [-1, 1]) {
    for (let i = 0; i < 150; i++) step(0, lift);
    for (let i = 0; i < 60; i++) {
      const [left, right] = step(0, lift);
      const width = left.distanceTo(right);
      assert.ok(width < 0.7, `lift ${lift} flared the fins ${width} m apart`);
    }
  }
});
