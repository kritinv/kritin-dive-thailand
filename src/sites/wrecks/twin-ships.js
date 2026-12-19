import * as T from "three";
import { generator } from "../../environment/terrain.js";

// Low, patchy colonies around ledges. The dark throat and calcified rim
// share a single profile, so the apertures stay open from every angle.
function shellBed(decor, random, base, side, count, width = 0.24) {
  const calcite = [0xefe1ae, 0xcdb992, 0x978169, 0xaea47a];
  const orientation = side ? (-side * Math.PI) / 2 : 0;
  const axis = new T.Vector3(0, 0, 1);
  const reach = side ? 0.12 : 0.38;
  // A mottled patch of film connects each colony to the steel underneath.
  const stain = new T.CircleGeometry(1, 14);
  const points = stain.attributes.position;
  for (let j = 1; j < points.count; j++) {
    const f = 0.42 + 0.41 * random();
    points.setXYZ(j, points.getX(j) * width * f, points.getY(j) * reach * f, 0);
  }
  points.setXYZ(15, points.getX(1), points.getY(1), 0);
  stain
    .rotateX(-Math.PI / 2)
    .rotateZ(orientation)
    .translate(base.x, base.y, base.z);
  decor.add(stain, (c, x, y, z) =>
    c
      .setHex(0x76613b)
      .multiplyScalar(0.81 + 0.3 * Math.cos(x * 45 + y * 23 + z * 75)),
  );
  for (let i = 0; i < count; i++) {
    const r = 0.009 + 0.026 * random() ** 1.8;
    const clam = i % 4 === 0;
    const shell = clam
      ? new T.IcosahedronGeometry(r * 1.34, 0).scale(0.79, 0.68, 1.61)
      : new T.LatheGeometry(
          [
            new T.Vector2(r * 1.25, -r * 0.19),
            new T.Vector2(r * 0.68, r * 0.88),
            new T.Vector2(r * 0.37, r * 0.84),
            new T.Vector2(r * 0.21, r * 0.35),
          ],
          5,
        );
    const tint = calcite[Math.floor(random() * calcite.length)];
    const center = base
      .clone()
      .add(
        new T.Vector3(
          (random() - 0.5) * width,
          0,
          (random() - 0.5) * reach,
        ).applyAxisAngle(axis, orientation),
      );
    shell
      .rotateY(random() * Math.PI)
      .rotateZ(orientation)
      .translate(center.x, center.y, center.z);
    decor.add(shell, (c, x, y, z) => {
      const h = (side ? (x - center.x) * side : y - center.y) / r;
      c.setHex(clam ? 0x746649 : tint).multiplyScalar(
        Math.max(0.12, 0.45 + h * 1.7),
      );
    });
  }
}

// The two patrol vessels use a common plan. Local Y=0 is the main deck.
// Only large structure enters the collider. Pipes, rails and shells stay decorative.
export function twinShips(ctx, floor, { tube, sponge }) {
  const { solid, decor, random } = ctx;
  const deck = -16.6;
  const hull = 0x748580,
    bulkhead = 0xa2ada4,
    rail = 0xa7afa0,
    iron = 0x485652,
    rust = 0x916349,
    chalk = 0xe1debf;
  for (const origin of [-15, 15]) {
    const patina = generator(9441 + origin);
    const v = (x, y, z) => new T.Vector3(origin + x, deck + y, z);
    function block(x, y, z, w, h, d, color = bulkhead, batch = solid) {
      const geo = new T.BoxGeometry(w, h, d);
      const { normal, uv } = geo.attributes;
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          uv.getX(i) * (normal.getX(i) ? d : w) * 0.35,
          uv.getY(i) * (normal.getY(i) ? d : h) * 0.35,
        );
      batch.add(geo.translate(origin + x, deck + y, z), color);
    }
    const trim = (...args) => block(...args, decor);
    const pipe = (a, b, r, color = rail, tip = r) =>
      tube(decor, v(...a), v(...b), r, color, tip, 8);
    function drum(x, y, z, r, h, color = iron) {
      decor.add(
        new T.CylinderGeometry(r, r, h, 14).translate(origin + x, deck + y, z),
        color,
      );
    }
    // A continuous hull tapers from a broad, low transom to a rising stem.
    const beam = (z) =>
      2.85 *
      Math.max(
        0.014,
        1 -
          0.95 * Math.pow(Math.max(0, (-z - 5) / 12), 2) -
          0.19 * Math.max(0, (z - 10) / 7) ** 2,
      );
    const sheer = (z) => 0.62 * Math.max(0, (-z - 6) / 11) ** 1.7;
    function shell(y, h, color) {
      const plate = new T.BoxGeometry(2, h, 34, 1, 2, 34);
      const a = plate.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const z = a.getZ(i);
        // Bury the keel under the sampled sand even where the bow rises.
        let height = y + a.getY(i);
        if (height < -4)
          height = Math.min(height, floor(origin, z) - deck - sheer(z) - 0.5);
        a.setXYZ(
          i,
          a.getX(i) * beam(z) * (1 + Math.min(0, height) * 0.052),
          height + sheer(z),
          z,
        );
      }
      plate.computeVertexNormals();
      solid.add(plate.translate(origin, deck, 0), color, 2, 9);
    }
    shell(-0.055, 0.11, hull);
    shell(-1.12, 2.02, 0x7e8e89);
    shell(-3.45, 2.64, 0x805748);
    // Bridge. Broad doorways and opposite removed panels are genuinely open.
    for (const s of [-1, 1]) {
      const x = s * 1.85;
      for (const [a, b] of [
        [-6, -0.25],
        [2.25, 6],
      ]) {
        block(x, 0.45, (a + b) / 2, 0.14, 0.9, b - a);
        for (let z = a; z < b; z += 1.35) block(x, 1.59, z, 0.14, 1.42, 0.13);
        const mid = (a + b) * 0.5;
        // Window sill, rain channel, deck weld and raised panel joints.
        trim(s * 1.92, 0.91, mid, 0.12, 0.035, b - a, iron);
        trim(s * 1.94, 2.085, mid, 0.14, 0.045, b - a, rust);
        trim(s * 1.92, 0.047, mid, 0.09, 0.087, b - a, iron);
        for (let z = a + 0.4; z < b - 0.12; z += 0.68) {
          trim(s * 1.921, 0.47, z, 0.017, 0.82, 0.021, hull);
          for (const y of [0.15, 0.79, 2.21]) {
            pipe([s * 1.92, y, z], [s * 1.949, y, z], 0.028, rust, 0.019);
            const stain = 0.054 + patina() * 0.09;
            trim(s * 1.923, y - stain * 0.5, z, 0.01, stain, 0.027, 0x915639);
          }
        }
        // Small clams on the ledges and sanded deck, separated by bare paint.
        for (const [z, edge] of [
          [a + 0.27, a],
          [b - 0.34, b],
        ]) {
          shellBed(decor, patina, v(s * 1.92, 0.9285, z), 0, 9, 0.076);
          shellBed(decor, patina, v(s * 2.15, 0.001, z), 0, 12);
          shellBed(decor, patina, v(s * 1.941, 0.44, edge), s, 6, 0.15);
          shellBed(decor, patina, v(s * 1.921, 2.21, z), s, 7, 0.16);
        }
      }
      for (const z of [-0.25, 2.25]) {
        // Rounded coaming strips and grabs sit outside the open hatchway.
        const jamb = z < 0 ? z - 0.14 : z + 0.14;
        pipe([s * 1.96, 0.08, z], [s * 1.96, 2.32, z], 0.039, iron);
        for (const h of [0.12, 0.71, 1.49, 2.02, 2.26])
          pipe([s * 1.96, h, z], [s * 1.96, h + 0.073, z], 0.055, rust);
        for (const h of [1.15, 1.73])
          pipe([s * 1.94, h, z], [s * 2.08, h, z], 0.026, iron);
        pipe([s * 2.08, 1.15, z], [s * 2.08, 1.73, z], 0.024, chalk);
        trim(s * 1.94, 2.23, jamb, 0.039, 0.19, 0.29, iron);
        for (const dz of [-0.095, 0.095])
          pipe(
            [s * 1.95, 2.23, jamb + dz],
            [s * 1.98, 2.23, jamb + dz],
            0.027,
            rail,
          );
      }
      // Service pipe, flanges and a wheel on one side of each doorway.
      const station = origin * s < 0 ? -0.81 : 2.84;
      pipe([s * 2.02, 0, station], [s * 2.02, 0.78, station], 0.061, iron);
      pipe([s * 2.02, 0.78, station], [s * 1.91, 0.78, station], 0.061, iron);
      for (const h of [0.05, 0.32, 0.55, 0.66])
        pipe(
          [s * 2.02, h, station],
          [s * 2.02, h + 0.036, station],
          0.094,
          rust,
        );
      pipe([s * 2.02, 0.46, station], [s * 2.23, 0.46, station], 0.045, iron);
      const wheel = v(2.21 * s, 0.46, station);
      decor.add(
        new T.TorusGeometry(0.171, 0.021, 5, 20)
          .rotateY(Math.PI / 2)
          .translate(wheel.x, wheel.y, wheel.z),
        0xbd4a25,
      );
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4;
        pipe(
          [s * 2.21, 0.46, station],
          [s * 2.21, 0.46 + 0.17 * Math.cos(a), station + 0.17 * Math.sin(a)],
          0.014,
          rust,
        );
      }
      block(x, 2.23, 0, 0.14, 0.29, 12);
      for (const z of [-6, -0.25, 2.25, 6]) block(x, 1.15, z, 0.18, 2.3, 0.16);
      for (const z of [-6, 6]) {
        block(1.36 * s, 0.49, z, 1.02, 0.98, 0.14);
        block(0.85 * s, 1.1, z, 0.12, 2.2, 0.14);
      }
      // Inside handrail and stringers, including an uninterrupted passage down the center.
      for (const z of [-4, -2, 3.5, 5])
        trim(s * 1.71, 0.45, z, 0.09, 0.9, 0.085, iron);
      for (const z of [-3.5, 4.2])
        block(s * 1.35, 0.26, z, 0.7, 0.52, 2.1, iron);
      for (const z of [-4.3, -3.4, 3.8, 4.7])
        trim(s * 1.35, 0.54, z, 0.6, 0.04, 0.7, hull);
      // A stripped instrument housing and empty bezels at either front corner.
      block(s * 1.34, 0.47, -5.52, 0.84, 0.94, 0.62, hull);
      trim(s * 1.34, 0.74, -5.18, 0.72, 0.31, 0.055, iron);
      for (const dx of [-0.22, 0, 0.22]) {
        decor.add(
          new T.TorusGeometry(0.077, 0.012, 5, 14).translate(
            origin + s * 1.34 + dx,
            deck + 0.74,
            -5.14,
          ),
          rust,
        );
        decor.add(
          new T.CircleGeometry(0.068, 14).translate(
            origin + s * 1.34 + dx,
            deck + 0.74,
            -5.142,
          ),
          0x273738,
        );
        trim(s * 1.34 + dx, 0.43, -5.2, 0.15, 0.04, 0.04, rust);
      }
      for (const y of [2.07, 2.16]) {
        pipe([s * 1.65, y, -5.95], [s * 1.65, y, 5.95], 0.03, iron);
        pipe([s * 1.65, y, -5.95], [s * 1.65, 0.9, -5.95], 0.026, rust);
      }
      // Number stencils follow the curvature of the hull at the bow.
      const glyphs = origin < 0 ? ["abfgcd", "fgbc"] : ["abfgcd", "afgcd"];
      for (const [i, glyph] of glyphs.entries()) {
        const center = -10.9 - s * (i - 0.5) * 0.92;
        for (const letter of glyph) {
          const [u, y, w, h] = {
            a: [0, 0.55, 0.62, 0],
            b: [0.31, 0.275, 0, 0.55],
            c: [0.31, -0.275, 0, 0.55],
            d: [0, -0.55, 0.62, 0],
            f: [-0.31, 0.275, 0, 0.55],
            g: [0, 0, 0.62, 0],
          }[letter];
          const surface = (u, y) => {
            const z = center - u * s;
            return [
              s * (beam(z) * (1 + (-0.97 + y) * 0.052) + 0.043),
              sheer(z) - 0.97 + y,
              z,
            ];
          };
          pipe(
            surface(u - w / 2, y - h / 2),
            surface(u + w / 2, y + h / 2),
            0.067,
            chalk,
          );
        }
      }
      for (let z = -16; z < 17; z++) {
        const rim = (p, h) => [s * (beam(p) - 0.07), sheer(p) + h, p];
        if (z % 2 === 0) pipe(rim(z, 0), rim(z, 0.78), 0.036);
        for (const y of [0.39, 0.78]) pipe(rim(z, y), rim(z + 1, y), 0.022);
        pipe(rim(z, -0.13), rim(z + 1, -0.13), 0.073, iron);
        if (z % 2 === 0 && Math.abs(z) <= 6) {
          pipe(rim(z, 0), rim(z, 0.1), 0.068, iron);
          for (const h of [0.39, 0.78]) {
            pipe(rim(z - 0.081, h), rim(z + 0.081, h), 0.038, rust);
            pipe(rim(z, h - 0.072), rim(z, h), 0.044, iron);
          }
          shellBed(decor, patina, v(s * 2.62, 0.001, z + 0.17), 0, 8);
        }
      }
      for (const z of [-12, -8, 9, 15]) {
        const x = s * (beam(z) - 0.54);
        trim(x, 0.05 + sheer(z), z, 0.34, 0.11, 0.72, iron);
        for (const dz of [-0.19, 0.19]) {
          drum(x, 0.22 + sheer(z), z + dz, 0.1, 0.29);
          drum(x, 0.38 + sheer(z), z + dz, 0.127, 0.04, rust);
        }
      }
      // Young fouling along the submerged rubbing strip. Keep the steel visible.
      for (let i = 0; i < 138; i++) {
        const z = random() * 28 - 12,
          y = -0.17 - random() ** 3 * 1.74;
        const x = s * (beam(z) * (1 + y * 0.052) + 0.008);
        const size = 0.022 + random() ** 2 * 0.1;
        const p = v(x, y + sheer(z), z);
        if (i % 31 === 0) sponge(ctx, p, 0.3);
        else
          decor.add(
            new T.IcosahedronGeometry(size, 0)
              .scale(0.61, 1.34, 1)
              .translate(p.x, p.y, p.z),
            [0x93755b, 0xaea17c, 0x796153, 0xa9ad93][i % 4],
          );
      }
    }
    for (const z of [-6, 6]) block(0, 2.24, z, 3.8, 0.24, 0.15);
    block(0, 2.44, 0, 4.11, 0.16, 12.35, hull);
    for (const s of [-1, 1]) {
      for (let z = -6; z <= 6; z += 2)
        pipe([s * 1.97, 2.51, z], [s * 1.97, 3.08, z], 0.025, iron);
      for (const h of [2.79, 3.08])
        pipe([s * 1.97, h, -6], [s * 1.97, h, 6], 0.02, rail);
      for (let i = 0; i < 4; i++)
        shellBed(
          decor,
          patina,
          v(s * (1.1 + patina() * 0.67), 2.521, patina() * 11 - 5.5),
          0,
          6,
        );
      // Small ribbed access covers below the doorway. Stand proud of the
      // deck by a few centimetres, leaving the swim-through clear.
      trim(0.98 * s, 0.018, 1, 1.59, 0.036, 1.28, iron);
      trim(0.98 * s, 0.038, 1, 1.45, 0.008, 1.15, hull);
      for (let j = -5; j <= 5; j++)
        trim(0.98 * s + j * 0.12, 0.047, 1, 0.037, 0.012, 1.06, 0x565951);
      for (const z of [0.41, 1.59]) {
        for (const u of [0.31, 0.85, 1.58])
          drum(s * u, 0.044, z, 0.026, 0.015, rust);
      }
      for (const z of [0.38, 1.62]) {
        pipe([s * 1.1, 2.22, z], [s * 1.1, 2.36, z], 0.029, iron);
        pipe([s * 1.1, 2.22, z], [s * 1.67, 2.22, z], 0.029, rust);
      }
      pipe([s * 1.1, 2.22, 0.38], [s * 1.1, 2.22, 1.62], 0.037, iron);
    }
    for (let z = -5.6; z < 6; z += 1.4) trim(0, 2.31, z, 3.65, 0.1, 0.09, iron);
    // Skylight coaming, louvred casing, ladder, and sparse mast fittings.
    block(0, 0.3, 8.4, 2.32, 0.6, 2.2, hull);
    for (let z = 7.45; z < 9.46; z += 0.18)
      trim(0, 0.63, z, 2.15, 0.07, 0.095, iron);
    for (const z of [-9.1, 12.5]) {
      drum(0, 0.21, z, 1.22, 0.43, hull);
      drum(0, 0.45, z, 0.94, 0.08, iron);
      for (let i = 0; i < 16; i++)
        drum(
          1.08 * Math.cos((i * Math.PI) / 8),
          0.46,
          z + 1.08 * Math.sin((i * Math.PI) / 8),
          0.054,
          0.065,
          rust,
        );
    }
    for (const x of [-1.55, -0.96]) pipe([x, 0, 6.26], [x, 2.86, 6.26], 0.044);
    for (let y = 0.29; y < 2.69; y += 0.29)
      pipe([-1.55, y, 6.26], [-0.96, y, 6.26], 0.032);
    for (const s of [-1, 1]) {
      pipe([s * 0.87, 2.52, -1.3], [0, 5.3, -2], 0.08, rail, 0.048);
      pipe([s * 1.16, 2.52, -4], [s * 1.16, 3.2, -4], 0.033);
    }
    pipe([0, 2.52, -2], [0, 6.6, -2], 0.16, hull, 0.048);
    pipe([-1.5, 5.2, -2], [1.5, 5.2, -2], 0.063);
    block(0, 2.99, 3.5, 1.46, 0.94, 2, iron);
    for (const x of [-0.4, 0.4]) drum(x, 3.55, 3.5, 0.24, 0.39, hull);
  }
}
