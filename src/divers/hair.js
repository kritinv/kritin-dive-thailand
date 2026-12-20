import * as T from "three";

const { sin, cos, max, abs } = Math;
const { smoothstep } = T.MathUtils;

// Use the actual skull sections. Front is -Z. Overlap the neck at the
// nape and part just above each ear to leave the mask straps visible.
function hairline(a) {
  const back = -sin(a);
  return (
    0.011 +
    0.054 * smoothstep(-back, 0.19, 0.83) -
    0.073 * smoothstep(back, 0.08, 0.94) +
    0.0017 * sin(11 * a) +
    0.0011 * cos(29 * a)
  );
}
function scalpPoint(rings, a, y, f) {
  const back = -sin(a);
  const j = rings.findIndex((row) => row[0] >= y - 1e-6);
  const from = rings[j - 1],
    to = rings[j];
  const t = (y - from[0]) / (to[0] - from[0]);
  const at = (k) => from[k] + (to[k] - from[k]) * t;
  const curve = back < 0 ? -((-back) ** 0.74) : back;
  // Keep the fine ridges swept towards the nape. Flatter at the
  // temples where the strap compresses the hair against the head.
  const wave = 27 * a + 17 * y + 1.09 * sin(7 * a - 12 * y);
  const tuft = sin(wave) * 0.00076 + 0.00038 * cos(2 * wave);
  const cap = smoothstep(y, 0.085, 0.116);
  const thickness =
    (0.0038 + tuft + cap * 0.004) * smoothstep(f, -0.055, 0.072);
  const extra = 0.011 * smoothstep(-y, 0.023, 0.065) * max(0, back);
  const z = (at(2) + at(3) + (at(3) - at(2)) * curve) * 0.5;
  // Gather the short underlayer over the crown instead of leaving an
  // open ring through which the scalp shows from an elevated camera.
  const close = 1 - 0.999 * smoothstep(f, 0.952, 1);
  return [
    (at(1) + thickness) * close * cos(a),
    y + cap * (0.005 + thickness * close + 0.0078 * (1 - close)),
    0.01 + (z + thickness * curve + extra - 0.01) * close,
  ];
}

// A swept ridge with two thin margins, open against the underlying hair.
// Its transverse frame follows the contour of the head even as the
// direction changes from horizontal at the crown to down at the back.
function ribbon(path, halfWidth, fine, phase, steps = fine ? 9 : 13) {
  const curve = new T.CatmullRomCurve3(path);
  const centers = curve.getPoints(steps - 1);
  const vertices = [],
    indices = [];
  const tangent = new T.Vector3(),
    side = new T.Vector3(),
    out = new T.Vector3();
  const center = new T.Vector3(0, 0.012, 0.008);
  const columns = fine ? 2 : 3;
  for (let i = 0; i < steps; i++) {
    const p = centers[i],
      t = i / (steps - 1);
    tangent
      .subVectors(centers[Math.min(steps - 1, i + 1)], centers[max(0, i - 1)])
      .normalize();
    out.subVectors(p, center);
    side.crossVectors(tangent, out).normalize();
    out.crossVectors(side, tangent).normalize();
    const taper =
      (0.08 + 0.92 * smoothstep(t, 0, 0.19)) *
      (1 - 0.994 * smoothstep(t, 0.32, 1));
    const width = halfWidth * taper * (1 + 0.13 * sin(9 * t + phase));
    const sway = sin(7 * t + phase) * t * Math.min(0.002, halfWidth);
    for (let j = 0; j < columns; j++) {
      const edge = (j * 2) / (columns - 1) - 1;
      const height = width * (0.15 - 0.23 * abs(edge));
      vertices.push(
        ...p
          .clone()
          .addScaledVector(side, sway + width * edge)
          .addScaledVector(out, height)
          .toArray(),
      );
      if (i && j) {
        const k = i * columns + j;
        indices.push(
          k - columns - 1,
          k - columns,
          k - 1,
          k - columns,
          k,
          k - 1,
        );
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

export function diverHair({ head, bone, add, player, rings, shell }) {
  const locks = [];
  for (let i = 0; i < 5; i++) {
    const b = bone(head, (i - 2) * 0.028, 0.081, 0.026);
    b.name = "Hair " + i;
    locks.push(b);
  }
  const scalp = shell(18, 84, (i, a) => {
    const f = 1 - (1 - i / 17) ** 1.36;
    return scalpPoint(rings, a, T.MathUtils.lerp(hairline(a), 0.116, f), f);
  });
  add(scalp, player ? 0x191514 : 0x161317, 5);
  const shades = player
    ? [0x241b18, 0x352722, 0x2e211d, 0x1e1816, 0x422f24]
    : [0x211a19, 0x2c2121, 0x271e1d, 0x1a1516, 0x322523];
  const V = (x, y, z) => new T.Vector3(x, y, z);
  // The mask holds the short undercut against the neck. Let the ends
  // overlap the hairline at unequal lengths between the ears.
  for (let i = 0; i < 44; i++) {
    const phase = i * 2.39996;
    const angle = -Math.PI / 2 + (i - 21.5 + 0.36 * cos(phase)) * 0.044;
    const fringe = hairline(angle);
    const length = 0.003 + 0.0025 * cos(3.7 * phase);
    const path = [];
    for (let j = 0; j < 5; j++) {
      const t = j / 4;
      const y = T.MathUtils.lerp(0.002, fringe - length, t);
      const a = angle + 0.088 * (1 - t) + 0.026 * sin(phase + 2 * t);
      const f = (y - fringe) / (0.116 - fringe);
      const p = new T.Vector3(...scalpPoint(rings, a, y, Math.max(0.045, f)));
      p.z += 0.0016 * sin(Math.PI * t) + 0.0004 * cos(phase);
      path.push(p);
    }
    add(
      ribbon(path, 0.0013 + 0.00056 * sin(phase), true, phase, 5),
      shades[i % 4],
      5,
    );
  }
  // Broad, overlapping clumps curl away from the part. Separate finer
  // strands break the silhouette at different heights along each curl.
  const count = 54;
  for (let i = 0; i < count; i++) {
    const phase = i * 13.19 + (player ? 0 : 1.4);
    const u = 2 * ((i + 0.5 + 0.28 * sin(phase)) / count) - 1;
    const a = u * 1.35;
    const wave = sin(phase * 2.81);
    // Sweep around the crown, keeping both sides equally close to the
    // skull even when the hair is combed heavily to one side.
    const sweep = (player ? 1 : -1) * (0.143 + 0.05 * sin(phase));
    const lift = (player ? 0.0065 : 0.005) * (0.95 + 0.21 * cos(phase * 0.83));
    const tip = 0.008 * wave;
    function strand(turn, width, height, depth, offset) {
      const angle = a + sweep * turn;
      const arch = cos(angle);
      return V(
        width * sin(angle),
        0.026 + (height + lift) * arch,
        offset + depth * arch,
      );
    }
    const path = [
      strand(0, 0.072, 0.031 + tip * 0.2, -0.077, -0.006),
      strand(0.21, 0.08, 0.06, -0.077, -0.002),
      strand(0.64, 0.083, 0.085, -0.044, 0),
      strand(1, 0.084, 0.098, 0, 0.008 + tip * 0.55),
      strand(0.67, 0.082, 0.087, 0.038, 0.017),
      strand(0.12, 0.078, 0.059, 0.062, 0.027),
      strand(-0.21, 0.073, 0.026 + tip, 0.079, 0.028 + 0.003 * wave),
    ];
    const anchor = locks[Math.floor((i * locks.length) / count)];
    const paint =
      shades[Math.floor((0.5 + 0.499 * sin(phase * 4.37)) * shades.length)];
    add(
      ribbon(path, 0.0036 + 0.0009 * wave, false, phase),
      paint,
      5,
      anchor,
      3,
      13,
    );
    if (i % 3 !== 0) {
      const fine = path.map((p, j) => {
        const f = sin((Math.PI * j) / 6);
        return p
          .clone()
          .add(
            V(
              f * 0.004 * cos(phase + j),
              f * (0.0019 + 0.0018 * wave),
              f * 0.003 * sin(j + phase),
            ),
          );
      });
      fine[6].y += 0.006 * sin(phase);
      fine[6].z += 0.002;
      add(
        ribbon(fine, 0.0006, true, phase + 0.8),
        shades[i % 4],
        5,
        anchor,
        2,
        9,
      );
    }
  }
  return (time, current, speed, turn) => {
    const wet = T.MathUtils.smoothstep(-head.parent.parent.position.y, 0, 0.26);
    const flow = Math.min(1, Math.abs(speed) * 0.62 + current.length() * 0.68);
    for (let i = 0; i < locks.length; i++) {
      const wave = time * (2.4 + flow) + i * 0.83;
      locks[i].rotation.set(
        wet *
          (-0.17 + 0.13 * flow + 0.083 * sin(wave) + 0.036 * sin(1.73 * wave)),
        wet * (0.08 * sin(wave * 0.71) + 0.09 * turn + 0.18 * current.x),
        wet * 0.045 * cos(wave),
      );
    }
  };
}
