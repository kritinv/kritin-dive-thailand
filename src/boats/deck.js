// Coordinates in the boat frame. Positive z is aft, port is negative x.
// The pontoon is only connected through the port boarding gate when moored.
import { MathUtils } from "three";
const { clamp, damp, smoothstep } = MathUtils;
const wheel = -2.3,
  stern = 8.68,
  ramp = 8.1;
export const ladderOffset = 1.405,
  railSpread = 0.39,
  entryLimit = 0.54;
const boardingTime = 2.8;

// The rack is mounted above the engine hatch, between two open aisles.
// Inflate its footprint to account for shoulders, tank and hoses.
const rackBow = 1.92,
  rackStern = 5.29,
  clearance = 0.87;
function aisle(z) {
  return (
    1.1 * smoothstep(z, 0, rackBow) * smoothstep(7.43 - z, 0, 7.43 - rackStern)
  );
}
function width(z) {
  return (
    entryLimit +
    0.83 * smoothstep(z, -0.23, 1.44) * smoothstep(7.56 - z, 0, 1.88)
  );
}

export function createDeck() {
  let guidedSide = 1;
  const d = {
    x: 0,
    z: 7.96,
    yaw: 0,
    pitch: 0.004,
    phase: 0,
    bodyOffset: 0,
    effort: 0,
    target: "",
    driving: false,
    external: false,
    engine: false,
    rudder: 0,
    rpm: 0,
    climb: 0,
    ladderSide: 1,
  };
  d.reboard = (dx, dz, heading) => {
    // Project the swimmer onto the boat's transverse axis, even under way.
    d.ladderSide = dx * Math.cos(heading) + dz * Math.sin(heading) < 0 ? -1 : 1;
    d.climb = boardingTime;
  };
  d.boardingPose = () => {
    // Rise outside the transom, clear the last rung, then move across the
    // landing. Keep the simulated walker out of the dock's port gate.
    const t = 1 - d.climb / boardingTime;
    const across = smoothstep(t, 0.68, 1);
    return {
      x: d.ladderSide * ladderOffset * (1 - across),
      z: 9.59 - 0.24 * smoothstep(t, 0, 0.5) - 1.39 * smoothstep(t, 0.48, 0.69),
      drop: 2.64 * (1 - smoothstep(t, 0, 0.54)),
      turn: d.ladderSide * Math.PI * (1 - smoothstep(t, 0.62, 1)),
      climbing: 1 - smoothstep(t, 0.46, 0.69),
    };
  };
  d.walkTo = (target) => {
    guidedSide = d.x < 0 ? -1 : 1;
    d.driving = false;
    d.external = false;
    d.target = target;
  };
  d.atWheel = () => {
    d.driving = d.engine = true;
    d.bodyOffset = d.effort = 0;
    d.target = "";
    d.yaw = 0;
    d.pitch = -0.32;
    d.x = 0;
    d.z = wheel;
  };
  d.onPier = () => d.x < -3.5;
  // The cylinder tops are below eye height. Keep the lens over the deck,
  // with space behind the player even when looking across the new rack.
  d.cameraReach = (z, dx, dz, back) => {
    if (d.onPier() || d.climb || d.x < -1.53) return back;
    for (let i = 1; i <= 32; i++) {
      const distance = (i * back) / 32;
      const x = d.x + dx * distance,
        aft = z + dz * distance;
      if (
        aft < -3.14 ||
        (Math.abs(x) > 1.95 && aft < 7.72) ||
        (Math.abs(x) > 0.81 && Math.abs(aft + 0.53) < 0.17) ||
        (x > 0.91 && aft > 7 && aft < 8.03)
      )
        return ((i - 1) * back) / 32;
    }
    return back;
  };
  d.height = () =>
    1.18 +
    (0.224 - 0.021 * d.z) * smoothstep(7.86 - d.z, 0, 0.49) +
    0.105 *
      (1 - smoothstep(Math.abs(d.z - 3.63), 0.54, 0.86)) *
      (1 - smoothstep(Math.abs(d.x), 0.8, 1.04)) -
    0.46 * smoothstep(-d.x, 1.88, 3.62);
  d.update = (dt, forward, side, turn, docked) => {
    if (d.climb > 0) {
      d.climb = Math.max(0, d.climb - dt);
      return;
    }
    if (d.driving) return;
    const oldX = d.x,
      oldZ = d.z;
    const lane = oldX < -0.03 ? -1 : 1;
    let stepOff = false;
    if (d.target) {
      // Approach the nearest lane, then merge back into the open stern.
      const pier = d.onPier();
      const boarding = pier || (d.x < -0.5 && Math.abs(oldZ - ramp) < 0.37);
      const ahead = d.target === "wheel";
      const z = boarding ? ramp : ahead ? wheel : stern;
      const x = pier && Math.abs(d.z - ramp) > 0.1 ? -5 : 0;
      const dx = x - d.x,
        dz = z - d.z;
      const len = Math.hypot(dx, dz);
      const rate = Math.min(1, (dt * 1.94) / Math.max(len, 0.001));
      const desired = len > 0.18 ? Math.atan2(dx, -dz) : ahead ? 0 : Math.PI;
      const change = desired - d.yaw;
      d.yaw +=
        Math.atan2(Math.sin(change), Math.cos(change)) *
        (1 - Math.exp(-dt * 10));
      d.pitch = damp(d.pitch, -0.12, 8, dt);
      d.z += dz * rate;
      if (boarding) d.x += dx * rate;
      else d.x += clamp(guidedSide * aisle(d.z) - d.x, -1.85 * dt, 1.85 * dt);
      if (len < 0.06 && x === 0 && z !== ramp && Math.cos(change) > 0.98) {
        if (d.target === "wheel") d.atWheel();
        else {
          d.target = "";
          return true;
        }
      }
    } else {
      d.yaw += turn * dt * 1.85;
      const step = (1.46 * dt) / Math.max(1, Math.hypot(side, forward));
      const sin = Math.sin(d.yaw),
        cos = Math.cos(d.yaw);
      d.x += step * (forward * sin + side * cos);
      d.z += step * (side * sin - forward * cos);
      // A straight stick follows either aisle through the constriction.
      // Release the stick or add lateral input to stop the assistance.
      if (
        Math.abs(cos) > 0.95 &&
        !turn &&
        !side &&
        forward &&
        oldZ > -0.25 &&
        oldZ < 7.64 &&
        Math.abs(oldX) < 1.42
      ) {
        const travel = Math.abs(d.z - oldZ);
        const target = aisle(d.z);
        const leaving = d.z > oldZ ? d.z > rackStern : d.z < rackBow;
        if (target > Math.abs(oldX) || leaving) {
          d.x = oldX + clamp(lane * target - oldX, -travel, travel);
        }
      }
      // Guide a forward walk across the whole open lane. At the lip allow
      // a short run-up to carry its residual offset into the stride.
      if (
        d.z > ramp - 0.23 &&
        d.z > oldZ &&
        Math.abs(oldX) <= entryLimit &&
        !turn &&
        cos < -0.85 &&
        forward > 0 &&
        Math.abs(side) < forward * 0.5
      ) {
        const advance = d.z - oldZ;
        const correction = Math.atan2(sin, -cos);
        d.yaw += clamp(correction, -advance, advance);
        d.x = oldX - clamp(oldX, -advance * 0.8, advance * 0.8);
        stepOff = d.z >= stern;
      }
    }
    if (
      docked &&
      oldX < -3.96 &&
      (d.x < -3.96 || Math.abs(oldZ - ramp) > 0.36)
    ) {
      d.x = clamp(d.x, -6.16, -3.97);
      d.z = clamp(d.z, -14.54, 11.33);
    } else if (
      docked &&
      ((oldX < -entryLimit && oldX >= -3.96 && Math.abs(oldZ - ramp) < 0.37) ||
        (Math.abs(oldZ - ramp) < 0.36 && d.x < -entryLimit))
    ) {
      // Bend the path forward only where the new port handrails meet
      // the deck. Leave the full gate available on the pontoon side.
      const landing =
        smoothstep(-d.x, entryLimit, 0.83) * smoothstep(d.x, -2.58, -2);
      d.z = clamp(
        d.z,
        ramp - 0.36 + 0.1 * landing,
        ramp + 0.36 - 0.47 * landing,
      );
      d.x = clamp(d.x, -4.5, 0);
    } else {
      d.z = clamp(d.z, wheel, stern);
      // Slide across a rack end rather than crossing its footprint. An old
      // shared link inside the new furniture resolves to the nearest lane.
      if (d.z > rackBow && d.z < rackStern && Math.abs(d.x) < clearance) {
        if (oldZ <= rackBow) d.z = rackBow;
        else if (oldZ >= rackStern) d.z = rackStern;
        else d.x = lane * clearance;
      }
      const limit = width(d.z);
      d.x = clamp(d.x, -limit, limit);
    }
    const distance = Math.hypot(d.x - oldX, d.z - oldZ);
    const dx = d.x - oldX,
      dz = d.z - oldZ;
    const along = Math.sin(d.yaw) * dx - Math.cos(d.yaw) * dz;
    const across = Math.cos(d.yaw) * dx + Math.sin(d.yaw) * dz;
    const reverse = along < -distance * 0.5;
    // The stance foot moves 48 cm during 56% of the two-step cycle.
    // Reverse that cycle on backward steps. Turn hips into a sidestep.
    d.phase += distance * ((2 * Math.PI * 0.56) / 0.48) * (reverse ? -1 : 1);
    const offset =
      distance < 0.0001
        ? 0
        : Math.atan2(reverse ? -across : across, Math.abs(along));
    d.bodyOffset = damp(d.bodyOffset, clamp(offset, -1.06, 1.06), 10, dt);
    d.effort = damp(
      d.effort,
      Math.min(1, distance / Math.max(0.001, dt)),
      10,
      dt,
    );
    return stepOff;
  };
  return d;
}
// The launch is measured at eye height. Preserve vertical velocity until fin
// contact, then decelerate through the surface as the BCD and tank enter.
export const entryDuration = 1.21;
export function stride(t, eyeHeight, waterHeight = -1.12) {
  const airTime = 0.59;
  const drop = eyeHeight - 0.5 * 9.81 * airTime ** 2;
  const u = clamp((t - airTime) / (entryDuration - airTime), 0, 1);
  const height =
    t < airTime
      ? eyeHeight - 0.5 * 9.81 * t * t
      : drop + (waterHeight - drop) * (1 - (1 - u) ** 1.76);
  return {
    height,
    travel: 1 - (1 - clamp(t / entryDuration, 0, 1)) ** 1.55,
    split:
      (0.45 + 0.55 * smoothstep(t, 0, 0.23)) * (1 - smoothstep(t, 0.42, 0.82)),
    trim: smoothstep(t, 0.76, entryDuration),
  };
}
