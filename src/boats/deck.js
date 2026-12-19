// Coordinates in the boat frame. Positive z is aft, port is negative x.
// The pontoon is only connected through the port boarding gate when moored.
import { MathUtils } from "three";
const { clamp, damp, smoothstep } = MathUtils;
const wheel = -2.3,
  stern = 8.68,
  ramp = 8.1;
export function createDeck() {
  const d = {
    x: 0,
    z: 7.96,
    yaw: 0,
    pitch: 0.004,
    phase: 0,
    effort: 0,
    target: "",
    driving: false,
    external: false,
    engine: false,
    rudder: 0,
    rpm: 0,
    climb: 0,
  };
  d.walkTo = (target) => {
    d.driving = false;
    d.external = false;
    d.target = target;
  };
  d.atWheel = () => {
    d.driving = d.engine = true;
    d.target = "";
    d.yaw = 0;
    d.pitch = -0.32;
    d.x = 0;
    d.z = wheel;
  };
  d.onPier = () => d.x < -3.5;
  d.height = () =>
    1.18 +
    (0.224 - 0.021 * d.z) * smoothstep(7.86 - d.z, 0, 0.49) +
    0.105 * (1 - smoothstep(Math.abs(d.z - 3.63), 0.54, 0.86)) -
    0.46 * smoothstep(-d.x, 1.88, 3.62);
  d.update = (dt, forward, side, turn, docked) => {
    if (d.climb > 0) {
      d.climb = Math.max(0, d.climb - dt);
      return;
    }
    if (d.driving) return;
    const oldX = d.x,
      oldZ = d.z;
    let stepOff = false;
    if (d.target) {
      // Walk the pontoon, boarding bridge and centre aisle in order.
      const pier = d.onPier();
      const x = pier && Math.abs(d.z - ramp) > 0.1 ? -5 : 0;
      const z =
        pier || d.x < -1.05 ? ramp : d.target === "wheel" ? wheel : stern;
      const dx = x - d.x,
        dz = z - d.z;
      const len = Math.hypot(dx, dz);
      const rate = Math.min(1, (dt * 2.35) / Math.max(len, 0.001));
      const desired =
        len > 0.18 ? Math.atan2(dx, -dz) : d.target === "wheel" ? 0 : Math.PI;
      const change = desired - d.yaw;
      d.yaw +=
        Math.atan2(Math.sin(change), Math.cos(change)) *
        (1 - Math.exp(-dt * 10));
      d.pitch = damp(d.pitch, -0.12, 8, dt);
      d.x += dx * rate;
      d.z += dz * rate;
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
      // The ladder grips sit at x = ±0.43 m. Walking forward between
      // them lines up the last step with the centre of the stride animation.
      // Tie the correction to actual input so releasing the stick stops it.
      if (
        d.z > ramp &&
        d.z > oldZ &&
        Math.abs(oldX) <= 0.32 &&
        !turn &&
        cos < -0.85 &&
        forward > 0 &&
        Math.abs(side) < forward * 0.5
      ) {
        const advance = d.z - oldZ;
        const correction = Math.atan2(sin, -cos);
        d.yaw += clamp(correction, -advance, advance);
        d.x = oldX - clamp(oldX, -advance * 0.65, advance * 0.65);
        stepOff = d.z >= stern && d.x === 0 && Math.abs(correction) <= advance;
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
      ((oldX < -0.5 && oldX >= -3.96 && Math.abs(oldZ - ramp) < 0.37) ||
        (Math.abs(oldZ - ramp) < 0.36 && d.x < -0.5))
    ) {
      d.z = clamp(d.z, ramp - 0.36, ramp + 0.36);
      d.x = clamp(d.x, -4.5, 0);
    } else {
      d.z = clamp(d.z, wheel, stern);
      const width = d.z > 5.72 ? 0.54 : d.z < 0.07 ? 0.76 : 0.55;
      d.x = clamp(d.x, -width, width);
    }
    const distance = Math.hypot(d.x - oldX, d.z - oldZ);
    d.phase += distance * 7.3;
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
