// Full, deterministic route replay without a browser. To replay selected
// sites only, pass their map numbers, e.g. node scripts/check-autopilot.js 6 42
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { createBoat } from "../src/boats/boat.js";
import { createDeck } from "../src/boats/deck.js";
import { createAutopilot } from "../src/controls/autopilot.js";
import { defaults } from "../src/controls/conditions.js";
import { diveCurrent } from "../src/controls/current.js";
import { createNavigation } from "../src/controls/navigation.js";
import { createSwimmer } from "../src/controls/swimming.js";
import { createExpedition } from "../src/divers/expedition.js";
import { createCoast } from "../src/environment/coast.js";
import { harbor, mooring } from "../src/environment/ocean.js";
import { createFloor, generator } from "../src/environment/terrain.js";
import { createCoral } from "../src/marine/reef/coral.js";
import { createLandmarks } from "../src/sites/landmarks.js";
import { sites } from "../src/sites/sites.js";

const fps = 30;
const dt = 1 / fps;
const coords = (p) =>
  p
    .toArray()
    .map((n) => n.toFixed(2))
    .join(", ");

function replay(site) {
  const scene = new Scene();
  const settings = defaults(site);
  const floor = createFloor(site);
  // The stone footprints affect the distribution of solid colonies.
  floor.render(scene, () => {});
  const collide = createLandmarks(scene, site, floor, generator(911));
  createCoral(scene, site, floor, generator(648));
  site.boat = mooring(site, floor, collide);
  site.dock = harbor(site, floor);
  const boat = createBoat(scene, site);
  createCoast(scene, site, floor);
  const nav = createNavigation(site, floor, collide, scene);
  const party = createExpedition(scene, site, floor, collide, nav);
  const swimmer = createSwimmer();
  const pilot = createAutopilot(party, swimmer);
  let splashes = 0;
  scene.userData.splash = () => splashes++;
  const vessel = scene.getObjectByName("Dive boat");
  const deck = createDeck();
  const diver = new Vector3();
  party.board();
  deck.yaw = Math.PI;
  deck.walkTo("entry");
  let launchTime = 0;
  for (let frame = 0; ; frame++) {
    assert(frame < fps * 10, "Could not walk to the platform");
    launchTime = frame * dt;
    const ready = deck.update(dt, 0, 0, 0, nav.docked);
    boat(launchTime, nav.speed, nav, deck);
    nav.transform();
    vessel.localToWorld(diver.set(deck.x, deck.height() + 1.51, deck.z));
    if (ready) break;
    party.deck(dt, launchTime, diver);
  }

  party.start();
  let heading = nav.yaw + Math.PI;
  swimmer.reset(heading);
  pilot.start(diver, heading, -0.17);
  const { team } = party;
  const guide = party.positions[0];
  assert(
    team.stops.some((stop) => stop.yaw !== undefined),
    "No scenic stop",
  );
  // Guides can stop above obstructed markers. Discovery in the game
  // still depends on the player's distance to the original map points.
  const undiscovered = new Map(
    site.points.map(([name, x, depth, z]) => [name, new Vector3(x, -depth, z)]),
  );
  const flow = new Vector3(),
    probe = new Vector3(),
    previousGuide = new Vector3(),
    previous = new Vector3();
  const closest = team.stops.map(() => Infinity);
  let visited = 0,
    minGap = Infinity,
    maxGap = 0,
    closeFrames = 0,
    swimFrames = 0,
    t = 0;
  const stage = () =>
    `${t.toFixed(1)}s, ${pilot.status}, diver (${coords(diver)}), guide (${coords(guide)}), next ${team.stops[visited]?.name ?? "finish"}`;

  function checkPosition(p, label) {
    const { x, y, z } = p;
    if (
      !(y <= 0.22 && y >= floor(x, z) + 0.36) ||
      Math.max(Math.abs(x), Math.abs(z)) > nav.bound + 18 ||
      site.coastBlocked(x, z, 0.5) ||
      (y > -2 && nav.underHull(x, z))
    )
      assert.fail(`${label} left open water at ${stage()}`);
    probe.copy(p);
    collide(probe);
    if (probe.distanceToSquared(p) > 1e-6)
      assert.fail(`${label} inside solid geometry at ${stage()}`);
    if (scene.userData.reefContact.contains(p))
      assert.fail(`${label} inside a coral crown at ${stage()}`);
  }

  for (let frame = 1; frame <= fps * 950 && pilot.active; frame++) {
    t = frame * dt;
    diveCurrent(flow, site, settings, diver, t);
    previousGuide.copy(guide);
    party.step(dt, launchTime + t, diver, flow, heading, () => {});
    checkPosition(guide, "Guide");
    if (previousGuide.distanceTo(guide) > dt * 4)
      assert.fail(`Guide position discontinuity at ${stage()}`);
    if (party.entering) continue;
    previous.copy(diver);
    pilot.step(diver, dt, flow);
    heading = pilot.heading;
    party.positions[1].copy(diver);
    if (!Number.isFinite(heading) || !Number.isFinite(pilot.pitch))
      assert.fail(`Invalid camera at ${stage()}`);
    if (previous.distanceTo(diver) > dt * 4)
      assert.fail(`Position discontinuity at ${stage()}`);
    checkPosition(diver, "Diver");
    const gap = diver.distanceTo(guide);
    minGap = Math.min(minGap, gap);
    maxGap = Math.max(maxGap, gap);
    swimFrames++;
    if (gap < 2.5) closeFrames++;
    for (const [name, marker] of undiscovered)
      if (diver.distanceToSquared(marker) < 25) undiscovered.delete(name);
    for (let i = 0; i < team.stops.length; i++) {
      const distance = diver.distanceTo(team.stops[i].position);
      closest[i] = Math.min(closest[i], distance);
      // Match the five metre discovery radius used by updateDive().
      if (visited === i && distance < 5) visited++;
    }
  }
  const summary = `${visited}/${team.stops.length} stops, ${Math.round(t)}s, lead gap ${minGap.toFixed(2)}–${maxGap.toFixed(1)}m, ${((100 * closeFrames) / swimFrames).toFixed(1)}% close, closest in m [${closest.map((d) => d.toFixed(1)).join(", ")}]`;
  if (
    !pilot.complete ||
    pilot.active ||
    !team.complete ||
    visited !== team.stops.length
  )
    assert.fail(`${summary} • ${stage()}`);
  if (undiscovered.size)
    assert.fail(`Missed ${[...undiscovered.keys()].join(", ")} • ${summary}`);
  assert(minGap >= 0.47, "Masks overlapped • " + summary);
  assert(
    closeFrames < 0.05 * swimFrames,
    "Lead crowded the camera • " + summary,
  );
  assert.equal(splashes, 1, "Expected one entry splash");
  return summary;
}

const args = process.argv.slice(2);
const selected = args.length
  ? args.map((id) => {
      const site = sites.find((s) => String(s.index) === id);
      assert(site, "Unknown site " + id);
      return site;
    })
  : sites;
let failed = 0;
for (const site of selected) {
  try {
    console.log("PASS", site.index, site.name, replay({ ...site }));
  } catch (error) {
    console.error("FAIL", site.index, site.name, error.message);
    failed++;
  }
}
console.log(`${selected.length - failed}/${selected.length} routes completed`);
if (failed) process.exitCode = 1;
