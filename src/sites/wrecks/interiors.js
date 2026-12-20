import * as T from "three";
import { colonyMesh } from "../../marine/reef/colony-models.js";
import { blackCoral } from "../../marine/reef/forms/black-coral.js";
import { encrustingSponge } from "../../marine/reef/forms/encrusting-sponge.js";
import { mushroom } from "../../marine/reef/forms/mushroom-coral.js";

const sides = [-1, 1];
const halfPi = Math.PI / 2;
const iron = 0x666f69,
  rust = 0xbc7149,
  worn = 0xc6cfbb,
  dark = 0x374743,
  brass = 0xd1a263;
const vec = (...p) => new T.Vector3(...p);

// Coordinates in metres. The large structural pieces participate in
// collisions. The instrument faces, cables, pipework and nuts do not.
export function fitCabins(site, hull, fittings, tube) {
  const box = (x, y, z, w, h, d, c, target = fittings) =>
    target.add(new T.BoxGeometry(w, h, d).translate(x, y, z), c);
  const pipe = (a, b, r, c = rust, target = fittings) =>
    tube(target, vec(...a), vec(...b), r, c);
  const ring = (x, y, z, r, t, c, angle = halfPi) =>
    fittings.add(
      new T.TorusGeometry(r, t, 5, 16).rotateY(angle).translate(x, y, z),
      c,
    );
  const knob = (x, y, z, r, c, side = 1) =>
    fittings.add(
      new T.CylinderGeometry(r, r * 1.12, r * 0.7, 8)
        .rotateZ(side * halfPi)
        .translate(x, y, z),
      c,
    );

  // A hanging cable follows a shallow parabola between its two clips.
  function wire(x, y, z, len, drop) {
    let a = [x, y, z];
    for (let j = 1; j <= 8; j++) {
      const t = j / 8;
      const b = [x, y - 4 * drop * t * (1 - t), z + len * t];
      pipe(a, b, 0.015, dark);
      a = b;
    }
  }
  // Handwheel on a vertical riser, with two coupling flanges.
  function valve(x, y, z, s, r = 0.16) {
    const face = x - s * 0.18;
    pipe([x, y, z], [face, y, z], 0.045, brass);
    ring(face, y, z, r, 0.023, rust);
    for (let i = 0; i < 3; i++) {
      const a = (Math.PI * i) / 3 + 0.22,
        dy = r * Math.sin(a),
        dz = r * Math.cos(a);
      pipe([face, y - dy, z - dz], [face, y + dy, z + dz], 0.013, brass);
    }
    for (const t of sides)
      pipe([x, y + 0.33 * t, z], [x, y + 0.395 * t, z], 0.096, iron);
    knob(face, y, z, 0.043, worn, s);
  }
  function switchbox(x, y, z, s) {
    box(x, y, z, 0.13, 0.61, 0.46, iron);
    box(x - s * 0.07, y, z, 0.035, 0.56, 0.419, worn);
    for (const t of sides) {
      box(x - s * 0.087, y + 0.07, z + t * 0.094, 0.026, 0.134, 0.107, dark);
      knob(
        x - s * 0.12,
        y + 0.069,
        z + t * 0.094,
        0.038,
        t === 1 ? brass : rust,
        s,
      );
      box(x - s * 0.09, y + 0.204 * t, z + 0.18, 0.042, 0.067, 0.084, brass);
    }
    for (let i = 0; i < 3; i++)
      box(x - s * 0.1, y - 0.199 + i * 0.046, z, 0.02, 0.019, 0.27, dark);
  }
  function bunk(x, y, z, w, d) {
    for (const t of sides) {
      for (const a of sides) {
        const u = x + (w / 2 - 0.046) * t,
          v = z + (d / 2 - 0.047) * a;
        pipe([u, y, v], [u, y + 1.81, v], 0.025, worn);
      }
      for (const h of [0.77, 1.58])
        pipe(
          [x - w * 0.5, y + h, z + (d / 2 - 0.047) * t],
          [x + w * 0.5, y + h, z + (d / 2 - 0.047) * t],
          0.021,
          worn,
        );
    }
    for (const h of [0.63, 1.46]) {
      for (let k = 0; k < 11; k++)
        box(
          x + w * (k / 11 - 0.457),
          y + h,
          z,
          0.038,
          0.032,
          d * 0.95,
          k % 3 ? iron : brass,
        );
    }
  }

  // The D3 quadrats in the 2014 study included sponges, mushroom corals
  // and black corals. These small attachments share the non-solid fittings
  // batch. Keep the opening and the centre strip clear for the swim-through.
  function sternGrowth() {
    const bush = colonyMesh(blackCoral, 1);
    const sponge = colonyMesh(encrustingSponge, 1);
    const disc = colonyMesh(mushroom, 1);
    function attach(mesh, rgb) {
      const tint = new T.Color(rgb);
      let i = 0;
      fittings.add(mesh, (c) =>
        c.fromBufferAttribute(mesh.attributes.color, i++).multiply(tint),
      );
    }
    function onDeck(form, x, z, scale, turn, rgb) {
      const mesh = form.clone().scale(scale, scale, scale).rotateY(turn);
      attach(mesh.translate(x, -24, z), rgb);
    }
    onDeck(bush, -0.99, 19.43, 0.48, 0.25, 0xffd391);
    onDeck(bush, 1.16, 18.05, 0.36, 2.81, 0xffb97b);
    onDeck(bush, 1.69, 19.78, 0.55, 1.65, 0xffebc0);
    onDeck(disc, -0.65, 19.92, 0.61, 0.12, 0xedd6aa);
    onDeck(disc, 0.81, 18.89, 0.46, 1.33, 0xe1ba76);
    onDeck(sponge, -1.11, 17.72, 0.44, 1.6, 0xff9949);
    onDeck(sponge, 0.83, 17.12, 0.37, 3.8, 0xc87c4f);

    // Bend the low common base around each tapered-in support. Project
    // individual vertices so even the outermost oscula sit on the steel.
    for (const [side, aft, height, azimuth, size, color] of [
      [-1, 1, 0.34, 0.69, 0.41, 0xe59153],
      [-1, 1, 1.48, 0.24, 0.31, 0xffc598],
      [1, 1, 0.65, -0.85, 0.46, 0xff9853],
      [1, 1, 0.91, -0.31, 0.26, 0xf08341],
      [-1, -1, 0.83, 0.29, 0.39, 0xffb966],
      [1, -1, 1.31, -0.61, 0.34, 0xffdcaa],
    ]) {
      const patch = sponge.clone();
      const p = patch.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const h = height - p.getZ(i) * size;
        const a = azimuth + (p.getX(i) * size) / 0.145;
        const r = 0.141 + p.getY(i) * size;
        const offset = 2.27 * (0.56 - (0.05 * h) / 2.76);
        p.setXYZ(
          i,
          side * offset + r * Math.sin(a),
          -24 + h,
          18.61 + aft * offset + r * Math.cos(a),
        );
      }
      patch.computeVertexNormals();
      attach(patch, color);
    }
  }

  function sattakut() {
    sternGrowth();
    // A welded lip defines the aft hatch against the deck. Foot plates and
    // the collars follow the splayed legs of the circular platform above.
    box(0, -23.976, 16.95, 3.38, 0.082, 0.106, rust);
    for (const s of sides) {
      for (const end of sides) {
        const x = s * 1.271,
          z = 18.61 + end * 1.271;
        box(x, -23.985, z, 0.48, 0.05, 0.48, iron);
        pipe([x, -23.97, z], [x, -23.9, z], 0.188, rust);
        for (const a of sides)
          for (const b of sides)
            fittings.add(
              new T.CylinderGeometry(0.027, 0.031, 0.036, 6).translate(
                x + a * 0.185,
                -23.95,
                z + b * 0.185,
              ),
              worn,
            );
      }
    }
    for (const s of sides) {
      const x = 3.52 * s;
      for (let z = -17; z <= 21; z += 2) {
        ring(x - s * 0.101, -25.34, z, 0.311, 0.04, dark);
        for (let j = 0; j < 8; j++) {
          const a = j * Math.PI * 0.25;
          knob(
            x - s * 0.097,
            -25.34 + 0.364 * Math.cos(a),
            z + 0.364 * Math.sin(a),
            0.034,
            brass,
            s,
          );
        }
        box(x - s * 0.138, -25.34, z - 0.353, 0.068, 0.244, 0.074, iron);
        box(x - s * 0.11, -25.34, z + 0.35, 0.126, 0.083, 0.12, worn);
      }
      for (let z = -12; z < 12; z += 4) {
        // Stiffening ribs and cable runs under the side-room windows.
        for (const h of [-26.18, -26.37]) {
          pipe(
            [3.338 * s, h, z + 0.06],
            [3.338 * s, h, z + 3.92],
            0.061,
            h === -26.18 ? iron : rust,
          );
          pipe([3.338 * s, h, z + 2], [3.338 * s, h, z + 2.13], 0.085, worn);
        }
        for (const t of [1.83, 3.79]) {
          box(s * 3.38, -25.65, z + t, 0.13, 2.78, 0.082, iron);
          box(s * 3.306, -25.65, z + t, 0.04, 2.78, 0.147, worn);
        }
        if (z === 0 || z === -8) {
          box(s * 3.275, -25.31, z + 2, 0.082, 0.57, 0.316, rust);
          for (let j = 0; j < 6; j++)
            box(s * 3.231, -25.51 + j * 0.081, z + 2, 0.026, 0.025, 0.26, dark);
        }
        bunk(2.27 * s, -27.06, z + 0.61, 1.87, 0.98);
        // Coaming, dog latches and the edge handles surround the clear
        // passage between the bulkheads. The lamp cable runs above it.
        for (const t of sides) {
          const door = z + 3.33 + 0.588 * t;
          box(1.15 * s, -25.94, door, 0.086, 2.24, 0.061, iron);
          for (const h of [-26.57, -25.3]) {
            knob(1.087 * s, h, door, 0.054, brass, s);
            box(1.06 * s, h + 0.065, door, 0.036, 0.15, 0.028, rust);
          }
        }
        box(1.15 * s, -24.84, z + 3.33, 0.088, 0.072, 1.27, worn);
        pipe(
          [1.06 * s, -24.38, z + 0.46],
          [1.06 * s, -27.05, z + 0.46],
          0.062,
          iron,
        );
        if ((z + (s - 1) * 2) % 8 === 0) valve(1.06 * s, -25.86, z + 0.46, s);
        else {
          switchbox(1.09 * s, -25.51, z + 1.67, s);
          pipe(
            [1.074 * s, -25.23, z + 1.67],
            [1.074 * s, -24.35, z + 1.67],
            0.022,
            iron,
          );
        }
        for (let j = 0; j < 4; j++) {
          const a = z + j;
          pipe(
            [0.82 * s, -24.39, a],
            [0.82 * s, -24.39, a + 0.059],
            0.102,
            worn,
          );
          box(0.81 * s, -24.346, a, 0.72, 0.059, 0.07, iron);
        }
        wire(0.63 * s, -24.34, z + 0.18, 3.48, s > 0 ? 0.26 : 0.38);
        box(0.88 * s, -27.03, z + 2.18, 0.4, 0.053, 3.88, iron);
        for (let i = 0; i < 21; i++)
          box(0.88 * s, -27, z + 0.28 + i * 0.188, 0.44, 0.027, 0.04, dark);
      }
    }
  }

  function chang() {
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        // The stripped radio benches and cable glands face inboard.
        const z = -23 - i * 4.3,
          x = 2.94 * s;
        for (const t of sides) {
          box(x, -18.45, z + t * 0.29, 0.46, 0.24, 0.54, iron);
          box(x - s * 0.238, -18.45, z + t * 0.29, 0.023, 0.14, 0.36, dark);
          for (let j = -2; j <= 2; j++)
            box(
              x - s * 0.254,
              -18.45,
              z + t * 0.29 + j * 0.054,
              0.025,
              0.14,
              0.023,
              brass,
            );
          wire(x, -17.18, z + t * 0.7, -t * 0.61, 0.27);
          pipe(
            [x, -17.18, z + t * 0.63],
            [x, -18.35, z + t * 0.5],
            0.022,
            dark,
          );
          for (const [width, y] of [
            [4.66, -21.16],
            [3.55, -18.16],
          ]) {
            const port = z + t * 0.61;
            box((width - 0.14) * s, y, port - 0.298, 0.063, 0.146, 0.073, rust);
            for (let j = 0; j < 6; j++) {
              const a = (j * Math.PI) / 3;
              knob(
                s * (width - 0.125),
                y + 0.29 * Math.sin(a),
                port + 0.29 * Math.cos(a),
                0.026,
                brass,
                s,
              );
            }
          }
        }
        for (const y of [-23, -20]) {
          const xx = s * 1.067;
          if ((i === 1) === (y === -23)) switchbox(xx, y + 1.57, z, s);
          else {
            pipe([xx, y + 0.19, z], [xx, y + 2.73, z], 0.054, iron);
            valve(xx, y + 1.31, z, s, 0.144);
          }
          wire(s * 0.52, y + 2.77, z - 1.06, 2.08, 0.36);
        }
      }
      // Shoulder of the vehicle deck. Exposed services follow the columns
      // along both sides, leaving the exit through the bow doors open.
      const x = s * 5.248;
      for (let z = -39; z <= 33; z += 6) {
        pipe([x, -23.66, z], [x, -28.77, z], 0.073, iron);
        for (const y of [-24.96, -28.31])
          box(x, y, z, 0.34, 0.074, 0.206, worn);
        if (z % 12 === 3 || z % 12 === -9) valve(x, -26.41, z, s, 0.26);
        else switchbox(x - s * 0.09, -26.15, z, s);
        if (z < 33) wire(5.367 * s, -23.76, z, 5.99, 0.38 + (z + 39) * 0.006);
        for (const h of [-23.97, -24.1])
          pipe([s * 4.86, h, z], [s * 4.86, h, z + 0.14], 0.182, worn);
        for (const t of sides) {
          const u = s * (3.24 + t * 0.06);
          ring(u, -28.68, z, 0.149, 0.043, brass);
        }
      }
    }
  }

  function wheelhouse(chang) {
    const bow = chang ? 1 : -1;
    const y = chang ? -17 : -21;
    const z = chang ? -25.15 + 5.7 * 0.3 : -0.34 - 4.36 * 0.3;
    for (const s of sides) {
      box(0.78 * s, y + 1.095, z, 0.827, 0.34, 0.426, iron);
      box(0.78 * s, y + 1.098, z - bow * 0.218, 0.755, 0.285, 0.031, dark);
      for (let j = -1; j < 2; j++) {
        const u = 0.78 * s + j * 0.229;
        const face = z - bow * 0.245;
        ring(u, y + 1.108, face, 0.087, 0.012, brass, 0);
        fittings.add(
          new T.CylinderGeometry(0.081, 0.081, 0.013, 14)
            .rotateX(halfPi)
            .translate(u, y + 1.108, face),
          worn,
        );
        pipe(
          [u, y + 1.108, face - bow * 0.013],
          [u + j * 0.037, y + 1.168, face - bow * 0.013],
          0.008,
          dark,
        );
      }
      for (let i = 0; i < 6; i++)
        box(
          0.85 * s,
          y + 0.29 + i * 0.063,
          z - bow * 0.251,
          0.37,
          0.026,
          0.024,
          dark,
        );
      pipe(
        [0.391 * s, y + 0.05, z - 0.19],
        [0.391 * s, y + 0.882, z - 0.19],
        0.041,
        iron,
      );
    }
    pipe([0, y + 1.22, z], [0, y + 1.22, z - bow * 0.374], 0.044, brass);
    box(0, y + 1.09, z, 0.103, 0.36, 0.16, iron);
  }

  function kingCruiser() {
    // Broken washroom at the starboard stern. Three open, hollow bowls
    // remain on a section of floor near the aft stairs and mooring.
    const y = -23.51;
    box(10, y, 34.84, 3.6, 0.162, 2.02, iron, hull);
    box(10, y + 0.49, 34.11, 3.6, 0.98, 0.114, worn, hull);
    pipe([8.41, y + 0.77, 34.23], [11.51, y + 0.77, 34.23], 0.049, rust);
    const bowl = new T.LatheGeometry(
      [
        [0.101, 0],
        [0.106, 0.156],
        [0.197, 0.312],
        [0.214, 0.402],
        [0.198, 0.428],
        [0.154, 0.418],
        [0.132, 0.319],
        [0.055, 0.207],
        [0.04, 0.121],
      ].map(([r, h]) => new T.Vector2(r, h)),
      18,
    ).scale(1, 1, 1.25);
    for (const x of [8.94, 10, 11.06]) {
      fittings.add(bowl.clone().translate(x, y + 0.081, 34.72), 0xe5e0b8);
      const seat = new T.TorusGeometry(0.179, 0.023, 6, 22)
        .rotateX(halfPi)
        .scale(1, 1, 1.26);
      fittings.add(seat.translate(x, y + 0.509, 34.72), 0xedead4);
      pipe([x, y + 0.77, 34.23], [x, y + 0.31, 34.23], 0.039, brass);
      pipe([x, y + 0.31, 34.23], [x, y + 0.31, 34.61], 0.048, rust);
      box(x, y + 0.562, 34.28, 0.337, 0.428, 0.219, worn);
      box(x, y + 0.786, 34.28, 0.363, 0.04, 0.262, iron);
      box(x, y + 0.11, 34.72, 0.172, 0.027, 0.214, dark);
    }
    for (const x of [8.5, 9.47, 10.53, 11.5]) {
      const h = x === 9.47 ? 0.69 : 1.19;
      box(x, y + h / 2, 34.65, 0.05, h, 1.18, iron, hull);
      box(x, y + h / 2, 35.21, 0.076, h, 0.06, rust);
      pipe([x, y - 0.05, 35.784], [x, -26.054, 33.38], 0.094, iron, hull);
      pipe([x, y, 33.92], [x, -21.37, 33.92], 0.059, iron, hull);
    }
    // Two hanging frames and a torn piece of the former car deck's
    // suspended services leave space for the sheltered school to pass.
    for (const [x, z] of [
      [-2.68, 19.6],
      [4.65, 18.7],
      [6.04, 24.1],
      [-5.7, -23.4],
    ]) {
      pipe([x, -21.61, z], [x + 0.39, -26.07, z - 0.41], 0.123, rust, hull);
      pipe(
        [x, -21.61, z + 1.24],
        [x + 0.127, -23.05, z - 0.12],
        0.078,
        iron,
        hull,
      );
      box(x + 0.37, -25.95, z - 0.38, 0.53, 0.21, 0.51, worn, hull);
      pipe([x, -21.61, z - 1.4], [x + 0.127, -23.05, z - 0.12], 0.051, worn);
      for (let i = 0; i < 4; i++) {
        const w = x + 0.321 + 0.13 * i;
        pipe([w, -21.53, z], [w, -22.23 - i * 0.149, z - 0.178], 0.023, dark);
        pipe(
          [w, -22.23 - i * 0.149, z - 0.178],
          [w + 0.02, -22.37 - i * 0.149, z - 0.617],
          0.02,
          brass,
        );
      }
    }
    for (const x of [-1.9, 4.28]) {
      pipe([x, -26.033, 12], [x, -26.033, 31], 0.062, iron);
      for (let z = 15; z <= 30; z += 3) {
        box(x, -26.041, z, 0.49, 0.067, 0.42, iron);
        ring(x, -25.99, z, 0.102, 0.022, brass);
      }
    }
    // Tyres and broken hardware along the car-deck perimeter.
    for (const s of sides) {
      for (const z of [-27, -16, 17, 25, 27]) {
        const x = s * (7.11 + 0.41 * Math.sin(z));
        const tire = new T.TorusGeometry(0.316, 0.111, 6, 17).rotateX(halfPi);
        fittings.add(tire.translate(x, -25.97, z), 0x323635);
        fittings.add(
          new T.CylinderGeometry(0.221, 0.224, 0.14, 14).translate(
            x,
            -25.99,
            z,
          ),
          iron,
        );
        for (let j = 0; j < 5; j++)
          box(
            x + 0.129 * Math.cos(j * 1.257),
            -25.91,
            z + 0.129 * Math.sin(j * 1.257),
            0.045,
            0.024,
            0.059,
            brass,
          );
      }
      for (const z of [-27, -21, 12, 19, 26]) {
        wire(5.9 * s, -21.46, z, 5.35, 0.52 + 0.28 * Math.sin(z));
        pipe([9 * s, -22.18, z], [8.53 * s, -21.47, z], 0.075, worn);
        pipe([9 * s, -22.18, z], [9.47 * s, -21.47, z], 0.075, worn);
      }
      for (let z = 13; z <= 23; z += 2)
        for (const x of [3, 6, 8]) {
          // Armrests on the remaining pairs of passenger seats.
          for (const a of sides) {
            const u = s * x + a * 0.59;
            pipe([u, -20.58, z - 0.18], [u, -20.18, z - 0.18], 0.026, worn);
            pipe([u, -20.18, z - 0.18], [u, -20.18, z + 0.29], 0.033, iron);
          }
        }
    }
  }

  if (site === 9) kingCruiser();
  if (site === 10) chang();
  if (site === 11) sattakut();
  if (site === 10 || site === 11) wheelhouse(site === 10);
}
