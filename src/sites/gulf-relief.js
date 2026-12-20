import * as T from "three";

// See docs/gulf-audit.md for the operator reports and limits of these
// reconstructions. Coordinates use the same metre grid as the terrain.
export const gulfIds = [14, 19, 31, 36, 37];

const stacks = {
  // The southeast headland at Koh Chan has fallen cliff slabs. Keep the
  // cracked plates tilted and partially buried, with fans on exposed edges.
  31: [
    [5, -11, 54, 4.2, 2.8, 4.8, 0.23, 0.27],
    [12, -9.5, 52, 3.6, 1.8, 3.1, -0.32, 0.09],
    [18, -12, 50, 3.1, 2.3, 3.8, 0.39, -0.24],
    [22, -13.5, 56, 5.4, 2.7, 4.1, 0.28, -0.35],
    [27, -11.9, 52, 3.3, 1.9, 2.8, -0.11, 0.2],
  ],
  // Ngam Yai's eastern rockfall frames a low passage. Its footprint and
  // direction are estimated within the reported 5–7 m eastern shelf.
  36: [
    [40.8, -5.1, -5, 2.25, 2.7, 3.8, -0.1, 0.05],
    [49, -5.3, -5, 2.3, 2.8, 4.1, 0.11, -0.15],
    [45.2, -2.25, -5, 5.5, 1.1, 2.8, -0.1, 0.19],
    [48, -5.8, 0, 2.0, 1.7, 2.3, 0.18, 0.15],
    [41.2, -5.6, -10.4, 1.65, 2.1, 2.2, -0.27, 0.18],
  ],
  // Green Rock. A canted slab on the east shoulder of the central granite
  // leaves a slot under its western edge. The west gully has a shorter arch.
  14: [
    [1.35, -12.4, 7.1, 2.72, 5.92, 3.49, 0.13, -0.5],
    [2.1, -10.9, 4.4, 2.15, 4.66, 3.43, -0.19, 0.35],
    [10.98, -12.4, 6.82, 2.36, 6.58, 4.1, 0.21, -0.07],
    [6.35, -7.4, 6.36, 5.35, 2.07, 2.79, -0.27, 0.27],
    [8.26, -8.43, 9.4, 3.9, 1.58, 2.1, 0.23, -0.21],
    [2.9, -14.77, 8.61, 1.48, 1.95, 2.17, 0.56, 0.16],
    [-19.7, -13, -2.38, 3.44, 5.1, 2.14, -0.13, 0.18],
    [-20.1, -13, 5.9, 3.1, 6.5, 2.53, 0.02, -0.19],
    [-19.1, -8.68, 1.18, 2.29, 1.44, 5.31, 0.2, 0.39],
  ],
  // Laem Thian. Two neighbouring spans behind the cape. A gap between
  // capstones admits light. The southern opening drops into deeper water.
  19: [
    [22.46, -14.5, -32.47, 2.51, 6.62, 4.54, 0.12, -0.25],
    [31.6, -15, -32.2, 2.38, 4.4, 3, -0.17, 0.09],
    [27.41, -10.54, -31.7, 5.73, 1.66, 2.2, -0.22, -0.21],
    [23.1, -14.3, -26.08, 2.16, 6.8, 4, -0.05, -0.32],
    [32.68, -25.78, -24.92, 3.69, 9.89, 5.9, 0.12, 0.06],
    [32.62, -15.95, -24.97, 3.34, 6.17, 4.9, 0.2, -0.22],
    [26.9, -10.31, -25.61, 5.88, 2.53, 2.51, 0.13, 0.11],
    [30.11, -11.46, -22.5, 3.8, 1.48, 2.28, -0.3, 0.03],
    [24.11, -17.7, -24.61, 1.3, 2.23, 3.63, -0.16, 0.11],
  ],
};

function caves(ctx, id, floor, { boulder, fan, sponge, plateCoral }) {
  const { random, decor } = ctx;
  for (const block of stacks[id]) {
    const surface = boulder(ctx, ...block);
    const [x, y, z] = block;
    for (let i = 0; i < 48; i++) {
      const p = new T.Vector3().fromBufferAttribute(
        surface,
        Math.floor((0.13 + 0.74 * random()) * surface.count),
      );
      if (p.y < floor(p.x, p.z) + 0.15 || p.y < -25) continue;
      if (p.y < y - 0.65) {
        // Small irregular patches follow the underside without sending
        // upright fans through the roof or into the swimming lanes.
        const r = 0.04 + random() * 0.17;
        const crust = new T.IcosahedronGeometry(r);
        crust.scale(1, 0.63, 0.79).translate(p.x, p.y, p.z);
        decor.add(crust, random() < 0.5 ? 0xc78766 : 0x865073);
      } else if (i % 11 === 0) {
        fan(ctx, p, 0.53 + random() * 0.68, Math.atan2(p.z - z, p.x - x), 0.35);
      } else if (i % 4 === 1) {
        plateCoral(ctx, p, 0.28 + 0.42 * random());
      } else if (i % 4 === 3) {
        sponge(ctx, p, 0.29 + 0.37 * random());
      }
    }
  }
}

// Hin Pae. Sensui mentions remnants of a wooden boat. Broken, half-buried
// timbers keep the site open. Vessel size, construction and pose are inferred.
function timbers(
  { solid, decor, random },
  floor,
  { tube, sponge, plateCoral },
) {
  const origin = new T.Vector3(37, floor(37, 50), 50);
  const rotation = new T.Euler(0.04, 0.43, -0.19, "YXZ");
  const point = (x, y, z) =>
    new T.Vector3(x, y, z).applyEuler(rotation).add(origin);
  const up = new T.Vector3(0, 1, 0);
  function timber(a, b, width, height, tint) {
    const axis = b.clone().sub(a);
    const mid = a.clone().lerp(b, 0.5);
    const length = axis.length();
    const piece = new T.BoxGeometry(
      width,
      length + 0.03,
      height,
      1,
      Math.ceil(2 * length),
      1,
    );
    const pos = piece.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i),
        z = pos.getZ(i),
        x = pos.getX(i);
      const grain = Math.sin(11 * z + 2 * y + 16 * x + mid.z);
      pos.setXYZ(i, x + 0.011 * grain, y + 0.033 * grain, z + 0.008 * grain);
    }
    piece.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(up, axis.normalize()),
    );
    piece.translate(mid.x, mid.y, mid.z);
    piece.computeVertexNormals();
    solid.add(piece, tint, 0.13, length / 3);
  }
  timber(point(0, 0.15, -4.82), point(0, 0.17, 4.3), 0.32, 0.29, 0x6b4c3a);
  timber(point(0, 0.15, -4.82), point(0, 1.59, -5.37), 0.24, 0.3, 0x6e5240);
  const ctx = { random, decor };
  for (const side of [-1, 1]) {
    const rails = [];
    for (let i = 0; i <= 14; i++) {
      const z = i * 0.6 - 4.42;
      const width = side * (1.48 - 0.036 * (z - 0.64) ** 2);
      const base = point(0, 0.17, z);
      const elbow = point(width * 0.84, 0.56, z);
      const h = (side > 0 ? 1.22 : 0.67) + random() * 0.79;
      const end = point(width * (1 + 0.16 * h), h, z + random() * 0.2);
      const tint = random() < 0.5 ? 0x906a49 : 0x785943;
      timber(base, elbow, 0.11, 0.13, tint);
      timber(elbow, end, 0.12, 0.13, tint);
      // Fragments of the longitudinal planking survive on some frames.
      for (let j = 0; j < 4; j++) {
        const p = elbow.clone().lerp(end, (0.13 + j * 0.18) / (h - 0.56));
        if (rails[j] && p.y < end.y && random() > 0.18 + j * 0.16) {
          timber(rails[j], p, 0.075, 0.15, 0x866951);
        }
        rails[j] = p.y < end.y ? p : null;
      }
      if (i % 4 === 0) sponge(ctx, end, 0.27);
      else if (i % 3 === 0) plateCoral(ctx, elbow, 0.36);
      if (i % 2)
        tube(
          decor,
          end,
          end.clone().addScaledVector(up, 0.085),
          0.019,
          0x82523a,
        );
      for (let j = 0; j < 8; j++) {
        const p = elbow.clone().lerp(end, random());
        const shell = new T.IcosahedronGeometry(0.045 + random() * 0.065);
        shell.scale(1.25, 0.87, 0.86).translate(p.x, p.y, p.z);
        decor.add(shell, j % 3 ? 0xac8e73 : 0x728461);
      }
    }
  }
  // Dispersed fragments extend from the broken keel toward the reef.
  for (let i = 0; i < 19; i++) {
    const x = 33 + 1.63 * random() + (i < 8 ? 0 : 3 * Math.sin(i)),
      z = 47.5 + 5 * random() - (i < 8 ? 0 : (i - 7) * 1.7);
    const a = new T.Vector3(x, floor(x, z), z);
    const b = a
      .clone()
      .add(new T.Vector3(1.74 * random() - 1, 0, 0.8 + 2 * random()));
    b.y = floor(b.x, b.z);
    timber(a, b, 0.18, 0.13, 0x877052);
  }
}

export function gulfRelief(ctx, site, floor, tools) {
  if (site.index === 37) timbers(ctx, floor, tools);
  else caves(ctx, site.index, floor, tools);
}
