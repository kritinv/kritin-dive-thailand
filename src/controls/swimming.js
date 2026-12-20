import * as T from "three";
const { sin, cos, atan2, exp, abs } = Math;
const { clamp, lerp, smoothstep } = T.MathUtils;

// Shift uses the original fast-travel scale, including the 8× setting.
// The scooter's deployment animation runs on the ordinary dive clock.
export function swimPace(multiplier, fast) {
  return fast ? Math.max(10, multiplier * 2) : multiplier;
}

const tau = 2 * Math.PI;
const catchAt = 0.093,
  releaseAt = 0.363,
  readyPhase = (catchAt - 0.012) * tau;
// The blades move water only on the inward sweep. The area under this
// pulse sets the impulse per kick, independently of the update rate.
export function frogPower(phase) {
  const t = (phase / tau) % 1;
  if (t <= catchAt || t >= releaseAt) return 0;
  return sin((Math.PI * (t - catchAt)) / (releaseAt - catchAt)) ** 2;
}

// Resolve velocity through the water into surge and sway. A returning fin
// slices edge-on, so the diver coasts under drag until the next catch.
// Broadside braking is faster than releasing the controls and drifting.
function propel(speed, target, power, drag, dt) {
  const decay = exp(-drag * dt);
  // A loaded blade has more purchase when the swimmer is starting
  // from rest. Once moving it slips through the wake of the last kick.
  const grip =
    1 + 1.5 * (1 - smoothstep(abs(speed), 0, abs(target) * 0.98 + 0.001));
  speed = speed * decay + target * power * grip * (1 - decay);
  const brake = speed * target < 0;
  const limit = brake ? 0 : 1.56 * abs(target);
  const excess = Math.max(0, abs(speed) - limit);
  return (
    speed - Math.sign(speed) * excess * (1 - exp(-(brake ? 3.4 : 0.77) * dt))
  );
}

// The camera looks independently. The diver pivots at the waist, rates are
// bounded and damped, and each fin stroke accelerates water over part of its cycle.
export function createSwimmer(breathOffset = 0) {
  const velocity = new T.Vector3();
  const stroke = {
    forward: 0,
    side: 0,
    lift: 0,
    turn: 0,
    bank: 0,
    glide: 0,
    phase: readyPhase,
    look: 0,
    tilt: 0,
    upright: 0,
    vent: 0,
    breath: 0,
    scooter: 0,
    throttle: 0,
  };
  let yaw = 0,
    trim = 0,
    trimRate = 0,
    previousDrive = 0,
    verticalDrive = 0,
    omega = 0,
    breathTime = breathOffset;
  function reset(heading, angle = 0) {
    for (const k in stroke) stroke[k] = 0;
    stroke.phase = readyPhase;
    yaw = heading;
    trim = angle;
    omega = trimRate = verticalDrive = previousDrive = 0;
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
    powered = false,
  ) {
    // The scooter has its own throttle. Extending the arm takes time,
    // and releasing the trigger leaves the diver's momentum intact.
    if (powered || stroke.scooter) {
      stroke.scooter = lerp(
        stroke.scooter,
        powered ? 1 : 0,
        1 - exp(-dt * (powered ? 4.6 : 5.5)),
      );
      if (!powered && stroke.scooter < 0.001) stroke.scooter = 0;
    }
    const fins = 1 - stroke.scooter;
    // The motor catches before the handles finish swinging into view.
    // Shift alone cruises. A dedicated strafe or lift stays on that axis.
    const motor = powered ? smoothstep(stroke.scooter, 0, 0.46) : 0;
    const throttle = powered
      ? (0.84 + 0.16 * clamp(forward, 0, 1)) * clamp(1 + forward, 0, 1)
      : 0;
    stroke.throttle = throttle;
    const drive = powered
      ? !forward && (side || lift)
        ? 0
        : throttle
      : forward;
    const error = atan2(sin(heading - yaw), cos(heading - yaw));
    const desired = clamp(4.2 * error, -1.46, 1.46);
    omega = lerp(omega, desired, 1 - exp(-11 * dt));
    const prev = yaw;
    yaw += dt * omega;
    const surface = smoothstep(position.y, -0.81, 0.05);
    const a = smoothstep(abs(pitch), 0.11, 0.48) * pitch;
    const incline = pitch > -0.2 ? a * (1 - surface) : a;
    const vertical = clamp(lift || sin(incline) * drive, -1, 1);
    const longitudinal = drive * (lift ? 1 : cos(incline));
    const norm = Math.max(1, Math.hypot(longitudinal, side, vertical));
    const f = powered ? 0 : (longitudinal / norm) * fins,
      s = (side / norm) * fins,
      h = (vertical / norm) * (powered && !lift ? motor : 1);
    const blend = 1 - exp(-dt * 6.5);
    const oldForward = stroke.forward;
    stroke.forward = lerp(stroke.forward, f, blend);
    stroke.side = lerp(stroke.side, s, blend);
    stroke.lift = lerp(stroke.lift, h, blend);
    stroke.turn = lerp(stroke.turn, (omega / 1.46) * fins, blend);
    stroke.look = lerp(stroke.look, clamp(error, -0.68, 0.68), blend);
    const reverse = Math.max(0, -stroke.forward);
    const effort = Math.min(
      1,
      Math.hypot(stroke.forward, stroke.side, stroke.turn, stroke.lift),
    );
    const steering = Math.min(1, abs(stroke.side) + abs(stroke.turn));
    const tempo = 1 + 0.15 * Math.log2(pace);
    // About 2.4 seconds per full frog kick. Park at the bent-knee
    // starting position when hovering so every launch has a catch.
    const drifting =
      abs(stroke.lift) > 0.1 && steering < 0.02 && abs(stroke.forward) < 0.02;
    // Reload the blades while the legs pass through neutral. Reversing
    // during a glide should not leave the diver waiting for a whole cycle.
    const reversing = oldForward * stroke.forward < 0;
    const restarting = !previousDrive && abs(oldForward) < 0.26;
    previousDrive = f;
    if (abs(f) > 0.6 && steering < 0.16 && (reversing || restarting))
      stroke.phase = readyPhase;
    if (effort < 0.005 || drifting) stroke.phase = readyPhase;
    else stroke.phase += dt * (2.26 + 0.39 * effort + 0.71 * steering) * tempo;
    // A vertical drop on the inflator is feet-first. Finning forwards
    // while descending instead inclines the whole body along the descent.
    // Keep the transition continuous as a diver moves away from the line.
    const strokePlane = Math.hypot(stroke.forward, 0.61 * stroke.side);
    const feetFirst =
      fins *
      smoothstep(abs(lift), 0.17, 0.64) *
      (1 - smoothstep(strokePlane, 0.16, 0.61));
    const swimmingAngle = clamp(
      0.012 + pitch * 0.055 + 0.64 * stroke.lift + 0.19 * reverse,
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
    // Shed excess speed as soon as Shift is released, even while the
    // scooter is still folding away. Normal fin drag handles the glide.
    const speed = Math.hypot(velocity.x, velocity.z);
    if (!powered && speed > 1.8 * pace) {
      const drag = (1 - (1.8 * pace) / speed) * (1 - exp(-dt * 9));
      velocity.x *= 1 - drag;
      velocity.z *= 1 - drag;
    }
    const along = sin(yaw) * velocity.x - cos(yaw) * velocity.z;
    const across = cos(yaw) * velocity.x + sin(yaw) * velocity.z;
    // Keep the legs trailing after the last push. Current moves the whole
    // diver, so only forward speed through the water can extend this glide.
    // The tank rolls into a moving turn later than the head does. Pivoting
    // on the spot barely rolls it, and backing up reverses the load.
    const glide = smoothstep(along, 0.12, 0.56);
    stroke.glide = lerp(stroke.glide, glide, 1 - exp(-dt * 7.5));
    const bank = (omega / 1.46) * clamp(along, -1, 1);
    stroke.bank = lerp(stroke.bank, bank, 1 - exp(-dt * 4.4));
    let surge, sway;
    if (powered) {
      // Steer a little ahead of the shoulders. A sharp look back cannot
      // turn the thrust through 180 degrees in one frame. S brakes the tow.
      const aim = clamp(error, -0.26, 0.26);
      const pull = (0.92 * pace * motor * longitudinal) / norm;
      const lateral = (0.52 * pace * motor * side) / norm;
      const response = 1 - exp(-dt * 10);
      surge = lerp(along, pull * cos(aim), response);
      sway = lerp(across, pull * sin(aim) + lateral, response);
    } else {
      const power = (frogPower(stroke.phase) * 2) / (releaseAt - catchAt);
      // Small station-keeping corrections use shorter ankle strokes. A
      // helicopter turn keeps one blade working while the other recovers.
      const full = smoothstep(abs(f), 0.12, 0.62) * (1 - 0.68 * steering);
      surge = propel(
        along,
        f * pace * (f < 0 ? 0.46 : 0.92),
        lerp(1, power, full * full),
        lerp(1.46, 0.39, full) * tempo,
        dt,
      );
      sway = propel(
        across,
        s * pace * 0.52,
        1 + 0.79 * sin(stroke.phase),
        1.88 * tempo,
        dt,
      );
    }
    // Limit the resultant acceleration when loading both the side and
    // forward faces during a turn or a sudden reversal.
    const dx = sin(yaw) * surge + cos(yaw) * sway - velocity.x;
    const dz = -cos(yaw) * surge + sin(yaw) * sway - velocity.z;
    const acceleration = 3.25 * pace * tempo;
    const scale = Math.min(
      1,
      (dt * acceleration) / Math.max(1e-8, Math.hypot(dx, dz)),
    );
    velocity.x += dx * scale;
    velocity.z += dz * scale;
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
  const {
    phase,
    forward,
    side,
    lift,
    turn,
    upright = 0,
    vent = 0,
    glide = 0,
  } = motion;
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
      // A buoyancy-only ascent or descent has no fin catch. Blend the
      // extra thrust out before the stroke parks for a vertical change.
      abs(lift) * (0.45 - 0.37 * vent) * smoothstep(abs(forward), 0.025, 0.5),
    0,
    1,
  );
  // Start the cycle as the ankles flare, with the heels already lifted.
  // Knee extension overlaps the loaded sweep. The flexible rail lags,
  // then unloads as the feet come together for the glide.
  const cycle = (phase / tau + 0.3) % 1;
  const window = (a, b, c, d) =>
    smoothstep(cycle, a, b) - smoothstep(cycle, c, d);
  const tuck = window(0, 0.247, 0.405, 0.655);
  const fan = window(0.212, 0.39, 0.419, 0.646);
  const cup = window(0.324, 0.463, 0.555, 0.677);
  const flex = window(0.415, 0.546, 0.573, 0.699);
  // The blade briefly springs past neutral as pressure falls away. On
  // recovery, feet turn edge-on to the water before the heels rise.
  const rebound = window(0.634, 0.691, 0.699, 0.734);
  const feather = window(0, 0.094, 0.144, 0.249);
  // Back kick loads with the heels near each other, then draws both
  // blades out and forward. Recover slowly with the tips pointing aft.
  const draw = window(0.39, 0.653, 0.81, 1);
  const flare = window(0.362, 0.583, 0.665, 0.908);
  const brake = window(0.291, 0.414, 0.601, 0.76);
  // The outside leg reaches away from the body, then sweeps water
  // inwards on its broad face. Fold the returning blade edge-on. The
  // inside leg retracts first so the fins have room to pass one another.
  const leading = sign * side > 0;
  const pull = phase + (leading ? 0 : 0.72);
  const fold = 0.5 - 0.5 * sin(pull - 0.19);
  const scull = side * (leading ? 0.215 : 0.09) * cos(pull);
  const reach = crab * (leading ? 0.23 : 0.073);
  const load = Math.max(1, drive + back + crab);
  const forwardWeight = drive / load,
    reverseWeight = back / load,
    lateralWeight = crab / load;
  const idle = 1 - forwardWeight - reverseWeight - lateralWeight;
  // Hips stay in line with the torso. Limit knee splay, turn the
  // lower leg about the thigh and level the fin as the heel rises.
  const hip =
    0.007 +
    0.14 * upright +
    forwardWeight * (0.072 * tuck - 0.04 * flex) +
    0.046 * reverseWeight +
    0.044 * lateralWeight;
  const knee =
    idle * lerp(-1.29 + 0.886 * glide, -0.61, upright) +
    forwardWeight * (-0.389 - 1.184 * tuck) +
    reverseWeight * (-0.401 - 1.19 * draw) +
    lateralWeight * ((leading ? -0.57 : -0.84) - 0.5 * fold);
  const ankle =
    -hip -
    knee -
    0.058 +
    forwardWeight *
      (0.084 * cup - 0.047 * tuck - 0.154 * fan + 0.29 * feather) +
    reverseWeight * (0.31 * (1 - draw) - 0.09 * brake) +
    lateralWeight * (0.11 * cos(pull) - 0.08);
  // A boot cannot point in a straight line with the shin. Ease into
  // the end of ankle travel as the knee opens, leaving the fin tip
  // just below the heel through the glide.
  const extension = clamp(ankle - 0.435, 0, 0.28);
  const boot = ankle > 0.715 ? ankle : 0.575 + (extension * extension) / 0.56;
  return {
    hip: clamp(hip, -0.19, 0.78),
    knee: clamp(knee, -1.94, -0.055),
    ankle: Math.min(boot, 1.55),
    spread:
      sign *
        (0.046 +
          back * (0.015 + 0.108 * draw) +
          reach +
          drive * (0.139 * fan - 0.008)) +
      scull,
    twist:
      -sign * (0.214 * back * flare + 0.13 * crab * fold + drive * 0.2 * fan),
    toe:
      sign * (back * (0.02 + 0.65 * flare) + drive * (0.728 * fan - 0.019)) +
      side * (0.181 * cos(pull - 0.22) - 0.071),
    roll: clamp(
      sign *
        (back * (0.35 - 1.13 * brake) +
          drive * (1.02 * cup + 0.13 * (1 - tuck))) +
        side * (0.67 + 0.5 * sin(pull + 0.19)),
      -1.21,
      1.21,
    ),
    flex:
      drive * (0.142 * flex + 0.025 * tuck - 0.063 * rebound) -
      back * 0.112 * brake +
      crab * 0.099 * sin(pull - 0.54),
    sweep:
      side * 0.21 * sin(pull - 0.42) +
      sign * (-0.13 * back * brake + 0.143 * drive * flex),
  };
}
