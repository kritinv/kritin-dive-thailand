import * as T from "three";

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
