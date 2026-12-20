import * as T from "three";
import { generator } from "../../environment/terrain.js";
import { crustRelief, forkedRelief } from "./encrustation.js";
const V = (...p) => new T.Vector3(...p);
const { abs, PI } = Math;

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
  44: {
    crust: 1450,
    tubeCount: 920,
    branches: 126,
    colors: [0xe1c593, 0x9d835a, 0xa8a05d, 0xd48648],
    surface: -16.7,
    base: -20.3,
    beam: 2.12,
    size: 0.77,
  },
};

// Exclusions are in the same world metres as the merged hull triangles.
// Allow a margin for the crowns, including Sattakut's stern-down trim.
function clear(site, { x, y, z }, low = false) {
  const side = abs(x);
  switch (site) {
    case 9:
      return (
        !(side < 5.65 && abs(y + 17.95) < 1.12 && abs(z - 29.24) < 0.87) &&
        !(
          abs(side - 10.47) < 0.87 &&
          abs(y + 20.46) < 1.12 &&
          abs(z + 21.1) < 5.73
        )
      );
    case 10:
      if (side > 6.83 && abs(y + 24.62) < 1.23 && abs(z - 32) < 2.32)
        return false;
      if (y > -9.6 && abs(z + 30.06) < 3.65) return false;
      if (abs(y + 23) < 0.55 && Math.hypot(x, z - 6) < 6.1) return false;
      return abs(x) > 1.08 || y < -27.5 || y > -23.7;
    case 11: {
      if (side > 4.6) return false;
      const level = y + (z + 9) / 32;
      if (side > 2.95 && abs(level + 24.76) < 1.13 && abs(z + 14) < 2.23)
        return false;
      // A row of circular lights along either side of the main hull.
      if (
        side > 2.95 &&
        z > -18 &&
        z < 22 &&
        abs(level + 25.34) < (low ? 0.57 : 0.77) &&
        abs(z - Math.round((z - 1) * 0.5) * 2 - 1) < (low ? 0.57 : 0.78)
      )
        return false;
      return side > 0.75 || level < -26.8 || level > -24.1;
    }
    case 40:
      if (abs(z) > 35 || x < -4 || x > 5.95) return false;
      // The exposed row of ports faces up on the rolled freighter.
      return !(x > 0.86 && x < 2.33 && y > -19.76 && abs(z) < 29.5);
    case 44:
      if (abs(side - 15) > 3) return false;
      if (abs(z + 10.9) < 1.29 && abs(y + 17.42) < 1.18) return false;
      return !(
        abs(side - 15) < 2.29 &&
        abs(z - 1) < 1.32 &&
        y > -16.77 &&
        y < -14.36
      );
  }
}

// Outward plating in ship coordinates. Suddhadib lies on its side,
// so port faces up and its former deck faces +X. Keep colonies off the
// sheltered inside wall of the same panel and out of the access windows.
function plating(id, p, n) {
  if (id === 40) {
    if (Math.abs(n.x) > 0.57 && (p.x < -2.4 || p.x > 2.46)) return true;
    return p.y > -19.5 && Math.abs(n.y) > 0.55;
  }
  const x = id === 44 ? p.x - 15 * Math.sign(p.x) : p.x;
  return Math.abs(x) > habitats[id].beam && n.x * Math.sign(x) > 0.61;
}

// Sample large plates by true area, independently of their triangulation.
// A patchy band of colonies on the outer skin shares the reef's instancing,
// lighting, current and LOD budgets. Fittings and thin hull crust keep
// their own much cheaper mesh. No additional opaque collision surfaces.
function livingPlates(scene, geometry, id) {
  const { position } = geometry.attributes,
    index = geometry.index.array;
  const { base, colors } = habitats[id];
  const rolled = id === 40,
    small = id === 11 || id === 44;
  const random = generator(521834 + id);
  const tri = new T.Triangle(),
    p = V(),
    n = V(),
    up = V(0, 1, 0),
    size = V();
  const q = new T.Quaternion(),
    turn = new T.Quaternion();
  const colonies = [];
  const density = { 9: 1.33, 10: 1.21, 11: 4.88, 40: 4.75, 44: 1.2 }[id];
  let quota = random();
  for (let i = 0; i < index.length; i += 3) {
    tri.setFromAttributeAndIndices(
      position,
      index[i],
      index[i + 1],
      index[i + 2],
    );
    tri.getMidpoint(p);
    const area = tri.getArea();
    if (
      area < (id === 11 ? 0.006 : 0.024) ||
      p.y < base ||
      !plating(id, p, tri.getNormal(n))
    )
      continue;
    if (rolled) {
      if (Math.abs(n.y) > 0.55 && p.y > -19.5) {
        if (n.y < 0) n.negate();
      } else if (p.x * n.x < 0) n.negate();
    }
    quota += area * density;
    while (quota >= 1) {
      quota--;
      const t = Math.sqrt(random()),
        u = t * random();
      p.copy(tri.a)
        .multiplyScalar(1 - t)
        .addScaledVector(tri.b, t - u)
        .addScaledVector(tri.c, u);
      if (p.y < base + 0.15 || !clear(id, p, small)) continue;
      const band =
        Math.sin(0.88 * p.z + 1.43 * p.y + 0.87 * p.x) +
        0.63 * Math.cos(3.65 * p.z - 2.04 * p.y);
      if (band + random() * 0.95 < -0.24) continue;
      const r = random(),
        deck = rolled && p.x > 2.46;
      const kind = small
        ? r < 0.76
          ? 3
          : 8
        : rolled
          ? r < 0.16
            ? 7
            : r < (deck ? 0.79 : 0.58)
              ? 0
              : 3
          : r < (id === 9 ? 0.78 : 0.42)
            ? 0
            : 3;
      const scale =
        (small ? 0.17 : rolled ? 0.25 : 0.22) *
        (0.66 + 1.55 * random() ** 1.7 + 0.32 * band) *
        (kind === 7 ? 1.32 : 1);
      const atPorts =
        id === 11 && Math.abs(p.y + (p.z + 9) / 32 + 25.34) < 0.82;
      const span = Math.min(
        scale,
        atPorts ? 0.23 : 0.21 + 0.51 * Math.sqrt(area),
      );
      size.set(
        span,
        span * (small ? 0.54 + random() * 0.26 : 0.81 + random() * 0.52),
        span * (0.73 + 0.48 * random()),
      );
      q.setFromUnitVectors(up, n).multiply(
        turn.setFromAxisAngle(up, random() * 2 * PI),
      );
      const tint = new T.Color(
        kind === 7 ? 0xe8b057 : colors[Math.floor(random() * colors.length)],
      );
      if (kind === 3) tint.lerp(new T.Color(small ? 0x968348 : 0xbe6d33), 0.42);
      colonies.push({
        p: p.clone(),
        transform: new T.Matrix4().compose(p, q, size),
        tint: tint.multiplyScalar(0.71 + 0.43 * random()),
        scale: span,
        speciesIndex: kind,
        hull: true,
        distance: 0,
      });
    }
  }
  scene.userData.hullColonies = colonies;
}

// Sample the actual bent steel triangles. The fine growth stays attached
// to the interrupted railings, rods and inward-facing web frames as well
// as the broad horizontal plating. It has no effect on collision.
// Fittings and colonies can be wholly outside the entry camera. Use the
// hidden loading frame to upload their geometry before the first descent.
export function preloadWreck(scene, draw) {
  const { landmarkGeometry } = scene.userData;
  const hull =
    landmarkGeometry &&
    scene.children.find((m) => m.geometry === landmarkGeometry);
  if (!hull || !scene.children.some((m) => m.userData.hullGrowth))
    return draw();
  const hidden = scene.children.filter(
    (m) =>
      m.frustumCulled &&
      (m.userData.hullGrowth ||
        m.userData.wreckDetails ||
        m.material === hull.material),
  );
  for (const mesh of hidden) mesh.frustumCulled = false;
  try {
    return draw();
  } finally {
    for (const mesh of hidden) mesh.frustumCulled = true;
  }
}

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
  livingPlates(scene, geometry, site);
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
    if (p.y < base || (site === 40 && abs(p.z) > 35)) continue;
    const area = tri.getArea();
    if (area < 0.00016) continue;
    const cross =
      site === 44 ? abs(abs(p.x) - 15) : site === 40 ? p.x : abs(p.x);
    const wall = plating(site, p, tri.getNormal(n));
    total +=
      (wall ? 2.52 * area : Math.pow(area, 0.77)) *
      (p.y > surface ? 1.87 : 1) *
      (wall ? 1 : cross > beam ? 1.82 : 1);
    faces.push(i);
    weights.push(total);
  }
  if (!total) return;
  const edge = V(),
    corners = [tri.a, tri.b, tri.c];
  function place(seam) {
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
    // Bias some roots toward long plate edges. Skip oblique diagonals
    // and leave a narrow setback for the raised seam.
    if (seam) {
      for (let j = 0; j < 3; j++) {
        const start = corners[j],
          end = corners[(j + 1) % 3];
        edge.subVectors(end, start);
        if (
          edge.lengthSq() < 0.25 ||
          Math.max(abs(edge.x), abs(edge.y), abs(edge.z)) < 0.99 * edge.length()
        )
          continue;
        edge.lerpVectors(start, end, u * u);
        p.lerp(
          edge,
          Math.max(
            0,
            1 - (0.035 + 0.12 * v) / Math.max(0.001, p.distanceTo(edge)),
          ),
        );
        break;
      }
    }
    // Hardeep's rolled hull has patches of reversed winding on the
    // upper shell. Leave the other ships' inside faces inward-facing.
    if (site !== 40) return;
    if (p.y > -19.5 && n.y < -0.55) n.negate();
    else if (Math.abs(p.x) > 2.45 && p.x * n.x < -0.78) n.negate();
  }
  // Fixed longitudinal sections let the renderer cull a whole unseen end
  // of the ship. No camera-distance growth, animated scale or per-frame
  // resampling. Both patrol vessels have their own bounds.
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  const matrix = new T.Matrix4(),
    q = new T.Quaternion(),
    turn = new T.Quaternion(),
    tint = new T.Color(),
    anchor = V(),
    near = V();
  function scatter(geo, count, palette, scale, cluster) {
    const sections = new Map();
    for (let i = 0; i < count; i++) {
      let settled = false;
      for (let attempt = 0; attempt < 32; attempt++) {
        if (!attempt && i % cluster) {
          near
            .set(random() - 0.5, random() - 0.5, random() - 0.5)
            .multiplyScalar(scale * size * 3.6)
            .add(anchor);
          // Clamping an offset onto a plate can land exactly on a torn
          // edge. Pull it slightly back onto the same face as its parent.
          tri.closestPointToPoint(near, p).lerp(anchor, 0.085);
        } else {
          place(i % 2 === 0);
          anchor.copy(p);
        }
        if (p.y >= base && clear(site, p)) {
          settled = true;
          break;
        }
      }
      if (!settled) continue;
      const width =
        scale *
        size *
        (0.42 + random() ** 1.5) *
        (plating(site, p, n) ? (site === 40 ? 1.42 : 1.27) : 1);
      // Keep branching growth on railings, but smaller on narrow strips and
      // around apertures. Avoid covering a tiny fitting with a huge bush.
      const spread = Math.min(width, 0.042 + Math.sqrt(tri.getArea()) * 0.56);
      side.set(
        spread * (0.84 + 0.47 * random()),
        spread * (0.67 + 0.46 * random()),
        spread,
      );
      q.setFromUnitVectors(up, n).multiply(
        turn.setFromAxisAngle(up, random() * PI * 2),
      );
      matrix.compose(p, q, side);
      tint
        .set(palette[Math.floor(random() * palette.length)])
        .multiplyScalar(0.8 + 0.54 * random());
      const section = site === 44 ? Math.sign(p.x) : Math.round(p.z / 23);
      let bin = sections.get(section);
      if (!bin) {
        bin = [];
        sections.set(section, bin);
      }
      bin.push(...matrix.elements, tint.r, tint.g, tint.b);
    }
    for (const bin of sections.values()) {
      const m = new T.InstancedMesh(geo, material, bin.length / 19);
      m.userData.hullGrowth = true;
      for (let i = 0; i < m.count; i++) {
        m.setMatrixAt(i, matrix.fromArray(bin, i * 19));
        m.setColorAt(i, tint.fromArray(bin, i * 19 + 16));
      }
      scene.add(m);
    }
  }
  scatter(
    crustRelief(site),
    crust,
    [
      0x927451,
      0xa69172,
      0x7c8049,
      0xaa5229,
      0xba734d,
      0x9d7063,
      ...branchColors,
    ],
    0.16,
    3,
  );
  scatter(
    crustRelief(site, true),
    tubeCount,
    [0xd9b993, 0xc38a61, 0xe0cd9d, 0xdb9b8a],
    0.084,
    4,
  );
  scatter(forkedRelief(site), branches, branchColors, 0.35, 1);
}
