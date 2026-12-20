import { Vector3, MathUtils } from "three";
import { plan } from "../divers/team.js";

const { clamp, damp } = MathUtils;
const { sin, cos, atan2, hypot, min, max } = Math;

// Follow the moving guide through the water they actually used. Keep bends
// around coral, inside holds and at cave mouths until a shortcut is clear.
export function createAutopilot(party, swimmer) {
  const { team } = party;
  const lead = party.positions[0];
  const trail = [];
  const aim = new Vector3(),
    drive = new Vector3(),
    tangent = new Vector3();
  const attempt = new Vector3();
  let active = false,
    complete = false,
    status = "Off";
  let heading, pitch, focus, dwell, freeLook, refresh, speed;
  const clear = (a, b) =>
    team.clear(a, b, 0.55, a.distanceToSquared(b) < 16 ? 0.06 : 0.14);

  function start(diver, yaw, tilt) {
    if (team.complete) team.reset();
    trail.length = 0;
    active = true;
    complete = false;
    status = "Following";
    heading = yaw;
    pitch = tilt;
    refresh = freeLook = dwell = speed = 0;
    focus = -1;
    party.waitForPlayer = !party.entering && diver.distanceTo(lead) > 5;
  }
  function stop(reason = "Off") {
    active = false;
    party.waitForPlayer = false;
    trail.length = 0;
    status = reason;
  }
  function look(yaw, tilt) {
    heading = yaw;
    pitch = tilt;
    freeLook = 2.6;
  }
  function rejoin(diver) {
    trail.length = 0;
    if (clear(diver, lead)) trail.push(lead.clone());
    else {
      const nearby = [];
      // A return from a wall may need a short back-step before the
      // entrance waypoints become visible again.
      for (const radius of [0.55, 1.45]) {
        for (const axis of ["x", "y", "z"])
          for (const sign of [-1, 1]) {
            const point = diver.clone();
            point[axis] += radius * sign;
            if (clear(diver, point)) nearby.push(point);
          }
      }
      trail.push(
        ...plan(diver, lead.clone(), [...nearby, ...team.portals], clear),
      );
    }
    if (!trail.length) stop("Path blocked");
  }
  function track(diver, dt) {
    refresh -= dt;
    if (!trail.length) rejoin(diver);
    else if (refresh <= 0) {
      const last = trail.at(-1);
      if (lead.distanceToSquared(last) > 0.01) trail.push(lead.clone());
      // When coming from a long free swim, only retest the full crossing
      // after reaching the next bend.
      if (trail.length > 1 && diver.distanceToSquared(lead) < 100) {
        for (let i = trail.length - 1; i > 0; i--) {
          if (clear(diver, trail[i])) {
            trail.splice(0, i);
            break;
          }
        }
      }
    }
    if (refresh <= 0) refresh = 0.14;
    while (
      trail.length > 1 &&
      diver.distanceToSquared(trail[0]) < 0.02 &&
      clear(diver, trail[1])
    )
      trail.shift();
    if (!trail.length) return 0;
    let gap = diver.distanceTo(trail[0]);
    for (let i = 1; i < trail.length; i++)
      gap += trail[i - 1].distanceTo(trail[i]);
    return gap;
  }

  function gaze(diver, dt, watching, stop) {
    freeLook -= dt;
    if (freeLook > 0) return;
    // Sight lines in the site catalogue are measured at the marker.
    // Aim from the following diver's position to the same subject.
    if (watching && stop.yaw !== undefined) {
      const { yaw, pitch: tilt = -0.25 } = stop;
      aim
        .set(sin(yaw) * cos(tilt), sin(tilt), -cos(yaw) * cos(tilt))
        .multiplyScalar(6.85)
        .add(stop.position);
    } else if (watching) {
      aim.copy(stop.position);
      aim.y -= 0.88;
    } else {
      aim.copy(trail.length > 1 ? trail[0] : lead);
    }
    aim.sub(diver);
    const flat = hypot(aim.x, aim.z);
    const yaw = flat > 0.35 ? atan2(aim.x, -aim.z) : heading;
    const angle = yaw - heading;
    const diff = atan2(sin(angle), cos(angle));
    heading += clamp(diff * (1 - Math.exp(-dt * 2.6)), -dt * 1.07, dt * 1.07);
    const tilt = atan2(aim.y, max(flat, 0.65));
    pitch = damp(pitch, clamp(tilt, -1.17, 0.94), 2.4, dt);
  }

  function step(diver, dt, current) {
    if (!active || party.entering || dt <= 0) return;
    const gap = track(diver, dt);
    if (!active) return;
    party.waitForPlayer = gap > (party.waitForPlayer ? 3.25 : 5.6);
    const watching = team.holding && gap < 3.1 && trail.length === 1;
    focus = min(
      team.stops.length - 1,
      max(0, team.index - Number(team.holding)),
    );
    const stopAt = team.stops[focus];
    status = party.waitForPlayer
      ? "Rejoining"
      : watching
        ? "Viewing"
        : "Following";
    gaze(diver, dt, watching, stopAt);

    // Let the swimmer turn and fin into the current. Constrain progress to
    // the cleared segment so inertia cannot take a corner through the hull.
    const buffer = trail.length > 1 ? 0 : watching ? 1.72 : 2.12;
    const pace = 1.68 + current.length() * 1.3;
    const target = clamp(
      (gap - buffer) * 1.55,
      0,
      party.waitForPlayer ? 2.08 : pace * 0.93,
    );
    tangent.subVectors(trail[0], diver);
    const distance = tangent.length();
    tangent.normalize();
    drive.copy(tangent).multiplyScalar(target).sub(current);
    const h = swimmer.heading;
    const yaw =
      target > 0.35 && hypot(drive.x, drive.z) > 0.18
        ? atan2(drive.x, -drive.z)
        : heading;
    const forward = drive.x * sin(h) - drive.z * cos(h);
    const side =
      drive.x * cos(h) + drive.z * sin(h) - 0.45 * swimmer.stroke.turn;
    swimmer.step(
      attempt.copy(diver),
      dt,
      yaw,
      pitch,
      clamp(forward / (pace * (forward < 0 ? 0.46 : 0.92)), -1, 1),
      clamp(side / (pace * 0.52), -1, 1),
      clamp(drive.y / (pace * 0.83), -1, 1),
      pace,
      current,
    );
    const thrust = swimmer.velocity.dot(tangent) + current.dot(tangent);
    speed = damp(speed, clamp(thrust, 0.3 * target, 1.14 * target), 5.5, dt);
    const length = min(distance, dt * speed);
    attempt.copy(diver).addScaledVector(tangent, length);
    if (team.blocked(attempt, 0.5)) {
      rejoin(diver);
      return;
    }
    diver.copy(attempt);
    if (length >= distance && trail.length > 1) trail.shift();
    if (watching && team.complete) {
      dwell += dt;
      if (dwell >= 7) {
        complete = true;
        stop("Tour complete");
      }
    }
  }
  return {
    start,
    stop,
    step,
    look,
    get active() {
      return active;
    },
    get status() {
      return status;
    },
    get complete() {
      return complete;
    },
    get heading() {
      return heading;
    },
    get pitch() {
      return pitch;
    },
    get label() {
      if (focus < 0) return "Joining dive lead";
      return (
        focus + 1 + "/" + team.stops.length + " · " + team.stops[focus].name
      );
    },
  };
}
