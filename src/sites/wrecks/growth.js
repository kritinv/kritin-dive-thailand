import * as T from "three";
const V = (...p) => new T.Vector3(...p);
const { sin, cos, PI } = Math;
const sides = [-1, 1];

// Rendering budgets, not organism surveys. Prefer the exposed deck edges
// and gunwales, leaving some shell growth in the sheltered interior.
const habitats = {
  9: {
    crust: 3550,
    tubeCount: 1630,
    branches: 410,
    colors: [0xfcefdc, 0xcea0ce, 0xcb7386, 0xefd7e4],
    surface: -21.8,
    base: -30.9,
    beam: 9.8,
    size: 1.35,
  },
  10: {
    crust: 3500,
    tubeCount: 1750,
    branches: 294,
    colors: [0xf0ddd3, 0xdfa866, 0xd39d84, 0xc89f78],
    surface: -23.5,
    base: -30.6,
    beam: 5.85,
    size: 1.13,
  },
  11: {
    crust: 2700,
    tubeCount: 1410,
    branches: 255,
    colors: [0xcca06a, 0xc07955, 0x93553c, 0xd6ba8d],
    surface: -24.4,
    base: -30.2,
    beam: 2.91,
    size: 0.91,
  },
  40: {
    crust: 3840,
    tubeCount: 2350,
    branches: 597,
    colors: [0xe4c7a0, 0xf9e2bb, 0xf2b288, 0xbf837e, 0xd7935c, 0xeae4d8],
    surface: -27 + 5.42 + 1,
    base: -27 + 0.05,
    beam: 1.73,
    size: 1,
  },
};

// Sample the actual bent steel triangles. The fine growth stays attached
// to the interrupted railings, rods and inward-facing web frames as well
// as the broad horizontal plating. It has no effect on collision.
export function hullColonies(scene, geometry, random, site) {
  const {
    crust,
    tubeCount,
    branches,
    colors: branchColors,
    surface,
    base,
    beam,
    size,
  } = habitats[site];
  const { position } = geometry.attributes,
    ind = geometry.index.array;
  const tri = new T.Triangle(),
    p = V(),
    n = V(),
    up = V(0, 1, 0),
    side = V();
  const read = (i) =>
    tri.setFromAttributeAndIndices(position, ind[i], ind[i + 1], ind[i + 2]);
  const weights = [],
    faces = [];
  let total = 0;
  for (let i = 0; i < ind.length; i += 3) {
    read(i).getMidpoint(p);
    if (p.y < base || (site === 40 && p.z > 39)) continue;
    const area = tri.getArea();
    if (area < 0.000004) continue;
    total +=
      Math.pow(area, 0.77) *
      (p.y > surface ? 1.87 : 1) *
      ((site === 40 ? p.x : Math.abs(p.x)) > beam ? 1.46 : 1);
    faces.push(i);
    weights.push(total);
  }
  function place() {
    const roll = random() * total;
    let lo = 0,
      hi = weights.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (weights[mid] < roll) lo = mid + 1;
      else hi = mid;
    }
    read(faces[lo]).getNormal(n);
    const u = Math.sqrt(random()),
      v = random();
    p.copy(tri.a)
      .multiplyScalar(1 - u)
      .addScaledVector(tri.b, u * (1 - v))
      .addScaledVector(tri.c, u * v);
    // Hardeep's rolled hull has patches of reversed winding on the
    // upper shell. Leave the other ships' inside faces inward-facing.
    if (site !== 40) return;
    if (p.y > -18 && n.y < -0.32) n.negate();
    else if (Math.abs(p.x) > 2.45 && p.x * n.x < -0.78) n.negate();
  }
  function scatter(geo, count, palette, scale) {
    scale *= size;
    const m = new T.InstancedMesh(
      geo,
      new T.MeshLambertMaterial({
        vertexColors: !!geo.attributes.color,
        side: T.DoubleSide,
      }),
      count,
    );
    m.userData.hullGrowth = true;
    const anchor = V(),
      near = V();
    const matrix = new T.Matrix4(),
      q = new T.Quaternion(),
      turn = new T.Quaternion(),
      tint = new T.Color();
    for (let i = 0; i < count; i++) {
      // Tubes settle in small neighbouring groups. Project each offset
      // back onto the same steel face without bridging a gap.
      if (site !== 40 && count === tubeCount && i % 4 !== 0) {
        near
          .set(random() - 0.5, random() - 0.5, random() - 0.5)
          .multiplyScalar(scale * 2.6)
          .add(anchor);
        tri.closestPointToPoint(near, p);
      } else {
        place();
        anchor.copy(p);
      }
      const size = scale * (0.34 + random() ** 1.7);
      side.set(
        size * (0.79 + 0.64 * random()),
        size * (0.6 + 0.69 * random()),
        size,
      );
      q.setFromUnitVectors(up, n).multiply(
        turn.setFromAxisAngle(up, random() * PI * 2),
      );
      matrix.compose(p, q, side);
      m.setMatrixAt(i, matrix);
      m.setColorAt(
        i,
        tint
          .set(palette[Math.floor(random() * palette.length)])
          .multiplyScalar(0.86 + 0.6 * random()),
      );
    }
    scene.add(m);
  }
  // Encrusting orange sponges, calcified tubes with dark centres and small
  // apricot and lilac colonies. Orient the tubes away from their substrate.
  const clump = new T.IcosahedronGeometry(1, 0).scale(1, 0.57, 1);
  scatter(
    clump,
    crust,
    [0x927451, 0xa69172, 0x7c8049, 0xaa5229, 0xba734d, 0x9d7063],
    0.093,
  );
  const tubes = new T.LatheGeometry(
    [
      [0.61, -0.13],
      [0.53, 0.31],
      [0.33, 0.76],
      [0.18, 0.74],
      [0.15, 0.43],
    ].map(([x, y]) => new T.Vector2(x, y)),
    6,
  );
  const colors = [];
  for (let i = 0; i < tubes.attributes.position.count; i++) {
    const light = [0.41, 0.77, 1.43, 1.02, 0.074][i % 5];
    colors.push(light, light, light);
  }
  tubes.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  scatter(tubes, tubeCount, [0xd9b993, 0xc38a61, 0xe0cd9d, 0xdb9b8a], 0.076);
  // Flattened ribbons form a small branching bush with lighter polyps.
  const pos = [],
    rgb = [],
    indices = [];
  function stem(a, b, r) {
    const k = pos.length / 3;
    for (const [v, c] of [
      [a, r],
      [b, 0.48 * r],
    ]) {
      for (const sign of sides) {
        pos.push(v.x + sign * c, v.y, v.z + sign * c * 0.64);
        rgb.push(0.4 + 0.94 * v.y, 0.33 + 0.87 * v.y, 0.26 + 0.91 * v.y);
      }
    }
    indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  for (let j = 0; j < 7; j++) {
    const a = 2.4 * j,
      r = 0.19 + 0.42 * random();
    const fork = V(r * cos(a), 0.54 + 0.32 * random(), r * sin(a));
    const root = V(0.12 * cos(a), 0.33, 0.12 * sin(a));
    stem(V(0, -0.04, 0), root, 0.089);
    stem(root, fork, 0.064);
    for (let k = -2; k <= 2; k++) {
      const foot = root.clone().lerp(fork, 0.56 + 0.22 * random());
      const tip = fork
        .clone()
        .add(V(k * 0.114, 0.12 + 0.22 * random(), 0.18 * cos(k * 1.83 + a)));
      stem(foot, tip, 0.031);
      stem(tip, tip.clone().add(V(0.049, 0.074, -0.036)), 0.019);
    }
  }
  const sprout = new T.BufferGeometry();
  sprout.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  sprout.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  sprout.setIndex(indices);
  sprout.computeVertexNormals();
  scatter(sprout, branches, branchColors, 0.31);
}
