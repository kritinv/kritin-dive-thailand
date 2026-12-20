import * as T from "three";
import { diverHair } from "./hair.js";
import { eyeDepth, faceAndMask } from "./face.js";

// Dimensions in metres. The mask sits in front of the eye plane and
// the low-pressure second stage covers the lips. The back of the skull
// blends into the neck independently of the neoprene collar.
const rings = [
  // height, half-width, front, back
  [-0.115, 0.001, -0.073, -0.071],
  [-0.112, 0.022, -0.097, -0.027],
  [-0.105, 0.035, -0.105, 0.007],
  [-0.098, 0.046, -0.106, 0.019],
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
  bindNeck,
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
  const skull = shell(2 * rings.length - 1, 52, (i, a) => {
    const [y, w, front, back] =
      i % 2
        ? rings[(i - 1) / 2].map((x, j) => (x + rings[(i + 1) / 2][j]) * 0.5)
        : rings[i / 2];
    const u = cos(a),
      v = -sin(a);
    const feature = (x, h, rx, ry) =>
      Math.exp(-(((Math.abs(u * w) - x) / rx) ** 2 + ((y - h) / ry) ** 2));
    const cheek = feature(0.043, -0.033, 0.027, 0.024);
    const brow = feature(0.033, 0.023, 0.023, 0.01);
    const muzzle = feature(0, -0.065, 0.028, 0.012);
    const chin = feature(0, -0.097, 0.025, 0.013);
    const curve = v < 0 ? -Math.pow(-v, 0.74) : v;
    const face =
      (back + front + (back - front) * curve) * 0.5 +
      Math.max(0, -v) *
        (-0.009 * cheek - 0.008 * brow - 0.003 * muzzle - 0.004 * chin);
    const orbitalX = (Math.abs(u * w) - 0.032) / 0.015;
    const socket =
      v < 0
        ? (1 - T.MathUtils.smoothstep(Math.abs(orbitalX), 1.05, 2.0)) *
          (1 - T.MathUtils.smoothstep(Math.abs(y - 0.004), 0.007, 0.022))
        : 0;
    return [
      u * w,
      y,
      T.MathUtils.lerp(face, eyeDepth(orbitalX) + 0.0013, socket),
    ];
  });
  add(skull, skin, 4);
  // The nape tapers behind the jaw and disappears into the suit collar.
  const neck = [
    [-0.128, 0.066, -0.032, 0.062],
    [-0.112, 0.06, -0.038, 0.066],
    [-0.101, 0.055, -0.05, 0.071],
    [-0.085, 0.052, -0.05, 0.073],
    [-0.065, 0.054, -0.032, 0.08],
    [-0.045, 0.061, -0.029, 0.09],
    [-0.023, 0.067, -0.025, 0.098],
    [-0.004, 0.069, -0.025, 0.101],
  ];
  bindNeck(
    shell(neck.length, 32, (i, a) => {
      const [y, w, f, b] = neck[i];
      return [w * cos(a), y, (b + f - (b - f) * sin(a)) * 0.5];
    }),
    skin,
    32,
    neck.length,
  );
  const blink = bone(head);
  blink.name = "Upper eyelids";
  faceAndMask({ add, blink, oval, hose, maskFrame, skin, shell, player });
  for (const side of [-1, 1]) {
    oval(skin, 0.077 * side, -0.016, 0.005, 0.012, 0.03, 0.018, 14, 4);
    oval(0x854333, 0.087 * side, -0.014, 0.005, 0.003, 0.019, 0.011, 12, 4);
    oval(skin, 0.078 * side, -0.039, 0.004, 0.008, 0.01, 0.008, 12, 4);
    oval(skin, 0.086 * side, -0.019, -0.004, 0.004, 0.006, 0.004, 10, 4);
    hose(
      skin,
      0.002,
      [0.089 * side, -0.028, 0.008],
      [0.091 * side, -0.012, 0.012],
      [0.088 * side, -0.005, 0.004],
    );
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
          [0.085, 0.021, 0.004],
          [0.081, 0.023 + split * 0.006, 0.054],
          [0.06, 0.024 + split * 0.01, 0.091],
          [0.041, 0.024 + split * 0.011, 0.107],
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

  // A curved neoprene sleeve covers the two strap tails. The padded
  // edges follow the occipital curve across the centre with no join.
  const pad = [
    [-0.003, 0.046, 0.001],
    [0, 0.061, 0.004],
    [0.007, 0.067, 0.005],
    [0.023, 0.066, 0.005],
    [0.04, 0.067, 0.005],
    [0.047, 0.06, 0.004],
    [0.05, 0.046, 0.001],
  ];
  add(
    shell(pad.length, 48, (i, a) => {
      const [y, width, thickness] = pad[i],
        x = width * cos(a);
      return [x, y, 0.123 - 8.55 * x * x - thickness * sin(a)];
    }),
    maskFrame,
  );
  for (const y of [0.004, 0.043]) {
    const path = Array.from({ length: 11 }, (_, i) => {
      const x = (i - 5) * 0.012;
      return [x, y, 0.127 - 9.25 * x * x];
    });
    hose(0x566372, 0.0014, ...path);
  }
  const flowHair = diverHair({ head, bone, add, player, rings, shell });
  return (time, current, speed, turn) => {
    flowHair(time, current, speed, turn);
    // Longer between some blinks, with a quicker close than reopening.
    // Keep the guide on a different beat, including in paused frames.
    const t = (time + (player ? 0 : 2.8)) % 13.7;
    const age = t - (t >= 12.1 ? 12.1 : t >= 6.4 ? 6.4 : 2.35);
    const closed =
      T.MathUtils.smoothstep(age, 0, 0.094) -
      T.MathUtils.smoothstep(age, 0.124, 0.3);
    blink.position.y = -0.00856 * closed;
    blink.position.z = -0.00075 * closed;
  };
}
