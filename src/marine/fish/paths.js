import * as THREE from "three";
import { generator } from "../../environment/terrain.js";
const TAU = 2 * Math.PI;
const { sin, cos, hypot, min, max } = Math;

// Plan each lane once. Probe its full width and look ahead along the closed
// loop to start climbing before the animals reach a steep face of the reef.
export function swimLane(
  bottom,
  x,
  z,
  heading,
  radius,
  depth,
  size,
  spread,
  clearance,
  style = "school",
) {
  // Local coordinates follow the starting tangent, then turn inland.
  // Shoals have a turning bay, grazers make short feeding excursions
  // and fast swimmers have a long return leg well away from entry.
  const paths = {
    pass: [
      [0, 0],
      [0.78, 0],
      [1.68, 0.29],
      [1.87, 1.04],
      [1.13, 1.74],
      [0.17, 1.43],
      [-1.25, 1.7],
      [-1.77, 0.99],
      [-1.55, 0.2],
      [-0.72, 0],
    ],
    forage: [
      [0, 0],
      [0.44, 0],
      [0.84, 0.52],
      [0.42, 0.92],
      [-0.37, 1.26],
      [-0.33, 1.72],
      [0.53, 1.87],
      [0.71, 1.44],
      [-0.73, 0.67],
      [-0.67, 0.2],
      [-0.32, 0],
    ],
    school: [
      [0, 0],
      [0.61, 0],
      [1.2, 0.46],
      [1.03, 1.24],
      [0.31, 1.43],
      [-0.39, 1.92],
      [-1.04, 1.45],
      [-0.89, 0.78],
      [-1.18, 0.35],
      [-0.64, 0],
    ],
  };
  const path = paths[style];
  const rand = generator(
    Math.imul(
      Math.round(x * 181 + z * 157 + heading * 353 + size * 271),
      0x9e3779b1,
    ),
  );
  const c = cos(heading),
    s = sin(heading);
  const stretch = 0.87 + 0.29 * rand(),
    width = 0.83 + 0.24 * rand();
  const points = path.map(([u, v], i) => {
    const across = radius * v * width * (0.91 + 0.18 * rand());
    const forward =
      radius *
      (u * stretch * (0.88 + 0.24 * rand()) + v * (rand() - 0.5) * 0.12);
    return new THREE.Vector3(
      x + forward * c - across * s,
      0,
      z + forward * s + across * c,
    );
  });
  const curve = new THREE.CatmullRomCurve3(points, true);
  curve.arcLengthDivisions = 300;
  const length = curve.getLength();
  const steps = max(96, Math.ceil(length / 0.55));
  const nodes = curve.getSpacedPoints(steps);
  const phase = rand() * TAU;

  const step = TAU / steps;
  const levels = new Float32Array(steps);
  const halfWidth = spread + 0.53 * size;
  const samples = Math.ceil(halfWidth / 0.47);
  for (let i = 0; i < steps; i++) {
    const p = nodes[i],
      a = nodes[(i + steps - 1) % steps],
      b = nodes[i + 1];
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const stride = halfWidth / (samples * max(0.0001, hypot(dx, dz)));
    let highest = -Infinity;
    for (let j = -samples; j <= samples; j++) {
      highest = max(
        highest,
        bottom(p.x + j * stride * dz, p.z - j * stride * dx),
      );
    }
    levels[i] = max(
      -depth +
        min(1.7, 0.137 * radius) *
          (0.66 * sin(i * step) +
            0.34 * (sin(2 * i * step + phase) - sin(phase))),
      highest + clearance,
    );
    if (levels[i] > -clearance) return;
  }

  const rise = (length / steps) * 0.28;
  for (let i = 0; i < steps * 2; i++) {
    const j = i % steps;
    levels[(j + 1) % steps] = max(levels[(j + 1) % steps], levels[j] - rise);
    levels[steps - 1 - j] = max(
      levels[steps - 1 - j],
      levels[(steps - j) % steps] - rise,
    );
  }
  for (let k = 0; k < 5; k++) {
    const old = levels.slice();
    for (let i = 0; i < steps; i++) {
      const average =
        (old[(i + steps - 1) % steps] + old[(i + 1) % steps]) * 0.5;
      levels[i] = max(levels[i], average);
    }
  }
  for (let i = 0; i <= steps; i++) nodes[i].y = levels[i % steps];
  return lookup(nodes, length, spread);
}

// Tight schools follow the contours of reefs or steelwork in 3D. A
// single precomputed table per route gives distance-based speed and
// continuous tangents even on tight bends, with no per-fish allocations.
export function shoalRoute(points, width) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, depth, z]) => new THREE.Vector3(x, -depth, z)),
    true,
  );
  curve.arcLengthDivisions = points.length * 48;
  const length = curve.getLength();
  const n = Math.ceil(length * 7);
  return lookup(curve.getSpacedPoints(n), length, width);
}

function lookup(nodes, length, width) {
  const n = nodes.length - 1;
  const heading = [],
    slope = [];
  for (let i = 0; i <= n; i++) {
    const a = nodes[(i + n - 1) % n],
      b = nodes[(i + 1) % n];
    const dx = b.x - a.x,
      dz = b.z - a.z;
    let direction = Math.atan2(dz, dx);
    if (i) direction += TAU * Math.round((heading[i - 1] - direction) / TAU);
    heading.push(direction);
    slope.push((b.y - a.y) / max(0.0001, hypot(dx, dz)));
  }
  const point = { x: 0, y: 0, z: 0, heading: 0, slope: 0 };
  const sections = Math.ceil(length / max(5.2, width * 4.55));
  return {
    radius: length / TAU,
    width,
    sections,
    span: length / sections,
    sample(angle) {
      // Fractional turns wrap in either direction without two remainders.
      const turn = angle / TAU;
      const frame = (turn - Math.floor(turn)) * n;
      const i = min(n - 1, Math.floor(frame)),
        t = frame - i;
      const a = nodes[i],
        b = nodes[i + 1];
      point.x = a.x + (b.x - a.x) * t;
      point.y = a.y + (b.y - a.y) * t;
      point.z = a.z + (b.z - a.z) * t;
      point.heading = heading[i] + (heading[i + 1] - heading[i]) * t;
      point.slope = slope[i] + (slope[i + 1] - slope[i]) * t;
      return point;
    },
  };
}
