import * as THREE from "three";
import { swimLane } from "../../fish/paths.js";
const TAU = 2 * Math.PI;
const { min, max, sin, cos, hypot } = Math;
function hullClearance(site, x, z) {
  const dx = x - site.boat[0],
    dz = z - site.boat[1];
  const h = site.boatHeading || 0;
  const margin = max(
    Math.abs(dx * cos(h) + dz * sin(h)) - 3.3,
    Math.abs(dz * cos(h) - dx * sin(h)) - 9.9,
  );
  return THREE.MathUtils.smoothstep(margin, 0, 3.3);
}

// Turtles search the slope, while reef sharks make longer open passes.
// Sample a range of approaches to the shallows and prefer those with
// continuous headroom and a visible first crossing.
export function route(site, floor, { turtle = false, ordinal, size }) {
  // On the two wreck maps, stay off the steel. Search the water beside
  // Chang's bow or the Hin Pee Wee reef beyond Sattakut's forward gun.
  const reef =
    turtle && { 10: [14, 12.8, -39, 80], 11: [-9, 7, -53, 0] }[site.index];
  const [sx, d, sz, heading = site.heading] = reef || site.spawn;
  const h = (heading * TAU) / 360;
  let best;
  for (let j = 0; j < (turtle && site.boat ? 66 : 24); j++) {
    const a = h + sin(j * 2.4) * (0.46 + 0.032 * j);
    const r = turtle ? 1.7 + 0.29 * (j % 4) : 4.3 + 0.68 * (j % 5);
    const dist = (turtle ? 4.1 : 5.4) + (j % 6) + ordinal * 1.7;
    const facing = a + cos(j * 1.93) * 0.93;
    const lane = swimLane(
      floor,
      sx + sin(a) * dist,
      sz - cos(a) * dist,
      facing,
      r,
      turtle ? d + 1.6 : min(d + 0.35, 6.95),
      size,
      0.19,
      turtle ? 0.83 : 1.1,
      turtle ? "forage" : "pass",
    );
    if (!lane) continue;
    let score =
      Math.abs(lane.sample(0).y + d + 0.61) +
      Math.abs(a - h) * 3 +
      (j % 6) * 0.09;
    for (let i = 0; i < 48; i++) {
      const { x, y, z } = lane.sample((TAU * i) / 48);
      score +=
        (turtle ? min(10, y - floor(x, z) - 0.83) : Math.abs(y + d)) / 48;
      if (turtle && site.boat) score += 5 * (1 - hullClearance(site, x, z));
    }
    if (!best || score < best.score) best = { score, lane };
  }
  if (!best) return;
  const { lane } = best;
  // Begin partway through a foraging dive. Stagger the first ascent
  // by site, then space subsequent visits roughly twenty minutes apart.
  const transit = 2.6 * (d + 1.6);
  const first = 18 + ((site.index * 47) % 103);
  const period = 1150 + ((site.index * 53) % 350);
  const breathing = 40 + (site.index % 12);
  return (pose, t, eye, gesture, i) => {
    const cycle = t * (turtle ? 0.31 : 0.93);
    let feeding = turtle ? (0.5 + 0.5 * cos(cycle)) ** 3 : 0;
    const phase =
      (turtle ? 0.32 * t - 0.76 * sin(cycle) : 0.79 * t - 1.91 - ordinal * 2) /
      lane.radius;
    const { x, y: level, z, heading: a, slope: rise } = lane.sample(phase);
    let y = level + (turtle ? 0.124 - 0.138 * feeding : 0);
    let pitch = Math.atan(rise);
    let ceiling = -0.44;
    if (turtle) {
      const elapsed = (t + period - first) % period;
      if (elapsed <= 2 * transit + breathing) {
        const remaining = 2 * transit + breathing - elapsed;
        const u = min(1, elapsed / transit, remaining / transit);
        const lift = u * u * (3 - 2 * u);
        const climb =
          ((elapsed < transit ? 1 : -1) * 6 * u * (1 - u)) / transit;
        // Raise the nostrils for each breath and glide just below the
        // surface in between. The flippers and body keep moving forward.
        const interval = THREE.MathUtils.clamp(
          (elapsed - transit) / breathing,
          0,
          1,
        );
        const dip = Math.sin(4 * Math.PI * interval) ** 2;
        const surface = -0.126 - 0.32 * dip + 0.01 * sin(2.3 * t);
        const speed = 0.32 - 0.76 * 0.31 * cos(cycle);
        pitch =
          (1 - lift) * pitch +
          (0.341 - 0.399 * dip) * lift +
          0.705 * Math.atan2(climb * (surface - y), speed);
        feeding *= 1 - lift;
        y += lift * (surface - y);
        ceiling = surface;
      }
      // A moving boat can interrupt the ascent. Give the hull clearance
      // and ease the turtle back down as it approaches the vessel.
      if (site.boat) {
        const clear = hullClearance(site, x, z);
        ceiling = Math.max(
          floor(x, z) + 0.58,
          -2.42 + (2.42 + ceiling) * clear,
        );
        pitch *= clear;
      }
    }
    const avoid =
      1 -
      THREE.MathUtils.smoothstep(
        hypot(eye.x - x, eye.y - y, eye.z - z),
        0.5,
        2.32,
      );
    pose.position.set(x, min(ceiling, y + 0.44 * avoid), z);
    pose.rotation.set(0.079 * sin(cycle), -a, pitch - 0.39 * feeding, "YZX");
    pose.scale.setScalar(size);
    gesture.setXY(
      i,
      t * (turtle ? 1.82 : 3.98 / size) - 0.55 * feeding,
      feeding,
    );
  };
}

// The mouth of a crevice can be clear while the surrounding colonies
// block every approach. Prefer two open views of the moving neck so the
// eel can turn without disappearing behind a coral head.
function denApproach(site, floor, reef, size) {
  const neck = new THREE.Vector3(),
    lens = new THREE.Vector3(),
    probe = new THREE.Vector3();
  const clearance = new THREE.Vector3();
  const range = max(1.25, size * 1.06);
  return (x, y, z, u, v) => {
    neck.set(x + size * 0.34 * u, y + size * 0.115, z + size * 0.34 * v);
    let open = 0;
    for (const a of [1.19, -1.19, 0.78, -0.78, 0.47, -0.47, 0]) {
      lens.set(
        neck.x + range * (u * cos(a) - v * sin(a)),
        neck.y + 0.48,
        neck.z + range * (v * cos(a) + u * sin(a)),
      );
      if (
        hypot(lens.x, lens.z) > site.radius - 0.55 ||
        site.coastBlocked?.(lens.x, lens.z, 0.5)
      )
        continue;
      lens.y = max(lens.y, floor(lens.x, lens.z) + 1.12);
      if (lens.y > -0.6 || lens.y - neck.y > 2.4) continue;
      const steps = Math.ceil(neck.distanceTo(lens) / 0.16);
      let clear = true;
      for (let j = 0; j <= steps; j++) {
        probe.lerpVectors(lens, neck, j / steps);
        if (reef?.contains(probe) || probe.y < floor(probe.x, probe.z) + 0.06) {
          clear = false;
          break;
        }
        if (reef?.landmarkContact) {
          // Leave room for a diver at the lens. The rest of the sight
          // line may pass beneath a shelf on its way to the neck.
          reef.landmarkContact(clearance.copy(probe));
          if (clearance.distanceToSquared(probe) > (j ? 0.18 : 0.001) ** 2) {
            clear = false;
            break;
          }
        }
      }
      if (!clear || floor.stoneBlocks?.(neck, lens)) continue;
      open++;
      if (open === 2) break;
    }
    return open;
  };
}

// Pick ledges by sampling across the slope. Morays sit just inside a
// rock face and face downhill. Lionfish hover outside the crevice.
export function ledge(
  site,
  floor,
  anchor,
  { eel = false, ordinal, size, reef, dens },
) {
  const [ax, d, az] = anchor;
  const views = eel && denApproach(site, floor, reef, size);
  let best;
  for (let k = 0; k < 416; k++) {
    // Extend the search from 11 to 16 m only if the nearest viable
    // shelter is hidden, as can happen beside a freestanding pinnacle.
    if (k === 196 && (!eel || !best || best.open)) break;
    const a = k * 2.4 + ordinal,
      r = 0.8 + Math.sqrt(k) * 0.73;
    const x = ax + r * cos(a),
      z = az + r * sin(a);
    if (site.index === 40 && x > -8 && x < 20 && Math.abs(z) < 38) continue;
    if (site.index === 41 && hypot(x - 17, z - 12) < 8) continue;
    if (site.index === 42 && Math.abs(x) < 13 && Math.abs(z) < 13) continue;
    if (
      site.index === 43 &&
      (hypot(x - 21, z - 3) < 4 || hypot(x - 31, z - 14) < 4)
    )
      continue;
    if (site.index === 44 && Math.abs(Math.abs(x) - 15) < 4 && Math.abs(z) < 18)
      continue;
    if (site.index === 3 && Math.abs(x) < 36 && Math.abs(z) < 31) continue;
    if (site.index === 7 && hypot(x + 16, z + 6) < 8) continue;
    if (site.index === 6 && (hypot(x + 21, z) < 8 || hypot(x - 16, z + 29) < 8))
      continue;
    const y = floor(x, z);
    if (y > -2 || y < -36 || (floor.rock && !floor.rock(x, z))) continue;
    const dx = floor(x - 0.32, z) - floor(x + 0.32, z);
    const dz = floor(x, z - 0.32) - floor(x, z + 0.32);
    const slope = hypot(dx, dz);
    if (eel && slope < 0.24) continue;
    let score = r + 0.57 * Math.abs(y + d) - min(1.2, slope) * 1.3;
    let open = 0;
    if (best && score >= best.score) continue;
    if (eel) {
      // Prefer rock backed by a deep crack, with water over the lip.
      // Check the forward and sideways extent of a fully emerged head.
      if (dens.some((d) => hypot(x - d.x, z - d.z) < 1.7 * size)) continue;
      const u = dx / slope,
        v = dz / slope;
      if (floor(x - size * 0.27 * u, z - size * 0.27 * v) < y + size * 0.096)
        score += 6;
      for (const [out, across] of [
        [0.21, 0],
        [0.48, 0],
        [0.68, 0.14],
        [0.68, -0.14],
      ]) {
        const px = x + size * (out * u - across * v),
          pz = z + size * (out * v + across * u);
        const py = y + size * (0.036 + 0.09 * out);
        const probe = { x: px, y: py, z: pz };
        if (
          floor(px, pz) > py - 0.06 * size ||
          reef?.contains(probe) ||
          floor.stoneBlocks?.(probe)
        )
          score += 5;
      }
      if (best && score >= best.score) continue;
      open = views(x, y, z, u, v);
      score += open === 0 ? 10 : open === 1 ? 2 : 0;
    }
    if (!best || score < best.score)
      best = { x, y, z, angle: Math.atan2(dz, dx), score, open };
  }
  if (!best) return;
  const { x, y, z, angle } = best;
  if (eel) {
    dens.push({ ...best, size });
    // The body slides past the rock lip. Pivot at the shelter rather
    // than turning about the midpoint of the partly hidden animal.
    let last,
      withdrawn = 0;
    return (pose, t, eye, gesture, i, night = false) => {
      const phase = t * (0.88 + 0.043 * ordinal) + ordinal * 15.1;
      const headroom = hypot(
        eye.x - x - 0.45 * size * cos(angle),
        eye.y - y - 0.12 * size,
        eye.z - z - 0.45 * size * sin(angle),
      );
      const target = 1 - THREE.MathUtils.smoothstep(headroom, 0.22, 1.09);
      const elapsed = last === undefined || t < last ? 1 : min(t - last, 1);
      last = t;
      withdrawn +=
        (target - withdrawn) *
        (1 - Math.exp(-elapsed * (target > withdrawn ? 6.1 : 1.38)));
      // Long glances out of the den alternate with short, cautious rests.
      const inspect = THREE.MathUtils.smoothstep(
        0.64 * sin(phase * 0.51) + 0.36 * cos(phase * 0.84 + 1.13),
        -0.58,
        0.59,
      );
      // After dark the eel scans along the lip. Keep the tail anchored
      // in the same shelter and let an approaching diver interrupt it.
      const search = night
        ? (0.5 + 0.5 * sin(phase * 0.64 + cos(phase * 0.27))) * (1 - withdrawn)
        : 0;
      const distance =
        size *
        (-0.013 +
          0.235 * inspect -
          0.189 * withdrawn +
          search * (0.28 - 0.108 * inspect));
      const bearing =
        angle +
        0.17 * sin(phase * 0.71) +
        0.087 * cos(phase * 0.46) +
        search * 0.19 * sin(phase * 1.26);
      const tilt =
        0.109 + 0.092 * cos(phase * 0.82) + 0.067 * inspect - 0.037 * withdrawn;
      pose.position.set(
        x + distance * cos(bearing) * cos(tilt),
        y + size * 0.048 + distance * sin(tilt),
        z + distance * sin(bearing) * cos(tilt),
      );
      pose.rotation.set(0.057 * sin(phase * 0.49), -bearing, tilt, "YZX");
      pose.scale.setScalar(size);
      gesture.setXY(
        i,
        phase * 2.63 + 0.18 * cos(phase * 0.71),
        distance / size,
      );
    };
  }
  return (pose, t, eye, gesture, i) => {
    const phase = t + ordinal * 15.1;
    const distance = 0.287 + 0.076 * sin(phase);
    pose.position.set(
      x + distance * cos(angle),
      y + 0.773 + 0.071 * sin(phase * 1.7),
      z + distance * sin(angle),
    );
    pose.rotation.set(
      0.037 * sin(phase),
      -angle + 1.16 + 0.69 * cos(phase * 0.46),
      -0.238 + 0.156 * sin(phase * 1.38),
      "YZX",
    );
    pose.scale.setScalar(size);
    gesture.setXY(i, phase * 1.8, 0);
  };
}
