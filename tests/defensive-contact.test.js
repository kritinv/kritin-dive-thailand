import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import { createDefense, reaction } from "../src/marine/fish/defense.js";

const diver = new Vector3(0, -11, 0);
const pulse = {
  id: 1,
  origin: diver,
  forward: new Vector3(0, 0, -1),
  center: new Vector3(0, -11, -1.3),
  radius: 1,
  power: 1,
};

test("only a direct, unobstructed hand stroke catches a spine, once per stroke", () => {
  let blocked = true;
  const defense = createDefense(
    () => -12,
    (p) => {
      if (blocked && p.z < -0.2) p.z = 0;
    },
  );
  const contact = new Vector3(0, -11, -0.7);
  const strike = (name, point = contact, push = pulse) =>
    defense.strike(name, point, 0.3, diver, push);
  assert.equal(strike("Zebra lionfish"), false);
  blocked = false;
  assert.equal(strike("Zebra lionfish", new Vector3(0, -11, -2)), false);
  assert.equal(defense.take(), null);
  assert.ok(strike("Zebra lionfish"));
  const sting = defense.take();
  assert.equal(sting.kind, "sting");
  assert.ok(sting.damage > 0);
  assert.equal(strike("Reef stonefish"), false);
  assert.equal(defense.take(), null);
  assert.ok(strike("Reef stonefish", contact, { ...pulse, id: 2 }));
  assert.equal(defense.take().kind, "sting");
  assert.ok(strike("Scad", contact, { ...pulse, id: 3 }));
  assert.equal(defense.take().damage, 0);
});

test("only a reef guard rushes, stopping short and returning without a bite", () => {
  const species = { name: "Indo-Pacific sergeant" };
  const group = {
    species,
    response: reaction(species),
    fish: [{ size: 0.14 }, { size: 0.14 }],
  };
  let bed = -16;
  const defense = createDefense(() => bed);
  const push = (i) =>
    defense.engage(group, i, 0, pulse.center, 0, 0, diver, pulse);
  push(0);
  assert.equal(defense.actor, null);
  bed = -12;
  push(1);
  assert.equal(defense.actor, null);
  push(0);
  assert.equal(defense.take().kind, "warning");
  const phases = [];
  let nearest = Infinity;
  for (let i = 1; i <= 210 && defense.actor; i++) {
    const { phase, position } = defense.actor;
    if (phase !== phases.at(-1)) phases.push(phase);
    nearest = Math.min(nearest, position.distanceTo(diver));
    defense.begin(i / 30, diver, null, () => group.fish.length, 1);
    assert.equal(defense.take(), null);
  }
  assert.deepEqual(phases, ["display", "lunge", "return"]);
  assert.ok(nearest > 0.3 && nearest < 0.7);
  assert.equal(defense.actor, null);
});
