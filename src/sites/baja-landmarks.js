import * as T from "three";

// All dimensions are scenic reconstructions. See bajaRoutes for the
// observations behind each feature. Keep rock contacts on the visible mesh.
const up = new T.Vector3(0, 1, 0);
const chalk = new T.Color(0xf8ede2);
const { sin, cos } = Math;

function volcanic(paint, x, y, z, ny) {
  const band = sin(2.8 * y + 0.26 * x + sin(0.62 * z)) + 0.44 * sin(x - 5 * y);
  if (y > 0.6) {
    // Pale guano on exposed ledges, with runoff down the dark red cliffs.
    const runoff = sin(2.7 * x + 0.19 * y) + cos(3.5 * z + 0.18 * y);
    paint.set(band < -0.62 ? 0xab5840 : 0xc37556);
    paint.lerp(
      chalk,
      T.MathUtils.smoothstep(ny + runoff * 0.29 + y * 0.021, 0.26, 0.94),
    );
  } else if (y > -0.85) paint.set(0x593e30);
  else paint.set(band > 0.61 ? 0xb06c50 : band < -0.3 ? 0x7b5149 : 0x9c795a);
  paint.multiplyScalar(0.88 + ny * 0.21 + band * 0.11);
}

// Vary the dip and width of each igneous block. Deform continuous local
// positions rather than random vertices so the longitudinal seam stays shut.
function outcrop({ solid }, x, y, z, rx, ry, rz, dip, paint = volcanic) {
  const n = Math.max(rx, ry, rz) > 5 ? 40 : 20;
  const rock = new T.SphereGeometry(1, n, n * 0.75);
  const p = rock.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i),
      w = p.getZ(i);
    const r = (u ** 4 + v ** 4 + w ** 4) ** -0.25;
    const along = x + u * rx * r;
    const across = z + w * rz * r;
    const height = v * ry * r;
    const fault = Math.abs(sin(0.93 * along - 0.22 * height + 0.54 * across));
    const layer = Math.tanh(2.9 * sin(1.43 * height - 0.43 * along + z));
    const facet =
      0.04 * sin(4 * w + x) * cos(5 * u - 2 * v) +
      0.023 * layer -
      0.09 * Math.max(0, 1 - 4 * fault);
    const cut = Math.min(
      1 + facet,
      1.05 - 0.35 * Math.max(0, 0.81 * u + v - 0.94),
    );
    p.setXYZ(
      i,
      x + u * rx * r * cut,
      y + height * cut + u * dip * rx + 0.11 * w * ry,
      z + w * rz * r * cut,
    );
  }
  rock.computeVertexNormals();
  solid.add(rock, paint, Math.PI * (rx + rz) * 0.25, ry * 0.86);
  return rock;
}

// Attach clusters to the faces inside the eastern swim-through. A flared
// lip and recessed centre distinguish the cups from free-standing tubes.
function cupBeds({ decor, random }, rock) {
  const { position, normal } = rock.attributes;
  const stride = rock.parameters.widthSegments + 1;
  const point = new T.Vector3(),
    axis = new T.Vector3();
  const rotation = new T.Quaternion();
  const cup = new T.LatheGeometry(
    [
      [0.32, -0.33],
      [0.56, 0.84],
      [0.54, 1],
      [0.4, 1.05],
      [0.26, 0.63],
      [0, 0.6],
    ].map(([x, y]) => new T.Vector2(x, y)),
    8,
  );
  // The poles and longitude seam repeat the same point in SphereGeometry.
  for (let i = stride; i < position.count - stride; i++) {
    if (i % stride === 0) continue;
    point.fromBufferAttribute(position, i);
    axis.fromBufferAttribute(normal, i);
    if (
      point.y > -2 ||
      point.y < -8.8 ||
      Math.abs(point.x - 28) > 5.5 ||
      axis.x * (28 - point.x) - axis.y < 0.57 ||
      random() > 0.28
    )
      continue;
    rotation.setFromUnitVectors(up, axis);
    const hue = random() < 0.6 ? 0xff8b1e : 0xfdb52a;
    const count = 4 + Math.floor(random() * 6);
    for (let k = 0; k < count; k++) {
      const h = 0.039 + 0.047 * random();
      const a = 2.4 * k;
      const radius = 0.039 * Math.sqrt(k);
      const polyp = cup
        .clone()
        .scale(h, h, h)
        .rotateZ(k ? -0.26 : 0)
        .translate(radius, 0, 0)
        .rotateY(a)
        .applyQuaternion(rotation)
        .translate(point.x, point.y, point.z);
      decor.add(polyp, hue);
    }
  }
}

export function losIslotes(ctx, floor, { boulder, fan }) {
  // Long western escarpment stepping down to the shallow haul-out.
  // The two eastern feet support a roof, leaving a true N–S opening below.
  // https://cadivingnews.com/dive-spots/sea-of-cortez-enchanting-los-islotes/
  for (const row of [
    [-69, -2, -1, 7.5, 12.8, 6.3, -0.22],
    [-58, 1, 0, 9.8, 15.7, 8.9, 0.34],
    [-48, 2, -1, 8.8, 16.4, 6.6, -0.18],
    [-38, -1, 0, 9.3, 13.6, 8.1, -0.45],
    [-30, -2.5, 1, 8.2, 10.4, 7.7, -0.33],
    [-19, -4, 0, 9.3, 7.4, 7.8, -0.21],
    [-10, -4.3, 0, 5, 6.2, 6.8, -0.13],
    [-15, -1.2, 6, 7.1, 2, 3.5, 0.03],
    [14, -4, -0.4, 6.5, 8, 6.8, 0.19],
    [15, -0.8, 6, 5.4, 1.46, 3.35, 0.08],
    [46, -1.4, -0.4, 9.7, 12.2, 7.7, -0.35],
    [53, -3, 1, 4.2, 9.9, 6.4, -0.48],
    [37, 5, 0, 8, 11.4, 6.5, -0.18],
  ])
    outcrop(ctx, ...row);
  for (const row of [
    [20, -1.4, 0, 5, 12.4, 7.6, 0.21],
    [37, -4.1, 0, 6.2, 10.5, 8.2, -0.09],
    [28.25, 3.9, 0.19, 10.8, 6.65, 7.4, 0.19],
  ])
    cupBeds(ctx, outcrop(ctx, ...row));

  // Broken talus and fans around both ends of the arch and north wall.
  for (const [x, z, r] of [
    [12, 10, 2],
    [19, 8, 2.1],
    [23, 9, 2],
    [32, 8, 2],
    [37, 9, 1.7],
    [22, -9, 2.4],
    [34, -8, 2.1],
    [40, -9, 1.6],
    [56, -8, 2],
    [-12, 10, 1.7],
    [-30, 10, 2.3],
    [-44, 9, 2.4],
    [-56, 9, 2.8],
  ]) {
    const y = floor(x, z) - 0.22;
    const rim = boulder(ctx, x, y, z, r, r * 0.67, r * 0.82, 0.21, x);
    const p = new T.Vector3().fromBufferAttribute(rim, 0);
    fan(ctx, p, 0.45 + 0.34 * ctx.random(), x, 0.18);
  }
}

function basalt(color, x, y, z, ny) {
  const stripe = sin(3.11 * y + x - 0.3 * z) + cos(z * 1.2 - 1.3 * x);
  color.set(stripe > 1.03 ? 0x96654f : ny > 0.6 ? 0x968768 : 0x596564);
  color.multiplyScalar(0.88 + 0.1 * stripe + 0.21 * ny);
}

export function elBajo(ctx, floor, { sponge }) {
  // https://cortezclub.com/dive-sites/ describes a small moray canyon.
  // The two rows of cleaved slabs leave the crest and anchor line clear.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = -3 + side * (4.2 + 0.4 * sin(j));
      const z = -11 - j * 2.6;
      const y = Math.min(-15.7, floor(x, z)) - 0.21;
      const h = 1.5 + 0.31 * sin(x);
      const wall = outcrop(ctx, x, y, z, 2.1, h, 1.83, side * 0.13, basalt);
      const tip = new T.Vector3().fromBufferAttribute(
        wall.attributes.position,
        0,
      );
      sponge(ctx, tip, 0.22 + 0.18 * ctx.random());
    }
  }
  // Tilted ledges break up the ends and flanks of all three summits.
  for (const crest of [-112, 0, 110]) {
    for (let j = 0; j < 15; j++) {
      const a = 2.4 * j;
      const x = 14.5 * sin(a),
        z = crest + 23 * cos(a);
      if (!crest && z < -8 && Math.abs(x + 3) < 8) continue;
      const y = floor(x, z);
      outcrop(
        ctx,
        x,
        y - 0.55,
        z,
        1.7 + ctx.random(),
        1 + ctx.random(),
        3.5,
        sin(a) * 0.37,
        basalt,
      );
    }
  }
}

function shelf(color, x, y, z, ny) {
  const seam = sin(5.85 * y - 0.54 * x + 0.13 * z) + 0.48 * sin(z + y);
  color.set(ny > 0.61 ? 0xc5a878 : seam > 0.47 ? 0xa96655 : 0x837261);
  color.multiplyScalar(0.85 + 0.1 * seam + ny * 0.18);
}

export function elCantil(ctx, floor, { plateCoral, fan }) {
  // The lower rim of the shallower bar projects across the canyon wall.
  // Leave the central sand lane open below the ledges. These are shallow
  // shelters, with the location of each fissure estimated for the scene.
  for (const [x, y, z, dip] of [
    [-15.5, -8.2, 33, -0.08],
    [-16.2, -7.7, 42, -0.15],
    [-16.7, -8.6, 53, 0.04],
    [-16.5, -10.8, -46, -0.05],
    [-16, -11.2, -36, 0.14],
  ]) {
    const ledge = outcrop(ctx, x, y, z, 3.4, 0.85, 4.6, dip, shelf);
    const top = new T.Vector3().fromBufferAttribute(
      ledge.attributes.position,
      0,
    );
    plateCoral(ctx, top, 0.74);
  }
  // Pairs of eroded bars around sand slots running north and south.
  // https://adventuresinbaja.com/2021/11/02/cabo-pulmo-dive-sites/
  for (const side of [-1, 1]) {
    for (let j = -10; j <= 10; j++) {
      if (!j || j === 6 || j === -7) continue;
      const z = j * 7 + ctx.random();
      const x = -11.5 + side * (5.7 + 0.95 * sin(j * 1.51));
      const bed = floor(x, z);
      const face = outcrop(
        ctx,
        x,
        bed - 0.62,
        z,
        2.4,
        1.19,
        3.95,
        side * 0.22,
        shelf,
      );
      const top = new T.Vector3().fromBufferAttribute(
        face.attributes.position,
        0,
      );
      plateCoral(ctx, top, 0.45 + 0.41 * ctx.random());
      if (side < 0) continue;
      const outer = 1.6 + 0.64 * cos(j);
      const y = floor(outer, z);
      const lip = outcrop(
        ctx,
        outer,
        y - 0.16,
        z,
        2.7,
        1.23,
        3.8,
        -0.18,
        shelf,
      );
      const rim = new T.Vector3().fromBufferAttribute(
        lip.attributes.position,
        0,
      );
      fan(ctx, rim, 0.48 + ctx.random() * 0.56, 0.28 * sin(j), 0.19);
    }
  }
}
