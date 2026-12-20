import * as T from "three";
import { buoyTop } from "../approach.js";
import { corrosion } from "./corrosion.js";

const { sin, cos, PI } = Math;
const bed = -27,
  center = bed + 5.42;
const iron = 0x879084,
  oxide = 0x985634,
  steel = 0x616d69,
  charcoal = 0x44504b,
  pale = 0xc1bda3;
const sides = [-1, 1];
const V = (...p) => new T.Vector3(...p);

// SS Suddhadib rests on her starboard side. The port plating faces skyward
// (+Y), the keel runs along -X, and the deck faces +X. The principal
// dimensions are from PADI. Stations and breaches approximate the Thai Scuba
// gallery, with room to swim between the surviving engine beds and deck.
const stations = [
  [-34.05, 0.04, 2.88, -2.26],
  [-32, 0.85, 2.8, -2.62],
  [-28, 2.48, 2.74, -2.7],
  [-24, 3.91, 2.72, -2.71],
  [-20, 4.84, 2.72, -2.71],
  [-16, 5.28, 2.72, -2.71],
  [-11, 5.42, 2.72, -2.71],
  [12, 5.42, 2.72, -2.71],
  [18, 5.18, 2.72, -2.71],
  [24, 4.69, 2.72, -2.71],
  [28, 3.97, 2.75, -2.58],
  [30, 3.42, 2.83, -2.14],
  [32, 2.76, 2.94, -0.32],
  [33.5, 1.54, 3.03, 1.16],
  [34.06, 0.06, 3.04, 1.98],
];
function station(z) {
  let i = 1;
  while (i < stations.length - 1 && z > stations[i][0]) i++;
  const a = stations[i - 1],
    b = stations[i],
    t = (z - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => v + (b[j] - v) * t);
}
// A normalized transverse section runs from the keel to the sheer line.
function skin(z, s, u) {
  const [, beam, deck, keel] = station(z);
  const g = T.MathUtils.smoothstep(u, 0, 0.38);
  const dip =
    T.MathUtils.smoothstep(u, 0.35, 1) *
    T.MathUtils.smoothstep(34 - Math.abs(z), 0, 3.21);
  const damage = sin(z * 0.58) + 0.42 * cos(z * 1.72) + 0.29 * sin(z * 3.31);
  const buckle = (z > -5 && z < 10 ? 0.17 : 0.064) * damage;
  return V(
    keel + (deck - keel) * u + dip * buckle,
    center +
      s * beam * (0.585 + 0.415 * Math.sqrt(g)) -
      dip * 0.13 * (0.85 + 0.61 * sin(z * 0.71)),
    z,
  );
}
function face(solid, points, c, u = 1, v = 1) {
  const g = new T.BufferGeometry();
  g.setFromPoints(points);
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute([0, 0, 0, v, u, v, u, 0], 2),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  solid.add(g, c);
}

function shell({ solid, decor, random }, { pipe, growth }) {
  const rib = (p, q, r = 0.057, c = oxide) =>
    pipe(p.toArray(), q.toArray(), r, c);
  function sheet(p, q, r, t, c) {
    face(
      solid,
      [p, q, r, t],
      c,
      p.distanceTo(t) * 0.34,
      p.distanceTo(q) * 0.34,
    );
  }
  function port(a, b) {
    const z = (a + b) * 0.5;
    // A genuine open porthole with a continuous rolled lip on the outer plating.
    const p = skin(z, 1, 0.82),
      edge = skin(a, 1, 0.82),
      end = skin(b, 1, 0.82);
    const rim = 0.254,
      u = skin(z, 1, 0.72).x,
      v = skin(z, 1, 0.92).x;
    const outer = new T.Shape();
    outer.moveTo(u, a);
    outer.lineTo(v, a);
    outer.lineTo(v, b);
    outer.lineTo(u, b);
    outer.closePath();
    const hole = new T.Path();
    hole.absarc(p.x, z, rim, 0, 2 * PI, true);
    outer.holes.push(hole);
    const g = new T.ShapeGeometry(outer, 8).rotateX(PI / 2),
      pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i),
        t = (z - a) / (b - a);
      const level = 0.72 + (0.2 * (pos.getX(i) - u)) / (v - u);
      const q = skin(a, 1, level).lerp(skin(b, 1, level), t);
      pos.setXYZ(i, q.x, q.y, z);
    }
    g.computeVertexNormals();
    solid.add(g, iron, 0.43, 0.43);
    solid.add(
      new T.TorusGeometry(rim, 0.047, 5, 16)
        .rotateX(PI / 2)
        .rotateX(Math.atan2(end.y - edge.y, b - a) * -1)
        .translate((edge.x + end.x) * 0.5, (edge.y + end.y) * 0.5 + 0.013, z),
      oxide,
    );
    decor.add(
      new T.CylinderGeometry(rim, rim, 0.105, 16, 1, true).translate(
        p.x,
        p.y - 0.06,
        z,
      ),
      charcoal,
    );
  }
  const spans = [
    [-22, -19],
    [-2, 5],
    [16, 21],
  ];
  const levels = [0, 0.026, 0.095, 0.19, 0.29, 0.39, 0.72, 0.92, 1];
  const hullZ = [
    -34.05,
    ...Array.from({ length: 67 }, (_, i) => i - 33),
    33.5,
    34.06,
  ];
  for (let k = 1; k < hullZ.length; k++) {
    const a = hullZ[k - 1],
      b = hullZ[k],
      z = (a + b) * 0.5;
    sheet(skin(a, -1, 0), skin(a, 1, 0), skin(b, 1, 0), skin(b, -1, 0), steel);
    rib(skin(a, 0, 0), skin(b, 0, 0), 0.13);
    const tear = spans.some(([l, r]) => z > l && z < r);
    const hatch =
      (z > -21 && z < -13) || (z > -3 && z < 8) || (z > 14 && z < 22);
    const stern = z > 24 && z < 31;
    const deckPoint = (at, dy) => {
      const p = skin(at, 1, 1);
      p.y = center + dy;
      return p;
    };
    for (const s of sides) {
      for (let j = 1; j < levels.length; j++) {
        const u = levels[j - 1],
          v = levels[j];
        if (s === 1 && tear && u >= 0.39 && v <= 0.92) continue;
        if (
          s === 1 &&
          u === 0.72 &&
          z > -29 &&
          z < 29 &&
          (z < -13 || k % 2 === 0)
        ) {
          port(a, b);
          continue;
        }
        const c =
          s < 0 ? steel : j < 4 ? iron : random() < 0.27 ? 0x9c9883 : 0xa1a997;
        sheet(skin(a, s, u), skin(a, s, v), skin(b, s, v), skin(b, s, u), c);
        if (k % 2 === 0 || j <= 4) {
          const p = skin(a, s, u),
            q = skin(a, s, v);
          p.y -= s * 0.066;
          q.y -= s * 0.066;
          rib(p, q, 0.082, steel);
        }
      }
      if (s === 1 && tear) {
        for (const edge of [0.39, 0.92]) {
          const p = skin(a, s, edge),
            q = skin(b, s, edge),
            r = q.clone(),
            t = p.clone();
          r.x += edge < 0.7 ? 0.28 : -0.28;
          r.y += random() * 0.61 - 0.34;
          t.x += edge < 0.7 ? 0.16 : -0.16;
          t.y += random() * 0.71 - 0.35;
          sheet(p, q, r, t, oxide);
        }
      }
      const plateStart = hatch ? 2.31 : stern ? 2.04 : 0;
      const lo = deckPoint(a, s * plateStart),
        hi = deckPoint(b, s * plateStart);
      sheet(lo, skin(a, s, 1), skin(b, s, 1), hi, iron);
      rib(skin(a, s, 1), skin(b, s, 1), 0.096);
      if (hatch || stern) rib(lo, hi, 0.113);
      if (!hatch && !stern && k % 2 === 0) rib(lo, skin(a, s, 1), 0.067, steel);
      if (s === 1) {
        for (let j = 0; j < 3; j++) {
          const p = skin(
            a + random() * (b - a),
            1,
            tear ? 0.96 : random() * 0.82 + 0.18,
          );
          growth(p.x, p.y - 0.02, p.z, 0.39 + random() * 0.63);
        }
      }
    }
  }
  for (const z of [-21, -13, -3, 8, 14, 22, 24, 31]) {
    const p = skin(z, 1, 1);
    pipe([p.x, center - 2.37, z], [p.x, center + 2.37, z], 0.114, oxide);
  }
  // Angle irons spanning the curved bilges, doubled longitudinal stringers
  // and snapped spar ends frame the view down the two cargo spaces.
  for (let z = -27; z < 29; z += 1.36) {
    const [, w, , keel] = station(z);
    const x = keel + 0.12,
      h = w * 0.53;
    for (const s of sides) {
      const corner = skin(z, s, 0.185);
      corner.y -= s * 0.15;
      const foot = V(x, center + s * h, z);
      rib(foot, corner, 0.097, iron);
      const p = V(x + 0.017, center + s * (h - 0.57), z);
      const q = corner.clone().lerp(foot, 0.31);
      sheet(p, foot, q, q.clone().add(V(-0.07, -0.13 * s, 0)), oxide);
      if (random() < 0.67)
        rib(foot, V(x + 0.33, center + s * (h - 0.42), z), 0.039, iron);
    }
    rib(V(x, center - h, z), V(x, center + h, z), 0.067, steel);
    if (z < 27)
      for (const dy of [-1.71, 1.27]) {
        rib(
          V(x + 0.085, center + dy, z),
          V(station(z + 1.36)[3] + 0.205, center + dy, z + 1.36),
          0.056,
          oxide,
        );
      }
  }
  for (const z of [-22, -12, 9, 23]) {
    const x = station(z)[3] + 0.38,
      h = station(z)[1] * 0.53;
    for (const s of sides) {
      const edge = z + s * 0.43;
      rib(V(x, center + h, edge), V(x, center - h, edge), 0.053, oxide);
      for (let y = center + h - 0.37; y > center - h; y -= 1.48)
        rib(V(x, y, edge), V(x - 0.41, y, edge), 0.036, steel);
    }
    for (let y = center + h - 0.22; y > center - h + 0.09; y -= 0.39)
      if (random() < 0.87)
        rib(V(x, y, z - 0.43), V(x, y, z + 0.43), 0.031, iron);
  }
  // Half-height partitions and wide doors preserve the longitudinal route.
  for (const z of [-25, -7, 10, 24]) {
    const [, beam, x1, x0] = station(z);
    for (const s of sides) {
      const a = center + s * 1.62,
        b = center + s * beam * 0.98;
      sheet(
        V(x0 + 0.83, a, z),
        V(x1, a, z),
        V(x1, b, z),
        V(x0 + 0.83, b, z),
        steel,
      );
      pipe([x0 + 0.83, a, z], [x1, a, z], 0.084, oxide);
    }
  }
}

function machinery({ solid, decor, random }, { plate, pipe, growth }) {
  function drum(x, y, z, r, len, c) {
    solid.add(
      new T.CylinderGeometry(r, r, len, 22).rotateX(PI / 2).translate(x, y, z),
      c,
      r * 1.76,
      len * 0.4,
    );
  }
  // Fire-tube boilers, hoop bands, furnace mouths and steam take-offs.
  for (const side of sides) {
    const x = -0.83,
      y = center + side * 1.69;
    drum(x, y, -0.73, 1.41, 3.92, steel);
    for (const z of [-2.68, -1.56, 0.18, 1.21])
      drum(x, y, z, 1.45, 0.086, oxide);
    for (const dz of [-2.73, 1.27]) {
      for (let i = 0; i < 3; i++) {
        const v = y + (i - 1) * 0.77;
        drum(x - 0.42, v, dz, 0.362, 0.19, iron);
        drum(x - 0.42, v, dz, 0.294, 0.22, 0x2b322d);
      }
      for (let i = 0; i < 21; i++) {
        const a = (i * 2 * PI) / 21;
        decor.add(
          new T.CylinderGeometry(0.041, 0.042, 0.176, 5)
            .rotateX(PI / 2)
            .translate(x + cos(a) * 1.21, y + sin(a) * 1.21, dz),
          oxide,
        );
      }
    }
    pipe([0.32, y, -0.7], [0.91, y, -0.7], 0.26, oxide);
    pipe([0.9, y, -0.7], [0.9, y, -3.6], 0.103, iron);
    // A flanged coupling and a corroded handwheel sit on the surviving
    // steam take-off, above and below the open centre of the hold.
    for (const z of [-2.69, -2.59, -1.29, -1.19])
      decor.add(
        new T.CylinderGeometry(0.179, 0.179, 0.062, 12)
          .rotateX(PI / 2)
          .translate(0.9, y, z),
        oxide,
      );
    decor.add(
      new T.CylinderGeometry(0.047, 0.047, 0.31, 8)
        .rotateZ(PI / 2)
        .translate(1.047, y, -1.89),
      iron,
    );
    decor.add(
      new T.TorusGeometry(0.197, 0.026, 6, 22)
        .rotateY(PI / 2)
        .translate(1.2, y, -1.89),
      oxide,
    );
    for (let j = 0; j < 3; j++)
      decor.add(
        new T.CylinderGeometry(0.018, 0.018, 0.39, 6)
          .rotateX((j * PI) / 3 + 0.16)
          .translate(1.2, y, -1.89),
        steel,
      );
    for (let i = 0; i < 8; i++)
      growth(-0.81, y + 1.38, random() * 3.74 - 2.57, 0.38);
  }
  // Three offset cranks on the surviving shaft. No propeller remains.
  drum(-1.49, center, 17.69, 0.224, 30.91, iron);
  for (let i = 0; i < 3; i++) {
    const z = 3.13 + i * 1.8,
      a = (i * 2 * PI) / 3;
    const x = -1.49 + 0.64 * cos(a),
      y = center + 0.64 * sin(a);
    for (const s of sides) {
      const end = z + s * 0.51;
      drum(-1.49, center, end, 0.38, 0.246, oxide);
      pipe([-1.49, center, end], [x, y, end], 0.26, iron);
      drum(x, y, end, 0.268, 0.21, oxide);
    }
    drum(x, y, z, 0.21, 1.11, pale);
    drum(-1.49, center, z + 0.86, 0.49, 0.24, steel);
    plate(-2.21, center, z + 0.86, 0.87, 1.31, 0.26, steel);
  }
  // Broken plating along the shaft alley leaves the bearing blocks exposed.
  for (let z = 8; z < 31; z += 2) {
    drum(-1.49, center, z, 0.36, 0.29, oxide);
    for (const s of sides) {
      plate(-1.78, center + s * 0.93, z, 1.72, 0.13, 0.17, steel);
      plate(-1.78, center + s * 0.93, z + 0.92, 1.71, 0.064, 1.67, iron);
    }
    plate(-0.94, center, z, 0.13, 2.03, 0.16, oxide);
    if (z % 6 === 0) plate(-0.94, center, z + 0.94, 0.088, 1.89, 1.67, steel);
  }
  drum(-1.49, center, 31.67, 0.52, 0.76, steel);
  drum(-1.49, center, 32.27, 0.28, 0.47, oxide);
  pipe([-1.48, center, 33.4], [3.47, center, 33.4], 0.138, oxide);
  pipe([3.46, center, 33.39], [3.48, center - 0.42, 31.09], 0.132, iron);
  // Detached funnel on the sand on the deck side.
  const tube = new T.CylinderGeometry(1.22, 1.28, 6.44, 26, 1, true)
    .rotateZ(PI / 2)
    .rotateY(-0.42);
  solid.add(tube.translate(11.4, -25.81, 3.73), steel, 2.4, 2.1);
  for (const u of [-3.15, -2.4, 2.9, 3.2]) {
    solid.add(
      new T.TorusGeometry(1.25, 0.102, 5, 26)
        .rotateY(PI / 2 - 0.42)
        .translate(11.4 + cos(0.42) * u, -25.81, 3.73 + sin(0.42) * u),
      oxide,
    );
  }
}

function cabins({ solid, decor, random }, { plate, pipe, growth }) {
  // Stations are deliberately out of square where the upper cabins have
  // peeled away from the hull. Surviving plating is attached to the frames.
  function frame(start, end, r, levels, intact) {
    const n = Math.ceil((end - start) / 1.48);
    const midship = start < 0 && end > -6;
    const sag = intact ? 0.18 : 0.26;
    function p(t, b, z) {
      const u = (z - start) / (end - start);
      const warp = sin(2 * z + t) + 0.53 * cos(3 * z + 0.71 * b);
      return V(
        skin(z, 1, 1).x + t + 0.027 * b + 0.092 * warp,
        center +
          b * (0.97 - 0.17 * u ** 3) +
          t * (-sag - 0.047 * warp) -
          0.13 * sin(PI * u),
        z + t * (midship ? 0.104 : -0.082) + 0.063 * warp,
      );
    }
    function beam(a, b, w = 0.069, c = iron) {
      pipe(a.toArray(), b.toArray(), w, c);
    }
    function torn(a, b, c, d, f = 0.65) {
      let prev = a,
        edge = a.clone().lerp(d, f);
      const n = 7;
      for (let j = 1; j <= n; j++) {
        const q = a.clone().lerp(b, j / n);
        const lip = q
          .clone()
          .lerp(d.clone().lerp(c, j / n), f * (0.5 + random() * 0.64));
        lip.x += 0.23 * (random() - 0.5);
        lip.y += 0.17 * (random() - 0.5);
        face(
          solid,
          [prev, q, lip, edge],
          j % 4 === 0 ? 0x946343 : iron,
          0.18,
          0.37,
        );
        prev = q;
        edge = lip;
      }
    }
    for (let l = 0; l < levels; l++) {
      const x = l * 2.32,
        x2 = x + 2.32;
      for (let j = 0; j < n; j++) {
        const a = start + (j * (end - start)) / n,
          b = start + ((j + 1) * (end - start)) / n;
        for (const s of sides) {
          const v = r * s;
          for (const h of [x, x + 0.66, x2 - 0.38, x2]) {
            if (!intact && h !== x && random() < 0.37) continue;
            beam(
              p(h, v, a),
              p(h, v, b),
              h === x ? 0.086 : 0.047,
              h === x ? steel : oxide,
            );
          }
          beam(p(x, v, a), p(x2, v, a));
          if (j === n - 1) beam(p(x, v, b), p(x2, v, b));
          if (s > 0 && random() < 0.73)
            growth(...p(x + 1.46, v, a).toArray(), 0.81);
          if (intact || random() < 0.34) {
            const bottom = p(x, v, a),
              next = p(x, v, b);
            if (intact && random() < 0.63)
              face(
                solid,
                [bottom, next, p(x + 0.66, v, b), p(x + 0.66, v, a)],
                pale,
              );
            else torn(bottom, next, p(x + 1.37, v, b), p(x + 1.37, v, a));
            if (random() < 0.47)
              face(
                solid,
                [
                  p(x2 - 0.38, v, a),
                  p(x2 - 0.38, v, b),
                  p(x2, v, b),
                  p(x2, v, a),
                ],
                iron,
              );
          }
          if (j === 0 || j === n - 1) {
            const edge = j === 0 ? a : b;
            const top = p(x2, v, edge),
              base = p(x, v, edge);
            beam(top, p(x2, 0, edge), 0.081);
            if (intact)
              face(
                solid,
                [base, top, p(x2, 1.17 * s, edge), p(x, 1.17 * s, edge)],
                iron,
              );
            else torn(base, top, p(x2, 1.17 * s, edge), p(x, 1.17 * s, edge));
          }
          const outer = p(x2, v, a),
            next = p(x2, v, b);
          if (intact && l === 0 && random() < 0.71) {
            face(solid, [outer, next, p(x2, 0, b), p(x2, 0, a)], steel);
          } else if (j !== n - 2 || intact) {
            torn(
              outer,
              next,
              p(x2, s * 0.88, b),
              p(x2, s * 0.88, a),
              intact ? 0.88 : 0.49,
            );
          }
          if (j % 2 === 0)
            beam(p(x + 0.58, v, a), p(x2, 0.68 * v, a), 0.043, oxide);
        }
        if ((intact || j % 2 === 0) && !(a > 27 && a < 29))
          beam(p(x2, -r, a), p(x2, r, a), 0.065, oxide);
      }
    }
  }
  frame(-29, -24, 2.51, 1, true);
  frame(-10.7, -4, 3.66, 2, true);
  frame(8.74, 12.81, 3.28, 1, false);
  frame(23.44, 30.47, 3.32, 2, false);
  // Closely spaced bare cabin frames, diagonal stays and the counter stern.
  function stern(v, z) {
    return [
      7.31 + 0.058 * sin(z * 3.7),
      center + v - 1.18,
      z - 0.37 + 0.11 * v,
    ];
  }
  for (let i = 0; i < 14; i++) {
    const z = 23.5 + i * 0.537;
    const broken = i === 8 || i === 9;
    pipe(stern(-3.21, z), stern(broken ? 0.14 : 3.16, z), 0.037, iron);
    if (broken) pipe(stern(2.68, z), stern(3.16, z), 0.037, iron);
  }
  for (const v of [-3.21, 0, 3.16])
    pipe(stern(v, 23.5), stern(v, 30.48), 0.047, steel);
  for (const s of sides)
    pipe(stern(s * 3.16, 23.5), stern(-s * 3.16, 28.33), 0.044, oxide);
  function arch(a, x) {
    return [x, center + 3.21 * cos(a) - 0.25, 30.24 + 3.64 * sin(a)];
  }
  for (let i = 0; i < 22; i++) {
    const a = (PI * i) / 22,
      b = (PI * (i + 1)) / 22;
    for (const x of [3.15, 3.98]) pipe(arch(a, x), arch(b, x), 0.079, iron);
    if (i % 3 === 0) pipe(arch(a, 3.15), arch(a, 3.98), 0.054, oxide);
  }
  // Remaining window mullions and steering pedestal at the fallen bridge.
  plate(6.91, center, -10.72, 0.97, 6.44, 0.09, pale);
  for (let k = -3; k <= 3; k++)
    plate(6.03, center + k, -10.74, 1.91, 0.067, 0.112, oxide);
  pipe([5.07, center, -8.75], [6.04, center, -8.75], 0.137, steel);
  solid.add(
    new T.TorusGeometry(0.46, 0.048, 6, 22).translate(6.08, center, -8.55),
    oxide,
  );
  for (let k = 0; k < 6; k++)
    pipe(
      [6.08, center, -8.55],
      [
        6.08 + 0.53 * cos((k * PI) / 3),
        center + 0.53 * sin((k * PI) / 3),
        -8.55,
      ],
      0.034,
      iron,
    );
  // Broken foremast leans into the sediment. Fish can still pass underneath.
  const a = V(2.74, center, -23.34),
    b = V(17.42, -27.18, -26.18);
  pipe(a.toArray(), b.toArray(), 0.307, steel, 0.152);
  for (let i = 0; i < 18; i++) {
    const p = a.clone().lerp(b, i / 18);
    const q = a.clone().lerp(b, (i + 0.18) / 18);
    const w = 0.34 - i * 0.008;
    pipe(p.toArray(), q.toArray(), w, oxide);
    if (i % 2 === 0) growth(p.x, p.y + w, p.z, 0.67);
    if (i === 11)
      pipe([p.x, p.y - 2.41, p.z], [p.x, p.y + 2.72, p.z], 0.117, iron);
  }
  // Hawse, dangling chain, shattered rail, and two capstan drums.
  solid.add(
    new T.TorusGeometry(0.348, 0.101, 7, 24)
      .rotateY(PI / 2)
      .translate(2.94, center + 0.55, -31.46),
    steel,
  );
  const chain = new T.CatmullRomCurve3([
    V(2.92, center + 0.57, -31.46),
    V(3.9, center - 0.58, -31.27),
    V(4.45, -26.81, -32.21),
    V(7.43, -26.92, -33.72),
    V(8.72, -26.93, -35.61),
  ]);
  const count = Math.ceil(chain.getLength() / 0.205);
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      p = chain.getPointAt(t);
    const g = new T.TorusGeometry(0.104, 0.037, 5, 12)
      .scale(0.87, 1.61, 1)
      .rotateY(((i % 2) * PI) / 2);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), chain.getTangentAt(t)),
    );
    decor.add(g.translate(p.x, p.y, p.z), 0x866047);
  }
  for (const s of sides) {
    for (let z = -31; z <= -23; z++) {
      const p = skin(z, s, 1),
        q = skin(z + 1, s, 1);
      pipe(p.toArray(), [p.x + 0.93, p.y, z], 0.041, iron);
      if (z === -26 || z === -24) continue;
      for (const w of [0.44, 0.89])
        pipe([p.x + w, p.y, z], [q.x + w, q.y, z + 1], 0.034, steel);
    }
    const x = 8 + s * 0.95;
    plate(x, -26.88, -21.9, 1.1, 0.154, 1.32, steel);
    pipe([x, -26.89, -21.9], [x, -26.1, -21.9], 0.28, iron);
    for (const y of [-26.7, -26.12])
      solid.add(
        new T.CylinderGeometry(0.418, 0.412, 0.106, 14).translate(x, y, -21.9),
        oxide,
      );
  }
}

// Hardeep has colonies of pale hydroids, sponges and whips on the steel.
// Keep the small growth decorative to avoid blocking the swimmer's path.
function fouling({ decor, solid, random }, { pipe }) {
  const crust = [
    0x9e6a43, 0xb9a975, 0x9f6245, 0x887137, 0xc47745, 0x985647, 0xff9850,
  ];
  const nodule = new T.IcosahedronGeometry(1, 1);
  const blob = (p, r, c) => {
    const g = nodule
      .clone()
      .scale(
        r * (1.19 + random()),
        r * (0.49 + 0.37 * random()),
        r * (1 + random()),
      );
    // Break the rounded silhouette into joined lobes. Sample before
    // rotation so duplicated vertices on adjacent faces stay welded.
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const lobe =
        1 +
        0.18 * sin((4.4 * x) / r + p.z) * cos((5.1 * z) / r - p.x) +
        0.105 * cos((5.6 * y) / r + (3 * x) / r);
      pos.setXYZ(i, x * lobe, y * lobe, z * lobe);
    }
    g.rotateZ(random() * PI);
    g.rotateY(random() * PI);
    g.translate(p.x, p.y, p.z);
    const base = new T.Color(c);
    decor.add(g, (paint, x, y, z) =>
      paint
        .copy(base)
        .multiplyScalar(
          0.81 +
            0.19 * sin(56 * x + 32 * z) * cos(42 * y - 29 * x) +
            (0.32 * (y - p.y)) / r,
        ),
    );
  };
  function sprig(p, scale) {
    const warm = random() < 0.28;
    const paint = new T.Color(warm ? 0xe79838 : 0xf5e5ba).multiplyScalar(1.52);
    const dx = 0.31 * (random() - 0.5);
    scale *= 0.87;
    for (let j = 0; j < 7; j++) {
      const t = j / 6 - 0.5;
      const end = p
        .clone()
        .add(
          V(
            0.19 * random(),
            0.53 - 0.36 * Math.abs(t) + 0.059 * sin(j * 5.1 + p.z),
            t * 0.78,
          ).multiplyScalar(scale),
        );
      const middle = p.clone().lerp(end, 0.47);
      const right = V(0.006, 0, 0.012).multiplyScalar(scale);
      end.x += dx;
      face(
        decor,
        [
          p.clone().add(right),
          middle.clone().add(right),
          middle.clone().sub(right),
          p,
        ],
        paint,
      );
      face(
        decor,
        [
          middle.clone().add(right),
          end,
          end.clone().sub(right),
          middle.clone().sub(right),
        ],
        paint,
      );
      for (let k = 0; k < 3; k++) {
        const root = middle.clone().lerp(end, 0.33 * k),
          s = k % 2 ? 1 : -1;
        const tip = root
          .clone()
          .add(V(0.056, 0.117, 0.119 * s).multiplyScalar(scale));
        face(
          decor,
          [root, tip, tip.clone().add(right), root.clone().add(right)],
          paint,
        );
        const bud = tip.clone().lerp(root, 0.43);
        const peak = tip
          .clone()
          .add(V(0.028 * cos(j), 0.046, -s * 0.079).multiplyScalar(scale));
        face(
          decor,
          [
            bud,
            peak,
            peak.clone().addScaledVector(right, 0.3),
            bud.clone().addScaledVector(right, 0.6),
          ],
          paint,
        );
      }
    }
  }
  for (let i = 0; i < 342; i++) {
    const z = -33 + 66 * random(),
      p = skin(z, 1, random() < 0.7 ? 0.976 : 0.24 + random() * 0.13);
    const scale = 0.49 + random() * 0.92;
    if (random() < 0.46) sprig(p, scale);
    const paint = crust[Math.floor(random() * crust.length)];
    for (let j = 0; j < 3; j++) {
      const q = p
        .clone()
        .add(
          V(random() - 0.5, random() * 0.15, random() - 0.5).multiplyScalar(
            0.32,
          ),
        );
      blob(q, (0.042 + 0.123 * random()) * scale, paint);
    }
    if (random() < 0.11) {
      const line = new T.CatmullRomCurve3([
        p,
        p.clone().add(V(0.069, 0.41, 0.04)),
        p.clone().add(V(0.27, 0.78, 0.09)),
        p.clone().add(V(0.37, 0.96 + random() * 0.62, 0.28)),
      ]);
      decor.add(new T.TubeGeometry(line, 9, 0.014, 4, false), 0xefaf67);
    }
  }
  for (const [a, b] of [
    [-21, -13],
    [-3, 8],
    [14, 22],
  ]) {
    for (const s of sides) {
      const y = center + s * 2.31;
      for (let j = 0; j < 17; j++) {
        const left = a + (j * (b - a)) / 17,
          right = a + ((j + 1) * (b - a)) / 17;
        const x = skin(left, 1, 1).x,
          xx = skin(right, 1, 1).x;
        const p = V(x, y, left),
          q = V(xx, y, right);
        const lip = p
          .clone()
          .add(V(0.34 + random() * 0.23, s * (0.15 - random() * 0.49), 0.03));
        const edge = q
          .clone()
          .add(V(0.29 + random() * 0.32, s * (0.15 - random() * 0.49), -0.08));
        if (random() < 0.84)
          face(
            solid,
            [p, q, edge, lip],
            random() < 0.69 ? steel : oxide,
            0.13,
            0.14,
          );
        if (j % 4 === 0) pipe(p.toArray(), lip.toArray(), 0.042, iron);
        blob(
          p,
          0.057 + random() * 0.082,
          crust[Math.floor(random() * crust.length)],
        );
        if (j % 3 === 0) sprig(p, 0.64 + random() * 0.54);
      }
      for (const z of [a, b]) {
        for (let i = 0; i < 7; i++) {
          const p = V(skin(z, 1, 1).x, center + s * random() * 2.29, z);
          blob(p, 0.093 + random() * 0.11, crust[i]);
          if (random() < 0.54) sprig(p, 0.65);
        }
      }
    }
  }
  // Seams in the strakes and hanger stubs left where the bridge detached.
  for (let z = -30; z < 30; z++) {
    for (const s of sides) {
      const p = skin(z, s, 1),
        q = skin(z + 1, s, 1);
      p.y -= s * 0.91;
      q.y -= s * 0.91;
      pipe(p.toArray(), q.toArray(), 0.053, steel);
      if (z % 3 === 0) {
        p.x += 0.02;
        pipe(p.toArray(), [p.x + 0.47, p.y + 0.18, p.z + 0.17], 0.071, oxide);
      }
    }
  }
}

// The black bow buoy moves with the same short swell as the sea surface.
// A smooth falloff lets the line flex while the weight and chain stay put.
export function descentBuoy(scene, batch, tube, foot, blockTop) {
  const [x, z] = foot;
  const [bx, bz] = buoyTop(foot);
  for (let i = 0; i < 6; i++)
    batch.add(
      new T.TorusGeometry(0.083, 0.019, 6, 14)
        .scale(0.92, 1.28, 1)
        .rotateY((i * PI) / 2)
        .translate(x, blockTop + 0.14 + i * 0.139, z),
      0x896f46,
    );
  const bottom = V(x, blockTop + 0.91, z),
    top = V(bx, -0.84, bz);
  const rope = new T.QuadraticBezierCurve3(
    bottom,
    V(x + 1.32, (top.y + bottom.y) / 2, z + 0.77),
    top,
  );
  const base = V(bx, 0.043, bz);
  const dark = 0x1a2226,
    ash = 0x6c7065,
    brass = 0xa79868,
    straw = 0xc2af7e;
  const cap = new T.LatheGeometry(
    [
      [0, -0.67],
      [0.18, -0.64],
      [0.35, -0.56],
      [0.54, -0.36],
      [0.606, -0.16],
      [0.623, 0.11],
      [0.59, 0.28],
      [0.5, 0.41],
      [0.31, 0.55],
      [0.18, 0.58],
      [0, 0.58],
    ].map(([x, y]) => new T.Vector2(x, y)),
    38,
  );
  batch.add(cap.translate(...base.toArray()), (c, x, y, z) => {
    const s = sin(69 * x + 8 * y) + cos(z * 31 + x * 4) + sin(y * 137) * 0.63;
    c.set(y < -0.31 ? 0x414237 : dark).multiplyScalar(1.06 + 0.157 * s);
  });
  function ring(y, r, w, color) {
    batch.add(
      new T.TorusGeometry(r, w, 7, 40)
        .rotateX(PI / 2)
        .translate(base.x, y, base.z),
      color,
    );
  }
  ring(0.19, 0.603, 0.034, 0x32393c);
  ring(0.276, 0.596, 0.021, 0xa38852);
  ring(-0.17, 0.594, 0.031, 0x282e2d);
  for (const s of sides) {
    const y = base.y + s * 0.65;
    batch.add(
      new T.CylinderGeometry(0.158, 0.172, 0.134, 16).translate(
        base.x,
        y - s * 0.065,
        base.z,
      ),
      dark,
    );
    batch.add(
      new T.TorusGeometry(0.119, 0.038, 8, 21).translate(
        base.x,
        y + s * 0.086,
        base.z,
      ),
      ash,
    );
  }
  // Three laid strands make the rope legible even when the diver is close.
  const path = new T.TubeGeometry(rope, 782, 0.043, 9, false),
    attr = path.attributes;
  for (let i = 0; i < attr.position.count; i++) {
    const a = attr.uv.getX(i),
      b = attr.uv.getY(i);
    const lift = 0.006 * cos(6 * PI * (b - a * 49));
    const p = V()
      .fromBufferAttribute(attr.position, i)
      .addScaledVector(V().fromBufferAttribute(attr.normal, i), lift);
    attr.position.setXYZ(i, p.x, p.y, p.z);
  }
  path.computeVertexNormals();
  batch.add(path, (c, _x, y) =>
    c
      .set(straw)
      .multiplyScalar(
        0.9 +
          0.09 * sin(y * 65) +
          0.09 * cos(y * 12) -
          0.24 * T.MathUtils.smoothstep(-y, 12, 17),
      ),
  );
  for (const d of [1.22, 5, 10, 15, 20, 25]) {
    const t = (d + top.y) / (top.y - bottom.y);
    const p = rope.getPoint(t),
      dir = rope.getTangent(t);
    const at = (a) => p.clone().addScaledVector(dir, a);
    tube(batch, at(-0.16), at(0.16), 0.064, d < 2 ? ash : 0xc64b24, 0.064, 10);
    tube(batch, at(-0.048), at(0.048), 0.067, 0xf5ddb2, 0.067, 10);
    for (const s of sides) {
      const loop = new T.TorusGeometry(0.062, 0.012, 5, 13)
        .rotateX(PI / 2)
        .translate(...at(s * 0.142).toArray());
      batch.add(loop, brass);
    }
  }
  const marker = batch.commit();
  marker.name = "Hardeep bow buoy and descent line";
  marker.layers.enable(1);
  const { position } = marker.geometry.attributes,
    original = position.array.slice();
  const weights = Float32Array.from({ length: position.count }, (_, i) =>
    T.MathUtils.clamp((position.getY(i) - bottom.y) / (-0.91 - bottom.y), 0, 1),
  );
  scene.userData.updateWreck = (time, current) => {
    const { x, z } = base;
    const rise =
      0.065 * sin(0.57 * x + 0.81 * z - 1.59 * time) +
      0.04 * sin(-1.12 * x + 0.68 * z - 1.86 * time) +
      0.022 * sin(1.63 * x + 2.15 * z - 2.41 * time) +
      0.013 * sin(-3.47 * x + 0.32 * z + 3.37 * time);
    const dx = (current?.x || 0) * 0.58 + 0.105 * cos(time * 0.57),
      dz = (current?.z || 0) * 0.58 + 0.128 * sin(time * 0.89);
    for (let i = 0; i < weights.length; i++) {
      const t = weights[i],
        bend = t * (1 - t) * 4;
      const k = i * 3;
      position.setXYZ(
        i,
        original[k] + 0.078 * t * sin(time * 0.73) + dx * bend,
        original[k + 1] + rise * t,
        original[k + 2] + 0.082 * t * cos(time * 0.91) + dz * bend,
      );
    }
    position.needsUpdate = true;
  };
}

// Inert scenery only. The broad distance range is from Thai Wreck Diver.
// Arrange the two silhouettes across different ridges in the game's sand.
// The camera faces back across both so the current carries it away from
// the scene instead of over the nearer object in the first few seconds.
function seabedRemains({ solid, decor, random }, floor) {
  for (const [x, z, a, broken] of [
    [8.85, 139.45, 0.17, false],
    [8.15, 136.3, -0.42, true],
  ]) {
    const y = floor(x, z) + 0.22,
      along = V(cos(a), 0, sin(a));
    along.y =
      (floor(x + along.x, z + along.z) - floor(x - along.x, z - along.z)) *
      0.48;
    along.normalize();
    const localToWorld = new T.Matrix4().makeRotationFromQuaternion(
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), along),
    );
    localToWorld.setPosition(x, y, z);
    const at = (r, t, h) => V(r, t, h).applyMatrix4(localToWorld);
    const section = [
      [0, -1.24],
      [0.091, -1.21],
      [0.18, -1.12],
      [0.241, -0.96],
      [0.27, -0.74],
      [0.272, -0.08],
      [0.263, 0.4],
      [0.193, 0.69],
      [0.102, 0.93],
      [0, 0.96],
    ];
    // Vary rust along the surface, keeping the rounded end readable even
    // through Hardeep's green water. The lower edge darkens into the sand.
    const contour = new T.SplineCurve(
      section.map(([u, v]) => new T.Vector2(u, v)),
    );
    const casing = new T.LatheGeometry(contour.getPoints(36), 42);
    const surface = casing.attributes.position;
    for (let i = 0; i < surface.count; i++) {
      const u = surface.getX(i),
        h = surface.getZ(i),
        t = surface.getY(i);
      const scale =
        1 +
        0.016 * sin(31 * u + 41 * t) * cos(26 * h - 17 * t) +
        0.011 * cos(71 * u + 58 * h + 65 * t);
      surface.setXYZ(i, u * scale, t, h * scale);
    }
    casing.computeVertexNormals();
    solid.add(
      casing.applyMatrix4(localToWorld),
      (color, u, v, w) => {
        const stain =
          sin(u * 8.1 + w * 4) * cos(w * 7.3 - v * 6) +
          0.44 * sin(v * 31 - u * 23);
        color.set(stain < -0.52 ? 0x976438 : broken ? 0x928260 : 0x6c7463);
        color.multiplyScalar(
          (0.89 + 0.21 * stain) *
            (0.45 + 0.75 * T.MathUtils.smoothstep(v - floor(u, w), 0, 0.39)),
        );
      },
      1.3,
      1,
    );
    for (const t of [-0.75, -0.12, 0.37])
      solid.add(
        new T.TorusGeometry(0.274, 0.014, 7, 36)
          .rotateX(PI / 2)
          .translate(0, t, 0)
          .applyMatrix4(localToWorld),
        0xc38450,
      );
    for (let i = 0; i < (broken ? 3 : 4); i++) {
      const theta = (i * PI) / 2 + 0.49;
      const point = (t, r, bend = 0) =>
        at(cos(theta + bend) * r, t, sin(theta + bend) * r);
      const end = broken && i === 1 ? 0.89 : 1.29;
      const p = point(0.54, 0.191),
        q = point(0.78, 0.331),
        r = point(end, 0.336, broken ? 0.31 : 0.046);
      face(solid, [p, q, r, point(end, 0.052, 0.05)], 0xab7044, 0.24, 0.37);
      face(
        solid,
        [p, point(end, 0.052, 0.05), point(0.92, 0.04), point(0.55, 0.12)],
        0x72624c,
        0.3,
        0.3,
      );
      // Edges are rolled and pitted. The second silhouette is missing
      // most of the outer band, leaving its bent plates exposed.
      if (broken && i !== 1) continue;
      const arc = (u, h) => {
        const angle = theta + PI * 0.5 * u;
        const radius =
          0.336 +
          0.009 * sin(7 * angle) +
          0.006 * cos(11 * angle) +
          (h === 0 ? 0.008 : 0);
        return at(
          cos(angle) * radius,
          end + h + 0.011 * sin(15 * angle),
          sin(angle) * radius,
        );
      };
      for (let j = 0; j < 12; j++) {
        const u = j / 12,
          v = (j + 1) / 12;
        face(
          solid,
          [arc(u, -0.156), arc(v, -0.156), arc(v, -0.022), arc(u, -0.022)],
          0x9c613c,
        );
        face(
          decor,
          [arc(u, -0.022), arc(v, -0.022), arc(v, 0), arc(u, 0)],
          0xdbaf74,
        );
      }
    }
    for (let i = 0; i < 122; i++) {
      const t = random() * 1.89 - 1.11,
        theta = PI * 2 * random();
      const j = section.findIndex(([, v]) => v > t),
        [r0, t0] = section[j - 1],
        [r1, t1] = section[j];
      const r = r0 + ((r1 - r0) * (t - t0)) / (t1 - t0),
        p = at(cos(theta) * r, t, sin(theta) * r);
      const radius = 0.009 + 0.029 * random();
      if (p.y < floor(p.x, p.z)) continue;
      const normal = p
        .clone()
        .sub(at(0, t, 0))
        .normalize();
      const orient = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), normal);
      if (i % 4 === 0) {
        // Pale, hollow shells interrupt patches of old corrosion.
        const shell = new T.LatheGeometry(
          [
            [1, -0.18],
            [0.77, 0.46],
            [0.51, 0.76],
            [0.34, 0.64],
            [0, 0.13],
          ].map(([r, h]) => new T.Vector2(r * radius, h * radius)),
          8,
        );
        decor.add(
          shell.applyQuaternion(orient).translate(...p.toArray()),
          (color, u, v, w) => {
            const raised =
              ((u - p.x) * normal.x +
                (v - p.y) * normal.y +
                (w - p.z) * normal.z) /
              radius;
            color
              .set(0xe2c691)
              .multiplyScalar(
                0.17 + 1.17 * T.MathUtils.smoothstep(raised, 0.14, 0.68),
              );
          },
        );
      } else {
        decor.add(
          new T.IcosahedronGeometry(radius, 1)
            .scale(1.24, 0.49, 0.87)
            .applyQuaternion(orient)
            .translate(...p.toArray()),
          [0x6f6639, 0x915136, 0xb88354, 0x898367][i % 4],
        );
      }
    }
  }
}

export function hardeep(ctx, fittings, floor) {
  const { random, decor } = ctx;
  function growth(x, y, z, size) {
    const scale = size * (0.29 + 0.66 * random());
    if (random() < 0.18) {
      // Black long-spined urchins among the exposed ironwork.
      const p = V(x, y, z);
      decor.add(
        new T.IcosahedronGeometry(0.081 * scale, 0).translate(x, y, z),
        0x1d101e,
      );
      for (let i = 0; i < 43; i++) {
        const a = i * 2.4,
          u = random(),
          r = Math.sqrt(1 - u * u);
        const tip = p
          .clone()
          .add(
            V(cos(a) * r, u, sin(a) * r).multiplyScalar(
              scale * (0.17 + 0.185 * random()),
            ),
          );
        face(
          decor,
          [
            p.clone().add(V(0.009, 0, 0.008)),
            tip,
            tip.clone().add(V(0.001, 0, 0.001)),
            p.clone().add(V(-0.008, 0, -0.01)),
          ],
          0x130e1e,
        );
      }
      return;
    }
    const c = new T.Color(
      [0xbb8659, 0xecaa94, 0xdda68a, 0xe0996e, 0xbc6b37][
        Math.floor(random() * 5)
      ],
    ).multiplyScalar(1.64);
    for (let j = 0; j < 3; j++) {
      const r = scale * (0.042 + random() * 0.091),
        h = r * (1.27 + random() * 1.67);
      const stem = new T.LatheGeometry(
        [
          [0, 0],
          [r * 0.62, 0],
          [r, h * 0.68],
          [r * 0.72, h],
          [r * 0.48, h * 0.97],
          [r * 0.32, h * 0.31],
          [0, h * 0.25],
        ].map(([a, b]) => new T.Vector2(a, b)),
        7,
      );
      stem
        .rotateZ((random() - 0.5) * 1.3)
        .rotateY(j * 2.4)
        .translate(x + 0.09 * cos(j * 2.4), y - 0.009, z + 0.09 * sin(j * 2.4));
      decor.add(stem, (paint, u, v, w) =>
        paint
          .copy(c)
          .multiplyScalar(
            0.47 +
              0.73 * T.MathUtils.smoothstep(v - y, 0.01, h) +
              0.12 * sin(u * 72 + w * 49),
          ),
      );
    }
  }
  fittings = { ...fittings, growth };
  shell(ctx, fittings);
  machinery(ctx, fittings);
  cabins(ctx, fittings);
  fouling(ctx, fittings);
  seabedRemains(ctx, floor);
  // Light rubble, black urchins and rusty patches frame a clear patch of
  // sand. The ray has space to settle without intersecting any growth.
  for (let i = 0; i < 85; i++) {
    const a = i * 2.4,
      r = 0.78 + random() * 2.43;
    const x = 8.8 + cos(a) * r,
      z = -12.5 + sin(a) * r;
    const size = 0.021 + random() ** 2 * 0.17;
    const y = floor(x, z);
    decor.add(
      new T.IcosahedronGeometry(size, 1)
        .scale(1.4, 0.59, 0.85)
        .rotateY(a)
        .translate(x, y, z),
      [0x958470, 0xbca384, 0x847156, 0x744f3c][i % 4],
    );
    if (i % 4 === 0) growth(x, y + size * 0.39, z, 0.78);
  }
}

// The openings in the upward-facing port plating break up the shadow inside
// the ship. Paint reflected light across the ribs below each of those holes.
export function agedHull(material) {
  material.customProgramCacheKey = () => "suddhadib-steel";
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 hull;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nhull=position;",
      );
    shader.fragmentShader =
      `varying vec3 hull;
${corrosion}
      ` +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
        vec3 dir=abs(normalize(cross(dFdx(hull),dFdy(hull))));
        vec2 steelUV=dir.y>.62?hull.xz:(dir.x>dir.z?hull.zy:hull.xy);
        vec3 scale=texture2D(map,steelUV*.34).rgb;
        vec3 pits=texture2D(map,steelUV*1.61+vMapUv*.35).rgb;
        vec3 stain=texture2D(map,steelUV*vec2(.081,.14)+vec2(.043,.011)*pits.b).rgb;
        vec3 rust=texture2D(map,steelUV*vec2(2.31,.37)+vec2(.014,.034)*scale.b).rgb;
        vec3 grain=texture2D(map,steelUV*6.5+rust.gb*.008).rgb;
        vec3 crust=texture2D(map,steelUV*1.19+scale.gb*.036).rgb;
        float tarnish=smoothstep(.25,.44,pits.g*.25+scale.b*.40+stain.b*.35);
        vec3 coating=mix(vec3(1.02,.47,.21),vec3(.71,.86,.67),tarnish);
        coating*=.59+.71*scale.b+.44*stain.b;
        coating=mix(coating,vec3(.48,.55,.185),smoothstep(.4,.63,pits.b*.63+rust.b*.37));
        coating=mix(coating,vec3(1.8,1.25,.83),smoothstep(.53,.68,stain.b*.29+pits.b*.51+scale.b*.2));
        float growth=smoothstep(.39,.55,grain.g*.24+crust.b*.38+scale.b*.24+rust.b*.14);
        vec3 colorPatch=mix(vec3(1.74,.55,.225),vec3(1.5,1.24,.86),smoothstep(.28,.52,stain.g));
        coating=mix(coating,colorPatch,growth*.77);
        coating*=.55+.79*grain.g+.34*crust.b;
        float relief=pitRelief(steelUV,grain,coating);
        float seam=abs(fract((dir.x>.7?hull.y:hull.x)*.91+.008*rust.g)-.5);
        float plate=abs(fract(hull.z*.247+.45*floor(hull.y*.91))-.5);
        float rivets=length(vec2(seam,abs(fract(hull.z*4.3)-.5)*.22));
        // Keep the grid of riveted hull plates off the detached props.
        if (hull.z>100.) {
          float flakes=smoothstep(.34,.61,crust.b*.48+stain.b*.32+pits.g*.2);
          coating=mix(vec3(.86,.94,.79),vec3(1.85,.84,.48),flakes);
          coating*=.61+.92*scale.g+.58*grain.g;
        } else {
          coating*=.74+.38*rust.g+.77*(1.-smoothstep(.009,.031,rivets));
          coating*=.42+.58*smoothstep(.002,.018,min(seam,plate*3.1));
        }
        float y=max(-16.2-hull.y,0.);
        vec2 ray=hull.xz+vec2(.089,.123)*y;
        float lit=max(1.-smoothstep(1.,1.93,abs(ray.y+20.5)),
          max(1.-smoothstep(2.76,3.8,abs(ray.y-1.5)),1.-smoothstep(1.9,2.83,abs(ray.y-18.5))));
        lit*=1.-smoothstep(.91,1.73,abs(ray.x-.82));
        float shade=smoothstep(.33,1.57,y)*(1.-smoothstep(2.48,3.25,hull.x));
        shade*=1.-smoothstep(25.,32.,abs(hull.z));
        float ports=1.-smoothstep(.19,.59,length(vec2(ray.x-1.71,mod(ray.y+.5,2.)-1.)));
        float sand=smoothstep(24.2,26.97,-hull.y)*(1.-smoothstep(38.,40.,hull.z));
        diffuseColor.rgb*=coating*(.99+.97*pits.g)*(1.-shade*(.74-1.46*lit-.92*ports));
        diffuseColor.rgb*=1.-.55*sand;
      `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
        #include <normal_fragment_maps>
        normal=normalize(normal+vec3(pits.g-.33,rust.b-.35,scale.b-.42)*.54+
          vec3(grain.b-.37,crust.b-.43,grain.g-.47)*.49);
        normal=normalize(normal-vec3(dFdx(relief),dFdy(relief),0.)*.62);
      `,
        );
  };
}
