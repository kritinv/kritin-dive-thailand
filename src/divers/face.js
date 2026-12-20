import * as T from "three";

// A low-volume twin lens mask. Keep the aperture clear and put reflections
// on the inside bevel, so the whole rig can keep one opaque, skinned draw.
const outline = [
  [0.008, 0.023],
  [0.015, 0.034],
  [0.042, 0.039],
  [0.07, 0.036],
  [0.081, 0.028],
  [0.083, 0.007],
  [0.077, -0.011],
  [0.051, -0.024],
  [0.032, -0.027],
  [0.022, -0.019],
  [0.01, 0.004],
];
const pocket = [
  [-0.048, 0.004, -0.115, -0.103],
  [-0.044, 0.016, -0.137, -0.09],
  [-0.039, 0.02, -0.147, -0.087],
  [-0.031, 0.02, -0.151, -0.087],
  [-0.02, 0.017, -0.145, -0.087],
  [-0.004, 0.013, -0.139, -0.087],
  [0.015, 0.008, -0.134, -0.089],
  [0.029, 0.009, -0.132, -0.089],
  [0.035, 0.004, -0.122, -0.094],
];

// Borrow the same curved orbit for the eyelids and the skin immediately
// behind them. A separate flat eye would float in front of the cheek in profile.
export function eyeDepth(u) {
  return -0.098 + 0.006 * u + 0.003 * u * u;
}

// Move the lid over the eye instead of scaling the iris. The corners
// and the upper crease stay attached to the socket as the lash descends.
function upperLid(add, blink, side, eye, tint, lash) {
  const vertices = [],
    weights = [],
    triangles = [];
  const rows = lash
    ? [
        [0.00375, 1, 0.0032],
        [0.00475, 1, 0.00315],
      ]
    : [
        [0.004, 1, 0.003],
        [0.0055, 0.84, 0.00315],
        [0.0073, 0.38, 0.0022],
        [0.0086, 0, 0.00045],
      ];
  const width = 21;
  for (const [j, [height, weight, rise]] of rows.entries()) {
    for (let i = 0; i < width; i++) {
      const u = (2 * i) / (width - 1) - 1;
      const arc = Math.pow(Math.max(0, 1 - u * u), 0.7);
      const [x, y, z] = eye(u, height);
      vertices.push(x, y, z - 0.00024 - rise * arc);
      weights.push(weight * arc);
      if (i && j) {
        const corner = j * width + i;
        triangles.push(
          corner - width - 1,
          corner - 1,
          corner - width,
          corner - width,
          corner - 1,
          corner,
        );
      }
    }
  }
  const patch = new T.BufferGeometry();
  patch.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  patch.setAttribute("blinkWeight", new T.Float32BufferAttribute(weights, 1));
  patch.setIndex(side === 1 ? triangles : triangles.reverse());
  patch.computeVertexNormals();
  add(patch, tint, 4, blink);
}

export function faceAndMask({
  add,
  blink,
  oval,
  hose,
  maskFrame,
  skin,
  shell,
  player,
}) {
  const lid = player ? 0x985638 : 0x804531;
  for (const side of [-1, 1]) {
    // Wrap the sclera and lid edges round the orbit. The iris is set
    // into the exposed almond and the lash line covers its upper edge.
    const eye = (u, v) => [
      side * (0.032 + 0.015 * u),
      0.004 + 0.001 * u + v * Math.pow(Math.max(0, 1 - u * u), 0.7),
      eyeDepth(u),
    ];
    const arc = (height) =>
      Array.from({ length: 9 }, (_, i) => eye((i - 4) / 4, height));
    const rows = [arc(-0.004), arc(0), arc(0.0052)];
    const sclera = new T.BufferGeometry(),
      triangles = [];
    sclera.setAttribute(
      "position",
      new T.Float32BufferAttribute(rows.flat(2), 3),
    );
    for (let i = 0; i < 18; i++) {
      if (i % 9 === 8) continue;
      triangles.push(i, i + 9, i + 1, i + 1, i + 9, i + 10);
    }
    sclera.setIndex(side === 1 ? triangles : triangles.reverse());
    sclera.computeVertexNormals();
    add(sclera, 0xd3c4ac, 4);
    for (const [radius, color, depth] of [
      [0.00475, 0x241a16, 0],
      [0.00395, 0x614127, 0.00028],
      [0.0025, 0x100f10, 0.00056],
    ]) {
      add(
        new T.SphereGeometry(1, 14, 8)
          .scale(radius, radius, 0.0008)
          .rotateY(-0.38 * side)
          .translate(side * 0.032, 0.004, eyeDepth(0) - depth),
        color,
        4,
      );
    }
    oval(
      0xeeeada,
      side * 0.032 + 0.001,
      0.0054,
      eyeDepth(0) - 0.00145,
      0.00072,
      0.00072,
      0.00072,
      7,
      3,
    );
    hose(lid, 0.0015, ...rows[0]);
    upperLid(add, blink, side, eye, skin, false);
    upperLid(add, blink, side, eye, 0x301e17, true);
    hose(
      0x31231d,
      0.0026,
      [side * 0.013, 0.02, -0.105],
      [side * 0.031, 0.023, -0.103],
      [side * 0.045, 0.024, -0.096],
      [side * 0.056, 0.02, -0.085],
    );
    hose(
      0x443029,
      0.0014,
      [side * 0.017, 0.023, -0.105],
      [side * 0.04, 0.025, -0.099],
      [side * 0.056, 0.02, -0.085],
      [side * 0.064, 0.013, -0.072],
    );

    const profile = new T.CatmullRomCurve3(
      outline.map(
        ([x, y]) =>
          new T.Vector3(side * x, y, -0.132 + 0.016 * (x / 0.083) ** 2),
      ),
      true,
    );
    const points = profile.getSpacedPoints(36).slice(0, -1);
    // Seal, flared skirt, raised retaining ring and narrow glass edge.
    // The profile runs clockwise viewed from +Z on the right side.
    const gasket = shell(4, 36, (i, a) => {
      const j = Math.round((a * 36) / (2 * Math.PI));
      const { x, y, z } = points[side === 1 ? j : (36 - j) % 36];
      const scale = [1.1, 1.12, 1.08, 1.02][i];
      const back = -0.09 + 0.052 * (x / 0.083) ** 2;
      return [
        side * 0.044 + (x - side * 0.044) * scale,
        y * scale,
        T.MathUtils.lerp(back, z, [0, 0.18, 0.82, 1][i]),
      ];
    });
    add(gasket, 0x15212b);
    // Inner wall faces into the mask. At oblique angles it prevents a
    // view straight through the far side of the silicone skirt.
    const lining = shell(2, 36, (i, a) => {
      const j = Math.round((a * 36) / (2 * Math.PI));
      const { x, y, z } = points[side === -1 ? j : (36 - j) % 36];
      const back = -0.09 + 0.052 * (x / 0.083) ** 2;
      // Bring the rear lip around the temples, inside the skull profile.
      // Otherwise daylight leaks through at the outside corners.
      const scale = i ? 0.92 : 0.66;
      return [
        side * 0.044 + (x - side * 0.044) * scale,
        y * 0.89,
        i ? z : back,
      ];
    });
    add(lining, 0x0b141b);
    add(new T.TubeGeometry(profile, 36, 0.0052, 8, true), maskFrame);
    const bevel = new T.CatmullRomCurve3(
      points.map(
        ({ x, y, z }) =>
          new T.Vector3(0.88 * x + side * 0.005, 0.85 * y, z - 0.001),
      ),
      true,
    );
    add(new T.TubeGeometry(bevel, 36, 0.00165, 6, true), 0x1c6077, 3);
    const glint = points
      .slice(1, 7)
      .map(({ x, y, z }) => [0.88 * x + side * 0.005, 0.85 * y, z - 0.0026]);
    hose(0x9dcbd3, 0.00065, ...glint);
    oval(0x1a262f, side * 0.084, 0.011, -0.111, 0.007, 0.013, 0.014);
  }
  add(
    shell(pocket.length, 24, (i, a) => {
      const [y, w, f, b] = pocket[i];
      return [w * Math.cos(a), y, (f + b - (b - f) * Math.sin(a)) * 0.5];
    }),
    0x18232b,
  );
  hose(
    maskFrame,
    0.004,
    [-0.017, 0.033, -0.131],
    [0, 0.03, -0.131],
    [0.017, 0.033, -0.131],
  );
  hose(
    0x884734,
    0.003,
    [-0.022, -0.066, -0.104],
    [-0.007, -0.063, -0.11],
    [0, -0.064, -0.111],
    [0.007, -0.063, -0.11],
    [0.022, -0.066, -0.104],
  );
  oval(0x522b25, 0, -0.067, -0.11, 0.02, 0.003, 0.003, 12, 4);
  oval(0xaa604e, 0, -0.071, -0.109, 0.018, 0.004, 0.004, 12, 4);
}
