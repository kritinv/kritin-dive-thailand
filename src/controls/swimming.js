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
    upright: 0,
    vent: 0,
    breath: 0,
  };
  let yaw = 0,
    trim = 0,
    trimRate = 0,
    verticalDrive = 0,
    omega = 0,
    breathTime = breathOffset;
  function reset(heading, angle = 0) {
    for (const k in stroke) stroke[k] = 0;
    yaw = heading;
    trim = angle;
    omega = trimRate = verticalDrive = 0;
    stroke.upright = smoothstep(angle, 0.38, 1.04);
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
    const surface = smoothstep(position.y, -0.81, 0.05);
    const a = smoothstep(abs(pitch), 0.11, 0.48) * pitch;
    const incline = pitch > -0.2 ? a * (1 - surface) : a;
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
    // A vertical drop on the inflator is feet-first. Finning forwards
    // while descending instead inclines the whole body along the descent.
    // Keep the transition continuous as a diver moves away from the line.
    const strokePlane = Math.hypot(stroke.forward, 0.61 * stroke.side);
    const feetFirst =
      smoothstep(abs(lift), 0.17, 0.64) *
      (1 - smoothstep(strokePlane, 0.16, 0.61));
    const swimmingAngle = clamp(
      0.055 + pitch * 0.19 + 0.64 * stroke.lift + 0.19 * reverse,
      -0.77,
      0.83,
    );
    const target = lerp(
      lerp(swimmingAngle, 0.92 + 0.12 * abs(stroke.lift), feetFirst),
      1.05,
      surface,
    );
    // Critically damped pitch with a maximum angular rate. A tap cannot
    // instantaneously flip the tank or the camera between the two attitudes.
    const desiredRate = clamp((target - trim) * 3.25, -1.58, 1.58);
    trimRate = lerp(trimRate, desiredRate, 1 - exp(-13 * dt));
    trim += dt * trimRate;
    stroke.upright = smoothstep(trim, 0.38, 1.04);
    stroke.vent = lerp(
      stroke.vent,
      feetFirst * smoothstep(-stroke.lift, 0.08, 0.48),
      blend,
    );
    stroke.tilt = lerp(
      stroke.tilt,
      clamp(pitch - trim, -0.52 - 0.63 * stroke.upright, 0.53),
      blend,
    );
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
    stroke.breath = -cos(breath);
    const submerged = smoothstep(-position.y, 0.08, 0.78);
    const depthInput = smoothstep(abs(vertical), 0, 0.23);
    const buoyancy =
      drift * submerged -
      (1 - depthInput) * 0.154 * cos(breath) * breathScale * submerged;
    // Smooth the start and reversal of a vertical command separately from
    // water drag. The latter still allows a short glide on release.
    verticalDrive = lerp(verticalDrive, h, 1 - exp(-22 * dt));
    const thrust = verticalDrive * pace * (verticalDrive < 0 ? 0.85 : 0.815);
    const response = lerp(2.55, 5.4, depthInput);
    velocity.y = lerp(
      velocity.y,
      thrust + buoyancy * (1 - 0.72 * abs(h)),
      1 - exp(-dt * response * Math.sqrt(pace)),
    );
    const pivot = lerp(0.54, 0.12, surface);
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
  const { phase, forward, side, lift, turn, upright = 0, vent = 0 } = motion;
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
      abs(lift) * (0.45 - 0.37 * vent),
    0,
    1,
  );
  const flutter = phase + (sign === 1 ? Math.PI : 0);
  const stroke = sin(flutter),
    lag = sin(flutter - 0.79);
  const extend = 0.5 - 0.5 * cos(phase - 0.52);
  const open = back * (0.14 + 0.36 * curl + 0.17 * sweep);
  // The outside leg reaches away from the body, then sweeps water
  // inwards on its broad face. Fold the returning blade edge-on. The
  // inside leg retracts first so the fins have room to pass one another.
  const leading = sign * side > 0;
  const pull = phase + (leading ? 0 : 0.72);
  const fold = 0.5 - 0.5 * sin(pull - 0.19);
  const scull = side * (leading ? 0.215 : 0.09) * cos(pull);
  const reach = crab * (leading ? 0.23 : 0.073);
  const idle = 1 - smoothstep(back, 0, 0.93);
  const hip =
    0.12 +
    0.036 * stroke * idle +
    drive * 0.215 * stroke +
    back * (0.08 + 0.35 * curl) +
    crab * (leading ? 0.076 : 0.17) +
    0.059 * upright;
  const knee =
    -0.53 +
    0.083 * lag * idle +
    drive * (0.13 + 0.31 * lag) +
    back * (0.34 - 1.49 * extend) -
    crab * ((leading ? 0.071 : 0.31) + 0.49 * fold) -
    0.098 * upright;
  const ankle =
    0.36 +
    0.06 * idle * sin(flutter - 1.52) +
    drive * 0.245 * sin(flutter - 1.52) +
    back * (0.38 * curl - 0.5 * sweep) +
    crab * (0.22 * fold - 0.09 * sin(pull)) +
    0.16 * upright;
  return {
    hip: clamp(hip, -0.19, 0.78),
    knee: clamp(knee, -1.94, -0.055),
    ankle: clamp(ankle, -0.37, 1.14),
    spread: sign * (0.096 + open + reach) + scull,
    twist: -sign * (0.23 * back * curl + 0.13 * crab * fold),
    toe:
      sign * (back * (0.17 + 0.34 * sweep) + 0.065 * drive * lag) +
      side * (0.181 * cos(pull - 0.22) - 0.071),
    roll: clamp(
      sign * back * (0.31 + 0.66 * sweep) +
        side * (0.67 + 0.5 * sin(pull + 0.19)),
      -1.21,
      1.21,
    ),
    flex:
      drive * 0.3 * cos(flutter - 1.33) +
      back * 0.26 * sin(phase - 0.34) +
      crab * 0.099 * sin(pull - 0.54),
    sweep: side * 0.21 * sin(pull - 0.42) + sign * 0.12 * back * cos(phase),
  };
}
