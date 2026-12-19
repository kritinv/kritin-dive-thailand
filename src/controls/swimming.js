import * as T from "three";
const { sin, cos, atan2, exp, abs } = Math;
const { clamp, lerp, smoothstep } = T.MathUtils;

// The camera looks independently. The diver pivots at the waist, rates are
// bounded and damped, and each fin stroke accelerates water over part of its cycle.
export function createSwimmer(breathOffset = 0) {
  const velocity = new T.Vector3();
  const stroke = {
    forward: 0,
    side: 0,
    lift: 0,
    turn: 0,
    phase: 0,
    look: 0,
    tilt: 0,
  };
  let yaw = 0,
    trim = 0,
    omega = 0,
    breathTime = breathOffset;
  function reset(heading, angle = 0) {
    for (const k in stroke) stroke[k] = 0;
    yaw = heading;
    trim = angle;
    omega = 0;
    velocity.setScalar(0);
  }
  function step(
    position,
    dt,
    heading,
    pitch,
    forward,
    side,
    lift,
    pace,
    current,
    drift = 0,
    breathScale = 1,
  ) {
    const error = atan2(sin(heading - yaw), cos(heading - yaw));
    const desired = clamp(4.2 * error, -1.46, 1.46);
    omega = lerp(omega, desired, 1 - exp(-11 * dt));
    const prev = yaw;
    yaw += dt * omega;
    const surface = position.y >= 0.02;
    const a = smoothstep(abs(pitch), 0.11, 0.48) * pitch;
    const incline = surface && pitch > -0.2 ? 0 : a;
    const vertical = clamp(lift || sin(incline) * forward, -1, 1);
    const longitudinal = forward * (lift ? 1 : cos(incline));
    const norm = Math.max(1, Math.hypot(longitudinal, side, vertical));
    const f = longitudinal / norm,
      s = side / norm,
      h = vertical / norm;
    const blend = 1 - exp(-dt * 6.5);
    stroke.forward = lerp(stroke.forward, f, blend);
    stroke.side = lerp(stroke.side, s, blend);
    stroke.lift = lerp(stroke.lift, h, blend);
    stroke.turn = lerp(stroke.turn, omega / 1.46, blend);
    stroke.look = lerp(stroke.look, clamp(error, -0.68, 0.68), blend);
    const reverse = Math.max(0, -stroke.forward);
    const effort = Math.min(
      1,
      Math.hypot(stroke.forward, stroke.side, stroke.turn, stroke.lift),
    );
    stroke.phase +=
      dt *
      (1.5 + effort * (3.56 - 1.4 * reverse)) *
      (1 + 0.09 * Math.log2(pace));
    // A reverse fin stroke pulls the heels toward the seat in near-horizontal
    // trim. Raise the chest a little and look past the shoulders when backing.
    const angle = surface
      ? 1.05
      : clamp(
          0.06 + pitch * 0.17 + 0.34 * stroke.lift + 0.18 * reverse,
          -0.62,
          0.74,
        );
    trim = lerp(trim, angle, 1 - exp(-3.9 * dt));
    stroke.tilt = lerp(stroke.tilt, clamp(pitch - trim, -0.52, 0.5), blend);
    const pulse = sin(stroke.phase);
    const push =
      f < 0
        ? 0.46 * (1 + 0.64 * pulse)
        : 0.92 * (1 - 0.23 * cos(2 * stroke.phase));
    const lateral = 0.52 * (1 + 0.36 * pulse);
    const accel =
      1 - exp(-dt * Math.sqrt(pace) * (Math.hypot(f, s) > 0.01 ? 3.65 : 1.98));
    const vx = f * push * pace,
      vz = s * lateral * pace;
    velocity.x = lerp(velocity.x, sin(yaw) * vx + cos(yaw) * vz, accel);
    velocity.z = lerp(velocity.z, -cos(yaw) * vx + sin(yaw) * vz, accel);
    // Lung volume rises during inhalation and falls during the bubble
    // plume. Drag delays the vertical response. The zero-mean force
    // keeps a neutrally trimmed swimmer at the same average depth.
    breathTime += dt;
    const breath = breathTime * ((2 * Math.PI) / 5.7);
    const submerged = smoothstep(-position.y, 0.08, 0.78);
    const buoyancy =
      drift * submerged -
      (vertical ? 0 : 0.154 * cos(breath) * breathScale * submerged);
    const thrust = h * pace * (h < 0 ? 0.85 : 0.805);
    const response = vertical ? 5.4 : 2.55;
    velocity.y = lerp(
      velocity.y,
      thrust + buoyancy * (1 - 0.72 * abs(h)),
      1 - exp(-dt * response * Math.sqrt(pace)),
    );
    const pivot = surface ? 0.12 : 0.54;
    position.x += pivot * (sin(yaw) - sin(prev));
    position.z += pivot * (cos(prev) - cos(yaw));
    position.addScaledVector(velocity, dt).addScaledVector(current, dt);
  }
  return {
    stroke,
    step,
    reset,
    velocity,
    get heading() {
      return yaw;
    },
    get pitch() {
      return trim;
    },
  };
}

// Local Z runs from the hip to the fins. Port and starboard exchange roles
// for opposite turns. A helicopter turn pairs a back kick with a forward sweep.
export function finStroke(motion, sign) {
  const { phase, forward, side, lift, turn } = motion;
  const curl = (1 - cos(phase)) * 0.5,
    sweep = sin(phase);
  const pivot = clamp(abs(turn) * 1.3, 0, 1);
  const crab = abs(side) * (1 - 0.5 * pivot);
  const back = clamp(
    Math.max(0, -forward) * (1 - pivot) + Math.max(0, sign * turn),
    0,
    1,
  );
  const drive = clamp(
    Math.max(0, forward) * (1 - pivot) +
      Math.max(0, -sign * turn) +
      abs(lift) * 0.45,
    0,
    1,
  );
  const flutter = phase + (sign === 1 ? Math.PI : 0);
  const stroke = sin(flutter),
    lag = sin(flutter - 0.79);
  const extend = 0.5 - 0.5 * cos(phase - 0.52);
  const open = back * (0.14 + 0.36 * curl + 0.17 * sweep);
  const leading = sign * side > 0 ? 1 : -1;
  const scull = side * (0.23 * cos(phase - 0.42) + 0.052 * leading);
  const idle = 1 - smoothstep(back, 0, 0.93);
  const hip =
    0.12 +
    0.036 * stroke * idle +
    drive * 0.215 * stroke +
    back * (0.08 + 0.35 * curl) +
    0.12 * crab;
  const knee =
    -0.53 +
    0.083 * lag * idle +
    drive * (0.13 + 0.31 * lag) +
    back * (0.34 - 1.49 * extend) -
    crab * (0.1 + 0.41 * curl);
  const ankle =
    0.36 +
    0.06 * idle * sin(flutter - 1.52) +
    drive * 0.245 * sin(flutter - 1.52) +
    back * (0.38 * curl - 0.5 * sweep) +
    crab * (0.17 + 0.19 * sweep);
  return {
    hip,
    knee,
    ankle,
    spread: sign * (0.096 + open + 0.18 * crab) + scull,
    toe:
      sign * (back * (0.17 + 0.34 * sweep) + 0.065 * drive * lag) +
      side * (0.23 * cos(phase + 0.23) - 0.1),
    roll: sign * back * (0.31 + 0.66 * sweep) + side * (0.71 + 0.39 * sweep),
    flex:
      drive * 0.3 * cos(flutter - 1.33) +
      back * 0.26 * sin(phase - 0.34) +
      crab * 0.13 * sweep,
    sweep: side * 0.22 * sin(phase - 0.59) + sign * 0.12 * back * cos(phase),
  };
}
