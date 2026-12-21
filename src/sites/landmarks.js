import {
  buoyTop,
  extraLineFeet,
  lineFoot,
  secondaryLineFoot,
} from "./approach.js";
import * as THREE from "three";
import { generator } from "../environment/terrain.js";
import { weatherGranite } from "./similan-granite.js";
import { elephantWindow } from "./elephant-window.js";
import { hullColonies } from "./wrecks/growth.js";
import { corrosion, paintFlakes } from "./wrecks/corrosion.js";
import { fitCabins } from "./wrecks/interiors.js";
import { agedHull, hardeep, descentBuoy } from "./wrecks/hardeep.js";
import {
  navalEnsign,
  patina,
  changCabins,
  changDeck,
  changMast,
} from "./wrecks/chang.js";

const TAU = 2 * Math.PI;
const UP = new THREE.Vector3(0, 1, 0);
const vec = (x, y, z) => new THREE.Vector3(x, y, z);

// Cache triangle indices per 3 m cell, including a diver's radius either side.
// Actual faces rather than bounding solids keep openings and the decks swimmable.
function makeCollider({ attributes, index }) {
  const radius = 0.48;
  const cells = new Map();
  const key = (x, y, z) => x + y * 128 + z * 16384;
  const cell = (value) => Math.floor(value / 3);
  const triangle = new THREE.Triangle();
  const read = (i) =>
    triangle.setFromAttributeAndIndices(
      attributes.position,
      index.array[i],
      index.array[i + 1],
      index.array[i + 2],
    );
  const box = new THREE.Box3();
  for (let i = 0; i < index.count; i += 3) {
    const { a, b, c } = read(i);
    const { min, max } = box
      .makeEmpty()
      .expandByPoint(a)
      .expandByPoint(b)
      .expandByPoint(c)
      .expandByScalar(radius);
    for (let z = cell(min.z); z <= cell(max.z); z++)
      for (let y = cell(min.y); y <= cell(max.y); y++)
        for (let x = cell(min.x); x <= cell(max.x); x++) {
          const id = key(x, y, z);
          if (!cells.has(id)) cells.set(id, []);
          cells.get(id).push(i);
        }
  }

  const delta = vec();
  return (position) => {
    for (let pass = 0; pass < 3; pass++) {
      const candidates = cells.get(
        key(cell(position.x), cell(position.y), cell(position.z)),
      );
      if (!candidates) break;
      let moved = false;
      for (const i of candidates) {
        read(i).closestPointToPoint(position, delta);
        delta.subVectors(position, delta);
        const distance = delta.length();
        if (distance < radius - 1e-5) {
          if (distance === 0) triangle.getNormal(delta);
          position.addScaledVector(
            delta,
            (radius - distance) / (distance || 1),
          );
          moved = true;
        }
      }
      if (!moved) break;
    }
  };
}

// A tileable multiscale field gives close-up stone and steel a mottled patina.
function weathering(random, steel) {
  const size = 256;
  const field = new Float32Array(size * size);
  const pixels = new Uint8ClampedArray(field.length * 4);
  for (let interval = 32; interval >= 1; interval /= 2) {
    const n = size / interval;
    const grid = Float32Array.from({ length: n * n }, () => random() - 0.5);
    const sample = (x, y) => grid[(x % n) + (y % n) * n];
    for (let i = 0; i < field.length; i++) {
      const x = (i % size) / interval,
        y = Math.floor(i / size) / interval;
      const a = Math.floor(x),
        b = Math.floor(y);
      const row = (k) =>
        THREE.MathUtils.lerp(sample(a, k), sample(a + 1, k), x - a);
      field[i] += THREE.MathUtils.lerp(row(b), row(b + 1), y - b);
      // Keep the broad, connected oxide fronts in the spare channel
      // before the final three octaves break them into grain. All steel
      // shaders sample the opaque coating separately from this field.
      if (steel && interval === 8) pixels[i * 4 + 3] = 127 + 121 * field[i];
    }
  }
  field.forEach((f, i) => {
    const rust = steel ? THREE.MathUtils.smoothstep(f, -0.4, 0.38) : 0;
    const value = steel ? 206 - 58 * Math.abs(f) : 175 + 53 * f;
    pixels[i * 4] = value + 32 * rust;
    pixels[i * 4 + 1] = value - 111 * rust;
    pixels[i * 4 + 2] = value - 146 * rust;
    if (!steel) pixels[i * 4 + 3] = 255;
  });
  const map = new THREE.DataTexture(new Uint8Array(pixels.buffer), size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// Only the solid batch participates in collision. Small attached organisms
// and thin cables use their own lightweight, double-sided decorative batch.
function batch(scene, map) {
  const vertices = [],
    normals = [],
    uv = [],
    colors = [],
    indices = [];
  function add(geo, color, u = 1, v = 1) {
    const { position, normal, uv: coords } = geo.attributes;
    const offset = vertices.length / 3;
    const paint = new THREE.Color();
    if (typeof color !== "function") paint.set(color);
    for (let i = 0; i < position.count; i++) {
      vertices.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      uv.push(coords.getX(i) * u, coords.getY(i) * v);
      if (typeof color === "function")
        color(
          paint,
          position.getX(i),
          position.getY(i),
          position.getZ(i),
          normal.getY(i),
          i,
        );
      colors.push(paint.r, paint.g, paint.b);
    }
    if (geo.index) for (const i of geo.index.array) indices.push(offset + i);
    else for (let i = 0; i < position.count; i++) indices.push(offset + i);
  }
  function commit(sharedMaterial) {
    const geo = new THREE.BufferGeometry();
    for (const [name, data] of Object.entries({
      position: vertices,
      normal: normals,
      color: colors,
      uv,
    }))
      geo.setAttribute(
        name,
        new THREE.Float32BufferAttribute(data, name === "uv" ? 2 : 3),
      );
    geo.setIndex(indices);
    const mat =
      sharedMaterial ??
      new THREE.MeshLambertMaterial({
        map,
        vertexColors: true,
        side: THREE.DoubleSide,
      });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    return mesh;
  }
  function colony(speciesIndex, p, scale, tint, orientation, width = 1) {
    const transform = new THREE.Matrix4().compose(
      p,
      orientation,
      vec(scale * width, scale, scale),
    );
    (scene.userData.rockColonies ??= []).push({
      p: p.clone(),
      speciesIndex,
      scale,
      tint,
      transform,
      distance: 0,
    });
  }
  return { add, commit, colony };
}

function tube(batch, from, to, radius, paint, tip = radius, sides = 6) {
  const dir = to.clone().sub(from);
  const length = dir.length();
  const mid = from.clone().lerp(to, 0.5);
  const geometry = new THREE.CylinderGeometry(
    tip,
    radius,
    length,
    sides,
    1,
    true,
  );
  geometry.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()),
  );
  geometry.translate(mid.x, mid.y, mid.z);
  batch.add(geometry, paint, radius * 1.55, length / 4);
}

// Colonies rooted on overhangs, wreck railings and the Nudirocks use
// the same living models and distance budgets as the surrounding reef.
// Keep the old per-colony random stream lengths so later boulders,
// attachments and openings do not move between builds.
function variation(random, count) {
  const v = random();
  for (let i = 1; i < count; i++) random();
  return v;
}
function fan(
  { decor, random },
  origin,
  width,
  azimuth,
  lean = 0,
  scale = 1,
  axis = UP,
) {
  const tint = new THREE.Color(
    [0xc74738, 0xf58d46, 0xaf4470, 0xd96c45][Math.floor(random() * 4)],
  );
  const r = variation(random, width > 1.5 ? 60 : 28);
  const orientation = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(0, -azimuth, -lean, "YXZ"),
  );
  if (axis !== UP)
    orientation.premultiply(
      new THREE.Quaternion().setFromUnitVectors(UP, axis),
    );
  decor.colony(
    1,
    origin,
    width * 0.79 * scale,
    tint,
    orientation,
    0.84 + 0.29 * r,
  );
}
function sponge({ decor, random }, origin, size, axis = UP) {
  const tint = new THREE.Color(random() < 0.4 ? 0xd08452 : 0xb74f72);
  const orientation = new THREE.Quaternion()
    .setFromUnitVectors(UP, axis)
    .multiply(new THREE.Quaternion().setFromAxisAngle(UP, random() * TAU));
  decor.colony(
    3,
    origin,
    size * (0.86 + 0.36 * random()),
    tint,
    orientation,
    0.68 + 0.39 * variation(random, 13),
  );
}
function plateCoral({ decor, random }, origin, size, axis = UP) {
  const tint = new THREE.Color(random() < 0.45 ? 0xc98241 : 0xad6958);
  const orientation = new THREE.Quaternion()
    .setFromUnitVectors(UP, axis)
    .multiply(new THREE.Quaternion().setFromAxisAngle(UP, random() * TAU));
  decor.colony(
    4,
    origin,
    size * (0.81 + 0.32 * random()),
    tint,
    orientation,
    0.86 + 0.28 * variation(random, 46),
  );
}

function granite(paint, x, y, z, ny) {
  const strata =
    Math.sin(y * 1.9 + Math.sin(x * 1.3 + z * 0.45)) +
    Math.sin(y * 5 - z * 0.25) * 0.5;
  const moss =
    Math.sin(z * 2 + x) + Math.sin(y * 1.45 + z) + Math.sin(x * 1.9 + z * 0.6);
  paint.set(moss > 1.28 ? 0x998267 : moss < -1.12 ? 0x658878 : 0x89918e);
  paint.multiplyScalar(
    (0.83 + ny * 0.34 + strata * 0.12) *
      THREE.MathUtils.clamp(1.24 + y * 0.017, 0.54, 1.15),
  );
}

// Bake the contact shade of neighbouring blocks into the batch. The
// rotated ellipsoids approximate the broad faces only. Actual swimming
// clearance and roots always use the sculpted surface.
function graniteContacts(blocks, target) {
  const [cx, cy, cz, sx, sy, sz] = target;
  const reach = Math.max(sx, sy, sz) * 1.23 + 2.6;
  const neighbours = [];
  for (const block of blocks) {
    if (block === target) continue;
    const [x, y, z, rx, ry, rz, tilt = 0, yaw = 0] = block;
    if (
      Math.hypot(x - cx, y - cy, z - cz) >
      reach + 1.23 * Math.max(rx, ry, rz)
    )
      continue;
    const radius = Math.min(rx, ry, rz);
    neighbours.push({
      x,
      y,
      z,
      rx,
      ry,
      rz,
      radius,
      a: Math.cos(yaw),
      b: Math.sin(yaw),
      c: Math.cos(tilt),
      d: Math.sin(tilt),
    });
  }
  return (paint, x, y, z, ny) => {
    granite(paint, x, y, z, ny);
    let cover = 0;
    for (const rock of neighbours) {
      const dx = x - rock.x,
        dy = y - rock.y,
        dz = z - rock.z;
      const along = rock.a * dx - rock.b * dz;
      const u = (rock.c * along + rock.d * dy) / rock.rx;
      const v = (rock.c * dy - rock.d * along) / rock.ry;
      const w = (rock.b * dx + rock.a * dz) / rock.rz;
      const r2 = u * u + v * v + w * w;
      if (r2 > 3.24) continue;
      const gap = (Math.sqrt(r2) - 1.035) * rock.radius;
      const shadow = 1 - THREE.MathUtils.smoothstep(gap, -0.25, 1.72);
      cover = Math.max(cover, shadow * (0.52 - 0.13 * v));
    }
    paint.multiplyScalar(1 - cover);
  };
}

// Rounded granite blocks with broad fractured faces and weathered edges.
function boulder(
  { solid, random, shade, reliefAt, graniteSite },
  x,
  y,
  z,
  rx,
  ry,
  rz,
  tilt = 0,
  yaw = 0,
) {
  const large = !graniteSite && shade && rx + ry + rz > 22;
  const base = rx + ry + rz > 15 ? 48 : 36;
  const resolution = graniteSite ? (graniteSite === 2 ? 3 : 2) : 1;
  const n = reliefAt ? 112 : large ? 96 : base * resolution;
  const rock = new THREE.SphereGeometry(1, n, n / 2);
  const a = rock.attributes.position;
  const exponent = 0.66 + 0.21 * random();
  const bevel = (v) => Math.sign(v) * Math.pow(Math.abs(v), exponent);
  const seed = random() * TAU;
  const across = Math.cos(seed),
    along = Math.sin(seed);
  // Cut one sloping face and a shallow oblique joint into the existing
  // envelope. The same vertices carry the collision and attached colonies.
  const dip = 0.26 + 0.16 * across;
  const ledge = 0.25 * along;
  for (let i = 0; i < a.count; i++) {
    const u = bevel(a.getX(i)),
      v = bevel(a.getY(i)),
      w = bevel(a.getZ(i));
    const s =
      1 +
      0.047 * Math.sin(seed + u * 3.2 + w) * Math.cos(v * 3 - w * 2) +
      0.028 * Math.sin(4 * v + 7 * w + seed);
    const face = across * u + along * w;
    const strike = across * w - along * u;
    const plane = 0.78 * face + 0.62 * v;
    const joint = Math.abs(v + dip * strike - ledge + 0.08 * face * face);
    const split = Math.max(0, 1 - joint * 4.6);
    // Run discontinuous secondary fractures across the top and lip.
    // Displace in metres so a larger slab retains fine-scale chips.
    const cross =
      face + 0.47 * strike + 0.18 * v + 0.063 * Math.sin(strike * 9 + seed);
    const cut = Math.max(0, 1 - Math.abs(cross + 0.14) * 7.3);
    const flute =
      Math.sin(12 * face + 3 * v + seed) * Math.cos(9 * strike - 6 * v);
    const shelf =
      0.041 *
      Math.tanh(4.1 * Math.sin(7.3 * v + strike * 2.9 + seed)) *
      Math.cos(face * 5.2);
    const pit =
      Math.sin(strike * 16 + seed + v * 7) * Math.sin(14 * face + strike * 6);
    const relief =
      (0.062 * flute + 0.033 * pit + shelf - 0.17 * cut * cut) /
      Math.max(1.25, Math.min(rx, ry, rz));
    let scale =
      Math.min(s, 1.02 / Math.max(0.9, plane)) *
        (1 - split * (0.076 + 0.033 * face)) +
      relief;
    if (large) {
      // A broad worn shoulder gives way to an unequal, stepped split.
      // Incise in metres rather than scaling the groove with the block.
      const run = 2.1 * strike + seed + face * 0.47;
      const course =
        ry * (v + dip * strike - ledge + 0.08 * face * face) +
        0.1 * Math.sin(4.8 * run + 3.1 * v) +
        0.061 * pit;
      const worn = 0.5 + 0.5 * Math.sin(run * 3.2 + v * 1.3);
      const recess =
        1 -
        THREE.MathUtils.smoothstep(Math.abs(course), 0.12, 0.63 + 0.39 * worn);
      const shell =
        1 - THREE.MathUtils.smoothstep(Math.abs(course - 0.88), 0, 0.66);
      const weather =
        0.067 * shell -
        (0.13 + 0.25 * worn) * recess -
        0.083 * cut +
        0.046 * pit;
      scale +=
        weather /
        Math.max(2, Math.sqrt((u * rx) ** 2 + (v * ry) ** 2 + (w * rz) ** 2));
    }
    a.setXYZ(i, u * rx * scale, v * ry * scale, w * rz * scale);
  }
  const shading = graniteSite && weatherGranite(a, graniteSite, seed);
  rock.rotateZ(tilt).rotateY(yaw).translate(x, y, z);
  if (reliefAt) {
    // Sample in the same coordinates as the adjoining cliff. Displace along
    // rays from this block's centre so a steep cut cannot fold the skin.
    const ray = vec(),
      centre = vec(x, y, z);
    for (let i = 0; i < a.count; i++) {
      ray.fromBufferAttribute(a, i);
      const offset = reliefAt(ray.x, ray.y, ray.z);
      ray.sub(centre).normalize().multiplyScalar(offset);
      a.setXYZ(i, a.getX(i) + ray.x, a.getY(i) + ray.y, a.getZ(i) + ray.z);
    }
  }
  rock.computeVertexNormals();
  // Join the two copies of the longitude seam so the hand light can
  // travel across it without catching a hard line.
  const normals = rock.attributes.normal;
  const left = vec(),
    right = vec();
  for (let start = 0; start < normals.count; start += n + 1) {
    left.fromBufferAttribute(normals, start);
    right.fromBufferAttribute(normals, start + n);
    left.add(right).normalize();
    normals.setXYZ(start, left.x, left.y, left.z);
    normals.setXYZ(start + n, left.x, left.y, left.z);
  }
  if (graniteSite) {
    // Every meridian ends at the same point. Share its normal too,
    // so a fan on a crest never leans into a wedge between faces.
    for (const start of [0, normals.count - n - 1]) {
      left.set(0, 0, 0);
      for (let i = 0; i <= n; i++)
        left.add(right.fromBufferAttribute(normals, start + i));
      left.normalize();
      for (let i = 0; i <= n; i++)
        normals.setXYZ(start + i, left.x, left.y, left.z);
    }
  }
  solid.add(
    rock,
    shading
      ? (paint, x, y, z, ny, i) => {
          shade(paint, x, y, z, ny);
          paint.multiplyScalar(shading[i]);
        }
      : (shade ?? granite),
    ((rx + rz) * Math.PI) / 4,
    (ry * Math.PI) / 4,
  );
  // Original grid vertices are a subset of the finer lattice. Keep
  // the authored colony distribution independent of mesh resolution.
  if (large || graniteSite) {
    const stride = graniteSite ? resolution : 2;
    const row = n / stride + 1,
      rows = n / (stride * 2);
    const anchors = new THREE.BufferAttribute(
      new Float32Array(row * (rows + 1) * 3),
      3,
    );
    const slopes = graniteSite ? anchors.clone() : null;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i < row; i++) {
        const source = stride * (j * (n + 1) + i);
        anchors.copyAt(j * row + i, a, source);
        slopes?.copyAt(j * row + i, normals, source);
      }
    return slopes ? { position: anchors, normal: slopes } : anchors;
  }
  return rock.attributes.position;
}

// An inclined pair of weathered limestone blocks at the southwest corner.
// The camera sequence gives the shape and scale relative to a diver.
// Position on this sandy apron and exact dimensions are approximations.
// https://www.youtube.com/watch?v=Q46pIMnUNmY&t=116s
// https://www.localdivethailand.com/phuket-diving-sites/phi-phi-islands-diving/koh-bida-nai/
function bidaNai({ solid, decor, random }, floor) {
  const x = -43,
    z = 40,
    bed = floor(x, z);
  const context = { solid, decor, random };
  for (const side of [-1, 1]) {
    const phase = side === 1 ? 0.82 : 3.65;
    const block = new THREE.SphereGeometry(1, 80, 48);
    const p = block.attributes.position;
    const rounded = (v) => v / (0.49 + Math.abs(v) * 0.51);
    const width = side > 0 ? 4.4 : 3.26;
    for (let i = 0; i < p.count; i++) {
      const u = rounded(p.getX(i)),
        v = rounded(p.getY(i)),
        w = rounded(p.getZ(i));
      const h = (v + 1) * (side === 1 ? 6.81 : 5.48) - 2.32;
      const ripple =
        0.27 * Math.sin(8.5 * w + phase + h * 0.88) +
        0.17 * Math.sin(19 * w + h * 2.15 + u) +
        0.083 * Math.cos(29 * w - 7 * h + u);
      const reach = 3.49 - Math.min(h, 7.61) * (side === 1 ? 0.73 : 0.48);
      p.setXYZ(
        i,
        x + side * (reach + width * (1 + u) + ripple),
        bed +
          h +
          0.28 * Math.sin(u * 5 + w * 4 + v * 1.45) +
          0.21 * Math.cos(u * 9 - w * 2 + phase),
        z +
          (side === 1 ? 3.68 : 3.24) * w +
          0.32 * Math.cos(u * 4.17 + h * 1.95) +
          0.29 * Math.sin(1.16 * h + u * 2.39 + phase),
      );
    }
    block.computeVertexNormals();
    solid.add(block, granite, 6, 4);
    // Anchor colonies on the cut faces, with open space below the apex.
    const face = new THREE.Triangle(),
      indices = block.index.array;
    let coverage = 0,
      i = 0;
    for (let k = 0; k < indices.length; k += 3) {
      face.setFromAttributeAndIndices(
        p,
        indices[k],
        indices[k + 1],
        indices[k + 2],
      );
      coverage += face.getArea() * 1.98;
      if (coverage < 1) continue;
      coverage -= 1;
      i++;
      const t = Math.sqrt(random()),
        r = random();
      const anchor = face.a
        .clone()
        .multiplyScalar(1 - t)
        .addScaledVector(face.b, t * (1 - r))
        .addScaledVector(face.c, t * r);
      if (
        anchor.y < bed + 0.12 ||
        (Math.abs(anchor.x - x) < 1.42 && anchor.y < bed + 3.8)
      )
        continue;
      const normal = face.getNormal(vec()).multiplyScalar(side);
      const size = 0.17 + random() ** 2 * 0.74;
      if (normal.y > 0.26 && i % 11 === 0)
        fan(context, anchor, size, random() * TAU, 0.37);
      else if (i % 6 === 0) sponge(context, anchor, size * 0.74);
      else {
        const shell = new THREE.IcosahedronGeometry(1, 0);
        shell
          .scale(size * 0.32, size * 0.37, size * 0.17)
          .applyQuaternion(
            new THREE.Quaternion().setFromUnitVectors(vec(0, 0, 1), normal),
          )
          .translate(anchor.x, anchor.y, anchor.z);
        const tone = [0xb59359, 0x935336, 0x625645, 0xb27967, 0x747e4f][i % 5];
        decor.add(shell, tone);
      }
    }
  }
  graniteGarden(
    context,
    [
      [-36.14, bed + 1.16, 39.82, 4.72, 5.7, 5.93, 0.33],
      [-37.64, bed + 0.5, 44.03, 2.18, 2.87, 2.11, 0.21],
      [-51.23, bed + 0.43, 40.13, 3.78, 4.16, 4.31, -0.41],
      [-49.23, bed + 0.12, 43.62, 2.39, 1.78, 2.44, -0.18],
      [-47.88, bed + 0.29, 36.4, 2.42, 1.04, 2.31, 0.29],
    ],
    15,
  );
}

// Preserve the original 40 sectors and half-metre rows for the openings.
// The skin samples between them, including across the full thickness of
// each reveal. Geometry, wall colonies and the collider use the same profile.
function passage(solid, rows, radialPoint, cut) {
  const columns = 120,
    depthSteps = 12;
  rows *= 2;
  const opening = (j, i) => cut(j / 2, i / 3);
  const points = [],
    tex = [],
    faces = [];
  for (let side = 0; side < 2; side++) {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= columns; i++) {
        points.push(...radialPoint(j / 2, (i * TAU) / columns, side));
        tex.push(i / 24, j / 16);
      }
  }
  const stride = (rows + 1) * (columns + 1);
  const quad = (a, b, c, d) => faces.push(a, b, c, a, c, d);
  // Adjacent faces share the whole strip so there are no cracks between
  // scallops. Split UVs where the lip turns into the bore.
  const strips = new Map();
  function strip(index) {
    if (strips.has(index)) return strips.get(index);
    const j = Math.floor(index / (columns + 1)),
      i = index % (columns + 1);
    const first = points.length / 3;
    for (let k = 0; k <= depthSteps; k++) {
      const t = k / depthSteps;
      points.push(...radialPoint(j / 2, (i * TAU) / columns, t));
      tex.push(i / 24 + j / 16, t);
    }
    strips.set(index, first);
    return first;
  }
  function rim(start, end) {
    const a = strip(start),
      b = strip(end);
    for (let k = 0; k < depthSteps; k++)
      quad(a + k, a + k + 1, b + k + 1, b + k);
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < columns; i++) {
      if (opening(j, i)) continue;
      const a = j * (columns + 1) + i,
        b = a + 1,
        c = b + columns + 1,
        d = c - 1;
      quad(a, b, c, d);
      quad(a + stride, d + stride, c + stride, b + stride);
      if (j === 0 || opening(j - 1, i)) rim(a, b);
      if (j === rows - 1 || opening(j + 1, i)) rim(c, d);
      if (i > 0 && opening(j, i - 1)) rim(d, a);
      if (i < columns - 1 && opening(j, i + 1)) rim(b, c);
    }
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.Float32BufferAttribute(points, 3);
  geometry.setAttribute("position", positions);
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(tex, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  solid.add(geometry, granite);

  // Sample the actual two triangles of the top rim. A plant rooted on
  // a smooth interpolation could float over a narrow eroded groove.
  return (angle, fraction) => {
    const a = (angle * columns) / TAU,
      k = fraction * depthSteps;
    const start = rows * (columns + 1) + Math.floor(a);
    const left = strips.get(start) + Math.floor(k),
      right = strips.get(start + 1) + Math.floor(k);
    const u = a % 1,
      v = k % 1;
    const at = (i) => vec().fromBufferAttribute(positions, i);
    return u + v < 1
      ? at(left)
          .multiplyScalar(1 - u - v)
          .addScaledVector(at(right), u)
          .addScaledVector(at(left + 1), v)
      : at(right + 1)
          .multiplyScalar(u + v - 1)
          .addScaledVector(at(left + 1), 1 - u)
          .addScaledVector(at(right), 1 - v);
  };
}

function sailRock(ctx, floor) {
  const { solid, random } = ctx;
  const { sin, cos, abs } = Math;
  const { smoothstep } = THREE.MathUtils;
  // Two oblique fracture sets on the same metre scale run through the
  // northern spur, shaft and southern shoulder. An exposed rib projects
  // above the neighbouring worn surface and breaks off against a crosscut.
  function ribs(x, y, z) {
    const warp =
      0.25 * sin(0.88 * z + 0.57 * y) +
      0.11 * cos(1.9 * x - 0.57 * z + 0.34 * y);
    const u = 0.76 * x - 0.53 * z + 0.18 * y + warp,
      v = 0.6 * x + 0.74 * z - 0.17 * y;
    const fault =
      sin(1.68 * u + 0.42 * cos(1.31 * v)) + 0.39 * cos(3.32 * u + 0.47 * y);
    const cleft = 1 - smoothstep(abs(fault + 0.26), 0.026, 0.37);
    const ledge = smoothstep(fault, -0.3, 0.85);
    const end = sin(1.18 * v + 0.35 * y + 0.32 * sin(1.8 * u));
    const grain = sin(4.1 * u + 0.7 * y) * cos(3.8 * v - 0.23 * y);
    return (
      ledge * (0.58 + 0.36 * end) -
      0.46 * cleft +
      0.24 * end +
      0.115 * grain -
      0.14
    );
  }
  const shoulder = {
    ...ctx,
    reliefAt(x, y, z) {
      const free = smoothstep(Math.hypot(x + 16, z + 6), 2.55, 4.2);
      return (
        free *
        (1.14 * ribs(x, y, z) + 0.21 * cos(0.86 * z + 0.32 * x + 0.48 * y))
      );
    },
  };
  // The NW chimney has a west-facing slot at 18 m, a smaller window
  // at 12 m and a clear vertical route up through the lip at 6 m.
  function wall(j, theta, side) {
    const wave = sin(theta * 4 + j * 0.24) + cos(7 * theta - j * 0.15);
    const cx = -16 + 0.45 * sin(j * 0.24),
      cz = -6 + 0.45 * cos(j * 0.28);
    const y = -20 + j * 0.5 + 0.21 * sin(theta * 3 + j * 0.25);
    const c = cos(theta),
      s = sin(theta);
    const inside = 2.1 + wave * 0.12 + sin(j * 0.47) * 0.15;
    const outside = 4.8 + 0.55 * wave + 0.04 * (28 - j) + 0.15 * cos(j * 1.3);
    const bore = inside - 0.18 * ribs(cx + c * inside, y, cz + s * inside);
    const lip = outside + 0.71 * ribs(cx + c * outside, y, cz + s * outside);
    const r = THREE.MathUtils.lerp(bore, lip, side);
    const x = cx + c * r,
      z = cz + s * r;
    let h = y + 0.23 * side * sin(j + theta * 6);
    if (side > 0 && side < 1) {
      const exposed = ribs(x, h, z);
      h +=
        sin(Math.PI * side) *
        (j === 28 ? 0.155 + 0.5 * exposed : 0.16 * exposed);
    }
    return [x, h, z];
  }
  const crown = passage(
    solid,
    28,
    wall,
    (j, i) =>
      (j >= 1 && j < 8 && i >= 17 && i < 23) ||
      (j >= 13 && j < 19 && i >= 18 && i < 22),
  );

  boulder(ctx, -16, -24, -6, 7.1, 4.6, 7.2);
  const bed = floor(-16, -6);
  if (bed < -26) boulder(ctx, -16, bed, -6, 8, -23 - bed, 8);
  for (const sign of [-1, 1]) {
    boulder(shoulder, -12.3, -13, -6 + 5.7 * sign, 4.6, 9, 4.9, sign * 0.08);
    boulder(ctx, -17.5, -20, -6 + 5.6 * sign, 3.4, 6.8, 3, sign * 0.2);
  }
  // Root three groups in the annulus between the chimney walls. Keep
  // the top opening free and the seeded wall decoration reproducible.
  const rim = generator(7006);
  for (const arc of [0.25, 2.73, 4.23]) {
    for (let i = 0; i < 5; i++) {
      const theta = arc + i * 0.155 + rim() * 0.08;
      const root = crown(theta, 0.21 + 0.22 * (i % 2) + rim() * 0.08);
      root.y -= 0.06;
      ctx.decor.colony(
        5,
        root,
        0.67 + rim() * 0.48,
        new THREE.Color(rim() < 0.55 ? 0x99846d : 0xbeaa8c),
        new THREE.Quaternion().setFromAxisAngle(UP, theta + rim()),
        0.9 + rim() * 0.28,
      );
    }
  }
  for (let i = 0; i < 166; i++) {
    const row = i < 39 ? 28 : Math.floor(random() * 28);
    const angle = TAU * random();
    if (Math.abs(angle - Math.PI) < 0.48 && row < 21) continue;
    const point = vec(...wall(row, angle, 0));
    if (i < 39) {
      point.copy(crown(angle, 0.14 + random() * 0.7));
      point.y -= 0.055;
      if (i % 2) fan(ctx, point, 0.8 + random(), random() * Math.PI);
      else sponge(ctx, point, 0.6 + random());
    } else {
      const outside = i % 3 !== 0;
      if (outside) point.set(...wall(row, angle, 1));
      if (outside && i % 4 === 0) plateCoral(ctx, point, 0.74);
      else if (i % 2)
        fan(ctx, point, outside ? 1.55 : 0.56, angle, outside ? 1 : -1);
      else sponge(ctx, point, outside ? 1 : 0.48);
    }
  }
  for (const [bottom, top, width] of [
    [1, 8, 3],
    [13, 19, 2],
  ]) {
    for (let i = 0; i < 54; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row =
        i % 3 ? bottom + Math.floor(random() * (top - bottom + 1)) : bottom;
      const angle =
        Math.PI + ((side * width * TAU) / 40) * (i % 3 ? 1 : random());
      const point = vec(...wall(row, angle, 1));
      if (i % 5 === 0) fan(ctx, point, 0.45 + random(), Math.PI * 0.73, 0.8);
      else if (i % 5 === 1) sponge(ctx, point, 0.58);
      else plateCoral(ctx, point, 0.3 + random() * 0.6);
    }
  }
}

function elephantHead(ctx) {
  const { solid, random } = ctx;
  // Channel from the south. A hanging boulder and two side walls
  // frame the little porthole, beyond which the passage bends east.
  const blocks = [
    [-11, -19, 12, 8.3, 10, 12, 0.1, -0.08],
    [11, -17, 13, 8.4, 13, 11, -0.18, 0.1],
    [0, -27, 10, 6.6, 4.8, 12, -0.1],
    [-2, -10, 7, 11, 4.5, 9, 0.05, -0.2],
    [10, -4, 11, 8.3, 7.8, 8.9, -0.32],
    [-10, -5, 6, 7.8, 7, 9.4, 0.22],
    [-7, -19, 0, 5.1, 10.2, 5.5],
    [10, -19, 3.8, 7.3, 9.1, 5.7],
    [0, -26, 1, 9, 5.3, 4],
    [-9, -19, -8, 6.5, 9.7, 7.5, -0.28],
    [4, -12.4, -5, 10, 4.5, 8, 0.03, 0.12],
    [-1, -22, -15, 7.1, 8, 5.9, -0.07],
    [20, -21, -15, 8, 9.5, 5.7, -0.09],
    [18, -14, -6, 8.1, 3.6, 10, 0.07, 0.17],
    [24, -21, 4, 8.8, 11, 7.2, -0.2],
    [30, -15, -5, 5.7, 4.8, 9, 0.03],
    [31, -27, -14, 6, 9, 5, 0.2],
    [32, -26, 2.3, 5, 8.2, 5.3],
    // Northern arch, deep outer blocks and three exposed outcrops.
    [0, -23, -24, 6.7, 10, 6, -0.17],
    [20, -24, -25, 7.1, 10, 6.9, 0.27],
    [9, -16, -25, 12, 5.5, 6.8, -0.16, 0.17],
    [-20, -24, -8, 9.6, 9.4, 12, -0.11],
    [-22, -13, -7, 6, 10, 10.1, 0.23],
    [-21, -4, -11, 7.1, 5.8, 7.3, 0.09],
    [-27, -24, 9, 6.3, 7.6, 9.7, -0.55],
    [-26, -17, 8, 7, 3.7, 8.1, -0.18],
    [-13, -25, -22, 5, 8, 7],
    [-24, -28, -22, 5.5, 8.6, 8],
    [13, -26, 26, 6.9, 6.8, 5.3],
    [-11, -26, 24, 5.3, 6.6, 6.3],
    [24, -28, 22, 7.2, 6.7, 8.2],
  ];
  graniteGarden(ctx, blocks, 13);
  const { geometry, anchor } = elephantWindow();
  solid.add(geometry, (paint, x, y, z, ny) => {
    granite(paint, x, y, z, ny);
    // The middle of the bore receives less skylight from either end.
    const exposure = THREE.MathUtils.smoothstep(Math.abs(z - 1), 0.05, 1.88);
    paint.multiplyScalar(0.37 + 0.63 * exposure);
  });
  for (let i = 0; i < 84; i++) {
    const t = random() * TAU;
    const { p, n } = anchor(t, i % 2, random());
    if (i % 3 === 1) plateCoral(ctx, p, 0.47, n);
    else if (i % 3) {
      const width = random() + 0.55;
      const angle = Math.atan2(n.z, n.x);
      // Point out of the wall and bias gently towards the ceiling.
      fan(
        ctx,
        p,
        width,
        angle,
        Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)) * 0.82,
        0.74,
      );
    } else sponge(ctx, p, 0.55, n);
  }
}

function chumphon(ctx) {
  // On the west side two pillars support a short, north-south passage.
  // The narrower northeastern shelf projects over a sheltered recess.
  graniteGarden(
    ctx,
    [
      [-26.2, -27, 0, 3.6, 7.1, 4.6, -0.16, 0.13],
      [-15.1, -25, -0.5, 3.8, 6.4, 5.5, -0.07, -0.08],
      [-20.3, -20.3, 0, 7.35, 2.54, 4.6, -0.09, 0.09],
      [-14.8, -20.4, -4.2, 4, 2.86, 4.8, 0.28],
      [-25.7, -30, 4.8, 2.67, 4, 2.7, 0.17],
      [11.2, -24.2, -29.3, 3.45, 7.34, 4.22, 0.12],
      [13.36, -17.4, -29.5, 5.12, 1.7, 4.43, 0.04, -0.16],
      [14.8, -25.9, -34.2, 3.35, 7.5, 2.57, 0.27],
      [11.8, -25.8, -26.1, 2.29, 5.9, 2.45, -0.31],
      [16, -29.8, -29.2, 6.24, 4.67, 5.64, 0.1],
    ],
    31,
  );
}

// Keep the wreck buoys on their own bases. Raycasting them onto the steel
// would reattach the cables to the hull when the model changes.
function seabedBlock(solid, decor, floor, [x, z], count) {
  const y = floor(x, z);
  for (let i = 0; i < count; i++) {
    const dx = x + (i - (count - 1) / 2) * 1.18;
    const top = floor(dx, z) + 0.8;
    const block = new THREE.BoxGeometry(1, 1, 1, 5, 5, 5);
    block.rotateY(Math.sin(i * 4 + x) * 0.09).translate(dx, top - 0.5, z);
    solid.add(block, (c, a, b, d) =>
      c
        .set(0x818479)
        .multiplyScalar(
          0.8 +
            0.15 * Math.sin(a * 17 + b * 3) +
            0.09 * Math.sin(d * 13 + a * 8),
        ),
    );
    decor.add(
      new THREE.TorusGeometry(0.115, 0.033, 6, 14).translate(dx, top + 0.01, z),
      0x876543,
    );
    if (dx !== x)
      tube(decor, vec(dx, top + 0.09, z), vec(x, y + 1.6, z), 0.035, 0x86735e);
  }
  return y + 0.8;
}

function moorings(decor, rocks, floor, locations) {
  for (const [x, z, blockTop] of locations) {
    // Attach to the roof of the western arch, never through the passage.
    const ray = new THREE.Raycaster(vec(x, 0, z), vec(0, -1, 0));
    const hit = rocks ? ray.intersectObject(rocks, false)[0] : null;
    const y = blockTop ?? Math.max(floor(x, z), hit?.point.y ?? -Infinity);
    if (y > -2.1) continue;
    if (blockTop == null) {
      const base = new THREE.CylinderGeometry(0.32, 0.49, 0.58, 10);
      decor.add(base.translate(x, y - 0.09, z), 0x67726a);
    }
    for (let i = 0; i < 5; i++) {
      const link = new THREE.TorusGeometry(0.094, 0.026, 5, 12);
      link
        .scale(0.82, 1.4, 1)
        .rotateY((i * Math.PI) / 2)
        .translate(x, y + 0.19 + i * 0.19, z);
      decor.add(link, 0xa48d74);
    }
    const [bx, bz] = buoyTop([x, z]);
    const line = new THREE.QuadraticBezierCurve3(
      vec(x, y + 1.01, z),
      vec(x + 1.32, y * 0.5, z + 0.77),
      vec(bx, -0.17, bz),
    );
    const rope = new THREE.TubeGeometry(
      line,
      Math.ceil(-y * 12),
      0.044,
      8,
      false,
    );
    // Alternating raised strands run diagonally around the rope.
    const { position, normal } = rope.attributes;
    for (let i = 0; i < position.count; i++) {
      const p = vec().fromBufferAttribute(position, i);
      const n = vec().fromBufferAttribute(normal, i);
      p.addScaledVector(
        n,
        Math.sin(((Math.floor(i / 9) + (i % 9)) * Math.PI) / 2) * 0.0055,
      );
      position.setXYZ(i, p.x, p.y, p.z);
    }
    rope.computeVertexNormals();
    decor.add(rope, 0xdabc83);
    for (let d = 5; d < -y - 1.3; d += 5) {
      const t = (y + 1.01 + d) / (y + 1.18);
      const p = line.getPoint(t),
        dir = line.getTangent(t);
      const at = (s) => p.clone().addScaledVector(dir, s);
      tube(decor, at(-0.12), at(0.12), 0.057, 0xd54727);
      tube(decor, at(-0.034), at(0.034), 0.059, 0xfcf4d7);
    }
    const top = line.getPoint(1);
    const buoy = new THREE.SphereGeometry(0.39, 16, 12);
    decor.add(buoy.scale(1, 0.91, 1).translate(top.x, 0, top.z), 0xff7622);
    tube(
      decor,
      vec(top.x, -0.13, top.z),
      vec(top.x, 0, top.z),
      0.368,
      0xfff3d7,
      0.396,
      16,
    );
  }
}

function graniteGarden(ctx, blocks, density) {
  const { random } = ctx;
  const surfaces = blocks.map((args) =>
    boulder({ ...ctx, shade: graniteContacts(blocks, args) }, ...args),
  );
  const occupied = [];
  const scatter = generator(11743);
  // Anchor fans on actual mesh vertices, including the sides of the channel.
  for (const [k, surface] of surfaces.entries()) {
    const [x, , z] = blocks[k];
    for (let j = 0; j < (k < 2 ? 55 : density); j++) {
      const p = vec().fromBufferAttribute(
        surface,
        Math.floor((0.1 + random() * 0.55) * surface.count),
      );
      if (p.y >= -1 || p.y < -28) continue;
      // Leave growing room at the crown. Seams have duplicate vertices.
      if (occupied.some((other) => other.distanceToSquared(p) < 0.28)) continue;
      occupied.push(p);
      const angle = Math.atan2(p.z - z, p.x - x);
      // Grow out of the rock face. The rising component keeps broad
      // plates angled toward the light even on the steep flanks.
      const axis = vec(
        (p.x - x) / blocks[k][3],
        0.38 + (p.y - blocks[k][1]) / blocks[k][4],
        (p.z - z) / blocks[k][5],
      ).normalize();
      if (j % 4 === 0) sponge(ctx, p, 0.37 + random() * 0.51, axis);
      else if (j % 4 === 1)
        fan(ctx, p, 0.48 + random() * 0.84, angle + 0.6, 0.72);
      else
        plateCoral(
          ctx,
          p,
          0.37 + random() * 0.54,
          axis.lerp(UP, 0.52).normalize(),
        );
    }
    // Scatter small, uneven crusts between the large colonies. Pick
    // neighbours along a rock seam so they appear as patches rather
    // than evenly spaced copies of mature colonies.
    const tints = [0x8b5746, 0xbf8064, 0xb39063, 0x894452, 0xc6a36b];
    const row = Math.round(Math.sqrt(surface.count * 2) - 0.5);
    for (let j = 0; j < (k < 2 ? 47 : 11); j++) {
      const pointIndex = Math.floor((0.14 + scatter() * 0.45) * surface.count);
      const hue = tints[Math.floor(scatter() * tints.length)];
      const id =
        scatter() < 0.16 ? 6 : scatter() < 0.48 ? 8 : scatter() < 0.53 ? 4 : 3;
      const groupSize = id === 6 ? 1 : 2 + Math.floor(scatter() * 4);
      for (let t = 0; t < groupSize; t++) {
        const i = pointIndex + (t % 2) + Math.floor(t / 2) * row;
        if (i >= surface.count) continue;
        const p = vec().fromBufferAttribute(surface, i);
        if (
          p.y > -0.8 ||
          p.y < -28 ||
          occupied.some((other) => other.distanceToSquared(p) < 0.036)
        )
          continue;
        const axis = vec(
          (p.x - x) / blocks[k][3],
          (p.y - blocks[k][1]) / blocks[k][4],
          (p.z - z) / blocks[k][5],
        ).normalize();
        const rotation = new THREE.Quaternion()
          .setFromUnitVectors(UP, axis)
          .multiply(
            new THREE.Quaternion().setFromAxisAngle(UP, scatter() * TAU),
          );
        const size =
          id === 6 ? 0.37 + scatter() * 0.21 : 0.12 + 0.18 * scatter();
        const tint = new THREE.Color(id === 6 ? 0x241832 : hue).multiplyScalar(
          0.65 + 0.58 * scatter(),
        );
        ctx.decor.colony(id, p, size, tint, rotation, 0.88 + 0.46 * scatter());
      }
    }
  }
}

function kingCruiser(ctx) {
  const { solid, decor, random } = ctx;
  const rust = 0xaa7256,
    faded = 0xbdc2ae,
    hull = 0x627780,
    iron = 0x665d58;
  const sides = [-1, 1];
  function plate(x, y, z, w, h, d, color, pitch = 0, roll = 0) {
    const geometry = new THREE.BoxGeometry(w, h, d);
    // Tiling by face prevents stretching the weathering over an entire deck.
    const { normal, uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(
        i,
        (uv.getX(i) * (normal.getX(i) ? d : w)) / 4,
        (uv.getY(i) * (Math.abs(normal.getY(i)) > 0.6 ? d : h)) / 4,
      );
    }
    geometry.rotateX(pitch).rotateZ(roll).translate(x, y, z);
    solid.add(geometry, color);
  }

  function winch(x, z) {
    plate(x, -25.7, z, 2.6, 0.6, 2.1, iron);
    tube(
      solid,
      vec(x - 1.1, -24.8, z),
      vec(x + 1.1, -24.8, z),
      0.55,
      iron,
      0.55,
      16,
    );
    for (const dx of [-1, -0.3, 0.3, 1])
      plate(x + dx, -24.8, z, 0.14, 1.65, 1.4, rust);
    for (let i = 0; i < 12; i++) {
      const chain = new THREE.TorusGeometry(0.18, 0.045, 4, 9);
      chain
        .scale(0.69, 1.2, 1)
        .rotateZ(i * 0.11)
        .rotateX(i % 2 ? 1.23 : 1.8)
        .translate(
          x + 0.23 * Math.sin(i * 0.6),
          -25.85,
          z + (z > 0 ? 1 : -1) * (1.2 + i * 0.28),
        );
      decor.add(chain, iron);
    }
  }

  // Faded name boards. Keep the lettering in the decorative batch so the
  // game can render and test the whole wreck without a font or canvas.
  function nameBoard(x, y, z, side) {
    const glyphs = {
      K: ["06", "238"],
      I: ["02", "17", "68"],
      N: ["6082"],
      G: ["206854"],
      C: ["2068"],
      R: ["60253", "48"],
      U: ["0682"],
      S: ["203586"],
      E: ["2068", "35"],
    };
    const label = "KING CRUISER";
    const vertex = (i, n) => {
      const offset =
        (i - (label.length - 1) * 0.5) * 0.78 + ((n % 3) - 1) * 0.26;
      return vec(
        x + (side ? side * 0.095 : offset),
        y + 0.36 - Math.floor(n / 3) * 0.36,
        z + (side ? -side * offset : 0.095),
      );
    };
    plate(x, y, z, side ? 0.16 : 10, 1.05, side ? 10 : 0.16, 0x324454);
    for (let i = 0; i < label.length; i++) {
      for (const path of glyphs[label[i]] || []) {
        for (let j = 1; j < path.length; j++) {
          const a = vertex(i, +path[j - 1]),
            b = vertex(i, +path[j]);
          tube(
            decor,
            a,
            b,
            0.065,
            new THREE.Color(0xffe3a4).multiplyScalar(2.6),
            0.06,
            5,
          );
        }
      }
    }
  }

  // Exposed stiffeners follow the same rotation as each fallen panel.
  const reef = { decor, random: generator(7269) };
  function wreckEdge(x, y, z, w, d, pitch, roll, sign) {
    const rotation = new THREE.Euler(pitch, 0, roll, "ZXY");
    const at = (u, v, t) =>
      vec(u, v, t)
        .applyEuler(rotation)
        .add(vec(x, y, z));
    const lip = -sign * d * 0.5;
    for (let i = 0; i <= 4; i++) {
      const u = w * (i / 4 - 0.5) * 0.974;
      const edge = at(u, 0.1, lip);
      const tip = at(
        u + reef.random() * 0.24 - 0.13,
        0.071 + reef.random() * 0.39,
        lip - sign * (0.08 + reef.random() * 0.55),
      );
      tube(ctx.fittings, at(u, 0.11, -lip), edge, 0.085, iron);
      tube(ctx.fittings, edge, tip, 0.072, rust, 0.046);
      if (i % 2)
        tube(
          ctx.fittings,
          tip,
          tip.clone().add(vec(0.23, -0.22, 0.18)),
          0.029,
          iron,
        );
      const foot = at(u, 0.13, lip * (0.76 + reef.random() * 0.21));
      if (i % 2)
        fan(reef, foot, 0.58 + reef.random() * 0.54, reef.random() * 2, 0.11);
      else sponge(reef, foot, 0.42 + reef.random() * 0.37);
    }
    for (let i = 0; i < 4; i++) {
      const v = i % 2 ? 0.85 : 0.7;
      tube(
        ctx.fittings,
        at(-w * 0.49, 0.101, lip * (i / 2 - 0.55)),
        at(w * 0.49, 0.101, lip * (i / 2 - 0.55)),
        0.057,
        rust,
      );
      plateCoral(reef, at((reef.random() - 0.5) * w, 0.13, v * lip), 0.42);
    }
  }
  // 85 × 25 m double-ended ferry, stern at +Z, on a 32 m sand bed.
  plate(0, -26.35, 0, 24.8, 0.55, 74, hull);
  nameBoard(0, -17.95, 29.24, 0);
  for (const sign of sides) {
    const x = 9.2 * sign;
    const pontoon = new THREE.BoxGeometry(6.6, 6.5, 83, 1, 3, 24);
    const pos = pontoon.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i),
        y = pos.getY(i);
      const taper = THREE.MathUtils.smoothstep(Math.abs(z), 31, 42);
      pos.setXYZ(
        i,
        x + pos.getX(i) * (0.85 + 0.044 * y) * (1 - 0.46 * taper),
        -29.3 + y + (3.25 - y) * taper * 0.4,
        z,
      );
    }
    pontoon.computeVertexNormals();
    solid.add(pontoon, hull, 14, 1.5);
    plate(sign * 12.39, -26.2, 0, 0.22, 0.28, 65, rust);
    winch(x, 37.7);
    winch(x, -37.7);

    // Propellers and rudders.
    tube(solid, vec(x, -30, 37), vec(x, -30, 42), 0.48, iron, 0.27, 12);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.SphereGeometry(1, 10, 6);
      blade
        .scale(0.41, 0.95, 0.09)
        .rotateY(0.46)
        .rotateZ(0.32)
        .translate(0, 0.94, 0)
        .rotateZ((TAU * i) / 4)
        .translate(x, -30, 41.6);
      solid.add(blade, 0xb28b47);
    }
    plate(x + 1.4 * sign, -29.6, 41.3, 0.2, 3.6, 2.2, iron);

    // Bow and stern loading ramps, with ribbed traction plates.
    plate(0, -26.8, sign * 39.7, 11.9, 0.28, 5.6, rust, 0.18 * sign);
    for (let j = 0; j < 12; j++)
      plate(
        0,
        -26.07 - 0.08 * j,
        sign * (37.28 + j * 0.44),
        11.8,
        0.08,
        0.09,
        iron,
      );

    // Open sides of the car deck, interrupted by bent support posts.
    for (let z = -32; z <= 32; z += 4) {
      if (Math.abs(z) < 8 && random() < 0.52) continue;
      plate(
        sign * 11.8,
        -23.65,
        z,
        0.33,
        4.9,
        0.42,
        rust,
        Math.abs(z) < 12 ? (random() - 0.5) * 0.65 : 0,
      );
      if (Math.abs(z) > 8)
        plate(sign * 11.8, -25.5, z - 1, 0.22, 1.1, 3.1, hull);
    }

    // Broken passenger deck with bent girders in the central collapse.
    plate(0, -21.25, sign * 21, 24.8, 0.42, 26, faded);
    for (let i = 0; i < 8; i++) {
      const z = sign * (9.4 + 3.4 * i);
      plate(0, -21.62, z, 23.4, 0.36, 0.21, rust);
      plate(0, -21.81, z, 23.4, 0.08, 0.44, iron);
      const beamZ = sign * (11.1 + 2.5 * i);
      if (sign < 0 || i === 0 || i === 7)
        plate(0, -17.87, beamZ, 20.55, 0.34, 0.26, iron);
      else {
        for (const s of sides) {
          const reach = 4.8 + 1.35 * Math.sin(2.07 * i + s);
          plate(
            s * (10.275 - reach / 2),
            -17.87,
            beamZ,
            reach,
            0.34,
            0.26,
            iron,
          );
          const end = vec(s * (10.275 - reach), -17.87, beamZ);
          tube(
            solid,
            end,
            end.clone().add(vec(-s, -0.56 - 0.18 * i, 0.32 * s)),
            0.11,
            rust,
            0.055,
          );
        }
      }
    }
    for (const side of sides) {
      tube(
        solid,
        vec(side * 9, -21.93, sign * 33),
        vec(side * 9, -21.93, sign * 7),
        0.138,
        rust,
      );
      plate(side * 9, -19.45, sign * 29, 0.3, 3.45, 0.3, hull);
      plate(side * 8, -19.44, sign * 29.1, 3.65, 3.42, 0.19, faded);
      for (let i = 0; i < 5; i++) {
        plate(
          side * (1.52 + i * 2.12),
          -20.45,
          sign * 33.8,
          0.09,
          1.14,
          0.09,
          rust,
        );
        if (sign === 1 && i === 2) continue; // Gap at the top of each stairway.
        for (const h of [-20, -20.51])
          plate(
            side * (2.5 + i * 2.12),
            h,
            sign * 33.8,
            2.15,
            0.07,
            0.07,
            hull,
          );
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = -9.3 + i * 6.2;
      const d = 5 + random() * 4;
      const pitch = -sign * Math.asin((0.8 + random() * 1.12) / d);
      plate(
        x,
        -21.25 + Math.sin(pitch) * d * 0.5 * sign,
        sign * (8 - d * 0.43),
        6.16,
        0.27,
        d,
        hull,
        pitch,
        0.03,
      );
      wreckEdge(
        x,
        -21.25 + Math.sin(pitch) * d * 0.5 * sign,
        sign * (8 - d * 0.43),
        6.16,
        d,
        pitch,
        0.03,
        sign,
      );
      const broken = -sign * (0.34 + random() * 0.49);
      const roll = (random() - 0.5) * 0.21;
      plate(
        x * 0.87,
        -17.58 + Math.sin(broken) * 3.25 * sign,
        sign * (10.55 - 3.25 * Math.cos(broken)),
        5.1,
        0.16,
        6.5,
        faded,
        broken,
        roll,
      );
      wreckEdge(
        x * 0.87,
        -17.58 + Math.sin(broken) * 3.25 * sign,
        sign * (10.55 - 3.25 * Math.cos(broken)),
        5.1,
        6.5,
        broken,
        roll,
        sign,
      );
    }

    // Seating, open window bays and remnants of the upper roof.
    for (let z = -29; z <= 29; z += 2) {
      if (Math.abs(z) < 10) continue;
      plate(
        sign * 10.3,
        -19.4,
        z,
        0.19,
        3.5,
        0.17,
        rust,
        0,
        (random() - 0.5) * 0.12,
      );
      plate(sign * 10.3, -20.53, z, 0.25, 1.1, 1.99, faded);
      plate(sign * 10.3, -17.88, z, 0.25, 0.45, 1.99, hull);
      if (z > 10 && z < 26)
        for (const col of [3, 6, 8]) {
          const x = sign * col;
          plate(x, -20.5, z, 1.4, 0.19, 0.65, hull);
          plate(x, -20.1, z + 0.35, 1.4, 0.94, 0.18, hull, 0.13);
          plate(x, -20.83, z, 0.37, 0.58, 0.45, iron);
        }
    }
    // The 2003 collapse exposed the passenger area. Leave a ragged
    // opening over the aft seats. Edges and bends are inferred.
    if (sign < 0) plate(0, -17.58, -19.8, 21.5, 0.24, 18.8, faded);
    else {
      for (const side of sides) {
        plate(side * 8.2, -17.58, 19.8, 5.1, 0.24, 18.8, faded);
        for (let i = 0; i < 5; i++) {
          const z = 12.3 + 3.72 * i;
          const length = 2.35 + 0.86 * Math.cos(i * 2.5 + side);
          const angle = 0.63 + 0.25 * Math.sin(i * 1.85 + side);
          const x = side * (5.72 - 0.5 * length * Math.cos(angle));
          const y = -17.59 - 0.5 * length * Math.sin(angle);
          plate(x, y, z, length, 0.17, 3.52, faded, 0, side * angle);
          wreckEdge(x, y, z, length, 3.52, 0, side * angle, side);
        }
      }
    }
    plate(sign * 10.4, -17.38, sign * 19.8, 0.28, 0.3, 18.8, rust);
    nameBoard(sign * 10.47, -20.46, -21.1, sign);

    // Aft staircase and side handrails.
    plate(sign * 7, -26.14, 38.66, 2.22, 0.25, 3.45, hull);
    for (let i = 0; i < 15; i++)
      plate(sign * 7, -25.8 + 0.33 * i, 39.76 - 0.39 * i, 2, 0.16, 0.43, rust);
    for (const side of sides) {
      const sx = sign * 7 + side;
      tube(solid, vec(sx, -25, 39.76), vec(sx, -20.1, 33.91), 0.058, faded);
      tube(solid, vec(sx, -26.1, 39.76), vec(sx, -21.21, 33.91), 0.14, rust);
      for (let i = 0; i < 5; i++)
        plate(sx, -25.4 + 0.99 * i, 39.76 - 1.17 * i, 0.085, 1, 0.085, faded);
    }

    for (let z = -33; z <= 33; z += 3) {
      if (Math.abs(z) < 10 || random() < 0.16) continue;
      plate(12 * sign, -20.5, z, 0.065, 1.2, 0.065, faded);
      for (const h of [-20, -20.48])
        plate(12 * sign, h, z + 1.5, 0.07, 0.07, 3.05, rust);
      if (z % 6 === 0) {
        const tire = new THREE.TorusGeometry(0.6, 0.19, 6, 15);
        tire.rotateY(Math.PI / 2).translate(sign * 12.54, -21.97, z);
        solid.add(tire, 0x41494b);
      }
    }

    // Fallen funnels with worn gold bands lie along the surviving margins.
    const start = vec(7.7 * sign, -17.65, 21);
    const axis = sign > 0 ? vec(-0.18, 0.18, 0.97) : vec(0.14, 0.18, -0.97);
    const at = (t) => start.clone().addScaledVector(axis, t);
    tube(solid, start, at(3), 1.12, 0x4b6273, 0.94, 16);
    tube(solid, at(2.99), at(3.5), 0.94, 0xd6994d, 0.93, 16);
    tube(solid, at(3.5), at(3.75), 0.93, iron, 0.91, 16);
  }

  // Flattened wheelhouse. The old upright mast used to rise to 13.4 m.
  // Actual folds and surviving window posts are uncertain (site review 9).
  plate(0, -17.36, -21.8, 14.2, 0.29, 4.5, hull);
  for (const side of sides) {
    const roll = side * 0.093;
    const x = side * 3.74;
    const z = -21.9 + 0.29 * side;
    plate(x, -16.96, z, 7.39, 0.21, 5.45, faded, 0.04, roll);
    for (let i = 0; i < 4; i++) {
      const bx = side * (1 + i * 1.95);
      tube(
        solid,
        vec(bx, -17.34, -24),
        vec(bx + 0.47, -16.88 + (bx - x) * roll, z - 2.61),
        0.082,
        rust,
      );
    }
  }
  tube(solid, vec(-3, -16.93, -21), vec(-5.8, -17.23, -16), 0.24, rust, 0.13);
  tube(solid, vec(-8, -17.17, -17), vec(-3, -17.17, -17), 0.09, iron);
  tube(decor, vec(9.2, -24.5, 37.7), vec(12, 0, 42), 0.039, 0xd6b88a);

  // Raking light catches the diagonal fallen rails and the soft corals
  // growing on their upper faces. Keep the broken centre open to swim.
  const bentRails = [];
  for (const sign of sides) {
    for (const z of [-28, -15, 14, 25]) {
      const foot = vec(sign * 9.83, -17.47, z);
      const top = vec(sign * 9.57, -16.5, z + 0.14);
      const torn = vec(sign * 8.68, -17.4, z + 3.26);
      tube(solid, foot, top, 0.074, iron);
      tube(solid, top, torn, 0.095, rust);
      bentRails.push([top, torn]);
    }
    for (const x of [6, 8])
      bentRails.push([vec(sign * x, -25, 39.76), vec(sign * x, -20.1, 33.91)]);
    for (const z of [-29, 12])
      bentRails.push([vec(sign * 12, -20, z), vec(sign * 12, -20, z + 6)]);
  }
  // Marine growth attaches to railings, supports and exposed decks.
  for (let j = 0; j < 305; j++) {
    const side = random() > 0.5 ? 1 : -1;
    const z = (10.7 + random() * 18) * (random() < 0.5 ? 1 : -1);
    const p =
      j % 4 === 0
        ? vec(side * 11.6, -21.19, z)
        : j % 4 === 1
          ? vec(
              side * (z > 0 ? 5.9 + 4.4 * random() : random() * 9 + 1),
              -17.56,
              z,
            )
          : j % 4 === 2
            ? vec(
                side * random() * 10.4,
                -21.2,
                (random() < 0.5 ? 1 : -1) * (29.5 + random() * 4.5),
              )
            : vec(
                side * (random() * 10 + 1),
                -26.18,
                (random() < 0.5 ? 1 : -1) * (34 + random() * 2.8),
              );
    if (j % 3 === 2) plateCoral(ctx, p, 0.21 + random() * 0.29);
    else if (j % 3)
      fan(
        ctx,
        p,
        0.42 + random() * 1.36,
        random() * Math.PI,
        (random() - 0.5) * 0.8,
      );
    else sponge(ctx, p, 0.39 + random() * 0.82);
  }
  for (let i = 0; i < 135; i++) {
    const p = vec((random() - 0.5) * 24.8, -21.28, random() < 0.5 ? 34 : -34);
    plateCoral(ctx, p, 0.17 + random() * 0.23);
  }
  for (const [a, b] of bentRails) {
    for (let j = 0; j < 11; j++) {
      const p = a.clone().lerp(b, j / 11);
      const w = 0.08 + random() * 0.07;
      decor.add(
        new THREE.IcosahedronGeometry(w, 0)
          .scale(1, 0.88, 1.32)
          .translate(p.x, p.y, p.z),
        0x8f8562,
      );
      if (j % 3 === 0) softColony(ctx, p, 0.29 + 0.47 * random());
    }
  }
  for (const z of [-28, 26, 31.8, 33.55]) {
    for (let j = 0; j < 21; j++) {
      const x =
        z === 26
          ? (j % 2 ? 1 : -1) * (5.91 + random() * 4.4)
          : (random() - 0.5) * 20;
      softColony(
        ctx,
        vec(x, z > 30 ? -21.06 : -17.47, z + random() * 0.39),
        0.32 + 0.52 * random(),
      );
    }
  }
}

function softColony({ decor, random }, base, size) {
  const pale = new THREE.Color(0xfce8ee).multiplyScalar(1.91);
  const pigment = new THREE.Color(
    [0xb77aaa, 0xf1d3ef, 0xb44570, 0x9c86c8][Math.floor(random() * 4)],
  ).multiplyScalar(1.99);
  const stem = base.clone().add(vec(0.094 * size, 0.32 * size, 0));
  tube(decor, base, stem, size * 0.113, pigment, size * 0.085);
  for (let k = 0; k < 6; k++) {
    const a = k * 2.4,
      angle = vec(Math.cos(a), 0, Math.sin(a));
    const fork = stem
      .clone()
      .addScaledVector(angle, (0.14 + 0.24 * random()) * size);
    fork.y += (0.13 + 0.29 * random()) * size;
    tube(decor, stem, fork, 0.075 * size, pigment, 0.044 * size, 5);
    for (let i = 0; i < 3; i++) {
      const end = fork.clone().addScaledVector(angle, (i - 1) * 0.096 * size);
      end.y += (0.081 + 0.17 * random()) * size;
      tube(
        decor,
        fork,
        end,
        0.036 * size,
        pale.clone().lerp(pigment, random() * 0.74),
        0.024 * size,
        4,
      );
    }
  }
}

// A shallow stern-down trim fits the reported deeper stern and the three
// sampled surfaces in docs/sattakut.md. The angle is an interpolation.
// Apply it before merging, so the off-wreck moorings stay on the sand.
const sattakutTrim = new THREE.Matrix4()
  .makeTranslation(0, -24, -9)
  .multiply(new THREE.Matrix4().makeRotationX(Math.atan(1 / 32)))
  .multiply(new THREE.Matrix4().makeTranslation(0, 24, 9));

function trimmedBatch(target) {
  return {
    add(geo, ...args) {
      target.add(geo.applyMatrix4(sattakutTrim), ...args);
    },
  };
}

// Streaks and small patches of attached growth break up the plating.
// Port and hatch openings illuminate the interior at Sattakut, while the
// open sides of the ferry allow more lateral light onto the car deck.
function wreckLight(material, siteIndex) {
  const ferry = siteIndex === 9;
  const tilted = siteIndex === 11;
  material.customProgramCacheKey = () =>
    ferry ? "ferry-metal" : tilted ? "sattakut-metal" : "twin-ships-metal";
  material.onBeforeCompile = (shader) => {
    // Keep shafts of light from hatches and portholes in hull coordinates.
    if (tilted)
      shader.uniforms.toHull = { value: sattakutTrim.clone().invert() };
    shader.vertexShader =
      (tilted ? "uniform mat4 toHull;\n" : "") +
      "varying vec3 steelPos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nsteelPos = " +
          (tilted ? "(toHull * vec4(position, 1.)).xyz;" : "position;"),
      );
    shader.fragmentShader =
      "varying vec3 steelPos;\n" +
      corrosion +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
       vec3 wall=abs(normalize(cross(dFdx(steelPos),dFdy(steelPos))));
       vec2 coord=wall.y>.68?steelPos.xz:(wall.x>wall.z?steelPos.zy:steelPos.xy);
       vec3 scale=texture2D(map,coord*.32).rgb;
       vec3 pits=texture2D(map,coord*2.07+vMapUv*.26).rgb;
       vec3 runoff=texture2D(map,coord*vec2(1.37,.19)).rgb;
       vec3 coat=mix(vec3(.94,.4,.22),vec3(.62,.84,.72),smoothstep(.2,.55,scale.b*.58+runoff.b*.42));
       coat=mix(coat,vec3(1.29,1.08,.74),smoothstep(.48,.67,pits.b*.57+scale.b*.43));
       float x=abs(steelPos.x),z=steelPos.z,y=steelPos.y;
       ${
         siteIndex === 44
           ? "float daylight = 1.;"
           : ferry
             ? `
         float shade=(1.-smoothstep(7.2,12.38,x))*smoothstep(6.,13.,abs(z));
         float low=(1.-smoothstep(-21.64,-21.05,y))*(1.-smoothstep(25.,34.,abs(z)));
         float high=(1.-smoothstep(-17.96,-17.45,y))*(1.-smoothstep(23.,30.,abs(z)));
         float bayLight=.16*(1.-smoothstep(.29,1.72,abs(mod(z+.24*y,4.)-2.)));
         float daylight=1.-shade*(.29*low+.31*high-bayLight);
       `
             : `
         float inside=(1.-smoothstep(-24.58,-24.02,y))*(1.-smoothstep(3.17,3.49,x));
         float ends=1.-smoothstep(1.84,3.14,abs(abs(z)-14.45));
         float hatch=max(ends,1.-smoothstep(1.4,2.75,abs(z+6.)))*(1.-smoothstep(1.27,2.34,x));
         float depth=max(0.,-25.34-y);
         vec2 ray=vec2(x-3.47+.74*depth,mod(z+.23*depth,2.)-1.);
         float glint=1.-smoothstep(.22,.59+.14*depth,length(ray));
         float door=1.-smoothstep(.28,.92,abs(mod(z-1.33+.18*steelPos.x,4.)-2.));
         float pool=door*(1.-smoothstep(-27.01,-25.21,y));
         float daylight=1.-inside*(.704-.74*hatch-.94*glint-.36*pool);
       `
       }
       diffuseColor.rgb*=coat*(.73+1.05*pits.g)*daylight;
      `,
        )
        .replace("#include <normal_fragment_maps>", paintFlakes);
  };
}

import { gulfIds, gulfRelief } from "./gulf-relief.js";
import { andamanIds, andamanRelief } from "./andaman-relief.js";
import { chumphonLandmarks } from "./chumphon.js";
import { rongNang, twinShips } from "./samae-san.js";
import { losIslotes, elBajo, elCantil } from "./baja-landmarks.js";
import { driftLandmarks } from "./drift-landmarks.js";

export function createLandmarks(scene, site, floor, random) {
  const build =
    {
      3: elephantHead,
      6: chumphon,
      7: sailRock,
      9: kingCruiser,
      10: chang,
      11: sattakut,
      21: bidaNai,
      40: (ctx, bottom) => hardeep(ctx, shipyard(ctx), bottom),
      41: (ctx) =>
        chumphonLandmarks(41, ctx, { boulder, fan, sponge, plateCoral }),
      42: (ctx) =>
        chumphonLandmarks(42, ctx, { boulder, fan, sponge, plateCoral }),
      43: (ctx, bottom) => rongNang(ctx, bottom, graniteGarden),
      44: (ctx, bottom) => twinShips(ctx, bottom, { tube, sponge, fan }),
      45: (ctx, bottom) => losIslotes(ctx, bottom, { boulder, fan }),
      46: (ctx, bottom) => elBajo(ctx, bottom, { sponge }),
      47: (ctx, bottom) => elCantil(ctx, bottom, { plateCoral, fan }),
      ...(site.drift && {
        [site.index]: (ctx, bottom) =>
          driftLandmarks(ctx, site, bottom, {
            boulder,
            fan,
            sponge,
            plateCoral,
          }),
      }),
    }[site.index] ??
    (andamanIds.includes(site.index)
      ? (ctx, bottom) =>
          andamanRelief(ctx, site, bottom, {
            boulder,
            graniteContacts,
            fan,
            sponge,
            plateCoral,
          })
      : gulfIds.includes(site.index)
        ? (ctx, bottom) =>
            gulfRelief(ctx, site, bottom, {
              boulder,
              fan,
              sponge,
              plateCoral,
              tube,
            })
        : null);
  const anchor = lineFoot(site);
  if (!build) {
    if (anchor) {
      const fittings = batch(scene, null);
      moorings(fittings, null, floor, [anchor, ...extraLineFeet(site)]);
      fittings.commit();
    }
    return () => {};
  }
  const solid = batch(
    scene,
    weathering(random, [9, 10, 11, 40, 44].includes(site.index)),
  );
  const decor = batch(scene, null);
  const cabins = [9, 10, 11].includes(site.index);
  const fittings = cabins ? batch(scene, null) : null;
  const ctx = { solid, decor, random, fittings };
  if (site.index === 11) {
    ctx.solid = trimmedBatch(solid);
    ctx.fittings = trimmedBatch(fittings);
    ctx.decor = trimmedBatch(decor);
  }
  build(ctx, floor);
  if (cabins) fitCabins(site.index, ctx.solid, ctx.fittings, tube);
  const second = secondaryLineFoot(site);
  const top =
    second &&
    seabedBlock(solid, decor, floor, anchor, site.index === 11 ? 3 : 1);
  const other = second && seabedBlock(solid, decor, floor, second, 1);
  const rocks = solid.commit();
  scene.userData.landmarkGeometry = rocks.geometry;
  if (second) {
    const marker = batch(scene, null);
    if (site.index === 40)
      descentBuoy(scene, batch(scene, null), tube, anchor, top);
    else moorings(marker, null, floor, [[...anchor, top]]);
    moorings(marker, null, floor, [[...second, other]]);
    const lines = marker.commit();
    lines.name = "Off-wreck descent lines";
    lines.layers.enable(1);
  }
  if (site.index === 42) rocks.material.userData.caveWall = true;
  if (site.index === 2 || site.index === 26)
    rocks.material.userData.graniteWall = true;
  if (site.index === 45) rocks.layers.enable(1);
  if (
    site.drift ||
    [3, 6, 7, 14, 19, 21, 23, 24, 31, 36, 41, 43, 45, 46, 47].includes(
      site.index,
    )
  )
    rocks.material.userData.reefWall = true;
  if (cabins) {
    // The same plate material and ambient lighting reach the pipes and
    // screws. Their tiny details can never trap a diver in a hatch.
    fittings.commit(rocks.material);
  }
  if (cabins || site.index === 44) {
    hullColonies(
      scene,
      rocks.geometry,
      generator(7313 + site.index),
      site.index,
    );
  }
  if ([9, 11, 44].includes(site.index)) wreckLight(rocks.material, site.index);
  if (site.index === 9) moorings(decor, rocks, floor, [anchor]);
  if (site.index === 6)
    moorings(decor, rocks, floor, [anchor, ...extraLineFeet(site)]);
  if (site.index === 10) {
    patina(rocks.material);
    navalEnsign(scene);
    moorings(decor, rocks, floor, [...extraLineFeet(site), anchor]);
  }
  if (site.index === 40) {
    agedHull(rocks.material);
    hullColonies(scene, rocks.geometry, random, site.index);
  }
  if (
    anchor &&
    !second &&
    (site.index >= 41 ||
      gulfIds.includes(site.index) ||
      andamanIds.includes(site.index))
  )
    moorings(decor, rocks, floor, [anchor, ...extraLineFeet(site)]);
  const details = decor.commit();
  if (cabins || site.index === 40 || site.index === 44)
    details.userData.wreckDetails = true;
  return makeCollider(rocks.geometry);
}

// Shared shipyard primitives for the two Royal Thai Navy landing craft.
// Hull stations are [longitudinal position, half beam] in metres.
const steel = 0x849594,
  oxide = 0xa87353,
  bulkhead = 0xb2bbb2,
  shade = 0x4c5c5c;
const portStarboard = [-1, 1];

function shipyard(ctx, fouling = false) {
  const { solid, decor, random } = ctx;
  function plate(x, y, z, w, h, d, color = steel, rotation = 0, tilt = 0) {
    const box = new THREE.BoxGeometry(w, h, d);
    const { normal, uv } = box.attributes;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(
        i,
        uv.getX(i) * (normal.getX(i) ? d : w) * 0.27,
        uv.getY(i) * (normal.getY(i) ? d : h) * 0.27,
      );
    }
    box.rotateY(rotation).rotateZ(tilt).translate(x, y, z);
    solid.add(box, color);
  }
  function pipe(a, b, r = 0.05, color = oxide, end = r) {
    tube(solid, vec(...a), vec(...b), r, color, end, 8);
  }
  function cylinder(x, y, z, r, h, color = steel) {
    solid.add(
      new THREE.CylinderGeometry(r, r, h, 24).translate(x, y, z),
      color,
      1.5 * r,
      h * 0.27,
    );
  }
  function growth(x, y, z, size = 1) {
    if (fouling) {
      const color = random() < 0.39 ? 0x97492f : 0x857956;
      for (let j = 0; j < 6; j++) {
        const crust = new THREE.IcosahedronGeometry(
          size * (0.052 + 0.064 * random()),
          0,
        );
        decor.add(
          crust
            .scale(1.44, 0.81, 1.22)
            .translate(
              x + (random() - 0.5) * 0.24 * size,
              y + 0.057 + (random() - 0.5) * 0.113,
              z + (random() - 0.5) * 0.27 * size,
            ),
          color,
        );
      }
      return;
    }
    const p = vec(x, y, z);
    if (random() < 0.23)
      fan(ctx, p, size * (0.45 + random() * 0.7), random() * Math.PI);
    else if (random() < 0.43) sponge(ctx, p, size * (0.3 + random() * 0.56));
    else plateCoral(ctx, p, size * (0.32 + random() * 0.48));
  }
  function rail(x, y, z, x2, z2) {
    const n = Math.ceil(Math.hypot(x2 - x, z2 - z) / 1.7);
    for (let i = 0; i <= n; i++) {
      const a = x + ((x2 - x) * i) / n,
        b = z + ((z2 - z) * i) / n;
      pipe([a, y, b], [a, y + 1.07, b], 0.037, steel);
      if (random() < 0.35) growth(a, y + 0.99, b, 0.52);
    }
    for (const dy of [0.51, 1.02])
      pipe([x, y + dy, z], [x2, y + dy, z2], 0.031);
  }
  function ladder(x, y, z, top) {
    for (const s of portStarboard)
      pipe(
        [x + s * 0.35, y, z],
        [x + s * 0.35, top + 0.25, z],
        0.042,
        bulkhead,
      );
    for (let h = y + 0.15; h < top; h += 0.31)
      pipe([x - 0.37, h, z], [x + 0.37, h, z], 0.033);
  }
  function stairs(x, y, z, height, dir) {
    const count = Math.ceil(height / 0.25);
    for (let i = 0; i < count; i++)
      plate(
        x,
        y + (height * i) / count,
        z + dir * 0.28 * i,
        1.2,
        0.095,
        0.31,
        steel,
      );
    for (const s of portStarboard) {
      for (const h of [-0.08, 1.03])
        pipe(
          [x + s * 0.55, y + h, z],
          [x + s * 0.55, y + h + height, z + dir * 0.28 * count],
          h < 0 ? 0.086 : 0.045,
        );
      for (let i = 0; i < count; i += 4)
        plate(
          x + s * 0.55,
          y + 0.5 + (i * height) / count,
          z + dir * 0.28 * i,
          0.057,
          1.1,
          0.057,
          bulkhead,
        );
    }
  }
  function hull(stations, deck, base, windows = false) {
    for (let i = 1; i < stations.length; i++) {
      const [z0, w0] = stations[i - 1],
        [z1, w1] = stations[i];
      const center = (z0 + z1) / 2,
        len = z1 - z0;
      // A shallow V with a rounded turn into the bilge.
      const bottom = new THREE.BoxGeometry(2, base + 30.65, len, 1, 4, 2);
      const points = bottom.attributes.position;
      for (let j = 0; j < points.count; j++) {
        const z = points.getZ(j),
          t = points.getY(j) / (base + 30.65) + 0.5;
        points.setXYZ(
          j,
          points.getX(j) *
            THREE.MathUtils.lerp(w0, w1, z / len + 0.5) *
            (0.59 + 0.41 * Math.sqrt(Math.max(0, t))),
          t * (base + 30.65) - 30.65,
          z + center,
        );
        if (bottom.attributes.normal.getY(j)) {
          bottom.attributes.uv.setXY(
            j,
            points.getX(j) * 0.25,
            points.getZ(j) * 0.25,
          );
        } else {
          bottom.attributes.uv.setXY(
            j,
            (bottom.attributes.normal.getX(j)
              ? points.getZ(j)
              : points.getX(j)) * 0.25,
            points.getY(j) * 0.25,
          );
        }
      }
      bottom.computeVertexNormals();
      solid.add(bottom, shade);
      for (const s of portStarboard) {
        const x = (s * (w0 + w1)) / 2,
          d = Math.hypot(len, w1 - w0),
          a = s * Math.atan2(w1 - w0, len);
        if (windows && w0 === w1) {
          plate(x, base + 0.65, center, 0.17, 1.3, d, steel);
          plate(x, deck - 0.42, center, 0.17, 0.84, d, steel);
          const panel = new THREE.Shape();
          panel.moveTo(-1, -0.42);
          panel.lineTo(1, -0.42);
          panel.lineTo(1, 0.5);
          panel.lineTo(-1, 0.5);
          panel.closePath();
          const hole = new THREE.Path();
          hole.absarc(0, 0, 0.306, 0, TAU, true);
          panel.holes.push(hole);
          const sheet = new THREE.ExtrudeGeometry(panel, {
            depth: 0.17,
            bevelEnabled: false,
            curveSegments: 10,
          })
            .translate(0, 0, -0.085)
            .rotateY(Math.PI / 2);
          for (let j = 0; j < d; j += 2) {
            const z = z0 + j + 1;
            solid.add(
              sheet.clone().translate(x, base + 1.72, z),
              steel,
              0.26,
              0.26,
            );
            const ring = new THREE.TorusGeometry(0.355, 0.076, 5, 20);
            solid.add(
              ring.rotateY(Math.PI / 2).translate(x, base + 1.72, z),
              oxide,
            );
          }
        } else
          plate(x, (deck + base) / 2, center, 0.18, deck - base, d, steel, a);
        plate(x, deck - 0.16, center, 0.28, 0.33, d, oxide, a);
        rail(s * w0, deck, z0, s * w1, z1);
        for (let j = 0; j < len; j += 1.1)
          growth(
            s * THREE.MathUtils.lerp(w0, w1, j / len),
            deck - 0.04,
            z0 + j,
            0.85,
          );
      }
      if (w0 !== w1) {
        const cap = new THREE.BoxGeometry(2, 0.2, len);
        const p = cap.attributes.position;
        for (let k = 0; k < p.count; k++)
          p.setX(
            k,
            p.getX(k) * THREE.MathUtils.lerp(w0, w1, p.getZ(k) / len + 0.5),
          );
        solid.add(
          cap.translate(0, deck - 0.1, center),
          steel,
          (w0 + w1) * 0.25,
          len * 0.25,
        );
      }
    }
    for (const [z, w] of [stations[0], stations.at(-1)])
      plate(0, (deck + base) / 2, z, 2 * w, deck - base, 0.15, steel);
  }
  function turret(x, deck, z, r, height) {
    const top = deck + height;
    for (const s of portStarboard)
      for (const t of portStarboard)
        pipe(
          [x + s * r * 0.56, deck, z + t * r * 0.56],
          [x + s * r * 0.51, top, z + t * r * 0.51],
          0.145,
          shade,
        );
    cylinder(x, top, z, r, 0.2);
    solid.add(
      new THREE.CylinderGeometry(
        r,
        r,
        0.98,
        28,
        1,
        true,
        0.49,
        TAU - 0.98,
      ).translate(x, top + 0.5, z),
      oxide,
      3,
      0.45,
    );
    cylinder(x, top + 0.35, z, 0.37, 0.72, shade);
    cylinder(x, top + 0.73, z, 0.47, 0.115, oxide);
    for (let a = 0.52; a < TAU - 0.5; a += 0.42) {
      const xx = x + r * Math.sin(a),
        zz = z + r * Math.cos(a);
      pipe([xx, top, zz], [xx, top + 1, zz], 0.056, steel);
      growth(xx, top + 0.95, zz, 0.75);
    }
  }
  function marking(number, x, y, z, s) {
    const glyph = { 1: "317", 2: "025368", 4: "035 28", 7: "027" };
    for (const [j, n] of [...number].entries())
      for (const path of glyph[n].split(" ")) {
        const point = (k) =>
          vec(
            x,
            y + 0.53 - Math.floor(k / 3) * 0.53,
            z + s * ((1 - j) * 1.18 - ((k % 3) - 1) * 0.415),
          );
        for (let k = 1; k < path.length; k++)
          tube(decor, point(+path[k - 1]), point(+path[k]), 0.078, 0xe0dbc4);
      }
  }
  function bridge(y, z, w, len, h, bow = 1) {
    plate(0, y + h, z, w + 0.92, 0.19, len + 0.8, bulkhead);
    for (const s of portStarboard) {
      const zz = z + (s * len) / 2;
      plate(0, y + 0.59, zz, w, 1.17, 0.14, steel);
      plate(0, y + h - 0.18, zz, w, 0.34, 0.2, oxide);
      const n = Math.ceil(w / 1.13);
      for (let i = 0; i <= n; i++)
        plate(w * (i / n - 0.5), y + h * 0.5, zz, 0.105, h, 0.12, bulkhead);
      for (const t of portStarboard)
        plate(
          s * w * 0.5,
          y + h * 0.5,
          z + t * (len / 4 + 0.44),
          0.14,
          h,
          len / 2 - 0.88,
          steel,
        );
      for (let i = 0; i < 7; i++) growth((random() - 0.5) * w, y + h, zz, 0.68);
    }
    plate(0, y + 0.42, z + bow * len * 0.3, 2.3, 0.86, 0.48, shade);
    plate(0, y + 0.89, z + bow * len * 0.3, 2.58, 0.11, 0.59, bulkhead);
    const wheel = new THREE.TorusGeometry(0.29, 0.028, 6, 18);
    solid.add(
      wheel.translate(0, y + 1.22, z + bow * len * 0.3 - bow * 0.31),
      oxide,
    );
    for (let a = 0; a < Math.PI; a += Math.PI / 4)
      pipe(
        [
          Math.sin(a) * 0.31,
          y + 1.22 + Math.cos(a) * 0.31,
          z + bow * len * 0.3 - bow * 0.31,
        ],
        [
          -Math.sin(a) * 0.31,
          y + 1.22 - Math.cos(a) * 0.31,
          z + bow * len * 0.3 - bow * 0.31,
        ],
        0.022,
      );
  }
  return {
    plate,
    pipe,
    rail,
    cylinder,
    ladder,
    stairs,
    hull,
    turret,
    marking,
    bridge,
    growth,
  };
}

function chang(ctx) {
  const { decor, random } = ctx;
  const fittings = shipyard(ctx);
  const line = (a, b, r, c = oxide) =>
    tube(ctx.fittings, vec(...a), vec(...b), r, c, r, 6);
  const {
    plate,
    pipe,
    rail,
    cylinder,
    ladder,
    stairs,
    hull,
    turret,
    marking,
    bridge,
    growth,
  } = fittings;
  const deck = -23;
  hull(
    [
      [-50, 5.49],
      [-46, 7.55],
      [36, 7.55],
      [43, 6.24],
      [47, 4.62],
      [50, 3.04],
    ],
    deck,
    -28.85,
  );
  // Vehicle deck and the open ramp hatch, with a large unobstructed central bay.
  for (const [a, b] of [
    [-46, -42],
    [-39.2, -16],
    [-10, 22],
    [33, 36],
  ])
    plate(0, deck - 0.12, (a + b) / 2, 15.08, 0.24, b - a);
  for (const s of portStarboard) {
    for (const [a, b] of [
      [-16, -10],
      [22, 33],
    ]) {
      plate(s * 5.42, deck - 0.12, (a + b) / 2, 4.24, 0.24, b - a);
      plate(s * 3.32, deck + 0.22, (a + b) / 2, 0.16, 0.52, b - a, oxide);
      for (let i = 0; i < 8; i++)
        growth(s * 3.34, deck + 0.4, a + (b - a) * random(), 0.69);
    }
    plate(s * 4.47, deck - 0.11, -40.6, 6.14, 0.22, 2.8, bulkhead);
    plate(s * 1.42, deck + 0.12, -40.6, 0.15, 0.36, 2.88, oxide);
    for (let z = -45; z < 36; z += 3) {
      plate(s * 5.48, -26, z, 0.24, 5.84, 0.28, shade);
      plate(s * 6.48, -23.39, z, 2.12, 0.36, 0.35, oxide);
      plate(s * 7.32, -25.85, z, 0.31, 5.77, 0.27, oxide);
      if (z < -42 || (z > -39.2 && z < -16) || (z > -10 && z < 22) || z > 33)
        plate(s * 2.78, -23.44, z, 5.55, 0.39, 0.21, shade);
      if (z < -18) plate(s * 6.4, -26, z, 2, 5.81, 0.13, shade);
    }
    for (let z = -42; z < 35; z += 1.5)
      plate(s * 3.24, -28.79, z, 0.25, 0.15, 1.5, oxide);
    pipe([s * 4.86, -23.9, -46], [s * 4.86, -23.9, 35], 0.145, oxide);
    marking("712", s * 7.67, -24.62, 32, s);
    // Bow cargo doors, hinges and locking ribs.
    plate(1.48 * s, -25.92, 50.15, 2.88, 5.69, 0.19, shade);
    for (let i = 0; i <= 4; i++) {
      plate(1.48 * s, -28.5 + i * 1.22, 50.31, 2.81, 0.126, 0.16, oxide);
      pipe(
        [2.83 * s, -28.5 + i * 1.22, 50.31],
        [2.83 * s, -27.82 + i * 1.22, 50.31],
        0.18,
      );
    }
    plate(0.14 * s, -25.9, 50.35, 0.18, 5.62, 0.15, steel);
    // Davits for two landing craft, with cradles canted outboard.
    plate(6.38 * s, -22.51, -29, 2.39, 0.22, 10.8, steel, 0, -s * 0.21);
    for (const z of [-33, -25]) {
      pipe([5.26 * s, deck, z], [5.26 * s, -17.55, z], 0.22, steel, 0.18);
      for (const t of portStarboard) {
        pipe(
          [s * 5.26, -17.74, z + t * 0.28],
          [s * 5.8, -16.89, z + t * 0.28],
          0.129,
          steel,
        );
        pipe(
          [s * 5.8, -16.89, z + t * 0.28],
          [s * 6.74, -16.61, z + t * 0.28],
          0.135,
          steel,
        );
        pipe(
          [s * 6.74, -16.61, z + t * 0.28],
          [s * 8.11, -16.85, z + t * 0.28],
          0.112,
          oxide,
        );
        pipe(
          [s * 5.24, -18.81, z + t * 0.28],
          [s * 5.84, -16.89, z + t * 0.28],
          0.069,
        );
        line(
          [s * 5.24, -18.41, z + t * 0.28],
          [s * 6.74, -16.61, z + t * 0.28],
          0.047,
        );
      }
      pipe(
        [s * 8.01, -16.81, z - 0.38],
        [s * 8.01, -16.81, z + 0.38],
        0.22,
        shade,
      );
      pipe(
        [s * 6.56, -16.66, z - 0.38],
        [s * 6.56, -16.66, z + 0.38],
        0.18,
        shade,
      );
      pipe(
        [s * 5.28, -17.56, z - 0.37],
        [s * 5.28, -17.56, z + 0.37],
        0.16,
        steel,
      );

      pipe([5.26 * s, -19.18, z], [7.65 * s, -16.81, z], 0.093, steel);
      for (const t of portStarboard)
        line(
          [7.94 * s, -16.85, z + t * 0.18],
          [7.28 * s, -22.59, z],
          0.022,
          shade,
        );
      for (let i = 0; i < 8; i++)
        growth(
          s * (5.82 + 2 * random()),
          -16.71,
          z + (0.5 - random()) * 0.56,
          0.4,
        );
      plate(6 * s, -22.1, z, 0.18, 1.9, 0.23, shade);
    }
    turret(4.62 * s, deck, -43.9, 1.63, 1.64);
    turret(4.93 * s, deck, 36, 1.72, 1.69);
    turret(5.68 * s, deck, 14, 1.39, 1.03);
    stairs(s * 3.83, deck, -17.58, 3, -1);
  }
  turret(0, deck, -47.05, 2.11, 1.78);
  turret(0, deck, 43.5, 2.09, 1.58);
  // Weathered helicopter landing circle.
  decor.add(
    new THREE.TorusGeometry(5.43, 0.088, 4, 48)
      .rotateX(Math.PI / 2)
      .translate(0, -22.997, 6),
    0xcdc1a1,
  );
  for (const s of portStarboard)
    plate(s * 1.57, -22.984, 6, 0.45, 0.04, 5.35, 0xbfb99f);
  plate(0, -22.979, 6, 3.2, 0.042, 0.48, 0xbfb99f);
  ladder(-2.48, -28.8, -15.6, -22.4);
  ladder(2.48, -28.8, 32.6, -22.4);
  changCabins({ ...ctx, ...fittings, line });
  changDeck({ ...ctx, ...fittings, line });
  bridge(-17, -25.15, 7.12, 5.7, 3);
  plate(0, -14.09, -25.4, 10.4, 0.21, 7.32, steel);
  for (const s of portStarboard) {
    rail(s * 5.05, -14, -28.77, s * 5.05, -26.23);
    rail(s * 5.05, -14, -23.99, s * 5.05, -22.81);
    rail(s * 2.19, -14, -21.98, s * 1.25, -21.98);

    cylinder(s * 2.05, -14.83, -34.1, 0.96, 4.28, steel);
    cylinder(s * 2.05, -12.66, -34.1, 1.06, 0.25, shade);
    cylinder(s * 2.05, -12.518, -34.1, 0.807, 0.035, 0x191f22);
    for (let j = 0; j < 16; j++) {
      const angle = (Math.PI * j) / 8;
      growth(
        s * 2.05 + 0.96 * Math.cos(angle),
        -12.57,
        -34.1 + 0.96 * Math.sin(angle),
        0.59,
      );
    }
    ladder(s * 3.78, -19.96, -31.75, -16.9);
    for (let i = 0; i < 44; i++) {
      const z = -37.7 + random() * 16;
      growth(s * (4.32 + 0.61 * random()), z > -29 ? -14.02 : -19.96, z, 0.84);
      growth(s * (5.3 + random() * 1.8), deck - 0.07, -45 + random() * 79, 0.8);
    }
  }
  changMast({ ...ctx, ...fittings, line });
}

function sattakut(ctx) {
  const { solid, decor, random } = ctx;
  const {
    plate,
    pipe,
    rail,
    cylinder,
    ladder,
    stairs,
    hull,
    turret,
    marking,
    bridge,
    growth,
  } = shipyard(ctx, true);
  // Thin, perforated seats and their angled brackets stand clear of the
  // gun pedestal in the close views of the surviving deck guns.
  function gunSeat(x, y, z) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.239, -0.233);
    shape.lineTo(0.239, -0.233);
    shape.lineTo(0.239, 0.233);
    shape.lineTo(-0.239, 0.233);
    shape.closePath();
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const hole = new THREE.Path();
        hole.absarc(i * 0.129, j * 0.126, 0.041, 0, TAU, true);
        shape.holes.push(hole);
      }
    const seat = new THREE.ExtrudeGeometry(shape, {
      depth: 0.032,
      bevelEnabled: false,
      curveSegments: 4,
    });
    solid.add(seat.rotateX(-Math.PI / 2).translate(x, y, z), 0x998a6a);
    for (const side of portStarboard) {
      pipe([x, y - 0.31, z], [x + side * 0.18, y, z], 0.034, steel);
    }
  }
  const deck = -24;
  hull(
    [
      [-24.5, 0.2],
      [-22, 2.33],
      [-18, 3.52],
      [22, 3.52],
      [24.5, 2.95],
    ],
    deck,
    -27.06,
    true,
  );
  // Cross the central passage between the two hatches under the gun mounts.
  for (const [a, b] of [
    [-18, -16.9],
    [-12, -8],
    [-4, 12],
    [16.9, 22],
  ])
    plate(0, deck - 0.11, (a + b) / 2, 7, 0.22, b - a);
  for (const sign of portStarboard) {
    for (const [a, b] of [
      [-16.9, -12],
      [-8, -4],
      [12, 16.9],
    ]) {
      plate(sign * 2.58, deck - 0.11, (a + b) / 2, 1.81, 0.22, b - a);
      plate(sign * 1.73, deck + 0.12, (a + b) / 2, 0.19, 0.28, b - a, oxide);
      for (let i = 0; i < 6; i++)
        growth(1.72 * sign, deck + 0.19, a + random() * (b - a), 0.68);
    }
    stairs(1.22 * sign, -27, -13.25, 3, -1);
    marking("742", 3.66 * sign, -24.76, -14, sign);
    // Light reaches the side cabins through the rows of open portholes.
    for (let z = -12; z < 12; z += 4) {
      plate(sign * 2.36, -25.52, z, 2.27, 3.01, 0.16, steel);
      plate(sign * 1.24, -25.5, z + 1.37, 0.14, 3, 2.74, bulkhead);
      plate(sign * 1.24, -24.42, z + 3.32, 0.16, 0.82, 1.32, shade);
      for (const h of [-26.49, -25.66])
        plate(sign * 2.27, h, z + 0.61, 1.87, 0.1, 0.98, oxide);
      plate(sign * 1.91, -24.26, z + 2.65, 3, 0.21, 0.16, shade);
    }
    pipe([sign * 0.82, -24.39, -11.9], [sign * 0.82, -24.39, 12], 0.084, oxide);
    ladder(sign * 1.23, -27, 16.75, -23.7);
    // Two offset gun decks, breech, pedestal, shield, handwheels and seats.
    const z = sign * 18.61;
    // The upper face of the 20 cm platform is 22 m down at the stern.
    // Leave room beneath for the hatch and maintain the shallower bow gun.
    const y = sign === -1 ? -22.08 : -21.24;
    turret(0, deck, z, 2.27, y - deck);
    cylinder(0, y + 0.83, z, 0.36, 0.53, shade);
    plate(0, y + 1.31, z, 0.46, 0.48, 1.41, steel);
    pipe(
      [0, y + 1.49, z - sign * 0.93],
      [0, y + 1.66, z + sign * 0.62],
      0.28,
      steel,
      0.239,
    );
    plate(0, y + 1.58, z - sign * 0.92, 0.43, 0.39, 0.09, shade);
    for (const [offset, r] of [
      [-0.84, 0.31],
      [-0.27, 0.28],
      [0.42, 0.27],
    ]) {
      const h = y + 1.59 + 0.11 * offset;
      pipe(
        [0, h, z + sign * offset],
        [0, h + 0.01, z + sign * (offset + 0.072)],
        r,
        oxide,
      );
    }
    pipe(
      [-0.48, y + 1.95, z - 0.38 * sign],
      [0.48, y + 1.95, z - 0.38 * sign],
      0.037,
      steel,
    );
    for (const side of portStarboard) {
      pipe(
        [side * 0.13, y + 1.64, z - 0.38 * sign],
        [side * 0.26, y + 1.95, z - 0.38 * sign],
        0.031,
        steel,
      );
      solid.add(
        new THREE.TorusGeometry(0.096, 0.017, 5, 15).translate(
          side * 0.43,
          y + 2.036,
          z - 0.38 * sign,
        ),
        oxide,
      );
    }
    pipe([0, y + 1.59, z], [0, y + 2.08, z + sign * 3.76], 0.169, steel, 0.083);
    pipe(
      [0, y + 2.045, z + sign * 3.54],
      [0, y + 2.1, z + sign * 3.85],
      0.122,
      shade,
    );
    pipe([0, y + 1.38, z], [0, y + 1.62, z + sign * 1.82], 0.116, oxide);
    for (const s of portStarboard) {
      plate(
        0.67 * s,
        y + 1.33,
        z + sign * 0.61,
        sign < 0 ? 0.69 : 0.44,
        sign < 0 ? 1.04 : 0.73,
        0.145,
        steel,
        -0.15 * s * sign,
      );
      gunSeat(0.74 * s, y + 0.84, z - sign * 0.57);
      pipe(
        [0.74 * s, y, z - sign * 0.57],
        [0.74 * s, y + 0.84, z - sign * 0.57],
        0.082,
      );
      pipe([0, y + 1.2, z], [0.46 * s, y + 1.2, z], 0.067);
      solid.add(
        new THREE.TorusGeometry(0.27, 0.037, 6, 16)
          .rotateY(Math.PI / 2)
          .translate(s * 0.46, y + 1.2, z),
        oxide,
      );
      for (let i = 0; i < 5; i++) {
        const a = (TAU * i) / 5;
        pipe(
          [s * 0.46, y + 1.2, z],
          [s * 0.46, y + 1.2 + 0.27 * Math.sin(a), z + 0.27 * Math.cos(a)],
          0.022,
          steel,
        );
      }
      pipe(
        [s * 0.22, y + 1.52, z - sign * 0.71],
        [s * 0.22, y + 1.79, z + sign * 1.51],
        0.062,
        oxide,
      );
    }
    for (const u of [0.93, 1.11, 1.69, 2.14, 3.56]) {
      const p = vec(0, y + 1.59 + 0.13 * u, z + sign * u);
      const q = p.clone().add(vec(0, 0.011, sign * 0.079));
      tube(solid, p, q, 0.19 - u * 0.016, oxide, 0.19 - u * 0.016, 14);
    }
    for (let i = 0; i < 65; i++) {
      const u = random() * 3.5;
      const a = random() * TAU;
      const r = 0.161 - u * 0.019;
      const growth = new THREE.IcosahedronGeometry(0.014 + 0.032 * random(), 0);
      decor.add(
        growth
          .scale(1, 1.24, 1.65)
          .translate(
            Math.sin(a) * r,
            y + 1.59 + 0.13 * u + Math.cos(a) * r,
            z + sign * u,
          ),
        i % 3 === 0 ? 0x864931 : 0x847957,
      );
    }
    for (let i = 0; i < 12; i++)
      growth(random() - 0.5, y + 1.95, z + (random() - 0.5) * 1.33, 0.36);
    rail(sign * 2.59, -21.1, -2.23, sign * 2.59, 4.53);
    ladder(sign * 1.61, -24, 4.67, -20.64);
    for (const zz of [-2.71, 4.3])
      plate(sign * 1.6, -22.57, zz, 1.44, 2.92, 0.17, steel);
    for (const zz of [-1.61, 3.18])
      plate(sign * 2.26, -22.57, zz, 0.18, 2.92, 2.34, steel);
    cylinder(sign * 1.67, -22.44, 7.62, 0.63, 3.07, steel);
    cylinder(sign * 1.67, -20.92, 7.62, 0.68, 0.23, shade);
    for (let i = 0; i < 35; i++)
      growth(
        sign * (1.62 + random() * 0.95),
        -21.14,
        -2.6 + 7.1 * random(),
        0.77,
      );
  }
  plate(0, -21.11, 0.83, 5.37, 0.22, 7.9, bulkhead);
  // Rounded coamings around both daylit companionway doors.
  for (const z of [-2.71, 4.3]) {
    for (const side of portStarboard) {
      pipe([side * 0.86, -23.93, z], [side * 0.86, -21.77, z], 0.063, oxide);
      for (let i = 0; i < 6; i++) {
        const at = (t) => [
          side * (0.49 + 0.37 * Math.cos(t)),
          -21.77 + 0.37 * Math.sin(t),
          z,
        ];
        pipe(
          at((i * Math.PI) / 12),
          at(((i + 1) * Math.PI) / 12),
          0.062,
          oxide,
        );
      }
    }
    pipe([-0.49, -21.4, z], [0.49, -21.4, z], 0.062, oxide);
  }
  bridge(-21, -0.34, 3.55, 4.36, 3.18, -1);
  ladder(-1.89, -21, 2.15, -17.67);
  for (let i = 0; i < 49; i++)
    growth(random() * 4 - 2, -17.84, random() * 4.92 - 2.8, 0.65);
}
