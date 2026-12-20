import * as T from "three";

// Dimensions in metres. The mask sits in front of the eye plane and
// the low-pressure second stage covers the lips. The back of the skull
// blends into the neck independently of the neoprene collar.
const rings = [
  // height, half-width, front, back
  [-0.115, 0.018, -0.084, -0.041],
  [-0.111, 0.032, -0.099, -0.015],
  [-0.101, 0.044, -0.107, 0.016],
  [-0.088, 0.055, -0.106, 0.043],
  [-0.07, 0.063, -0.108, 0.065],
  [-0.051, 0.067, -0.105, 0.081],
  [-0.036, 0.073, -0.102, 0.092],
  [-0.018, 0.078, -0.101, 0.101],
  [0, 0.078, -0.098, 0.105],
  [0.019, 0.077, -0.104, 0.109],
  [0.042, 0.079, -0.098, 0.107],
  [0.063, 0.077, -0.089, 0.101],
  [0.082, 0.07, -0.074, 0.088],
  [0.096, 0.059, -0.055, 0.074],
  [0.107, 0.042, -0.037, 0.057],
  [0.114, 0.023, -0.014, 0.034],
  [0.116, 0.001, 0.009, 0.011],
];
const { cos, sin, PI } = Math;
function shell(stations, sides, point) {
  const vertices = [],
    triangles = [];
  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < sides; j++) {
      vertices.push(...point(i, (j * 2 * PI) / sides));
      if (!i) continue;
      const a = i * sides + j,
        b = i * sides + ((j + 1) % sides);
      triangles.push(a - sides, b - sides, a, b - sides, b, a);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setIndex(triangles);
  g.computeVertexNormals();
  return g;
}

export function headModel({
  add,
  bone,
  head,
  oval,
  hose,
  box,
  maskFrame,
  accent,
  player,
}) {
  const skin = player ? 0xb87550 : 0x965c42;
  // Face towards -Z. Flatten the cheekbones next to the mask skirt and
  // taper the lower jaw, with a small chin and a recessed throat.
  const skull = shell(rings.length, 32, (i, a) => {
    const [y, w, front, back] = rings[i],
      u = cos(a),
      v = -sin(a);
    const cheek =
      Math.exp(-((y + 0.027) ** 2) / 0.0006) * Math.max(0, -v) * u * u;
    const curve = v < 0 ? -Math.pow(-v, 0.74) : v;
    return [
      u * w,
      y,
      (back + front + (back - front) * curve) * 0.5 - 0.012 * cheek,
    ];
  });
  add(skull, skin, 4);
  oval(skin, 0, -0.047, 0.052, 0.059, 0.061, 0.065, 18, 4);
  oval(0x8c4538, 0, -0.068, -0.108, 0.027, 0.005, 0.006, 14, 4);
  for (const side of [-1, 1]) {
    oval(skin, 0.077 * side, -0.016, 0.005, 0.012, 0.03, 0.018, 14, 4);
    oval(0x854333, 0.087 * side, -0.014, 0.005, 0.003, 0.019, 0.011, 12, 4);
    hose(
      skin,
      0.003,
      [0.086 * side, -0.034, 0.012],
      [0.09 * side, -0.018, 0.018],
      [0.089 * side, 0.005, 0.012],
      [0.085 * side, 0.008, -0.004],
      [0.087 * side, -0.012, -0.007],
    );
    // Flat split strap sits above the ear. It leaves the jaw, neck and
    // temple exposed, including when the diver looks over a shoulder.
    for (const split of [-1, 1]) {
      const strap = new T.CatmullRomCurve3(
        [
          [0.088, 0.01, -0.106],
          [0.088, 0.015, -0.051],
          [0.082, 0.021, 0.004],
          [0.078, 0.023 + split * 0.013, 0.054],
          [0.055, 0.024 + split * 0.027, 0.094],
          [0, 0.024 + split * 0.027, 0.113],
        ].map(([x, y, z]) => new T.Vector3(side * x, y, z)),
      );
      const band = new T.TubeGeometry(strap, 22, 0.0036, 8, false);
      const v = band.attributes.position;
      for (let i = 0; i < v.count; i++) {
        const center = strap.getPointAt(band.attributes.uv.getX(i));
        v.setY(i, center.y + 2 * (v.getY(i) - center.y));
      }
      band.computeVertexNormals();
      add(band, maskFrame);
    }
    box(accent, side * 0.09, 0.015, -0.069, 0.008, 0.023, 0.028);
    box(0x182330, side * 0.094, 0.015, -0.069, 0.003, 0.014, 0.017);
  }

  // Roots stay bound to the skull. Each bundle has its own tip bone for
  // phase lag, with short side hair held below the upper strap.
  const locks = [];
  const palette = player
    ? [0x201917, 0x332421, 0x422e23, 0x281e19]
    : [0x181419, 0x282024, 0x392924, 0x211b19];
  for (let i = 0; i < 5; i++) {
    const b = bone(head, (i - 2) * 0.028, 0.071, 0.01);
    b.name = "Hair " + i;
    locks.push(b);
  }
  // Swept locks run from an irregular hairline to the nape. An elliptical
  // cross section gives each lock a ridge and a thin, soft trailing end.
  // Close the gaps at the temples below the moving locks. Follow the
  // head sections and drop the hairline lower behind the ears.
  const hairline = shell(13, 48, (i, a) => {
    const fringe =
      0.016 +
      0.044 * Math.max(0, -sin(a)) -
      0.063 * Math.max(0, sin(a)) +
      0.003 * sin(11 * a);
    const y = fringe + ((0.116 - fringe) * i) / 12;
    const j = Math.min(
      rings.length - 1,
      rings.findIndex((row) => row[0] >= y - 1e-6),
    );
    const from = rings[j - 1],
      to = rings[j],
      t = (y - from[0]) / (to[0] - from[0]);
    const at = (k) => from[k] + t * (to[k] - from[k]);
    const v = -sin(a),
      p = v < 0 ? -Math.pow(-v, 0.74) : v;
    const w = at(1) + 0.0025,
      near = at(2) - 0.002,
      far = at(3) + 0.003;
    return [w * cos(a), y + 0.002, (near + far + (far - near) * p) * 0.5];
  });
  add(hairline, palette[0], 5);
  const count = 58;
  for (let i = 0; i < count; i++) {
    const u = (i / (count - 1)) * 2 - 1;
    const side = Math.abs(u),
      arch = Math.sqrt(1 - u * u);
    const n = 13,
      k = 5;
    const length = (player ? 0.047 : 0.034) * (0.7 + 0.3 * sin(i * 31.7));
    const sweep = 0.012 * sin(i * 0.75) + 0.022 * arch;
    const layer = (i % 2) * 0.004;
    const flow = new T.CatmullRomCurve3([
      new T.Vector3(
        0.071 * u,
        0.025 + 0.031 * arch + 0.008 * sin(i * 3.51),
        -0.014 - 0.074 * arch,
      ),
      new T.Vector3(
        0.076 * u + sweep * 0.12,
        0.035 + 0.042 * arch + layer,
        -0.009 - 0.071 * arch,
      ),
      new T.Vector3(
        0.079 * u + sweep * 0.2,
        0.041 + 0.078 * arch + layer,
        0.003 - 0.014 * arch,
      ),
      new T.Vector3(
        0.078 * u + sweep * 0.46,
        0.043 + 0.074 * arch + layer,
        0.052 + 0.012 * arch,
      ),
      new T.Vector3(
        0.067 * u + sweep * 0.7,
        0.037 + 0.057 * arch + layer,
        0.073 + 0.034 * arch,
      ),
      new T.Vector3(
        0.053 * u + sweep,
        0.029 + 0.05 * arch + length * 0.36,
        0.078 + 0.037 * arch + length,
      ),
    ]);
    const frames = flow.computeFrenetFrames(n - 1);
    const center = flow.getSpacedPoints(n - 1);
    const hair = shell(n, k, (j, a) => {
      const t = j / (n - 1),
        radius =
          (0.0045 + 0.0017 * cos(i * 2.2)) *
          (1 - 0.98 * t ** 4) *
          Math.min(1, 0.08 + 12 * t);
      return center[j]
        .clone()
        .addScaledVector(frames.normals[j], radius * cos(a))
        .addScaledVector(frames.binormals[j], radius * 0.76 * sin(a))
        .toArray();
    });
    add(
      hair,
      palette[i % 4],
      5,
      locks[Math.floor((i * locks.length) / count)],
      k,
      n,
    );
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
