import { Color, Quaternion, Vector3 } from "three";

// The floor grid represents the top surface at each coordinate. The lips
// below it need a second surface, shared by the renderer and the collider.
// See docs/drift.md for the measured features and the inferred clearances.
const up = new Vector3(0, 1, 0);

export function driftLandmarks(
  ctx,
  site,
  floor,
  { boulder, fan, sponge, plateCoral },
) {
  const { random, decor } = ctx;
  const tint =
    site.country === "Indonesia"
      ? [0xde754f, 0xeaa240, 0xb94e55]
      : [0xd87674, 0xd8975a, 0xc85372];

  // Anchor the growth on exposed vertices, including the underside of
  // limestone shelves. The floodlit crowns carry plates or fans instead.
  function shelf(x, y, z, rx, ry, rz, dip, form = "soft") {
    const rock = boulder(ctx, x, y, z, rx, ry, rz, dip);
    const roots = [];
    const p = new Vector3();
    const normal = new Vector3();
    const count = Math.min(46, Math.ceil(1.4 * (rx * ry + ry * rz + rx * rz)));
    for (let i = 0; i < 5 * count && roots.length < count; i++) {
      p.fromBufferAttribute(rock, Math.floor(random() * rock.count));
      if (p.y < floor(p.x, p.z) + 0.06 || p.y > -2.6) continue;
      if (
        site.hookPoints.some(([a, , b]) => Math.hypot(a - p.x, b - p.z) < 1.65)
      )
        continue;
      const width = form === "fan" ? 0.94 : form === "plate" ? 0.62 : 0.36;
      if (roots.some((q) => q.distanceToSquared(p) < width * width)) continue;
      const u = p.x - x;
      normal
        .set(
          u / (rx * rx),
          (p.y - y - dip * u) / (ry * ry),
          (p.z - z) / (rz * rz),
        )
        .normalize();
      roots.push(p.clone());
      if (form === "fan" && normal.y > -0.2 && random() < 0.68) {
        fan(
          ctx,
          p,
          0.81 + random() * 1.14,
          Math.PI / 2 + random() * 0.51,
          0.24 * normal.x,
        );
      } else if (form === "plate" && normal.y > 0.15) {
        plateCoral(
          ctx,
          p,
          0.46 + random() * 0.68,
          normal.lerp(up, 0.72).normalize(),
        );
      } else if (random() < 0.28) {
        sponge(ctx, p, 0.19 + random() * 0.34, normal);
      } else {
        const axis = new Quaternion().setFromUnitVectors(up, normal);
        const color = new Color(tint[Math.floor(random() * tint.length)]);
        decor.colony(0, p, 0.25 + 0.54 * random(), color, axis);
      }
    }
  }

  if (site.index === 48) {
    // North corner opens toward the channel (+Z). The lip projects
    // from the wall over the 33–35 m sand. A recess, no through tunnel.
    shelf(45.3, -26.9, -14, 7.1, 2.3, 5.8, -0.08);
    shelf(40.8, -30, -12.5, 2.45, 5.8, 4.4, -0.12);
    shelf(50.4, -30, -14.2, 2.45, 6.1, 4.3, 0.09);
    shelf(45.1, -30, -17.7, 5.9, 5.4, 1.6, -0.03);
    // Soft coral ledges on the wall and broken blocks opposite.
    shelf(3, -17.6, -9.8, 4.4, 1.2, 4.2, -0.18);
    shelf(-29, -16.9, -11.3, 5.1, 1.4, 4.2, 0.13);
    shelf(14, -22, 10, 3.2, 3, 2.4, 0.29);
    shelf(25, -24.9, 19, 4.5, 4.3, 3.4, -0.22);
    shelf(-34, -17.1, 15, 3.3, 2.3, 3.8, 0.08);
  } else if (site.index === 49) {
    // Jack Corner recess, then northern and eastern overhangs.
    shelf(-46.1, -20.1, -8.1, 6.1, 1.4, 4.4, -0.09);
    shelf(-50.8, -24.7, -8.4, 1.7, 4.8, 2.7, 0.17);
    shelf(-23, -21.5, -19, 6.2, 1.6, 4.2, 0.18);
    shelf(-11, -20.6, -21, 5.1, 1.1, 4.9, -0.14);
    shelf(53, -23.5, -5, 5.4, 1.1, 4.6, -0.18);
    shelf(61.2, -24.4, 6, 5.6, 1.7, 6.2, 0.08);
  } else if (site.index === 50) {
    // Both sides of the basin carry fans, sponges and soft coral.
    // Leave the middle sandy and the constriction east of it open.
    for (const [x, y, z] of [
      [-5, -18.4, -15.2],
      [3, -17.8, -17.6],
      [11, -20.8, -16],
      [17.9, -20.3, -9.7],
      [18.1, -22.2, 9.6],
      [12, -18.7, 15.5],
      [5, -16.2, 17.7],
      [-4, -18, 16.9],
    ])
      shelf(x, y, z, 3.6, 3.3, 3, 0.19 * Math.sin(x), "fan");
    for (const [x, z] of [
      [60, -9],
      [65, 8],
      [73, -6],
      [80, 6],
    ]) {
      shelf(x, floor(x, z) - 0.46, z, 3.2, 1.2, 2.8, 0.07, "plate");
    }
  } else if (site.index === 51) {
    // Fan belt below the plateau and tables on the sheltered shoulders.
    for (const [x, z] of [
      [-23, -12],
      [-26, 11],
      [-15, 22],
      [4, -23],
      [40, -12],
    ]) {
      shelf(x, floor(x, z) - 0.6, z, 3.5, 2.6, 3, 0.3, "fan");
    }
    for (const [x, z] of [
      [0, 10],
      [21, -6],
      [21, 7],
      [31, 12],
    ]) {
      shelf(x, floor(x, z) - 0.5, z, 3, 1.6, 2.7, -0.19, "plate");
    }
  } else if (site.index === 52) {
    // Madivaru faces the offshore descent (+X). Leave the inner sand
    // patch at 26 m and keep the distant blue water free of structures.
    shelf(19, -24.7, -19, 5.9, 1.6, 5.4, -0.13, "plate");
    shelf(18.8, -27.8, -11, 5, 1.3, 6, 0.08);
    shelf(18.2, -23.4, -2.8, 5.1, 1.4, 4.3, -0.05, "plate");
    shelf(24.8, -25.2, 11, 4.8, 1.7, 6.9, 0.14, "plate");
    shelf(19.9, -23.8, 18.7, 5.3, 1.2, 4.5, -0.18);
  }
}
