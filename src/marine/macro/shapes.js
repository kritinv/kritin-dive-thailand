import * as T from "three";
const tau = Math.PI * 2;
const sides = [-1, 1];
const ivory = 0xfff1d7,
  ink = 0x15111c,
  vermilion = 0xe33617;

// Thai identification plates and the Koh Tao sea slug survey:
// https://www.nstda.or.th/brt/images/book/039.pdf#page=81
// https://pmc.ncbi.nlm.nih.gov/articles/PMC8208966/
// https://www.notroublesjustbubbles.com/marine-life/swollen-phyllidia
export function slug(kind) {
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
export function dorid(kind) {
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
export function dragon({ surface, tube }, rng) {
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
export function star(tiled) {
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
export function clam({ surface, bulb }, rng) {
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
export function shrimp({ bulb, tube }) {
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

// Curved abdominal plates, five pairs of legs, a five-part tail fan and
// eye stalks are common to these three carideans. Colours and proportions
// follow the references in docs/shrimp.md. One mesh is shared per species.
export function reefShrimp(kind) {
  const dancer = kind === "durban",
    harlequin = kind === "harlequin";
  const scarlet = 0xe7351e,
    gold = 0xffb54a,
    white = 0xfff9ed,
    coral = 0xe6757a,
    amethyst = 0x844578,
    violet = 0x40458d;
  const patch = (x, y, offset = 0) => {
    const u = x * 3.48 + offset,
      v = y * 2.78 + 0.24 * Math.sin(6.3 * x);
    const d =
      Math.hypot(u - Math.round(u), v - Math.round(v)) +
      0.032 * Math.sin(24 * x + 11 * y);
    return d < 0.198
      ? coral
      : d < 0.268
        ? amethyst
        : d < 0.308
          ? violet
          : ivory;
  };
  const pinstripe = (t) => (Math.sin(t * 38) > 0.18 ? white : scarlet);
  return ({ surface, bulb, tube }) => {
    // Shell plates follow a steep bend in the Durban shrimp and a
    // gentler arch in the skunk cleaner. Side stripes follow the shell.
    surface(88, 40, (u, v) => {
      const a = tau * v,
        top = Math.cos(a),
        side = Math.sin(a);
      const arch = Math.exp(-((u - 0.36) ** 2) / 0.036);
      const h =
        0.083 +
        0.117 * Math.sin(u * 2.28) +
        arch * (dancer ? 0.129 : harlequin ? 0.064 : 0.028);
      const groove = u < 0.61 ? Math.max(0, Math.cos(u * 10 * tau)) ** 5 : 0;
      const r =
        (0.033 + (harlequin ? 0.101 : 0.062) * Math.sin(u * 2.59)) *
        (1 - 0.074 * groove);
      const y = h + r * top,
        z = r * side * 0.86,
        x = -0.422 + u * 0.734;
      const zig = Math.sin(u * 41 + 3 * top + 0.63 * Math.cos(19 * a));
      const shell = harlequin
        ? patch(u * 1.43, v * 1.8)
        : dancer
          ? zig > 0.53 || Math.cos(17 * a) + Math.sin(u * 76) > 1.42
            ? white
            : scarlet
          : top > 0.94
            ? white
            : top > 0.15
              ? scarlet
              : gold;
      return [x, y, z, shell, 0.9 + 0.15 * top - 0.14 * groove];
    });
    for (let i = -2; i <= 2; i++) {
      // Separate uropods and central telson.
      surface(13, 10, (u, v) => {
        const spread = Math.sin(Math.PI * u) ** 0.64;
        return [
          -0.389 - u * (0.111 - 0.011 * Math.abs(i)),
          0.084 - 0.04 * u + 0.014 * Math.cos(tau * v) * spread,
          i * (0.011 + 0.036 * u) + 0.034 * Math.sin(tau * v) * spread,
          harlequin
            ? patch(u * 0.41, 0.45 * i)
            : u > 0.71
              ? white
              : !dancer && i === 0
                ? white
                : scarlet,
        ];
      });
    }
    // Hinged, upturned rostrum of Rhynchocinetes; shorter beak on the
    // cleaner and broad flattened appendages around the harlequin's head.
    tube(
      [
        [0.233, 0.249, 0],
        [0.328, 0.261, 0],
        [0.427, dancer ? 0.342 : 0.272, 0],
        [0.5, dancer ? 0.406 : 0.245, 0],
      ],
      (t) => 0.031 * (1 - 0.97 * t),
      dancer ? pinstripe : ivory,
      23,
      7,
      dancer ? 0.061 : 0.008,
    );
    for (const side of sides) {
      const p = (x, y, z) => [x, y, z * side];
      tube(
        [
          p(0.237, 0.209, 0.042),
          p(0.285, 0.257, 0.091),
          p(0.314, 0.267, 0.114),
        ],
        0.021,
        dancer ? scarlet : ivory,
        7,
        6,
      );
      bulb(
        ...p(0.319, 0.274, 0.113),
        0.04,
        0.043,
        0.04,
        dancer ? 0x133654 : ink,
        14,
      );
      bulb(...p(0.334, 0.3, 0.135), 0.012, 0.011, 0.009, white, 8);
      for (let i = 0; i < 4; i++) {
        const x = -0.131 + i * 0.084;
        tube(
          [
            p(x, 0.168, 0.035),
            p(x + 0.017, 0.145, 0.103),
            p(1.46 * x, 0.207, 0.205),
            p(2.12 * x, 0.097, 0.313),
            p(2.48 * x, 0.002, 0.371),
          ],
          (t) => 0.014 - 0.012 * t,
          dancer
            ? pinstripe
            : harlequin
              ? (t) => (Math.cos(t * 28) > 0.35 ? amethyst : ivory)
              : gold,
          18,
          6,
        );
        tube(
          [
            p(x - 0.131, 0.175, 0.02),
            p(x - 0.174, 0.131, 0.039),
            p(x - 0.209, 0.093, 0.042),
          ],
          (t) => 0.013 * (1 - 0.91 * t),
          harlequin ? coral : dancer ? scarlet : gold,
          9,
          5,
          0.013,
        );
      }
      tube(
        [
          p(0.161, 0.164, 0.057),
          p(0.236, 0.112, 0.14),
          p(0.277, 0.193, 0.271),
          p(0.418, 0.222, 0.279),
        ],
        (t) => 0.019 + 0.012 * Math.sin(Math.PI * t),
        dancer ? pinstripe : ivory,
        15,
        8,
      );
      if (harlequin) {
        // Pair of leaf-like sensory paddles above the stalks and broad,
        // spotted chelae below. The thin rims curl away from the centre.
        for (const claw of [false, true]) {
          surface(31, 22, (u, v) => {
            const w = Math.sin(u * Math.PI) ** 0.62;
            const rim = w * Math.cos(v * tau),
              thickness = w * Math.sin(v * tau);
            const x = claw ? 0.355 + 0.304 * u : 0.27 + 0.225 * u;
            const y = claw
              ? 0.21 + 0.084 * u + 0.128 * rim
              : 0.235 + 0.353 * u + 0.021 * thickness;
            const z = claw
              ? 0.279 + 0.061 * Math.sin(u * Math.PI) + 0.023 * thickness
              : 0.052 + 0.154 * u + 0.094 * rim;
            return [
              x,
              y,
              side * z,
              patch(u * 0.85, 0.294 * rim, claw ? 0.53 : 0.14),
              1,
              0.043 * u * u,
            ];
          });
        }
      }
      for (const part of sides) {
        const x = harlequin ? 0.586 : 0.408,
          z = harlequin ? 0.315 : 0.274;
        tube(
          [
            p(x, 0.233, z),
            p(x + 0.064, 0.237 + 0.032 * part, z - 0.012),
            p(x + 0.122, 0.246 + 0.013 * part, z - 0.067),
          ],
          (t) => (harlequin ? 0.03 : 0.017) * (1 - 0.91 * t),
          dancer ? pinstripe : ivory,
          10,
          6,
          0.008,
        );
      }
      tube(
        [p(0.252, 0.147, 0.035), p(0.326, 0.098, 0.057), p(0.404, 0.14, 0.096)],
        (t) => 0.013 - 0.009 * t,
        white,
        9,
        6,
        0.03,
      );
      if (!harlequin)
        for (const n of [0, 1]) {
          const reach = dancer ? 0.83 : 1.45;
          tube(
            [
              p(0.272, 0.22, 0.061),
              p(0.443, 0.31, 0.129),
              p(0.573, 0.374, 0.261),
              p(
                0.52 + reach * (n ? 0.28 : 0.65),
                n ? 0.54 : 0.302,
                reach * (n ? 0.79 : 0.39),
              ),
              p(
                0.56 + reach * (n ? 0.22 : 1),
                n ? 0.37 : 0.19,
                reach * (n ? 1.14 : 0.57),
              ),
            ],
            (t) => 0.0074 - 0.0052 * t,
            white,
            29,
            6,
            n ? 0.13 : 0.09,
          );
        }
    }
  };
}
