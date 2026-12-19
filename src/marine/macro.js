import * as T from "three";
import { generator } from "../environment/terrain.js";

const tau = Math.PI * 2;
const up = new T.Vector3(0, 1, 0);
const vec = (x, y, z) => new T.Vector3(x, y, z);
const sides = [-1, 1];
const ivory = 0xfff1d7,
  ink = 0x15111c,
  vermilion = 0xe33617;

// Each animal is modelled at a unit body length. A single indexed mesh
// combines its separate anatomical parts, with per-vertex motion weights.
function anatomy(build) {
  const points = [],
    colors = [],
    indices = [],
    motion = [];
  const paint = new T.Color();
  function surface(rows, columns, sample, wrap = true) {
    const start = motion.length;
    const stride = wrap ? columns : columns + 1;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j < stride; j++) {
        const [x, y, z, color, shade = 1, flex = 0] = sample(
          i / rows,
          j / columns,
        );
        points.push(x, y, z);
        paint.set(color).multiplyScalar(shade).toArray(colors, colors.length);
        motion.push(flex);
        if (!i || j === columns) continue;
        const a = start + stride * i + j,
          b = a + ((j + 1) % stride) - j;
        indices.push(a - stride, a, b, b, b - stride, a - stride);
      }
    }
  }
  function bulb(x, y, z, a, b, c, color, n = 8) {
    surface(Math.max(4, n / 2), n, (u, v) => {
      const h = 2 * u - 1,
        r = Math.sqrt(1 - h * h);
      const shade = 0.72 + 0.25 * h;
      return [
        x + a * r * Math.cos(v * tau),
        y + b * h,
        z + c * r * Math.sin(v * tau),
        typeof color === "function" ? color(h) : color,
        shade,
      ];
    });
  }
  function tube(path, radius, color, n = 10, m = 7, sway = 0) {
    const curve = new T.CatmullRomCurve3(path.map((p) => vec(...p)));
    const frames = curve.computeFrenetFrames(n, false);
    const centers = curve.getSpacedPoints(n);
    surface(n, m, (u, v) => {
      const i = Math.round(u * n),
        r = typeof radius === "function" ? radius(u) : radius;
      const p = centers[i]
        .clone()
        .addScaledVector(frames.normals[i], r * Math.sin(tau * v))
        .addScaledVector(frames.binormals[i], r * Math.cos(tau * v));
      return [
        p.x,
        p.y,
        p.z,
        typeof color === "function" ? color(u, v) : color,
        1,
        sway * u * u,
      ];
    });
  }
  build({ surface, bulb, tube }, generator(351));
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("flex", new T.Float32BufferAttribute(motion, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Thai identification plates and the Koh Tao sea slug survey:
// https://www.nstda.or.th/brt/images/book/039.pdf#page=81
// https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966/
// https://www.notroublesjustbubbles.com/marine-life/swollen-phyllidia
function slug(kind) {
  return ({ surface, bulb, tube }, rng) => {
    const spotted = kind === "jorunna",
      gold = kind === "ocellata";
    const nigra = kind === "nigra",
      elegans = kind === "elegans",
      sky = kind === "coelestis";
    const pink = kind === "pustulosa" || nigra;
    const horn = spotted || pink ? ink : 0xffb320;
    const bend = (x) => 0.038 * Math.sin(7 * x + 0.8);
    function shape(x) {
      return Math.max(0, 1 - (x * 2) ** 2) ** 0.44 * (1 + 0.14 * x);
    }
    const crest = (x, z) =>
      0.052 + 0.141 * Math.sqrt(Math.max(0, shape(x) ** 2 - (z / 0.219) ** 2));
    surface(76, 48, (u, v) => {
      const x = u - 0.5,
        z = 0.219 * Math.sin(tau * v) * shape(x),
        h = Math.cos(tau * v);
      let color = spotted ? ivory : gold ? 0xff910d : ink;
      if (
        !spotted &&
        !gold &&
        !pink &&
        Math.cos(z * 46 + 0.4 * Math.sin(24 * x)) > 0.11
      )
        color = 0x7ba3b4;
      if (sky || elegans) {
        const flank = Math.abs(z) / Math.max(0.02, shape(x));
        const stripe =
          Math.abs(flank - 0.108 + 0.018 * Math.cos(15 * x)) < 0.027;
        const cross =
          elegans && flank > 0.12 && Math.cos(x * 53 + 12 * flank) > 0.53;
        color =
          stripe || cross || (sky && flank < 0.018 && x > -0.2)
            ? ink
            : sky
              ? 0x99b6d6
              : 0xb7add0;
      }
      const edge = 0.009 * Math.cos(39 * x + v * tau * 2) * (1 - h * h);
      return [
        x,
        0.052 + (h > 0 ? 0.141 : 0.068) * h * shape(x) + edge,
        z + bend(x),
        color,
        0.68 + 0.46 * h,
      ];
    });
    bulb(0, 0.021, 0, 0.448, 0.05, 0.127, spotted ? 0xbba184 : 0x2e2731, 16);
    // A pair of lamellate rhinophores, inclined toward the head.
    for (const side of sides) {
      const x = 0.33,
        y = crest(x, 0.068),
        z = bend(x) + side * 0.068;
      tube(
        [
          [x, y - 0.039, z],
          [x + 0.004, y + 0.048, z],
          [x + 0.032, y + 0.113, z + side * 0.008],
          [x + 0.024, y + 0.145, z + side * 0.009],
        ],
        (t) =>
          t < 0.43
            ? 0.016
            : (0.028 + 0.004 * Math.cos(65 * t)) *
              Math.sin(Math.PI * ((t - 0.25) / 0.75)) ** 0.42,
        (t) => (spotted && t < 0.46 ? ivory : horn),
        32,
        10,
        0.009,
      );
    }
    if (spotted) {
      // Pigment follows the mantle even on its sharply curved sides.
      for (let row = -1; row <= 1; row++) {
        for (let j = 0; j < 6; j++) {
          const centerX = (j - 2.5) * 0.133 + 0.042 * (rng() - 0.5);
          const centerZ = row * 0.117 * shape(centerX) + 0.041 * (rng() - 0.5);
          const radius = 0.023 + 0.025 * rng();
          surface(3, 20, (u, v) => {
            const r =
              (0.5 + 0.5 * u) *
              radius *
              (1 + 0.09 * Math.cos(tau * (4 * v + centerX)));
            const x = centerX + r * Math.cos(tau * v);
            const z = centerZ + r * Math.sin(tau * v) * 0.84;
            const a = Math.asin(
              T.MathUtils.clamp(z / (0.219 * shape(x)), -1, 1),
            );
            const edge = 0.009 * Math.cos(39 * x + 2 * a) * Math.sin(a) ** 2;
            return [x, crest(x, z) + edge + 0.0015, z + bend(x), ink];
          });
        }
      }
      // Unlike the phyllidiids below, Jorunna has exposed posterior gills.
      for (let j = 0; j < 7; j++) {
        const a = (j * tau) / 7,
          dx = Math.cos(a),
          dz = Math.sin(a);
        const stem = (u, w = 0) => [
          -0.28 - dx * (0.025 + u * 0.078) + dz * w,
          0.141 + 0.132 * u,
          bend(-0.28) + dz * (0.025 + u * 0.078) + dx * w,
        ];
        tube(
          [stem(0), stem(0.5), stem(1)],
          (u) => 0.012 - 0.008 * u,
          ink,
          6,
          5,
          0.009,
        );
        for (let i = 2; i <= 8; i++) {
          for (const side of sides) {
            const t = i / 10;
            tube(
              [
                stem(t),
                stem(t + 0.11, side * 0.022),
                stem(t + 0.2, side * 0.024),
              ],
              (u) => 0.007 * (1 - u),
              ink,
              3,
              4,
              0.004,
            );
          }
        }
      }
      return;
    }
    for (let row = -2; row <= 2; row++) {
      const n = gold ? 7 : sky && !row ? 5 : nigra ? 13 : 10;
      for (let i = 0; i < n; i++) {
        const x =
          (i / (n - 1) - 0.5) * (0.84 - 0.067 * Math.abs(row)) +
          (rng() - 0.5) * 0.033;
        if (x > 0.26 && x < 0.4 && Math.abs(row) === 1) continue;
        const side = row * 0.075 * shape(x) + (rng() - 0.5) * 0.02,
          z = side + bend(x),
          y = crest(x, side);
        const r =
          (0.031 + rng() * 0.017) *
          (1 - 0.094 * Math.abs(row)) *
          (nigra ? 0.66 : 1);
        if (gold && Math.abs(row) === 1 && i % 2 === 0) {
          bulb(x, y - 0.006, z, r * 1.58, 0.03, r * 1.58, ivory, 12);
          bulb(x, y + 0.005, z, r * 1.27, 0.028, r * 1.27, ink, 12);
        }
        const yellow = sky ? !row : Math.abs(row) < 2 && rng() > 0.22;
        bulb(x, y, z, r, r * (1.14 + rng() * 0.48), r * 0.92, (h) =>
          nigra
            ? h > 0.44
              ? 0xffbed8
              : 0xb2628b
            : elegans
              ? h > 0.63 && yellow
                ? 0xfad67a
                : 0xd8cce6
              : pink
                ? h > 0.22
                  ? 0xf09ac3
                  : 0x89476b
                : gold
                  ? 0xffeed3
                  : yellow && h > 0.47
                    ? 0xffbe00
                    : 0xa8c9d8,
        );
        if (pink && !nigra)
          bulb(
            x + 0.022,
            y + 0.013,
            z + r * 0.6,
            r * 0.67,
            r * 0.9,
            r * 0.65,
            0xc46b98,
          );
      }
    }
  };
}

// Additional dorids. Use a separate mantle above the tapered foot. Sampling
// around the rim in polar coordinates keeps even a fine border continuous
// around the head, behind the branchial plume and along the curled edges.
function dorid(kind) {
  return ({ surface, tube }, rng) => {
    const frill = kind === "atromarginata",
      lines = kind === "emma",
      kanga = kind === "kanga",
      blue = kind === "infucata",
      gem = kind === "geminus",
      chocolate = kind === "tryoni",
      red = kind === "fidelis",
      white = kind === "sinensis";
    const width = gem ? 0.235 : frill ? 0.122 : white || lines ? 0.148 : 0.17;
    const base = gem
      ? 0xe9a562
      : chocolate
        ? 0xba7653
        : blue
          ? 0x80acae
          : kanga
            ? 0xc5e5ee
            : frill
              ? 0xffdfa3
              : ivory;
    const horn =
      frill || red
        ? ink
        : gem
          ? 0xe29e2b
          : white
            ? 0x982250
            : lines || blue
              ? 0xbd3414
              : kanga
                ? 0x252851
                : 0x703353;
    const curve = (x) => Math.sin(x * 8 + 0.45) * (frill ? 0.064 : 0.034);
    const rise = (x) => 0.108 + 0.053 * Math.cos((x - 0.11) * 4.4);
    const mantle = (r, a) => {
      const f = Math.sin(a * 11 + 0.47) + 0.39 * Math.sin(a * 17);
      const ripple = r ** 3 * f;
      const x = 0.054 + 0.434 * r * Math.cos(a);
      const z =
        width *
        r *
        Math.sin(a) *
        (1 + 0.18 * Math.cos(2 * a)) *
        (1 + ripple * (frill ? 0.27 : 0.095));
      const y =
        rise(x) +
        0.032 * (1 - r * r) +
        ripple * (frill ? 0.066 : 0.022) +
        0.016 * r * Math.sin(a * 5);
      return [x, y, curve(x) + z];
    };
    // From the ventral foot up to the overhanging mantle.
    surface(58, 28, (u, v) => {
      const x = u - 0.5,
        h = Math.cos(tau * v),
        w = Math.sin(tau * v),
        size = Math.sin(Math.PI * u) ** 0.42 * (0.54 + 0.76 * u);
      return [
        x,
        (0.49 + 0.56 * h) * rise(x) * Math.min(1, size * 1.8),
        curve(x) + w * width * 0.74 * size,
        chocolate && u < 0.2 ? ivory : base,
        0.77 + 0.24 * h,
      ];
    });
    const pigment = (r, a, x, z) => {
      if (frill) return r > 0.97 ? ink : r > 0.88 ? ivory : base;
      if (red) {
        const boundary = 0.68 + 0.11 * Math.sin(7 * a);
        return r > boundary + 0.065 ? 0xd63714 : r > boundary ? 0x341725 : base;
      }
      if (white) return r > 0.93 ? 0x76234f : r > 0.86 ? 0xf5b724 : base;
      if (lines)
        return r > 0.953 ||
          Math.abs(z + 0.004 * Math.sin(20 * x)) < 0.006 ||
          Math.abs(Math.abs(z) - 0.059 * (1 - 0.8 * r * r)) < 0.005
          ? 0x81204e
          : base;
      if (gem)
        return r > 0.948
          ? ivory
          : r > 0.873
            ? 0x9886ba
            : r > 0.788
              ? 0xffc927
              : base;
      if (chocolate && r > 0.955) return 0x612346;
      if (blue && Math.sin(46 * x + z * 17) + Math.sin(65 * z + 9 * x) > 0.59)
        return 0x385360;
      return base;
    };
    surface(40, 108, (u, v) => {
      const r = u,
        a = v * tau,
        [x, y, z] = mantle(r, a);
      return [
        x,
        y,
        z,
        pigment(r, a, x, z - curve(x)),
        1.03 + 0.08 * Math.cos(7 * a) * r,
        0.009 * r ** 5,
      ];
    });
    // Rings of pigment drape over the back, including its corrugated edge.
    if (gem || chocolate || blue || kanga) {
      const eye = gem || chocolate;
      const cells = eye ? 4 : 7;
      for (let i = -cells; i <= cells; i++)
        for (let j = -cells; j <= cells; j++) {
          const px = (i + 0.68 * (rng() - 0.5)) / (cells + 1),
            pz = (j + 0.66 * (rng() - 0.5)) / (cells + 1);
          if (Math.hypot(px, pz) > (gem ? 0.7 : 0.866)) continue;
          const radius = (0.64 + 0.55 * rng()) * (eye ? 0.028 : 0.011);
          const center = eye ? 0x2b1736 : rng() > 0.48 ? 0xffc427 : 0x1c2147;
          surface(4, 13, (u, v) => {
            const dx = px + (u * radius * Math.cos(v * tau)) / 0.434,
              dz = pz + (u * radius * Math.sin(v * tau)) / width;
            const [x, y, z] = mantle(Math.hypot(dx, dz), Math.atan2(dz, dx));
            return [
              x,
              y + 0.0019,
              z,
              eye && u > 0.5 ? ivory : center,
              1.05,
              0.009 * (dx * dx + dz * dz) ** 2.5,
            ];
          });
        }
    }
    for (const side of sides) {
      const x = 0.336,
        z = curve(x) + side * width * 0.36,
        y = rise(x);
      tube(
        [
          [x, y - 0.03, z],
          [x, y + 0.065, z],
          [x + 0.023, y + 0.125, z + 0.013 * side],
          [x + 0.031, y + 0.163, z + 0.014 * side],
        ],
        (u) =>
          u < 0.37
            ? 0.013
            : (0.024 + 0.003 * Math.cos(u * 66)) *
              Math.sin(((u - 0.29) / 0.71) * Math.PI) ** 0.44,
        (u) => (u < 0.36 ? base : u > 0.95 && !red ? ivory : horn),
        32,
        9,
        0.007,
      );
    }
    const x = -0.179,
      count = white || red ? 7 : 10;
    const gill = gem || chocolate ? 0x855033 : horn;
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count,
        dx = Math.cos(a),
        dz = Math.sin(a),
        height = (0.14 + 0.06 * rng()) * (white ? 0.72 : 1);
      const stem = (u, w = 0) => [
        x - 0.05 * u + dx * (0.018 + 0.072 * u) - w * dz,
        rise(x) - 0.013 + height * u,
        curve(x) + dz * (0.018 + 0.06 * u) + w * dx,
      ];
      tube(
        [stem(0), stem(0.6), stem(1)],
        (u) => 0.012 * (1 - 0.81 * u),
        gill,
        7,
        6,
        0.015,
      );
      for (const s of sides)
        for (let j = 2; j < 7; j++) {
          const t = j / 8,
            w = s * 0.017 * Math.sin(t * 3.1);
          tube(
            [stem(t), stem(t + 0.085, w * 0.86), stem(t + 0.162, w)],
            (u) => 0.005 * (1 - u),
            red || white ? gill : kanga && j === 5 ? 0xffcb17 : ivory,
            3,
            4,
            0.012 * t,
          );
        }
    }
  };
}

// Pteraeolidia has paired, repeated clusters of cerata along a slender
// body in place of the single gill plume of the dorids.
function dragon({ surface, tube }, rng) {
  const curve = (x) => 0.067 * Math.sin(8 * x + 0.5);
  const steel = 0x675475,
    cobalt = 0x5f76c4;
  surface(70, 20, (u, v) => {
    const x = u - 0.5,
      r = 0.043 * Math.sin(Math.PI * u) ** 0.34 * (0.61 + 0.7 * u);
    return [
      x,
      r * (0.89 + Math.cos(tau * v)),
      curve(x) + r * Math.sin(tau * v),
      Math.cos(3 * tau * v) > 0.45 ? ivory : steel,
    ];
  });
  for (const s of sides) {
    for (let j = 0; j < 13; j++) {
      const x = 0.304 - j * 0.056,
        f = Math.sin((j + 2) * 0.201) ** 0.55;
      for (let i = 0; i < 6; i++) {
        const z = curve(x) + 0.02 * s,
          length = f * (0.75 + 0.33 * rng()),
          angle = (i - 2.5) * 0.41;
        const stalk = (t) => [
          x + t * (0.045 * Math.sin(angle) - 0.048 * t),
          0.041 + length * t * (0.076 + 0.062 * Math.cos(2 * angle)),
          z + s * t * length * (0.03 + 0.106 * (i / 5)),
        ];
        tube(
          [stalk(0), stalk(0.55), stalk(1)],
          (t) => 0.012 * length * (1 - t ** 3),
          (t) =>
            t > 0.87 ? ivory : t > 0.42 ? cobalt : t > 0.25 ? 0xb8caf8 : steel,
          7,
          5,
          0.013,
        );
      }
    }
    for (const horn of [false, true]) {
      const x = horn ? 0.383 : 0.45,
        y = horn ? 0.19 : 0.056,
        z = curve(x);
      tube(
        [
          [x, 0.037, z + 0.02 * s],
          [x + 0.027, y * 0.74, z + 0.045 * s],
          [x + (horn ? 0.04 : 0.126), y, z + (horn ? 0.05 : 0.123) * s],
        ],
        (t) => 0.012 * (1 - 0.72 * t),
        (t) => (Math.cos(18 * t) > 0.2 ? 0x64327a : ivory),
        20,
        6,
        0.011,
      );
    }
  }
}

// Linckia laevigata has slender cylindrical arms. The cream plates on
// Fromia monilis are individual ossicles set in a red reticulated skin.
// https://thai-scuba.com/wp/project/sea-stars/
function star(tiled) {
  return ({ surface, bulb }, rng) => {
    const color = tiled ? 0xe54425 : 0x216dc4;
    bulb(0, 0.042, 0, 0.112, 0.061, 0.111, color, 16);
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5 + 0.11 * rng(),
        dx = Math.cos(a),
        dz = Math.sin(a);
      const bend = (rng() - 0.5) * 0.098,
        length = 0.452 + 0.055 * rng();
      const p = (t, y, w) => {
        const r = 0.05 + t * (length - 0.05);
        w += bend * Math.sin(4 * t);
        return [r * dx - w * dz, y, r * dz + w * dx];
      };
      const width = (t) =>
        (tiled ? 0.09 - 0.058 * t : 0.057 - 0.027 * t) * Math.sqrt(1 - t ** 14);
      surface(24, 14, (t, v) => {
        const h = Math.cos(tau * v),
          w = width(t);
        return [
          ...p(
            t,
            0.036 - 0.016 * t + w * h * (tiled ? 0.74 : 1),
            w * Math.sin(tau * v),
          ),
          color,
          (0.83 + 0.39 * h) * (0.8 + 0.35 * rng()),
        ];
      });
      for (let row = -1; row <= 1; row++) {
        const n = tiled ? 11 : 13;
        for (let j = 1; j < n; j++) {
          const t = (j + 0.3 * rng()) / n,
            w = width(t);
          const r = tiled ? w * (row === 0 ? 0.39 : 0.26) : 0.004;
          const pos = p(
            t,
            0.036 - 0.016 * t + w * (row === 0 ? 1 : 0.8) * (tiled ? 0.74 : 1),
            row * 0.61 * w,
          );
          bulb(
            ...pos,
            r,
            0.48 * r,
            r,
            tiled ? (t > 0.84 ? 0xe25e31 : 0xffdb9f) : 0x30558f,
            tiled ? 6 : 4,
          );
        }
      }
    }
    bulb(0.035, 0.099, -0.023, 0.011, 0.006, 0.011, tiled ? ivory : 0xb6a884);
  };
}

// Tridacna maxima, including the wavy interlocking valves, patterned
// exposed mantle, inhalant slit and raised exhalant siphon.
// https://www.coralmagazine.com/2015/03/27/tridacna-city-thailands-koh-tao/
function clam({ surface, bulb }, rng) {
  const fold = (x) => Math.sin(29 * x + Math.sin(9 * x) * 0.62);
  const span = (x) => Math.sqrt(Math.max(0, 1 - 4 * x * x));
  for (const side of sides) {
    surface(
      68,
      17,
      (u, v) => {
        const x = u - 0.5,
          r = span(x),
          w = fold(x);
        const ridge = 0.006 * Math.cos(v * 67 + 5 * x) * v;
        return [
          x * (0.51 + 0.49 * v),
          -0.14 + (0.14 + (0.23 + 0.055 * w) * r) * v,
          side * r * (0.05 + 0.174 * Math.sin(v * 2.15) + 0.033 * w + ridge),
          0xcfa773,
          0.42 + 0.45 * v + 0.14 * w + ridge * 21,
        ];
      },
      false,
    );
    surface(
      112,
      25,
      (u, v) => {
        const x = u - 0.5,
          r = span(x),
          w = fold(x);
        const lace =
          Math.sin(x * 67 + Math.sin(v * 11) * 0.9 + v * 4) +
          Math.cos(v * 52 - 4 * w) +
          1.1 * (rng() - 0.5);
        const color =
          lace > 1.48
            ? 0x98ead4
            : lace > 0.38
              ? 0x20bbc5
              : lace < -0.9
                ? 0x162449
                : 0x12599a;
        return [
          x,
          r * (0.236 + 0.053 * w + 0.049 * Math.sin(3.28 * v)) - 0.006,
          side * r * (0.016 + 0.214 * v + 0.035 * v * w),
          v > 0.93 ? 0x182949 : color,
          0.61 + 0.51 * Math.sin(3 * v),
          -0.002 - v * 0.008,
        ];
      },
      false,
    );
    for (let i = 0; i < 33; i++) {
      const x = (i - 16) / 35,
        w = fold(x),
        r = span(x);
      bulb(
        x,
        r * (0.237 + 0.053 * w),
        side * r * (0.215 + 0.032 * w),
        0.009,
        0.009,
        0.009,
        0x52d9eb,
        6,
      );
    }
  }
  bulb(0, 0.083, 0, 0.465, 0.109, 0.125, 0x061629, 24);
  bulb(-0.14, 0.23, 0, 0.1, 0.021, 0.045, 0x061322, 16);
  surface(12, 24, (t, v) => {
    const w = 0.051 - 0.022 * t;
    return [
      0.202 + w * Math.cos(v * tau),
      0.182 + 0.089 * Math.sin(t * 2.28),
      w * Math.sin(v * tau),
      t < 0.5 ? 0x447fa1 : 0x092d5a,
      1,
      -0.007,
    ];
  });
  bulb(0.202, 0.232, 0, 0.028, 0.014, 0.028, 0x041325);
}

// Stenopus hispidus. The enlarged third pair of legs carries the pincers.
// https://www.islandtravelkohtao.com/diving-courses-learning/koh-tao-marine-life
// https://www.youtube.com/watch?v=5Rf2nh8SHiU
function shrimp({ bulb, tube }) {
  const bands = (t) => (Math.sin(t * 19) > 0.12 ? vermilion : ivory);
  tube(
    [
      [-0.455, 0.08, 0],
      [-0.31, 0.151, 0],
      [-0.22, 0.232, 0],
      [-0.106, 0.238, 0],
      [0.117, 0.216, 0],
      [0.305, 0.185, 0],
    ],
    (t) => 0.041 + 0.067 * Math.sin(2.39 * t),
    bands,
    40,
    16,
  );
  tube(
    [
      [0.24, 0.216, 0],
      [0.36, 0.241, 0],
      [0.5, 0.265, 0],
    ],
    (t) => 0.04 * (1 - t),
    vermilion,
  );
  for (let i = -2; i <= 2; i++)
    bulb(
      -0.436,
      0.072,
      0.044 * i,
      0.087,
      0.025,
      0.035,
      i % 2 === 0 ? vermilion : ivory,
    );
  for (const side of sides) {
    const p = (x, y, z) => [x, y, z * side];
    bulb(...p(0.28, 0.228, 0.079), 0.04, 0.035, 0.04, ink, 10);
    bulb(...p(0.29, 0.247, 0.102), 0.011, 0.011, 0.011, ivory);
    for (let i = 0; i < 4; i++) {
      const x = -0.19 + i * 0.109;
      tube(
        [
          p(x, 0.187, 0.054),
          p(x - 0.08, 0.182, 0.19),
          p(1.7 * x, 0.226, 0.31),
          p(1.8 * x - 0.032, 0.089, 0.41),
          p(1.96 * x, 0.001, 0.47),
        ],
        (t) => 0.017 - 0.015 * t,
        bands,
        21,
        6,
      );
    }
    tube(
      [
        p(0.093, 0.171, 0.058),
        p(0.128, 0.147, 0.19),
        p(0.082, 0.294, 0.31),
        p(0.34, 0.283, 0.456),
        p(0.524, 0.28, 0.39),
      ],
      (t) => 0.028 + 0.025 * Math.sin(t * tau) ** 2,
      bands,
      24,
      8,
    );
    for (const part of sides) {
      tube(
        [
          p(0.49, 0.28, 0.406),
          p(0.59, 0.28 + part * 0.047, 0.354),
          p(0.68, 0.28 + part * 0.011, 0.28),
        ],
        (t) => 0.032 * (1 - t),
        (t) => (t < 0.42 ? vermilion : ivory),
      );
    }
    for (let j = 0; j < 2; j++) {
      tube(
        [
          p(0.281, 0.23, 0.059),
          p(0.53, 0.32, 0.166),
          p(0.8, 0.53, 0.41 + j * 0.17),
          p(1.3 - j * 0.45, 0.48, 0.62 + j * 0.64),
          p(1.69 - j * 0.79, 0.23, 0.742 + j * 0.87),
        ],
        (t) => 0.009 - 0.006 * t,
        ivory,
        25,
        5,
        0.15,
      );
    }
  }
}

// Lengths exclude shrimp antennae. Ranges and relative abundance guide
// procedural placement only. These are not counts or sighting records.
const varicose = {
  name: "Phyllidia varicosa",
  build: slug("varicosa"),
  size: 0.108,
  depth: 34,
};
const ocellate = {
  name: "Phyllidia ocellata",
  build: slug("ocellata"),
  size: 0.064,
  depth: 26,
};
const spotted = {
  name: "Jorunna funebris",
  build: slug("jorunna"),
  size: 0.087,
  depth: 35,
};
const pustulose = {
  name: "Phyllidiella pustulosa",
  build: slug("pustulosa"),
  size: 0.061,
  depth: 35,
};
// The "cf." follows the Koh Tao survey's tentative identification of
// the spotted, blue-crowned form. See docs/reef.md for distribution notes.
const geminus = {
  name: "Goniobranchus geminus",
  build: dorid("geminus"),
  size: 0.054,
  depth: 29,
};
const sinensis = {
  name: "Goniobranchus sinensis",
  build: dorid("sinensis"),
  size: 0.046,
  depth: 23,
};
const fidelis = {
  name: "Goniobranchus fidelis",
  build: dorid("fidelis"),
  size: 0.044,
  depth: 24,
};
const tryoni = {
  name: "Hypselodoris tryoni",
  build: dorid("tryoni"),
  size: 0.073,
  depth: 33,
};
const infucata = {
  name: "Hypselodoris infucata",
  build: dorid("infucata"),
  size: 0.049,
  depth: 31,
};
const kanga = {
  name: "Hypselodoris cf. kanga",
  build: dorid("kanga"),
  size: 0.055,
  depth: 28,
};
const emma = {
  name: "Hypselodoris emma",
  build: dorid("emma"),
  size: 0.043,
  depth: 24,
};
const blackEdge = {
  name: "Doriprismatica atromarginata",
  build: dorid("atromarginata"),
  size: 0.063,
  depth: 30,
};
const blueDragon = {
  name: "Pteraeolidia semperi",
  build: dragon,
  size: 0.108,
  depth: 29,
};
const elegans = {
  name: "Phyllidia elegans",
  build: slug("elegans"),
  size: 0.052,
  depth: 27,
};
const nigra = {
  name: "Phyllidiella nigra",
  build: slug("nigra"),
  size: 0.053,
  depth: 32,
};
const coelestis = {
  name: "Phyllidia coelestis",
  build: slug("coelestis"),
  size: 0.06,
  depth: 30,
};

// Distinct regional species pools. Bay species prefer shallow sites. Wreck
// macro subjects use the surrounding reef, outside the steelwork.
function nudibranchs(site) {
  if (site.sea === "Gulf of Thailand") {
    if ([6, 7, 12, 18].includes(site.index))
      return [kanga, tryoni, nigra, blueDragon];
    if ([13, 14, 15, 16, 17, 19].includes(site.index))
      return [sinensis, elegans, blackEdge, infucata, kanga, fidelis];
    if ([10, 11, 40].includes(site.index)) return [infucata, tryoni, nigra];
    if ([33, 34, 35, 36].includes(site.index))
      return [sinensis, blackEdge, elegans, fidelis];
    return [tryoni, nigra, blueDragon, infucata];
  }
  if ([0, 4, 5, 8, 20, 22, 23, 28].includes(site.index))
    return [geminus, blueDragon, coelestis, infucata, fidelis, emma];
  if ([1, 2, 3, 24, 25, 26].includes(site.index))
    return [coelestis, emma, blackEdge, geminus];
  return [fidelis, infucata, blueDragon, blackEdge];
}
const blue = {
  name: "Blue sea star",
  build: star(false),
  size: 0.326,
  depth: 25,
};
const mosaic = {
  name: "Tiled sea star",
  build: star(true),
  size: 0.137,
  depth: 31,
};
const maxima = { name: "Maxima clam", build: clam, size: 0.318, depth: 16 };
const boxer = {
  name: "Banded coral shrimp",
  build: shrimp,
  size: 0.087,
  depth: 36,
};
function community(site) {
  const gulf = site.sea === "Gulf of Thailand";
  const local = gulf ? spotted : varicose;
  if ([9, 10, 11, 40].includes(site.index))
    return [boxer, local, pustulose, mosaic, boxer, local];
  if ([6, 7, 12, 18, 22, 30, 34].includes(site.index))
    return [local, boxer, pustulose, ocellate, mosaic, local, boxer];
  if ([3, 14, 19, 24, 26, 27, 31, 36].includes(site.index))
    return [mosaic, pustulose, boxer, local, blue, mosaic, local];
  if ([13, 15, 17, 20, 21, 25, 28, 29, 32, 33, 37, 38, 39].includes(site.index))
    return [maxima, blue, ocellate, boxer, local, maxima, mosaic, blue];
  return [local, mosaic, boxer, ocellate, pustulose, blue, local, boxer];
}

// The terrain sampler does not include the separate arch and ship meshes.
function nearLandmark(index, x, z) {
  switch (index) {
    case 3:
      return x > -36 && x < 40 && z > -33 && z < 34;
    case 6:
      return Math.hypot(x + 20, z) < 12 || Math.hypot(x - 14, z + 29) < 11;
    case 7:
      return Math.hypot(x + 16, z + 6) < 14;
    case 9:
      return Math.abs(x) < 16 && Math.abs(z) < 47;
    case 10:
      return Math.abs(x) < 12 && Math.abs(z) < 56;
    case 40:
      return Math.abs(x) < 19 && Math.abs(z) < 39;
    case 21:
      return x > -57 && x < -31 && z > 34 && z < 46;
    case 11:
      return Math.abs(x) < 7 && Math.abs(z) < 27;
    default:
      return false;
  }
}

// Index nearby colonies and stone instances just once. Macro subjects are
// centimetres long, so a single plate of coral could hide an entire animal.
function occupancy(scene) {
  const cells = new Map();
  const cell = (x) => Math.floor(x / 3);
  const key = (i, j) => i + j * 256;
  function reserve(x, z, r) {
    const k = key(cell(x), cell(z));
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push({ x, z, r });
  }
  for (const { p, scale, speciesIndex } of scene.userData.colonies ?? []) {
    const radius =
      [0.54, 0.68, 0.69, 0.46, 0.77, 0.53, 0.48, 0.36, 0.69][speciesIndex] ??
      0.66;
    reserve(p.x, p.z, scale * radius);
  }
  const matrix = new T.Matrix4();
  for (const mesh of scene.children) {
    if (!mesh.isInstancedMesh || mesh.name || !mesh.count) continue;
    for (let j = 0; j < mesh.count; j++) {
      mesh.getMatrixAt(j, matrix);
      reserve(
        matrix.elements[12],
        matrix.elements[14],
        matrix.getMaxScaleOnAxis() * 1.1,
      );
    }
  }
  function clear(x, z, r) {
    for (let j = cell(z) - 1; j <= cell(z) + 1; j++) {
      for (let i = cell(x) - 1; i <= cell(x) + 1; i++) {
        const objects = cells.get(key(i, j));
        if (!objects) continue;
        for (const o of objects) {
          if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + r) ** 2) return false;
        }
      }
    }
    return true;
  }
  return { reserve, clear };
}

// Sample only broad, upward steel next to the three exposed breaks in the
// port plating. Hold edges and the central planking share this coordinate
// system. The ship is already baked into world coordinates by the shipyard.
function wreckPerches(scene) {
  const hull = scene.children.find(
    (m) => m.material?.customProgramCacheKey?.() === "suddhadib-steel",
  );
  if (!hull) return [];
  const { position } = hull.geometry.attributes,
    indices = hull.geometry.index.array;
  const triangle = new T.Triangle(),
    p = vec(),
    n = vec(),
    near = [],
    far = [];
  for (let i = 0; i < indices.length; i += 3) {
    triangle.setFromAttributeAndIndices(
      position,
      indices[i],
      indices[i + 1],
      indices[i + 2],
    );
    triangle.getMidpoint(p);
    if (
      p.y < -18.4 ||
      p.y > -15.8 ||
      p.x < -0.72 ||
      p.x > 2.77 ||
      Math.abs(p.z) > 24 ||
      triangle.getArea() < 0.16
    )
      continue;
    triangle.getNormal(n);
    if (n.y < 0) n.negate();
    if (n.y < 0.92) continue;
    const lip = [-22, -19, -2, 5, 16, 21].some((z) => Math.abs(p.z - z) < 1.18);
    (lip ? near : far).push({ p: p.clone(), normal: n.clone() });
  }
  const rng = generator(580);
  for (const group of [near, far]) {
    for (let i = group.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [group[i], group[j]] = [group[j], group[i]];
    }
  }
  return [...near, ...far];
}

// Every macro approach has a fixed x coordinate. Skip triangles outside
// the narrow camera segment before testing the rivets and overhanging lips.
function approachClear(metal, p) {
  const offset = vec(0, 0.76, 0.25);
  const ray = new T.Ray(
    p.clone().add(offset),
    offset.clone().normalize().negate(),
  );
  const far = offset.length() - 0.004;
  const tri = new T.Triangle(),
    hit = vec();
  for (const { geometry } of metal) {
    const position = geometry.attributes.position,
      v = position.array,
      idx = geometry.index?.array;
    const limit = idx ? idx.length : position.count;
    for (let i = 0; i < limit; i += 3) {
      const a = idx ? idx[i] : i,
        b = idx ? idx[i + 1] : i + 1,
        c = idx ? idx[i + 2] : i + 2;
      if (
        Math.min(v[a * 3], v[b * 3], v[c * 3]) > p.x ||
        Math.max(v[a * 3], v[b * 3], v[c * 3]) < p.x ||
        Math.min(v[a * 3 + 2], v[b * 3 + 2], v[c * 3 + 2]) > p.z + 0.25 ||
        Math.max(v[a * 3 + 2], v[b * 3 + 2], v[c * 3 + 2]) < p.z
      )
        continue;
      tri.setFromAttributeAndIndices(position, a, b, c);
      if (
        ray.intersectTriangle(tri.a, tri.b, tri.c, false, hit) &&
        hit.distanceTo(ray.origin) < far
      )
        return false;
    }
  }
  return true;
}

function populate(scene, site, floor) {
  const rng = generator(8827 + site.index);
  const choices = [...community(site), ...nudibranchs(site)];
  const animals = new Map([...new Set(choices)].map((type) => [type, []]));
  const { reserve, clear } = occupancy(scene);
  const pick = (array) => array[Math.floor(rng() * array.length)];
  const points = [];
  function place(type, x, z, highlight, juvenile = false) {
    const y = floor(x, z);
    if (
      y > -1.7 ||
      y < -type.depth ||
      Math.hypot(x, z) > site.radius - 2 ||
      !floor.rock(x, z) ||
      nearLandmark(site.index, x, z)
    )
      return false;
    const length =
      type.size * (juvenile ? 0.68 : highlight ? 0.98 : 0.62 + 0.38 * rng());
    const radius = length * 0.5;
    if (!clear(x, z, radius + (highlight ? 0.22 : 0.13))) return false;
    // Fit a plane across the footprint. Reject folds where a star's arm
    // would hang out over a ledge or disappear into the rock.
    const nx = floor(x - radius, z) - floor(x + radius, z);
    const nz = floor(x, z - radius) - floor(x, z + radius);
    const normal = vec(nx, length, nz).normalize();
    if (
      normal.y < (highlight ? 0.82 : 0.66) ||
      (highlight && floor(x, z + 0.25) > y + 0.045)
    )
      return false;
    for (let i = 0; i < 8; i++) {
      const dx = radius * Math.cos((i * tau) / 8),
        dz = radius * Math.sin((i * tau) / 8);
      const deviation =
        floor(x + dx, z + dz) - y + (nx * dx + nz * dz) / length;
      if (Math.abs(deviation) > length * 0.032) return false;
    }
    register(type, x, y, z, length, normal, highlight);
    return true;
  }
  function register(type, x, y, z, length, normal, highlight) {
    const heading = highlight ? (rng() - 0.5) * 1.65 : tau * rng();
    const rotation = new T.Quaternion().setFromUnitVectors(up, normal);
    rotation.multiply(new T.Quaternion().setFromAxisAngle(up, heading));
    const position = vec(x, y + 0.004 * length, z);
    const matrix = new T.Matrix4().compose(
      position,
      rotation,
      vec(length, length, length),
    );
    const color = new T.Color().setRGB(
      0.89 + rng() * 0.24,
      0.86 + rng() * 0.23,
      0.88 + rng() * 0.21,
    );
    animals.get(type).push({
      position,
      matrix,
      color,
      range: Math.max(3.5, 26 * length) ** 2,
    });
    reserve(x, z, highlight ? 1.4 : 0.55);
    if (highlight) points.push([type.name, x, -position.y, z, length]);
  }
  for (const type of animals.keys()) {
    for (let n = 0; n < 1800; n++) {
      const [x, z, rx, rz] = pick(site.reefs);
      const a = tau * rng(),
        r = 0.89 * Math.sqrt(rng());
      if (place(type, x + Math.cos(a) * r * rx, z + Math.sin(a) * r * rz, true))
        break;
    }
  }
  for (const [x, z, rx, rz] of site.reefs) {
    const count = Math.min(18, Math.ceil(rx * rz * 0.046));
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < 12; j++) {
        const a = tau * rng(),
          r = 0.92 * Math.sqrt(rng());
        if (
          place(
            pick(choices),
            x + Math.cos(a) * r * rx,
            z + Math.sin(a) * r * rz,
            false,
          )
        )
          break;
      }
    }
  }
  // Where the reef has no unoccupied flat patch large enough to frame a
  // mature star, search again for a smaller animal on the same substrate.
  // Run last so the fallback never changes another subject's location.
  if (animals.has(blue) && !points.some(([name]) => name === blue.name)) {
    for (let n = 0; n < 7200; n++) {
      const [x, z, rx, rz] = pick(site.reefs);
      const a = tau * rng(),
        r = 0.97 * Math.sqrt(rng());
      if (
        place(
          blue,
          x + Math.cos(a) * r * rx,
          z + Math.sin(a) * r * rz,
          true,
          true,
        )
      )
        break;
    }
  }
  if (site.index === 40) {
    const pool = [infucata, nigra, tryoni, spotted, pustulose];
    let count = 0;
    const metal = scene.children.filter(
      (m) =>
        m.isMesh &&
        !m.isInstancedMesh &&
        m.material?.fog &&
        !m.geometry.attributes.rockAmount,
    );
    for (const { p, normal } of wreckPerches(scene)) {
      const type = pool[count % pool.length],
        highlight = count < pool.length;
      if (!clear(p.x, p.z, highlight ? 0.154 : 0.068)) continue;
      if (!approachClear(metal, p)) continue;
      if (highlight) {
        const prev = points.findIndex(([name]) => name === type.name);
        if (prev >= 0) points.splice(prev, 1);
      }
      register(
        type,
        p.x,
        p.y,
        p.z,
        type.size * (highlight ? 0.98 : 0.68 + 0.3 * rng()),
        normal,
        highlight,
      );
      if (++count === 21) break;
    }
  }
  return { animals, points };
}

function skin(time) {
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    specular: 0x242d33,
    shininess: 33,
    color: new T.Color(1.45, 1.32, 1.24),
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.macroTime = time;
    shader.vertexShader =
      "attribute float flex; uniform float macroTime; varying vec3 patternPosition;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        patternPosition=position;
        float phase=dot(instanceMatrix[3].xz,vec2(7.32,1.65))+macroTime;
        if(flex>0.){
          transformed.z+=flex*sin(phase*1.89-position.x*2.6);
          transformed.y+=flex*.48*sin(phase*2.5-position.z*3.);
        }else if(flex<0.){
          transformed.y+=flex*cos(phase*.92+position.x);
          transformed.z+=flex*sign(position.z)*cos(phase*.92+position.x);
        }
      `,
      );
    shader.fragmentShader =
      "varying vec3 patternPosition;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        vec3 p=patternPosition*83.;
        vec3 cell=floor(p);
        float pore=fract(sin(dot(cell,vec3(87.21,3.27,43.02)))*734.47);
        float grain=1.-smoothstep(.08,.4,length(fract(p)-.5));
        float closeup=1.-smoothstep(.36,1.8,length(fwidth(p)));
        diffuseColor.rgb*=1.+(pore-.5)*(.16+grain*.62)*closeup;
      `,
      );
  };
  return material;
}

// The sun shadow map spans tens of metres, much too coarse to resolve a
// nudibranch's foot. A contact shadow sits in each animal's local rock plane.
function contactShadows(scene, batches) {
  const plane = new T.PlaneGeometry().rotateX(-Math.PI / 2);
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    vertexShader: `
      varying vec2 local;
      void main(){
        local = uv * 2. - 1.;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 local;
      void main(){
        float shade=1.-smoothstep(.12,1.,dot(local,local));
        gl_FragColor=vec4(.012,.026,.022,.58*shade);
      }
    `,
  });
  let capacity = 0;
  for (const batch of batches) {
    const { type, items } = batch;
    const star = type === blue || type === mosaic;
    const footprint = [];
    for (let j = 0; j < (star ? 5 : 1); j++) {
      const local = new T.Matrix4().makeRotationY((-j * tau) / 5 - 0.05);
      local.multiply(
        new T.Matrix4().makeTranslation(star ? 0.235 : 0, 0.008, 0.014),
      );
      local.scale(
        star ? vec(0.67, 1, 0.245) : vec(1.29, 1, type === boxer ? 0.5 : 0.72),
      );
      footprint.push(local);
    }
    batch.footprint = footprint;
    capacity += footprint.length * items.length;
  }
  const mesh = new T.InstancedMesh(plane, material, capacity);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  return mesh;
}

const models = new Map();
export function createMacro(scene, site, floor) {
  const { animals, points } = populate(scene, site, floor);
  const time = { value: 0 };
  const material = skin(time);
  const batches = [];
  for (const [type, items] of animals) {
    if (!items.length) continue;
    if (!models.has(type)) models.set(type, anatomy(type.build));
    const mesh = new T.InstancedMesh(models.get(type), material, items.length);
    mesh.name = type.name;
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.setColorAt(0, new T.Color());
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batches.push({ mesh, items, type });
    scene.add(mesh);
  }
  const shadows = contactShadows(scene, batches);
  const matrix = new T.Matrix4();
  const previous = vec(Infinity, Infinity, Infinity);
  function update(seconds, camera) {
    time.value = seconds;
    if (previous.distanceToSquared(camera.position) < 0.01) return;
    previous.copy(camera.position);
    shadows.castShadow = false;
    shadows.count = 0;
    for (const { mesh, items, footprint } of batches) {
      mesh.count = 0;
      for (const item of items) {
        if (item.position.distanceToSquared(previous) > item.range) continue;
        mesh.setMatrixAt(mesh.count, item.matrix);
        mesh.setColorAt(mesh.count++, item.color);
        for (const patch of footprint) {
          shadows.setMatrixAt(
            shadows.count++,
            matrix.multiplyMatrices(item.matrix, patch),
          );
        }
      }
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = mesh.visible;
      mesh.instanceColor.needsUpdate = mesh.visible;
    }
    shadows.visible = shadows.count > 0;
    shadows.instanceMatrix.needsUpdate = shadows.visible;
  }
  update.points = points;
  return update;
}
