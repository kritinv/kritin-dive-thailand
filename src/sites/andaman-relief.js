import * as T from "three";

// Site references, known gaps and game coordinates are in docs/andaman-audit.md.
// x east, y up, z south. The solid batch includes both supports and capstones.
const stacks = {
  // The western shoulder of Tachai's larger, southern dome. The channel
  // leads out to the south between the two tilted masses.
  2: [
    [-27.4, -21.7, 34.5, 4.55, 7.3, 5.6, -0.37, 0.1],
    [-14.9, -21.8, 35.9, 3.8, 5.4, 5.1, 0.32, -0.24],
    [-15.5, -25.7, 40.3, 4.15, 6.3, 4.2, 0.13, 0.44],
    [-25.2, -25, 41.1, 2.91, 5.5, 3.8, 0.16, 0.22],
    [-24.8, -22.6, 27.8, 4.4, 5.8, 3.53, -0.43, -0.55],
    [-30.8, -28.5, 30.8, 4.68, 6, 4.8, -0.6, 0.16],
    [-10.2, -21.2, 39.1, 3.9, 3.1, 4.6, 0.18, -0.34],
  ],
  // Bida Nok. Three flanks and an undercut outer lip leave a shaft
  // open to daylight, with a south-facing exit below the shelf.
  20: [
    [-51.9, -19.9, 52.2, 3.9, 9.7, 6.3, -0.08, -0.07],
    [-40.5, -18.1, 51.3, 3.3, 9.2, 6.1, 0.04, 0.05],
    [-46.2, -19.6, 46.9, 6.1, 10.0, 3.2, -0.17, 0.09],
    [-46.5, -15.1, 57.4, 6.8, 3.1, 2.5, -0.07, -0.06],
    [-52.8, -24.3, 59.1, 3.4, 4.5, 4.2, 0.32, -0.2],
    [-40.2, -23.9, 58.7, 3.4, 5.1, 3.9, -0.36, 0.2],
  ],
  // The central arch opens through the gully, with a northward bend
  // around the eastern shoulder. The broad cap rests on both shoulders.
  24: [
    [-28.6, -24.1, -2.3, 4.65, 6.76, 5.54, -0.27, 0.34],
    [-15.59, -23.18, -5.85, 4.59, 6.41, 5.17, 0.24, 0.21],
    [-22.3, -19.14, -4.23, 8.1, 2.61, 3.81, -0.11, 0.26],
    [-32.5, -25.56, -7.1, 5.14, 4.4, 4.2, 0.31, 0.4],
    [-13.9, -23.4, -1.12, 3.5, 4.12, 3.59, 0.43, -0.31],
    [-26.8, -23.41, 3, 4.28, 4.9, 3.46, -0.28, 0.26],
    [-11.9, -21.12, -10.3, 3.07, 4.1, 4.3, 0.33, 0.61],
    // The southern route passes under the smaller arch, then slopes
    // down between two inward-leaning slabs to the west-running gully.
    [-5, -20.7, 39, 3.1, 8.2, 3.3, -0.09, 0.19],
    [5.8, -20.8, 39.2, 3.5, 7.4, 3.8, 0.1, -0.08],
    [0, -14.1, 39.1, 6.5, 1.95, 2.9, -0.11, 0.03],
    [-5.65, -20.7, 29.1, 3.75, 7.3, 4.8, -0.47, 0.05],
    [5.8, -20.7, 29.1, 3.75, 7.7, 4.9, 0.48, -0.04],
    [0.3, -15.8, 29.3, 3.3, 1.9, 4.5, 0.03, 0.09],
  ],
  // Boulder City. Split, similarly oriented slabs on the descent from
  // the northern group to the sandy gap. Keep the central lane open.
  26: [
    [-17.1, -27.2, -43, 6.1, 9.8, 4.67, -0.14, 0.06],
    [0.74, -29.9, -42.1, 5.2, 9.66, 4.7, -0.13, -0.17],
    [-16.7, -35.1, -36.4, 6.11, 11.3, 4.4, -0.17, 0.06],
    [-0.29, -34.5, -35.3, 4.18, 9.9, 4.55, -0.12, 0.27],
    [-24.9, -29.8, -40.8, 4.19, 9.44, 5.43, -0.15, 0.48],
    [-3.18, -22.9, -47.4, 3.06, 4.17, 3.51, -0.17, 0.04],
    [4.51, -26.9, -46.2, 2.65, 5.05, 4.02, -0.24, 0.44],
    [-18.8, -37.3, -30.4, 4.5, 4.12, 3.21, 0.32, 0.33],
    [-1.18, -37.6, -30.2, 2.48, 3.6, 3.6, 0.13, -0.08],
  ],
};

export const andamanIds = [2, 4, 8, 20, 23, 24, 26];

// Multiple operators describe a signal marker on the northern rock.
// The platform height clears the stylised dry cap added by reefCapes.
function sharkPointBeacon({ solid, decor }, floor) {
  const z = -39,
    base = floor(0, z) - 0.32,
    stone = 0x989386,
    white = 0xe7e3d6,
    steel = 0x666c67;
  function drum(
    batch,
    color,
    bottom,
    top,
    lower,
    upper = lower,
    x = 0,
    dz = 0,
  ) {
    const part = new T.CylinderGeometry(upper, lower, top - bottom, 16);
    batch.add(part.translate(x, (bottom + top) * 0.5, z + dz), color);
  }
  drum(solid, stone, base, 8.1, 1.54, 1.05);
  drum(solid, white, 8.1, 8.44, 1.12);
  drum(solid, white, 8.44, 12.34, 0.64, 0.41);
  drum(solid, steel, 12.34, 12.53, 1.03);
  drum(decor, white, 12.53, 13.4, 0.4);
  drum(decor, 0xd8eed7, 13.4, 13.93, 0.31);
  drum(decor, steel, 13.93, 14.18, 0.42, 0.17);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    drum(
      decor,
      steel,
      12.53,
      13.29,
      0.03,
      0.03,
      0.92 * Math.cos(a),
      0.92 * Math.sin(a),
    );
  }
  for (const y of [12.91, 13.29]) {
    const rail = new T.TorusGeometry(0.92, 0.032, 5, 24);
    decor.add(rail.rotateX(Math.PI * 0.5).translate(0, y, z), white);
  }
}

// Koh Dok Mai. A height field cannot turn back under itself. Extend the
// existing east wall out over the sand and fold each end down into the
// floor, leaving an open mouth, a continuous roof and a closed back.
function recess(ctx, back, lip, z, width, roof, height) {
  const geometry = new T.BoxGeometry(1, 1, 1, 26, 12, 40);
  const pos = geometry.attributes.position;
  const { sin, cos, abs } = Math;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5,
      v = pos.getY(i) + 0.5,
      w = 2 * pos.getZ(i);
    const seam =
      sin(8 * w + 3 * u + z) +
      0.42 * sin(21 * w - 9 * u) +
      0.22 * cos(49 * w + 4 * u);
    const edge = abs(w + 0.04 * sin(5 * u) + 0.031 * seam);
    const jamb = T.MathUtils.smoothstep(edge, 0.59, 0.96);
    const taper = 1 - T.MathUtils.smoothstep(u, 0.17, 0.46);
    const drop = Math.max(jamb, taper);
    const underside =
      roof -
      height * drop -
      1.1 * edge * edge +
      0.33 * seam +
      0.26 * cos(7 * u + 5 * w);
    const top =
      roof + 4.65 - 2.3 * w * w + 0.54 * seam + 0.59 * cos(4 * u - 2 * w);
    const y = underside + (top - underside) * v;
    const folds =
      0.33 * sin(y * 1.7 + 4 * w) +
      0.17 * cos(y * 3.9 + w * 6) +
      0.08 * sin(29 * w - y);
    const x =
      back +
      u *
        (lip -
          back +
          folds +
          0.44 * seam -
          0.89 * (2 * v - 1) ** 4 -
          1.22 * w * w);
    pos.setXYZ(i, x, y, z + w * width + 0.22 * folds);
  }
  if (ctx.westFacing) geometry.rotateY(Math.PI);
  geometry.computeVertexNormals();
  ctx.solid.add(
    geometry,
    (color, x, y, z, ny) => {
      const seam =
        sin(y * 3.12 + 0.62 * cos(z + x)) + 0.48 * sin(y * 7.8 + z * 0.76);
      color.set(seam > 0.73 ? 0x997452 : seam < -0.89 ? 0x52635c : 0x77705f);
      color.multiplyScalar(
        0.69 + ny * 0.24 + 0.16 * cos(x * 2.1 - z * 3.4) + 0.074 * seam,
      );
    },
    4.3,
    3.6,
  );
  return pos;
}

export function andamanRelief(
  ctx,
  site,
  floor,
  { boulder, graniteContacts, fan, sponge, plateCoral },
) {
  if (site.index === 8) return sharkPointBeacon(ctx, floor);
  const { random } = ctx;
  // Attach growth directly to selected exposed vertices. Keep the undersides
  // of the arches and the clear central lanes free of large fans.
  function encrust(anchors, count, direction) {
    const surface = anchors.position ?? anchors;
    const axis = anchors.normal && new T.Vector3();
    const occupied = [];
    const p = new T.Vector3();
    function clear(k) {
      p.fromBufferAttribute(surface, k);
      if (p.y < floor(p.x, p.z) + 0.1 || p.y < -30) return false;
      if (
        site.index === 23 &&
        (p.x < (p.z > 20 ? 30 : 36) ||
          Math.abs(p.z - (p.z > 20 ? 39 : -2)) < 2.5)
      )
        return false;
      if (
        site.index === 24 &&
        Math.abs(p.x + 22 - 0.28 * (p.z + 4)) < 1.7 &&
        p.y < -20
      )
        return false;
      if (site.index === 24 && p.z > 21 && Math.abs(p.x) < 1.65) return false;
      if (site.index === 20 && Math.abs(p.x + 46) < 2 && p.z > 50) return false;
      if (site.index === 26 && Math.abs(p.x + 8.6) < 2.18) return false;
      if (site.index === 2 && Math.abs(p.x + 21.4) < 1.84) return false;
      return true;
    }
    const crowded = () =>
      occupied.some((root) => root.distanceToSquared(p) < 0.034);
    for (let i = 0; i < count; i++) {
      let k = Math.floor(random() * (surface.count - 1));
      if (!clear(k)) continue;
      if (axis) {
        // Redistribute overlapping crowns on this same boulder without
        // consuming random numbers or changing the rest of the dive.
        if (crowded()) {
          let moved = false;
          for (let j = 0; j < 12; j++) {
            k = (k + 67) % surface.count;
            if (clear(k) && !crowded()) {
              moved = true;
              break;
            }
          }
          if (!moved) continue;
        }
        axis.fromBufferAttribute(anchors.normal, k);
        if (axis.lengthSq() < 0.5) continue;
        occupied.push(p.clone());
        // A slight lift keeps the crowns looking up the wall while the
        // foot grows out of the rock, even on the underside of an arch.
        axis.y += 0.32;
        axis.normalize();
      }
      const scale = 0.28 + random() ** 2 * (site.index === 24 ? 1.52 : 0.91);
      if (i % 4 === 0)
        fan(
          ctx,
          p,
          scale,
          direction + 0.64 * random(),
          axis ? 0.21 : 0.48,
          1,
          axis,
        );
      else if (i % 4 === 1) sponge(ctx, p, 0.68 * scale, axis);
      else plateCoral(ctx, p, 0.66 * scale, axis);
    }
  }
  if (site.index === 4) {
    // Reverse both horizontal axes so the triangle winding still points
    // outwards. Embed the back of this shelf in the southwest wall.
    encrust(
      recess({ ...ctx, westFacing: true }, 26.2, 34.2, -8, 6.2, -17.5, 10),
      185,
      0.73,
    );
    return;
  }
  if (site.index === 23) {
    encrust(recess(ctx, 28.3, 40.1, -2, 5.87, -16.45, 12), 165, 1.3);
    // Limestone column on the right when looking west. The lower,
    // constricted threshold opens onto a broader inner shelf.
    encrust(boulder(ctx, 34.7, -20.4, -4.3, 0.85, 5.6, 0.78, -0.03), 24, 1.4);
    encrust(boulder(ctx, 38.7, -22, 1.5, 1.8, 5.4, 2.0, 0.07), 34, 1.2);
    encrust(boulder(ctx, 38.3, -22, -5.7, 2, 5.6, 2.0, -0.17), 34, 1.2);
    encrust(recess(ctx, 20.9, 33.4, 39, 7.25, -10.84, 13), 165, 1.3);
    return;
  }
  const blocks = stacks[site.index];
  const granite = [2, 24, 26].includes(site.index);
  const surfaces = blocks.map((args) =>
    boulder(
      granite
        ? {
            ...ctx,
            graniteSite: site.index,
            shade: graniteContacts(blocks, args),
          }
        : ctx,
      ...args,
    ),
  );
  for (const surface of surfaces)
    encrust(surface, site.index === 26 ? 12 : 31, Math.PI * random());
}
