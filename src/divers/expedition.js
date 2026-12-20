import { Vector3, MathUtils } from "three";
import { stride, entryDuration } from "../boats/deck.js";
import { routes } from "../sites/routes.js";
import { createTeam } from "./team.js";

// The guide is a swimmer from the first frame. Only the short physical
// step off the platform owns the player's position.
export function createExpedition(scene, site, floor, collide, nav) {
  const tour = routes[site.index];
  const team = createTeam(
    site,
    floor,
    collide,
    nav,
    tour.order,
    scene.userData.reefContact,
  );
  const vessel = scene.getObjectByName("Dive boat");
  const guide = new Vector3(),
    player = new Vector3();
  const launch = new Vector3(),
    landing = new Vector3();
  const sea = new Vector3();
  let splashDone = false;
  const party = {
    selected: 1,
    active: true,
    positions: [guide, player],
    waiting: [null, null],
    states: [null, null],
    tour,
    team,
    waitForPlayer: false,
    clock: 0,
    entering: false,
  };
  scene.userData.party = party;
  function positionGuide() {
    const [x, z] = nav.jump(),
      c = Math.cos(nav.yaw),
      s = Math.sin(nav.yaw);
    for (const r of [1, 0.7, 0.38, 0]) {
      guide.set(
        x - r * (2.4 * c + 2.65 * s),
        0.11,
        z + r * (2.65 * c - 2.4 * s),
      );
      if (
        floor(guide.x, guide.z) < -3 &&
        !nav.underHull(guide.x, guide.z) &&
        !site.coastBlocked(guide.x, guide.z, 0.6)
      )
        break;
    }
    team.reset();
  }
  party.board = () => {
    party.waitForPlayer = false;
    party.entering = false;
    party.waiting[1] = null;
    party.clock = 0;
    positionGuide();
  };
  party.deck = (dt, time, pos) => {
    player.copy(pos);
    party.states = team.step(dt, time, party.positions, 1, sea, nav.yaw, true);
  };
  party.cancel = () => {
    party.waiting[1] = null;
    party.entering = false;
  };
  party.start = (offset = 0) => {
    party.clock = 0;
    party.entering = true;
    splashDone = false;
    vessel.localToWorld(launch.set(offset, 2.69, 8.68));
    const [x, z] = nav.jump(offset);
    landing.set(x, -0.92, z);
  };
  party.step = (dt, time, diver, current, heading, splash) => {
    if (party.entering) {
      party.clock = Math.min(entryDuration, party.clock + dt);
      const t = party.clock;
      const pose = stride(t, launch.y, landing.y);
      diver.lerpVectors(launch, landing, pose.travel);
      diver.y = pose.height;
      party.waiting[1] = {
        heading: nav.yaw + Math.PI,
        split: pose.split,
        brace: 1 - MathUtils.smoothstep(t, 0.64, entryDuration),
        trim: pose.trim,
      };
      if (!splashDone && pose.height <= 1.43) {
        splashDone = true;
        scene.userData.splash(diver.x, diver.z);
        splash();
      }
      if (t >= entryDuration) party.cancel();
    }
    player.copy(diver);
    party.states = team.step(
      dt,
      time,
      party.positions,
      1,
      current,
      heading,
      false,
      party.waitForPlayer,
    );
  };
  return party;
}
