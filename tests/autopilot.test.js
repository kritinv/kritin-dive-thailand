import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { createAutopilot } from "../src/controls/autopilot.js";
import { createSwimmer } from "../src/controls/swimming.js";
const dt = 1 / 30;
function fixture() {
  const diver = new Vector3(0, -5, 0);
  const lead = new Vector3(0, -5, -10);
  const team = {
    index: 0,
    holding: false,
    complete: false,
    stops: [
      {
        name: "Reef ledge",
        position: lead.clone(),
        yaw: Math.PI / 2,
        pitch: -0.4,
      },
    ],
    portals: [],
    reset() {
      this.complete = false;
      this.holding = false;
      this.index = 0;
    },
    blocked: () => false,
    clear: () => true,
  };
  const party = {
    team,
    positions: [lead, diver],
    entering: false,
    waitForPlayer: false,
  };
  const swimmer = createSwimmer();
  const pilot = createAutopilot(party, swimmer);
  const current = new Vector3(0.17, 0, -0.07);
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) pilot.step(diver, dt, current);
  };
  return { pilot, diver, lead, party, team, swimmer, tick };
}
test("autopilot respects a stride, catches up in a current and releases on manual control", () => {
  const { pilot, diver, party, tick, swimmer } = fixture();
  party.entering = true;
  pilot.start(diver, 0, 0);
  const from = diver.clone();
  tick(60);
  assert.ok(diver.equals(from));
  party.entering = false;
  tick(15);
  assert.equal(party.waitForPlayer, true);
  assert.ok(diver.z < 0 && diver.z > -1.1);
  assert.ok(swimmer.stroke.phase > 0);
  pilot.stop();
  assert.equal(party.waitForPlayer, false);
  const released = diver.clone();
  tick(60);
  assert.ok(diver.equals(released));
});
test("free look yields smoothly to a scenic view, then the tour finishes and may restart", () => {
  const { pilot, diver, team, tick, lead } = fixture();
  pilot.start(diver, 0, 0);
  tick(310);
  const gap = diver.distanceTo(lead);
  assert.ok(gap > 1.6 && gap < 2.4);
  team.holding = team.complete = true;
  team.index = 1;
  pilot.look(-0.97, 0.35);
  tick(55);
  assert.equal(pilot.heading, -0.97);
  tick(171);
  assert.ok(pilot.heading > 1 && pilot.pitch < -0.2);
  assert.ok(pilot.complete && !pilot.active);
  pilot.start(diver, 0, 0);
  assert.ok(pilot.active && !pilot.complete && !team.complete);
});
test("a sealed wall leaves the diver where they are and the guide free", () => {
  const { pilot, diver, team, tick, party } = fixture();
  team.clear = () => false;
  pilot.start(diver, 0, 0);
  tick();
  assert.equal(pilot.status, "Path blocked");
  assert.ok(!pilot.active && !party.waitForPlayer);
  assert.equal(diver.z, 0);
});
