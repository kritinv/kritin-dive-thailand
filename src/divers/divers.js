import { headModel } from "./head.js";
import { createTorch } from "./torch.js";
import { finishDiver, panel } from "./gear.js";
import * as T from "three";
import { createSwimmer, finStroke } from "../controls/swimming.js";
import { createBubbles } from "./breathing.js";
import { createRegulator } from "./regulator.js";

const V = (x, y, z) => new T.Vector3(x, y, z);
const { sin, cos, PI } = Math;
const { clamp, lerp, smoothstep } = T.MathUtils;
const sides = [-1, 1];
const trimOffsets = [-0.19, 0.19, -0.38, 0.38, -0.61, 0.61, -0.86, -1.07];
const black = 0x182330,
  rubber = 0x303e4c,
  charcoal = 0x526270,
  webbing = 0x273440,
  piping = 0x82929b,
  alloy = 0xc2d0cd,
  gold = 0xffb623;

// Tag the actual garment panels while the rig is built. Matching by RGB
// would also recolour the regulator, BCD, spare air hose and boot soles.
const neoprene = Symbol("suit"),
  maskFrame = Symbol("mask");
const gearDefaults = { suit: black, mask: rubber };
function gearSetter(attribute, panels) {
  const dye = new T.Color();
  return (options = {}) => {
    let changed = false;
    for (const key of ["suit", "mask"]) {
      let value = options[key];
      if (value === undefined) continue;
      if (value === null) value = gearDefaults[key];
      if (typeof value === "string" && /^#[\da-f]{6}$/i.test(value))
        value = parseInt(value.slice(1), 16);
      if (!Number.isInteger(value) || value < 0 || value > 0xffffff) continue;
      dye.setHex(value);
      for (const [index, shade] of panels[key]) {
        attribute.setXYZ(index, dye.r * shade, dye.g * shade, dye.b * shade);
      }
      changed = true;
    }
    if (changed) attribute.needsUpdate = true;
  };
}

// Bind a prone diver in metres, with the eyes at the origin, back up and
// fins along +Z. Rigid equipment follows the spine or the corresponding limb.
function diverRig(scene, accent, name) {
  const cylinderPaint = accent === gold ? 0xfac736 : alloy;
  const panels =
    name === "Player" ? { suit: new Map(), mask: new Map() } : null;
  const pos = [],
    normal = [],
    colors = [],
    finishes = [],
    parts = [],
    indices = [],
    weights = [],
    joints = [],
    bones = [];
  function bone(parent, x = 0, y = 0, z = 0) {
    const b = new T.Bone();
    b.position.set(x, y, z);
    if (parent) parent.add(b);
    b.updateWorldMatrix(true, false);
    bones.push(b);
    return b;
  }
  const spine = bone();
  const blades = new Map();
  let joint = spine;
  let offset;
  function add(geometry, paint, surface, end, sides, rings) {
    const start = pos.length / 3;
    const channel =
      paint === neoprene ? "suit" : paint === maskFrame ? "mask" : null;
    if (channel) paint = gearDefaults[channel];
    if (offset) geometry.translate(-offset.x, -offset.y, -offset.z);
    geometry.applyMatrix4(joint.matrixWorld);
    const { position: p, normal: n } = geometry.attributes;
    const c = new T.Color(paint);
    if (paint === accent) c.multiplyScalar(1.68);
    // The whole diver still uses one skinned draw. Material identity lets
    // the surface shader distinguish neoprene, rubber, metal and mask glass.
    const finish =
      paint === alloy || paint === piping || paint === cylinderPaint
        ? 2
        : paint === 0x1c6077
          ? 3
          : paint === webbing || (paint === black && !blades.has(joint))
            ? 0
            : 1;
    const id = bones.indexOf(joint);
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      normal.push(n.getX(i), n.getY(i), n.getZ(i));
      finishes.push(surface ?? finish);
      parts.push(
        paint === webbing
          ? panel.webbing
          : joint === head && surface === 4
            ? panel.face
            : 0,
      );
      // Occupied space under the cylinder and between the legs receives
      // very little skylight. Bake the contact falloff into the wetsuit.
      const x = Math.abs(p.getX(i)),
        y = p.getY(i),
        z = p.getZ(i);
      let light = 1;
      if (z > 0.74 && z < 1.55 && finish === 0) {
        const crotch =
          (1 - smoothstep(x, 0.01, 0.092)) * (1 - smoothstep(z, 0.92, 1.22));
        const pack =
          (1 - smoothstep(x, 0.045, 0.145)) *
          (1 - smoothstep(z, 0.77, 0.91)) *
          smoothstep(y, 0.015, 0.108);
        light *= (1 - 0.59 * crotch) * (1 - 0.53 * pack);
      }
      if (
        joint === spine &&
        z > 0.2 &&
        z < 0.67 &&
        y > 0.07 &&
        y < 0.21 &&
        finish < 2
      )
        light *= 0.46 + 0.54 * smoothstep(x, 0.045, 0.15);
      if (
        joint === head &&
        z < -0.044 &&
        z > -0.112 &&
        y > -0.031 &&
        y < 0.041 &&
        x < 0.071
      ) {
        // Bake the sky tint and rim shadow into the face behind the mask.
        // This still draws in the same opaque batch as the rest of the rig.
        const edge = Math.max(
          Math.abs(x - 0.039) / 0.032,
          Math.abs(y - 0.005) / 0.034,
        );
        const coverage = 1 - smoothstep(edge, 0.85, 1);
        const sky = coverage * (0.012 + 0.042 * smoothstep(y, 0.004, 0.031));
        const occlusion =
          coverage * (0.12 + 0.42 * smoothstep(edge, 0.56, 0.92));
        colors.push(
          c.r * (1 - occlusion - 0.13 * coverage) + 0.41 * sky,
          c.g * (1 - occlusion) + 0.82 * sky,
          c.b * (1 - occlusion + 0.08 * coverage) + sky,
        );
      } else colors.push(c.r * light, c.g * light, c.b * light);
      // Keep the original contact shadow even after many colour edits.
      if (channel && panels) panels[channel].set(i + start, light);
      if (end) {
        const curl =
          geometry.attributes.blinkWeight?.getX(i) ??
          smoothstep(Math.floor(i / sides) / (rings - 1), 0.23, 1);
        joints.push(id, bones.indexOf(end), 0, 0);
        weights.push(1 - curl, curl, 0, 0);
        continue;
      }
      const tip = blades.get(joint);
      const bend = tip
        ? T.MathUtils.smoothstep(
            p.getZ(i) - joint.matrixWorld.elements[14],
            0.18,
            0.55,
          )
        : 0;
      joints.push(id, tip || 0, 0, 0);
      weights.push(1 - bend, bend, 0, 0);
    }
    for (const i of geometry.index.array) indices.push(i + start);
  }
  function oval(color, x, y, z, w, h, d, detail = 10, surface) {
    add(
      new T.SphereGeometry(1, detail, Math.ceil(detail * 0.7))
        .scale(w, h, d)
        .translate(x, y, z),
      color,
      surface,
    );
  }
  function box(color, x, y, z, w, h, d) {
    add(new T.BoxGeometry(w, h, d).translate(x, y, z), color);
  }
  function rod(color, a, b, r, s = r, sides = 9) {
    const line = b.clone().sub(a);
    const mid = a.clone().lerp(b, 0.5);
    const g = new T.CylinderGeometry(s, r, line.length(), sides);
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), line.normalize()),
    );
    add(g.translate(mid.x, mid.y, mid.z), color);
  }
  function tubing(color, r, points, corrugated = false) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    const steps = corrugated ? 124 : points.length * (r < 0.01 ? 4 : 7);
    const tube = new T.TubeGeometry(curve, steps, r, r < 0.01 ? 5 : 9);
    if (corrugated) {
      const { position, normal, uv } = tube.attributes;
      for (let i = 0; i < position.count; i++) {
        const lip = 0.0021 * cos(62 * PI * uv.getX(i));
        position.setXYZ(
          i,
          position.getX(i) + lip * normal.getX(i),
          position.getY(i) + lip * normal.getY(i),
          position.getZ(i) + lip * normal.getZ(i),
        );
      }
      tube.computeVertexNormals();
    }
    add(tube, color);
    return tube.attributes.uv;
  }
  function hose(color, r, ...points) {
    return tubing(color, r, points);
  }
  // Off-centre sections follow the posture and the changing volume of the
  // suit. Arms and gloves use fractional distances along their own bones.
  function suit(color, sections, n = 12, from, to) {
    // Round transitions between the fitted sections without smoothing
    // across changes of joint. Keep the original ring stations exactly.
    if (n >= 12 && sections.length > 3) {
      const expanded = [];
      for (let j = 0; j < sections.length - 1; j++) {
        const a = sections[j],
          b = sections[j + 1];
        const prev = sections[j - 1] ?? a,
          next = sections[j + 2] ?? b;
        const row = [(a[0] + b[0]) * 0.5];
        for (let k = 1; k <= 4; k++) {
          const l = a[k] ?? 0,
            r = b[k] ?? 0;
          const delta = r - l,
            before = l - (prev[k] ?? 0),
            after = (next[k] ?? 0) - r;
          const m =
            delta * before > 0 ? (2 * delta * before) / (delta + before) : 0;
          const q =
            delta * after > 0 ? (2 * delta * after) / (delta + after) : 0;
          row.push((l + r) * 0.5 + (m - q) * 0.125);
        }
        expanded.push(a, row);
      }
      expanded.push(sections[sections.length - 1]);
      sections = expanded;
      n += 6;
    }
    const pts = [],
      tris = [];
    for (const [j, [z, rx, ry, y = 0, x = 0]] of sections.entries()) {
      for (let i = 0; i < n; i++) {
        const a = (2 * PI * i) / n;
        pts.push(x + cos(a) * rx, y + sin(a) * ry, z);
        if (j) {
          const p = (j - 1) * n + i,
            q = (j - 1) * n + ((i + 1) % n);
          tris.push(p, q, q + n, p, q + n, p + n);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    g.setIndex(tris);
    g.computeVertexNormals();
    if (from) {
      const axis = to.clone().sub(from);
      g.scale(1, 1, axis.length());
      g.computeVertexNormals();
      g.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(V(0, 0, 1), axis.normalize()),
      );
      g.translate(...from);
    }
    add(g, color);
  }

  // A flexible channel fin with two open vents, a shorter central web and
  // thick rails. Build both sides and bridge the edges, including each vent,
  // so the kick can expose the sole without showing a paper-thin sheet.
  function finBlade() {
    const rows = [
      [0.084, 0.054],
      [0.124, 0.064],
      [0.177, 0.075],
      [0.207, 0.08],
      [0.228, 0.083],
      [0.238, 0.085],
      [0.249, 0.087],
      [0.269, 0.089],
      [0.278, 0.09],
      [0.296, 0.093],
      [0.326, 0.096],
      [0.362, 0.099],
      [0.406, 0.102],
      [0.462, 0.106],
      [0.51, 0.109],
      [0.547, 0.112],
      [0.568, 0.113],
      [0.583, 0.111],
      [0.592, 0.105],
    ];
    const half = [
      0.08, 0.19, 0.25, 0.33, 0.39, 0.44, 0.54, 0.65, 0.72, 0.83, 0.88, 0.91,
      0.96, 1,
    ];
    const columns = [...half.map((u) => -u).reverse(), 0, ...half];
    const stride = columns.length,
      layer = stride * rows.length;
    const vertices = [],
      triangles = [],
      tints = [];
    const bladeTint = new T.Color(accent).multiplyScalar(0.86);
    const rail = new T.Color(black),
      channel = new T.Color(rubber);
    function filled(i, j) {
      if (i < 0 || i >= stride - 1 || j < 0 || j >= rows.length - 1)
        return false;
      const u = Math.abs((columns[i] + columns[i + 1]) * 0.5);
      return !(j >= 5 && j <= 7 && u > 0.25 && u < 0.72);
    }
    for (const side of [1, -1])
      for (const [j, [z, w]] of rows.entries()) {
        for (const [i, u] of columns.entries()) {
          const t = Math.abs(u);
          const outside = smoothstep(t, 0.85, 0.98);
          const channelEdge = 1 - smoothstep(Math.abs(t - 0.39), 0.01, 0.067);
          const tip = smoothstep(z, 0.428, 0.592);
          const end = z - (0.018 + 0.006 * cos(5 * t)) * (1 - t) * tip;
          const cut = j >= 5 && j <= 8 ? 0.013 * (0.5 - t) : 0;
          const centre = 0.008 - 0.079 * (end - 0.09) - 0.008 * (1 - t * t);
          const thickness =
            0.003 +
            0.009 * outside +
            0.004 * channelEdge +
            0.004 * (1 - smoothstep(z, 0.126, 0.277));
          vertices.push(
            u * w,
            centre + side * thickness * (1 - 0.64 * tip),
            end + cut,
          );
          const tint =
            t >= 0.88 || t === 0.39
              ? rail
              : t < 0.19 || t === 0.83
                ? channel
                : bladeTint;
          tints.push(tint);
          if (!filled(i, j)) continue;
          const a = j * stride + i + (side < 0 ? layer : 0),
            b = a + stride;
          if (side === 1) triangles.push(a, b, b + 1, a, b + 1, a + 1);
          else triangles.push(a, b + 1, b, a, a + 1, b + 1);
        }
      }
    function bridge(a, b) {
      triangles.push(b, a, a + layer, b, a + layer, b + layer);
    }
    for (let j = 0; j < rows.length - 1; j++)
      for (let i = 0; i < stride - 1; i++) {
        if (!filled(i, j)) continue;
        const a = j * stride + i,
          b = a + stride;
        if (!filled(i - 1, j)) bridge(a, b);
        if (!filled(i, j + 1)) bridge(b, b + 1);
        if (!filled(i + 1, j)) bridge(b + 1, a + 1);
        if (!filled(i, j - 1)) bridge(a + 1, a);
      }
    const blade = new T.BufferGeometry();
    blade.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    blade.setIndex(triangles);
    blade.computeVertexNormals();
    const base = colors.length;
    add(blade, rubber);
    tints.forEach((tint, i) => {
      tint.toArray(colors, base + 3 * i);
      // Encode distance from the centreline, following the exact taper
      // across the blade, including the bent tip and both vent cutouts.
      const u = Math.abs(columns[i % stride]);
      parts[base / 3 + i] = panel.blade + Math.round((255 - panel.blade) * u);
    });
  }

  const head = bone(spine);
  const collar = bone(spine);
  collar.name = name + " collar";
  joint = head;
  const poseHead = headModel({
    add,
    bindNeck(geometry, skin, sides, rings) {
      joint = collar;
      add(geometry, skin, 4, head, sides, rings);
      joint = head;
    },
    bone,
    head,
    oval,
    hose,
    box,
    maskFrame,
    accent,
    player: name === "Player",
  });
  const stageStart = { vertex: pos.length / 3, index: indices.length };
  const secondStage = bone(head, 0.044, -0.066, -0.148);
  secondStage.name = name + " second stage";
  joint = secondStage;
  offset = secondStage.position;
  // Rubber bite tabs and hose coupling remain on the released second stage.
  box(rubber, 0, -0.064, -0.107, 0.053, 0.019, 0.039);
  rod(
    charcoal,
    V(0.032, -0.066, -0.148),
    V(0.064, -0.066, -0.148),
    0.015,
    0.013,
    12,
  );
  // The bite stem drops away from the mask nose pocket. Roll the rim
  // around the purge cover and keep its ports recessed behind the lip.
  const coverY = -0.073;
  rod(black, V(0, -0.065, -0.116), V(0, coverY, -0.15), 0.016, 0.027, 16);
  rod(black, V(0, coverY, -0.142), V(0, coverY, -0.18), 0.035, 0.038, 32);
  rod(alloy, V(0, coverY, -0.179), V(0, coverY, -0.186), 0.036, 0.033, 32);
  rod(charcoal, V(0, coverY, -0.185), V(0, coverY, -0.192), 0.031, 0.027, 32);
  rod(accent, V(0, coverY, -0.192), V(0, coverY, -0.195), 0.013, 0.011, 24);
  for (const [r, z, paint] of [
    [0.036, -0.181, rubber],
    [0.029, -0.191, alloy],
    [0.014, -0.193, rubber],
  ])
    add(new T.TorusGeometry(r, 0.0018, 6, 32).translate(0, coverY, z), paint);
  for (let i = 0; i < 12; i++) {
    const angle = (i * PI) / 6;
    add(
      new T.SphereGeometry(1, 8, 5)
        .scale(0.0048, 0.0026, 0.0005)
        .translate(0.021, 0, 0)
        .rotateZ(angle)
        .translate(0, coverY, -0.192),
      0x090d12,
    );
  }
  for (const s of sides) {
    for (let k = 0; k < 3; k++)
      box(black, s * (0.027 + 0.012 * k), -0.088, -0.158, 0.005, 0.016, 0.006);
    hose(
      black,
      0.009,
      [0, -0.086, -0.158],
      [s * 0.043, -0.092, -0.152],
      [s * 0.061, -0.089, -0.136],
      [s * 0.072, -0.083, -0.113],
    );
    for (let j = 0; j < 4; j++)
      rod(
        charcoal,
        V(s * (0.04 + j * 0.006), -0.098, -0.148 + j * 0.004),
        V(s * (0.04 + j * 0.006), -0.085, -0.148 + j * 0.004),
        0.002,
        0.002,
        6,
      );
  }
  box(rubber, 0, -0.088, -0.144, 0.123, 0.024, 0.025);
  const stageEnd = { vertex: pos.length / 3, index: indices.length };
  offset = undefined;
  joint = spine;
  // Torso, jacket, weight belt, shoulder straps and side pockets.
  suit(
    neoprene,
    [
      [0.045, 0.071, 0.064, 0.007],
      [0.117, 0.077, 0.076, 0.003],
      [0.147, 0.102, 0.083, 0.004],
      [0.173, 0.15, 0.093, 0.004],
      [0.201, 0.193, 0.102],
      [0.236, 0.207, 0.111, -0.006],
      [0.314, 0.196, 0.128, -0.009],
      [0.39, 0.178, 0.129, -0.012],
      [0.503, 0.152, 0.113, -0.008],
      [0.577, 0.146, 0.109],
      [0.647, 0.153, 0.114, 0.003],
      [0.712, 0.171, 0.12, 0.011],
      [0.773, 0.184, 0.12, 0.014],
      [0.816, 0.171, 0.108, 0.011],
      [0.857, 0.139, 0.083],
      [0.885, 0.077, 0.058, -0.012],
    ],
    18,
  );
  oval(black, 0, 0.061, 0.411, 0.213, 0.116, 0.305, 18);
  for (const s of sides) {
    // The back bladder narrows at the shoulder and wraps around the ribs.
    // Each stitched pocket follows the hip instead of protruding as a box.
    suit(
      rubber,
      [
        [0.148, 0.015, 0.018, 0.077, s * 0.148],
        [0.175, 0.041, 0.046, 0.083, s * 0.149],
        [0.221, 0.062, 0.083, 0.071, s * 0.159],
        [0.284, 0.076, 0.111, 0.056, s * 0.162],
        [0.365, 0.083, 0.136, 0.037, s * 0.16],
        [0.415, 0.082, 0.137, 0.031, s * 0.161],
        [0.474, 0.074, 0.141, 0.026, s * 0.163],
        [0.537, 0.075, 0.13, 0.019, s * 0.166],
        [0.59, 0.077, 0.111, 0.018, s * 0.165],
        [0.641, 0.069, 0.084, 0.011, s * 0.153],
        [0.669, 0.044, 0.048, 0.004, s * 0.143],
        [0.677, 0.003, 0.003, 0.001, s * 0.142],
      ],
      22,
    );
    suit(
      black,
      [
        [0.365, 0.014, 0.023, 0.012, s * 0.197],
        [0.387, 0.038, 0.081, -0.004, s * 0.199],
        [0.42, 0.048, 0.111, -0.011, s * 0.201],
        [0.494, 0.058, 0.122, -0.017, s * 0.202],
        [0.566, 0.059, 0.117, -0.024, s * 0.201],
        [0.612, 0.054, 0.098, -0.031, s * 0.195],
        [0.635, 0.039, 0.065, -0.03, s * 0.183],
        [0.646, 0.003, 0.004, -0.026, s * 0.18],
      ],
      18,
    );
    // Bound zipper tape, teeth, slide and stitched pull cord.
    hose(
      webbing,
      0.009,
      [s * 0.219, 0.068, 0.411],
      [s * 0.24, 0.073, 0.479],
      [s * 0.248, 0.067, 0.552],
      [s * 0.221, 0.053, 0.607],
    );
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      rod(
        piping,
        V(s * (0.232 + 0.015 * t), 0.081 - 0.007 * t, 0.472 + 0.009 * i),
        V(s * (0.241 + 0.015 * t), 0.079 - 0.007 * t, 0.472 + 0.009 * i),
        0.0015,
        0.0015,
        5,
      );
    }
    box(alloy, s * 0.246, 0.076, 0.514, 0.017, 0.008, 0.018);
    hose(
      accent,
      0.004,
      [s * 0.238, 0.079, 0.518],
      [s * 0.254, 0.087, 0.537],
      [s * 0.261, 0.076, 0.561],
      [s * 0.247, 0.075, 0.578],
    );
    hose(
      charcoal,
      0.004,
      [s * 0.228, 0.006, 0.395],
      [s * 0.257, -0.012, 0.487],
      [s * 0.262, -0.023, 0.553],
      [s * 0.243, -0.028, 0.61],
    );
    // Low-profile side D-ring attached to a folded loop of webbing.
    hose(
      webbing,
      0.01,
      [s * 0.207, 0.104, 0.329],
      [s * 0.23, 0.098, 0.338],
      [s * 0.234, 0.084, 0.372],
    );
    hose(
      alloy,
      0.0037,
      [s * 0.22, 0.097, 0.345],
      [s * 0.248, 0.103, 0.346],
      [s * 0.259, 0.088, 0.352],
      [s * 0.242, 0.073, 0.377],
      [s * 0.219, 0.086, 0.375],
      [s * 0.22, 0.097, 0.345],
    );
    hose(
      rubber,
      0.033,
      [s * 0.135, 0.099, 0.336],
      [s * 0.14, 0.073, 0.172],
      [s * 0.144, -0.041, 0.161],
      [s * 0.12, -0.139, 0.313],
      [s * 0.159, -0.11, 0.572],
    );
    box(alloy, s * 0.124, -0.158, 0.35, 0.058, 0.014, 0.047);
    box(black, s * 0.124, -0.166, 0.35, 0.04, 0.01, 0.029);
    // Bound BCD wings, sewn load straps and pressure-release fittings.
    hose(
      charcoal,
      0.007,
      [s * 0.121, 0.11, 0.175],
      [s * 0.144, 0.167, 0.34],
      [s * 0.129, 0.163, 0.482],
      [s * 0.139, 0.121, 0.619],
      [s * 0.165, 0.08, 0.668],
    );
    box(webbing, s * 0.149, 0.169, 0.408, 0.052, 0.013, 0.176);
    for (const side of sides) {
      const x = s * (0.149 + side * 0.019);
      for (let j = 0; j < 11; j++)
        box(piping, x, 0.176, 0.333 + 0.015 * j, 0.002, 0.002, 0.008);
    }
    box(black, s * 0.149, 0.178, 0.393, 0.059, 0.015, 0.052);
    box(piping, s * 0.149, 0.187, 0.393, 0.053, 0.006, 0.039);
    box(rubber, s * 0.149, 0.191, 0.393, 0.039, 0.006, 0.025);
    box(webbing, s * 0.149, 0.195, 0.393, 0.045, 0.004, 0.008);
    // Cord loops disappear into the lower edge of the pockets.
    hose(
      piping,
      0.004,
      [s * 0.233, 0.073, 0.463],
      [s * 0.262, 0.072, 0.478],
      [s * 0.268, 0.069, 0.517],
      [s * 0.232, 0.06, 0.526],
    );
    rod(
      black,
      V(s * 0.157, 0.108, 0.568),
      V(s * 0.157, 0.144, 0.568),
      0.032,
      0.036,
      16,
    );
    rod(
      charcoal,
      V(s * 0.157, 0.144, 0.568),
      V(s * 0.157, 0.149, 0.568),
      0.031,
      0.031,
      16,
    );
    rod(black, V(s * 0.157, 0.149, 0.568), V(s * 0.157, 0.152, 0.568), 0.021);
    hose(
      accent,
      0.009,
      [s * 0.161, 0.126, 0.213],
      [s * 0.21, 0.154, 0.37],
      [s * 0.199, 0.13, 0.567],
    );
  }
  suit(rubber, [
    [0.622, 0.173, 0.126],
    [0.709, 0.178, 0.125],
  ]);
  box(webbing, 0, -0.145, 0.389, 0.266, 0.014, 0.031);
  box(black, 0, -0.157, 0.389, 0.078, 0.018, 0.042);
  box(charcoal, 0, -0.167, 0.389, 0.053, 0.006, 0.033);
  box(webbing, 0, -0.171, 0.389, 0.039, 0.005, 0.02);
  box(alloy, 0, -0.127, 0.663, 0.093, 0.018, 0.065);
  box(webbing, 0, -0.137, 0.663, 0.075, 0.007, 0.048);
  box(piping, 0, -0.143, 0.663, 0.037, 0.007, 0.029);
  for (const s of sides)
    box(charcoal, 0.163 * s, -0.043, 0.677, 0.07, 0.091, 0.068);
  // Single aluminium cylinder, tank bands, boot, valve and stage-one block.
  function cylinder(color, a, b, r, s = r) {
    rod(color, V(0, 0.231, a), V(0, 0.231, b), r, s, 48);
  }
  const shellStart = parts.length;
  cylinder(cylinderPaint, 0.23, 0.778, 0.097);
  oval(cylinderPaint, 0, 0.231, 0.232, 0.097, 0.097, 0.077, 32);
  parts.fill(panel.tank, shellStart);
  const bootStart = parts.length;
  cylinder(black, 0.741, 0.802, 0.102, 0.098);
  cylinder(charcoal, 0.797, 0.805, 0.087);
  cylinder(webbing, 0.805, 0.807, 0.073);
  cylinder(black, 0.807, 0.809, 0.059);
  parts.fill(panel.boot, bootStart);
  // Drain holes recessed into the rubber tank boot.
  for (let i = 0; i < 6; i++) {
    const x = 0.046 * cos((i * PI) / 3),
      y = 0.231 + 0.046 * sin((i * PI) / 3);
    rod(charcoal, V(x, y, 0.809), V(x, y, 0.811), 0.009);
    rod(0x06090d, V(x, y, 0.811), V(x, y, 0.812), 0.006);
  }
  // Tank boot ribs, inspection decal and paired witness stripes.
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8,
      dx = 0.1 * cos(a),
      dy = 0.231 + 0.1 * sin(a);
    rod(rubber, V(dx, dy, 0.75), V(dx, dy, 0.792), 0.004);
  }
  cylinder(alloy, 0.725, 0.731, 0.098);
  cylinder(0x222929, 0.282, 0.289, 0.098);
  // Curved service label and fleet stencil follow the cylinder radius.
  // The lettering uses the same lit mesh as the tank even in the offline build.
  function label(color, x, z, width, height, r) {
    add(
      new T.CylinderGeometry(
        r,
        r,
        height,
        Math.max(2, Math.ceil(width * 137)),
        1,
        true,
        (x - width * 0.5) / r,
        width / r,
      )
        .rotateX(-PI / 2)
        .translate(0, 0.231, z),
      color,
    );
  }
  label(0xeae6ce, 0, 0.437, 0.067, 0.096, 0.0977);
  label(0x247c91, 0, 0.404, 0.059, 0.021, 0.098);
  for (let i = 0; i < 5; i++)
    label(
      charcoal,
      -0.004,
      0.426 + i * 0.01,
      0.036 + 0.012 * sin(i * 6.8),
      0.0028,
      0.0982,
    );
  label(black, 0, 0.545, 0.144, 0.046, 0.0979);
  label(accent, 0, 0.577, 0.144, 0.006, 0.098);
  const glyphs = {
    K: [
      [0, 0, 0, 1],
      [0, 0.55, 1, 0],
      [0.28, 0.4, 1, 1],
    ],
    R: [
      [0, 0, 0, 1],
      [0, 0, 0.8, 0],
      [0.8, 0, 1, 0.12],
      [1, 0.12, 1, 0.4],
      [1, 0.4, 0.8, 0.5],
      [0.8, 0.5, 0, 0.5],
      [0.4, 0.5, 1, 1],
    ],
    I: [
      [0.5, 0, 0.5, 1],
      [0.2, 0, 0.8, 0],
      [0.2, 1, 0.8, 1],
    ],
    T: [
      [0, 0, 1, 0],
      [0.5, 0, 0.5, 1],
    ],
    N: [
      [0, 1, 0, 0],
      [0, 0, 1, 1],
      [1, 1, 1, 0],
    ],
  };
  for (const [j, key] of [..."KRITIN"].entries()) {
    function ink(x, y) {
      const a = ((j - 2.5) * 0.021 + (x - 0.5) * 0.013) / 0.099;
      return V(
        0.099 * sin(a),
        0.231 + 0.099 * cos(a),
        0.545 + 0.025 * (y - 0.5),
      );
    }
    for (const [x, y, u, v] of glyphs[key])
      rod(0xe5e7d9, ink(x, y), ink(u, v), 0.00175, 0.00175, 5);
    function stamp(x, y) {
      const u = (j - 2.5) * 0.012 + (x - 0.5) * 0.0075;
      return V(u, 0.024 + 0.013 * (0.5 - y), 0.129 - 8.55 * u * u);
    }
    joint = head;
    for (const [x, y, u, v] of glyphs[key])
      rod(0xdde6db, stamp(x, y), stamp(u, v), 0.00105, 0.00105, 5);
    joint = spine;
  }
  for (const z of [0.31, 0.615]) {
    cylinder(black, z, z + 0.053, 0.104);
    cylinder(webbing, z + 0.006, z + 0.047, 0.105);
    for (const seam of [0.005, 0.046])
      cylinder(charcoal, z + seam, z + seam + 0.002, 0.1055);
    // The cam buckles sit on a tangent to the cylinder, clear of the wing.
    const tilt = z < 0.5 ? -0.61 : 0.61;
    function cam(color, w, h, d, r) {
      add(
        new T.BoxGeometry(w, h, d)
          .translate(0, r, 0)
          .rotateZ(tilt)
          .translate(0, 0.231, z + 0.0265),
        color,
      );
    }
    cam(black, 0.068, 0.017, 0.056, 0.108);
    cam(alloy, 0.058, 0.008, 0.042, 0.119);
    cam(webbing, 0.046, 0.005, 0.031, 0.124);
    cam(piping, 0.033, 0.004, 0.017, 0.127);
    box(charcoal, 0.095, 0.25, z + 0.026, 0.026, 0.079, 0.057);
    box(alloy, 0.107, 0.255, z + 0.026, 0.012, 0.063, 0.032);
  }
  cylinder(accent, 0.238, 0.269, 0.099);
  cylinder(alloy, 0.108, 0.187, 0.028);
  // Valve spindle, textured handwheel, yoke, DIN ports and hose ferrules.
  cylinder(0x839799, 0.163, 0.18, 0.045);
  cylinder(black, 0.156, 0.162, 0.036);
  cylinder(alloy, 0.148, 0.157, 0.033);
  rod(alloy, V(-0.067, 0.23, 0.135), V(0.074, 0.23, 0.135), 0.024, 0.024, 20);
  rod(charcoal, V(-0.08, 0.23, 0.135), V(-0.064, 0.23, 0.135), 0.016, 0.021, 6);
  rod(black, V(0.058, 0.23, 0.135), V(0.105, 0.23, 0.135), 0.032, 0.032, 24);
  for (let i = 0; i < 12; ++i) {
    const phi = (i * PI) / 6;
    const y = 0.23 + 0.032 * cos(phi),
      z = 0.135 + 0.032 * sin(phi);
    rod(rubber, V(0.066, y, z), V(0.101, y, z), 0.004, 0.004, 6);
  }
  rod(alloy, V(0.104, 0.23, 0.135), V(0.108, 0.23, 0.135), 0.012, 0.012, 8);
  hose(
    alloy,
    0.007,
    [-0.028, 0.235, 0.096],
    [-0.029, 0.249, 0.137],
    [-0.018, 0.271, 0.137],
    [0.019, 0.271, 0.137],
    [0.03, 0.249, 0.137],
    [0.028, 0.235, 0.096],
  );
  rod(charcoal, V(0, 0.256, 0.137), V(0, 0.291, 0.137), 0.009, 0.009, 12);
  rod(rubber, V(0, 0.281, 0.137), V(0, 0.301, 0.137), 0.023, 0.025, 10);
  rod(alloy, V(-0.048, 0.228, 0.097), V(0.048, 0.228, 0.097), 0.028, 0.028, 12);
  for (const s of sides) {
    rod(
      charcoal,
      V(0.032 * s, 0.229, 0.097),
      V(0.051 * s, 0.229, 0.097),
      0.025,
      0.023,
      14,
    );
    rod(
      alloy,
      V(0.05 * s, 0.229, 0.097),
      V(0.062 * s, 0.229, 0.097),
      0.017,
      0.017,
      6,
    );
    rod(
      black,
      V(0.061 * s, 0.229, 0.097),
      V(0.075 * s, 0.23, 0.108),
      0.012,
      0.012,
      10,
    );
    rod(
      alloy,
      V(0.017 * s, 0.245, 0.098),
      V(0.021 * s, 0.257, 0.105),
      0.009,
      0.009,
      6,
    );
  }
  // Pressure gauge clipped to the lower left side. The HP line runs under
  // the bladder and stays clear of the bent elbow.
  hose(
    black,
    0.007,
    [-0.031, 0.217, 0.095],
    [-0.077, 0.183, 0.154],
    [-0.109, 0.14, 0.32],
    [-0.135, 0.132, 0.539],
    [-0.222, 0.092, 0.655],
    [-0.252, 0.02, 0.63],
    [-0.255, -0.038, 0.574],
  );
  rod(
    alloy,
    V(-0.255, -0.041, 0.579),
    V(-0.255, -0.045, 0.56),
    0.011,
    0.011,
    8,
  );
  rod(
    black,
    V(-0.248, -0.049, 0.523),
    V(-0.271, -0.049, 0.523),
    0.036,
    0.036,
    20,
  );
  rod(
    piping,
    V(-0.271, -0.049, 0.523),
    V(-0.274, -0.049, 0.523),
    0.03,
    0.03,
    20,
  );
  rod(
    0xc2d6ba,
    V(-0.274, -0.049, 0.523),
    V(-0.275, -0.049, 0.523),
    0.026,
    0.026,
    20,
  );
  for (let i = 0; i < 13; ++i) {
    const a = 0.9 + i * 0.37;
    rod(
      i === 0 ? 0xc64324 : black,
      V(-0.276, -0.049 + 0.02 * cos(a), 0.523 + 0.02 * sin(a)),
      V(-0.276, -0.049 + 0.024 * cos(a), 0.523 + 0.024 * sin(a)),
      0.0012,
      0.0012,
      4,
    );
  }
  rod(
    black,
    V(-0.277, -0.049, 0.523),
    V(-0.277, -0.053, 0.505),
    0.0017,
    0.0007,
    6,
  );
  const primaryStart = pos.length / 3;
  const primaryUV = hose(
    webbing,
    0.011,
    [0.03, 0.23, 0.103],
    [0.146, 0.211, 0.134],
    [0.248, 0.135, 0.157],
    [0.281, 0.011, 0.133],
    [0.267, -0.134, 0.057],
    [0.215, -0.185, -0.076],
    [0.14, -0.119, -0.143],
    [0.044, -0.066, -0.148],
  );
  // The hose is fixed to the cylinder at one end and the coupling at the
  // other. Keep the end attached as the diver turns or drops the regulator.
  for (let j = primaryStart; j < pos.length / 3; j++) {
    const blend = smoothstep(primaryUV.getX(j - primaryStart), 0.41, 0.84);
    joints[4 * j + 1] = bones.indexOf(secondStage);
    weights[4 * j] = 1 - blend;
    weights[4 * j + 1] = blend;
  }
  hose(
    gold,
    0.01,
    [0.012, 0.254, 0.111],
    [0.244, 0.19, 0.288],
    [0.282, 0.022, 0.602],
    [0.212, -0.153, 0.56],
    [0.144, -0.155, 0.401],
  );
  oval(gold, 0.144, -0.155, 0.398, 0.036, 0.036, 0.042);
  tubing(
    webbing,
    0.021,
    [
      [-0.043, 0.23, 0.118],
      [-0.202, 0.197, 0.232],
      [-0.243, 0.105, 0.156],
      [-0.23, -0.068, 0.126],
      [-0.179, -0.161, 0.275],
    ],
    true,
  );
  box(rubber, -0.18, -0.165, 0.282, 0.052, 0.06, 0.093);
  box(accent, -0.178, -0.197, 0.276, 0.033, 0.015, 0.033);

  const limbs = sides.map((s) => {
    const arm = bone(spine, s * 0.198, 0, 0.236);
    joint = arm;
    const elbow = V(0.129 * s, -0.244, 0.082),
      wrist = V(0.011 * s, -0.307, -0.144);
    // Rounded deltoid, upper arm and a slight hollow above the elbow.
    suit(
      neoprene,
      [
        [-0.29, 0.013, 0.019],
        [-0.238, 0.053, 0.061],
        [-0.12, 0.075, 0.084],
        [0.04, 0.082, 0.089],
        [0.17, 0.079, 0.081],
        [0.32, 0.068, 0.067],
        [0.48, 0.063, 0.065],
        [0.61, 0.064, 0.067],
        [0.78, 0.054, 0.058],
        [0.9, 0.047, 0.05],
        [1.04, 0.044, 0.047],
      ],
      14,
      V(),
      elbow,
    );
    rod(
      charcoal,
      elbow.clone().multiplyScalar(0.27),
      elbow.clone().multiplyScalar(0.44),
      0.076,
      0.069,
      16,
    );
    rod(
      accent,
      elbow.clone().multiplyScalar(0.44),
      elbow.clone().multiplyScalar(0.5),
      0.07,
      0.069,
      16,
    );
    oval(neoprene, elbow.x, elbow.y, elbow.z, 0.051, 0.052, 0.052, 14);
    const forearm = bone(arm, ...elbow);
    joint = forearm;
    offset = elbow;
    suit(
      neoprene,
      [
        [-0.025, 0.046, 0.045],
        [0.09, 0.05, 0.051],
        [0.22, 0.055, 0.057],
        [0.38, 0.054, 0.055],
        [0.58, 0.043, 0.047],
        [0.76, 0.036, 0.041],
        [0.94, 0.032, 0.035],
        [1.02, 0.033, 0.032],
      ],
      14,
      elbow,
      wrist,
    );
    const band = elbow.clone().lerp(wrist, 0.77);
    rod(rubber, band, band.clone().lerp(wrist, 0.77), 0.047);
    if (s === -1) {
      box(rubber, band.x, band.y + 0.044, band.z, 0.068, 0.025, 0.065);
      box(0x113038, band.x, band.y + 0.058, band.z, 0.052, 0.006, 0.049);
      for (let j = 0; j < 7; j++)
        box(
          j < 5 ? 0x6dfbd5 : charcoal,
          band.x - 0.017 + 0.0055 * j,
          band.y + 0.061,
          band.z + 0.014,
          0.004,
          0.002,
          0.006,
        );
      box(
        0x6dfbd5,
        band.x - 0.006,
        band.y + 0.061,
        band.z - 0.005,
        0.025,
        0.002,
        0.008,
      );
      for (const side of sides)
        rod(
          piping,
          V(band.x + side * 0.033, band.y + 0.046, band.z),
          V(band.x + side * 0.038, band.y + 0.046, band.z),
          0.006,
          0.006,
          8,
        );
    }
    const lower = wrist.clone().sub(elbow);
    const hand = bone(forearm, ...lower);
    joint = hand;
    offset = wrist;
    oval(rubber, wrist.x, wrist.y, wrist.z, 0.035, 0.034, 0.035);
    suit(
      black,
      [
        [0, 0.032, 0.026],
        [0.22, 0.037, 0.027],
        [0.53, 0.043, 0.025],
        [0.78, 0.045, 0.022],
        [0.96, 0.039, 0.017],
        [1.02, 0.024, 0.012],
      ],
      12,
      wrist,
      V(-s * 0.004, -0.307, -0.22),
    );
    for (let i = 0; i < 4; i++) {
      const dx = s * (i - 1.5) * 0.02;
      const finger = [0.067, 0.073, 0.068, 0.055][i];
      // A relaxed taper and curl keep knuckles visible in silhouette.
      suit(
        rubber,
        [
          [0, 0.012, 0.013],
          [0.23, 0.0115, 0.012, -0.002],
          [0.42, 0.0104, 0.0108, -0.003],
          [0.67, 0.01, 0.01, -0.002],
          [0.86, 0.009, 0.009, 0.002],
          [0.97, 0.007, 0.007, 0.005],
          [1, 0.002, 0.002, 0.007],
        ],
        7,
        V(dx, -0.305, -0.202),
        V(dx - 0.012 * s, -0.322, -0.202 - finger),
      );
    }
    rod(
      rubber,
      V(-0.024 * s, -0.31, -0.175),
      V(-0.064 * s, -0.326, -0.233),
      0.019,
      0.012,
    );
    offset = undefined;
    // Solve each fixed reach once in shoulder space. Interpolate the
    // actual shoulder, elbow and wrist angles as the glove approaches it.
    function reach(target, palm) {
      const span = target.length();
      const along =
        (elbow.lengthSq() - lower.lengthSq() + span * span) / (2 * span);
      const axis = target.clone().normalize();
      const outward = V(0.19 * s, -0.13, 0.113);
      outward.addScaledVector(axis, -outward.dot(axis)).normalize();
      const jointGoal = axis
        .clone()
        .multiplyScalar(along)
        .addScaledVector(outward, Math.sqrt(elbow.lengthSq() - along * along));
      const align = (a, b) =>
        new T.Quaternion().setFromUnitVectors(
          a.clone().normalize(),
          b.normalize(),
        );
      const shoulderPose = align(elbow, jointGoal.clone());
      const wristPose = align(lower, target.clone().sub(jointGoal));
      const palmPose = align(V(-0.011 * s, 0, -0.1), palm);
      const elbowPose = shoulderPose.clone().invert().multiply(wristPose);
      const handPose = wristPose.clone().invert().multiply(palmPose);
      return (strength) => {
        arm.quaternion.slerp(shoulderPose, strength);
        forearm.quaternion.slerp(elbowPose, strength);
        hand.quaternion.slerp(handPose, strength);
      };
    }
    const secure =
      s > 0
        ? reach(V(-0.092, -0.181, -0.131), V(-0.064, 0.012, -0.109))
        : reach(V(0.103, -0.161, 0.326), V(0.083, 0.014, 0.091));
    // Left glove closes over the corrugated low-pressure inflator.
    const inflator =
      s < 0 ? reach(V(0.019, -0.195, 0.149), V(-0.001, 0.021, -0.109)) : null;
    const retrieve =
      s > 0 ? reach(V(0.108, -0.303, -0.151), V(-0.046, 0.004, -0.119)) : null;
    function braceHands(strength, standing = 0) {
      forearm.rotation.set(-0.58 * standing, 0, 0);
      hand.quaternion.identity();
      if (strength) secure(strength);
    }
    const gripScooter = reach(V(s * 0.022, -0.224, -0.468), V(0, -0.02, -0.1));
    const graspHigh = reach(V(s * 0.188, -0.36, -0.18), V(0, -0.055, -0.085));
    const graspLow = reach(V(s * 0.188, -0.31, 0.18), V(0, -0.062, -0.084));
    function pullRail(amount, pull) {
      graspHigh(amount);
      graspLow(amount * pull);
    }
    const thigh = bone(spine, 0.092 * s, 0, 0.763);
    const shin = bone(thigh, 0, 0, 0.42);
    joint = thigh;
    // One continuous skin from hip to ankle. The thigh fills out on the
    // front and outside. The calf bulges behind the shin and tapers inward.
    const start = pos.length / 3;
    suit(
      neoprene,
      [
        [-0.073, 0.053, 0.067, 0.016, -s * 0.013],
        [-0.036, 0.082, 0.099, 0.021, -s * 0.005],
        [0.018, 0.094, 0.117, 0.019],
        [0.072, 0.096, 0.116, 0.014],
        [0.12, 0.095, 0.108, 0.003],
        [0.179, 0.09, 0.103, -0.006, s * 0.003],
        [0.242, 0.082, 0.094, -0.009, s * 0.005],
        [0.299, 0.074, 0.083, -0.011, s * 0.003],
        [0.337, 0.065, 0.071, -0.009],
        [0.363, 0.061, 0.066, -0.006, -s * 0.002],
        [0.388, 0.061, 0.066, -0.009, -s * 0.003],
        [0.407, 0.059, 0.067, -0.01, -s * 0.003],
        [0.425, 0.058, 0.066, -0.01, -s * 0.002],
        [0.444, 0.056, 0.062, -0.005],
        [0.465, 0.055, 0.057, 0.001],
        [0.49, 0.06, 0.062, 0.008, s * 0.003],
        [0.533, 0.065, 0.071, 0.015, s * 0.004],
        [0.571, 0.064, 0.07, 0.017, s * 0.002],
        [0.614, 0.058, 0.064, 0.014],
        [0.662, 0.05, 0.056, 0.01],
        [0.708, 0.041, 0.047, 0.006, -s * 0.003],
        [0.753, 0.036, 0.042, 0.003, -s * 0.003],
        [0.79, 0.036, 0.041],
        [0.821, 0.038, 0.041],
      ],
      16,
    );
    parts.fill(panel.leg, start);
    // Folded seam follows the hamstring into a ribbed flex panel with the
    // same thigh-to-shin skinning as the wetsuit underneath it.
    hose(
      rubber,
      0.0034,
      [s * 0.052, 0.116, 0.053],
      [s * 0.051, 0.094, 0.124],
      [s * 0.045, 0.071, 0.214],
      [s * 0.033, 0.064, 0.296],
      [s * 0.027, 0.052, 0.346],
      [s * 0.03, 0.039, 0.429],
      [s * 0.036, 0.064, 0.521],
      [s * 0.029, 0.081, 0.567],
      [s * 0.021, 0.06, 0.658],
      [s * 0.012, 0.045, 0.742],
    );
    for (let j = 0; j < 5; j++) {
      const z = 0.37 + 0.018 * j,
        y = 0.058 - 0.002 * cos(j * PI * 0.55);
      hose(
        rubber,
        0.0034,
        [-0.041, y - 0.016, z],
        [-0.018, y - 0.002, z + 0.004],
        [0.018, y - 0.002, z + 0.004],
        [0.041, y - 0.016, z],
      );
    }
    const kneeBone = bones.indexOf(shin);
    const guard = new T.Color(rubber);
    for (let i = start; i < pos.length / 3; i++) {
      const z = pos[i * 3 + 2] - thigh.matrixWorld.elements[14];
      const y = pos[i * 3 + 1];
      const flex = smoothstep(z, 0.326, 0.512);
      joints[i * 4 + 1] = kneeBone;
      weights[i * 4] = 1 - flex;
      weights[i * 4 + 1] = flex;
      // Abrasion panel over the kneecap fades into the flex zone.
      if (z > 0.334 && z < 0.489 && y < -0.014) {
        guard.toArray(colors, 3 * i);
        panels?.suit.delete(i);
      }
    }
    hose(
      charcoal,
      0.006,
      [s * 0.087, 0.046, 0.012],
      [s * 0.091, 0.046, 0.082],
      [s * 0.085, 0.031, 0.18],
      [s * 0.079, 0.026, 0.236],
      [s * 0.068, 0.022, 0.299],
      [s * 0.061, 0.006, 0.345],
    );
    joint = shin;
    suit(
      accent,
      [
        [0.235, 0.053, 0.059, 0.011],
        [0.254, 0.05, 0.056, 0.009],
      ],
      16,
    );
    suit(
      webbing,
      [
        [0.305, 0.041, 0.047, 0.007],
        [0.337, 0.039, 0.044, 0.003],
      ],
      18,
    );
    suit(
      charcoal,
      [
        [0.306, 0.042, 0.048, 0.007],
        [0.31, 0.0418, 0.0478, 0.006],
      ],
      18,
    );
    const ankle = bone(shin, 0, 0, 0.395);
    const blade = bone(ankle, 0, 0, 0.184);
    blades.set(ankle, bones.indexOf(blade));
    joint = ankle;
    // Molded foot pocket, rounded toe and an open heel with a bungee pull.
    const pocketStart = parts.length;
    suit(
      rubber,
      [
        [-0.049, 0.026, 0.034, 0.001],
        [-0.035, 0.047, 0.052, 0.003],
        [0.004, 0.054, 0.06, 0.004],
        [0.042, 0.058, 0.061, -0.001],
        [0.075, 0.062, 0.06, -0.009],
        [0.119, 0.064, 0.052, -0.018],
        [0.18, 0.061, 0.04, -0.022],
        [0.224, 0.05, 0.024, -0.021],
        [0.241, 0.031, 0.014, -0.017],
        [0.244, 0.001, 0.002, -0.016],
      ],
      16,
    );
    parts.fill(panel.pocket, pocketStart);
    for (const edge of sides) {
      const x = edge * 0.059;
      rod(
        black,
        V(x, 0.004, 0.088),
        V(x * 1.2, 0.004, 0.088),
        0.021,
        0.019,
        16,
      );
      rod(
        piping,
        V(x * 1.19, 0.004, 0.088),
        V(x * 1.25, 0.004, 0.088),
        0.013,
        0.013,
        14,
      );
      rod(
        charcoal,
        V(x * 1.25, 0.004, 0.088),
        V(x * 1.29, 0.004, 0.088),
        0.008,
        0.008,
        8,
      );
      hose(
        black,
        0.006,
        [edge * 0.052, 0.002, 0.101],
        [edge * 0.061, -0.003, 0.14],
        [edge * 0.056, -0.01, 0.194],
        [edge * 0.048, -0.012, 0.228],
      );
      hose(
        charcoal,
        0.004,
        [edge * 0.021, 0.055, 0.013],
        [edge * 0.028, 0.044, 0.065],
        [edge * 0.022, 0.032, 0.111],
        [edge * 0.009, 0.012, 0.181],
      );
    }
    hose(
      black,
      0.013,
      [-0.069, 0.006, 0.085],
      [-0.061, 0.018, -0.024],
      [0, 0.027, -0.061],
      [0.061, 0.018, -0.024],
      [0.069, 0.006, 0.085],
    );
    hose(
      charcoal,
      0.008,
      [-0.027, 0.028, -0.055],
      [-0.024, 0.052, -0.064],
      [0, 0.059, -0.068],
      [0.024, 0.052, -0.064],
      [0.027, 0.028, -0.055],
    );
    box(accent, 0, 0.059, -0.067, 0.03, 0.016, 0.014);
    finBlade();
    return {
      arm,
      forearm,
      hand,
      braceHands,
      pullRail,
      inflator,
      retrieve,
      secure,
      gripScooter,
      thigh,
      shin,
      ankle,
      blade,
    };
  });

  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("finish", new T.Uint8BufferAttribute(finishes, 1));
  geometry.setAttribute("gearPanel", new T.Uint8BufferAttribute(parts, 1));
  geometry.setAttribute("skinIndex", new T.Uint16BufferAttribute(joints, 4));
  geometry.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  geometry.setIndex(indices);
  const mesh = new T.SkinnedMesh(
    geometry,
    new T.MeshPhongMaterial({
      vertexColors: true,
      shininess: 32,
      specular: 0x343a40,
    }),
  );
  finishDiver(mesh.material);
  mesh.name = name;
  mesh.add(spine);
  mesh.bind(new T.Skeleton(bones));
  // Neck sections are authored upright with the face. Keep the lower
  // section inside the wetsuit as the diver raises their chin to swim.
  collar.rotation.x = -PI * 0.5;
  mesh.boundingSphere = new T.Sphere(V(0, 0, 1), 1.8);
  geometry.addEventListener("dispose", () => mesh.skeleton.dispose());
  scene.add(mesh);
  const setGear = panels && gearSetter(geometry.attributes.color, panels);
  return {
    mesh,
    limbs,
    spine,
    head,
    poseHead,
    phase: 0,
    adjustment: 0,
    setGear,
    secondStage,
    stageStart,
    stageEnd,
  };
}

// A new input can restart the stroke clock while the legs are still
// extended. Move all joints of that leg through the same fraction of the
// transition so the boot continues to compensate for the bent knee.
function poseLeg(thigh, shin, ankle, blade, k, dt) {
  const t = thigh.rotation,
    s = shin.rotation,
    a = ankle.rotation,
    b = blade.rotation;
  const travel = Math.max(
    Math.abs(t.x - k.hip) / 1.8,
    Math.abs(t.y - k.spread) / 1.6,
    Math.abs(t.z - k.twist) / 2,
    Math.abs(s.x - k.knee) / 3.85,
    Math.abs(a.x - k.ankle) / 4.6,
    Math.abs(a.y - k.toe) / 3.5,
    Math.abs(a.z - k.roll) / 6.4,
    Math.abs(b.x - k.flex) / 2.25,
    Math.abs(b.y - k.sweep) / 2.25,
  );
  const u = dt > 0 && dt < travel ? dt / travel : 1;
  // Yaw around the hip, then turn the foot in the plane of the
  // water after compensating for the knee, even with the shin upright.
  t.set(
    lerp(t.x, k.hip, u),
    lerp(t.y, k.spread, u),
    lerp(t.z, k.twist, u),
    "YXZ",
  );
  s.set(lerp(s.x, k.knee, u), 0, 0);
  a.set(
    lerp(a.x, k.ankle, u),
    lerp(a.y, k.toe, u),
    lerp(a.z, k.roll, u),
    "XYZ",
  );
  b.set(lerp(b.x, k.flex, u), lerp(b.y, k.sweep, u), 0);
}

// Two companions swim in loose formation. The second pair make independent
// passes over the reef near the entry. Each pilot chooses strokes. Only the
// shared swimmer integrates position, including current, inertia and turning.
function buddyPilots(group, site, floor, collide) {
  const entry = V(site.spawn[0], -site.spawn[1], site.spawn[2]);
  const bearing = (site.heading * PI) / 180;
  const check = V(),
    test = V(),
    goal = V(),
    wish = V(),
    relative = V(),
    old = V();
  const angle = (a) => Math.atan2(sin(a), cos(a));
  let formation = bearing;

  function blocked(p, clearance = 0.73) {
    if (p.y > -0.88 || p.y < floor(p.x, p.z) + clearance) return true;
    if (site.boat && p.y > -2.28) {
      const h = site.boatHeading || 0,
        dx = p.x - site.boat[0],
        dz = p.z - site.boat[1];
      if (
        Math.abs(dx * cos(h) + dz * sin(h)) < 3.29 &&
        Math.abs(dz * cos(h) - dx * sin(h)) < 9.89
      )
        return true;
    }
    if (site.coastBlocked?.(p.x, p.z, 0.53)) return true;
    check.copy(p);
    collide(check);
    return check.distanceToSquared(p) > 0.000001;
  }

  // Check the entire approach to a proposed entry point. A point deep
  // inside a solid may be beyond the triangle collider's contact radius.
  function place(rig, i) {
    const p = rig.mesh.position,
      sign = i % 2 ? 1 : -1;
    const forward = i < 2 ? 7.4 + i * 1.52 : 14.8 + i * 1.35;
    const side = i < 2 ? 4.42 : 8.13;
    const yaw = bearing - sign * (i < 2 ? 0.86 : 0.57);
    const ahead = V(sin(bearing), 0, -cos(bearing)),
      right = V(cos(bearing), 0, sin(bearing));
    function clear() {
      const distance = p.distanceTo(entry);
      if (
        distance < 3.1 ||
        group
          .slice(0, i)
          .some((other) => p.distanceToSquared(other.mesh.position) < 7.1)
      )
        return false;
      for (let d = 0.3; d < distance; d += 0.33)
        if (blocked(test.lerpVectors(entry, p, d / distance), 0.39))
          return false;
      for (let d = 0; d < 2.26; d += 0.28) {
        test.set(p.x - d * sin(yaw), p.y, p.z + d * cos(yaw));
        if (blocked(test, 0.96)) return false;
      }
      return true;
    }
    let placed = false;
    for (let j = 0; j < 102; j++) {
      if (j < 30) {
        const scale = 1 - 0.099 * Math.floor(j / 4);
        p.copy(entry)
          .addScaledVector(ahead, forward * scale)
          .addScaledVector(
            right,
            sign * side * scale * (j % 4 === 3 ? 1.32 : 1),
          );
        p.y -= [1.56, 0.22, -1.3, 0.66][j % 4] + i * 0.17;
      } else {
        const a = bearing + sign * (j - 30) * 2.39996,
          r = 4.45 + (j % 9) * 0.82;
        p.set(
          entry.x + sin(a) * r,
          entry.y - 1 + sin(j) * 2.18,
          entry.z - cos(a) * r,
        );
      }
      p.y = Math.min(-1.64, Math.max(p.y, floor(p.x, p.z) + 1.87));
      if (!clear()) continue;
      if (j < 19) {
        let room = true;
        for (let k = 0; k < 12; k++) {
          const a = (k * PI) / 6;
          test.set(p.x + 2.12 * sin(a), p.y - 0.22, p.z - 2.12 * cos(a));
          if (blocked(test, 0.91)) {
            room = false;
            break;
          }
        }
        if (!room) continue;
      }
      placed = true;
      break;
    }
    if (!placed) {
      rig.mesh.visible = false;
      return null;
    }
    const swimmer = createSwimmer((i + 1) * 1.38);
    swimmer.reset(yaw, -0.088);
    swimmer.stroke.phase = rig.phase;
    return {
      swimmer,
      rig,
      sign,
      i,
      anchor: V(),
      paused: false,
      look: yaw,
      avoid: V(),
      retry: 0,
      scan: 0,
      wall: V(),
      course: yaw,
      effort: V(),
    };
  }
  const pilots = group.map(place).filter(Boolean);
  const neighbors = pilots.map((pilot) => pilot.rig.mesh.position);
  neighbors.push(entry);

  function route(pilot, time, player) {
    const { i, sign, rig, swimmer, anchor } = pilot,
      p = rig.mesh.position;
    const follow = i < 2,
      h = follow ? formation : bearing;
    const path = time * (follow ? 0.115 : 0.054) + i * 1.36;
    const along = follow
      ? 6.25 + 1.47 * i + 2.44 * sin(path)
      : 15.7 + 7 * sin(path);
    const across =
      sign * (follow ? 4.63 + 1.24 * cos(path * 1.65) : 7.6 + 5.42 * cos(path));
    goal.copy(follow ? player : entry);
    goal.x += sin(h) * along + cos(h) * across;
    goal.z += sin(h) * across - cos(h) * along;
    goal.y += follow
      ? -1.61 + 0.99 * sin(path * 1.22)
      : -1.45 + 1.91 * cos(path * 0.72);
    goal.y = Math.min(-2.62, Math.max(goal.y, floor(goal.x, goal.z) + 2.25));
    // Drift over a feature, look down, then back away before setting off.
    const period = 14.61 + i * 2.24;
    const remaining = period - ((time + 3.14 * i) % period);
    const observe =
      remaining < 5.43 && (!follow || p.distanceToSquared(player) < 252);
    if (observe && !pilot.paused) {
      anchor.copy(p);
      pilot.look = swimmer.heading;
    }
    pilot.paused = observe;
    if (observe) {
      goal.copy(anchor);
      const back = smoothstep(2.13 - remaining, 0, 1.34);
      goal.x += sign * 0.63 * cos(pilot.look) - 1.2 * back * sin(pilot.look);
      goal.z += sign * 0.63 * sin(pilot.look) + 1.2 * back * cos(pilot.look);
      goal.y += 0.39 * back - 0.36;
    }
    const distance = goal.distanceTo(p);
    const effort =
      0.37 + 0.63 * smoothstep(sin(time * 1.14 + i * 2.34), -0.93, 0.18);
    const cruise = observe ? 0.43 : distance > 8 ? 1.06 : 0.83 * effort;
    wish
      .subVectors(goal, p)
      .clampLength(0, 0.01 + cruise * 1.62)
      .multiplyScalar(0.616);
    if (!observe && distance < 2.91) {
      // Let momentum carry the fins through a short glide near the target.
      wish.multiplyScalar(0.7 * effort);
    }
    neighbors[neighbors.length - 1] = player;
    for (const other of neighbors) {
      if (other === p) continue;
      relative.subVectors(p, other);
      const d = relative.length(),
        radius = other === player ? 4.2 : 3.42;
      if (d < radius) {
        wish.addScaledVector(
          relative,
          ((1 - smoothstep(d, 1.32, radius)) * 1.14) / Math.max(0.001, d),
        );
      }
    }
    const bottom = floor(p.x, p.z);
    if (p.y < bottom + 1.72)
      wish.y = Math.max(wish.y, clamp(bottom + 1.72 - p.y, 0, 0.69));
    if (p.y > -1.79) wish.y = Math.min(wish.y, -0.44);
    return distance;
  }

  // Test the intended track. Pick an open shoulder before making contact,
  // and hold the detour long enough to round a corner without oscillating.
  function steer(pilot, time) {
    const p = pilot.rig.mesh.position;
    function open(x, y, z) {
      for (const d of [0.51, 1.07, 1.68]) {
        test.set(p.x + x * d, p.y + y * d, p.z + z * d);
        if (blocked(test, 0.94)) return false;
      }
      return true;
    }
    if (time >= pilot.scan) {
      pilot.scan = time + 0.155;
      // Keep space for a 2.2 m diver to turn without kicking the reef.
      // Check at several ranges, since a thin bulkhead can be in between.
      pilot.wall.setScalar(0);
      for (let j = 0; j < 16; j++) {
        const a = (j * PI) / 8;
        for (const d of [0.74, 1.46, 2.18, 2.89, 3.55]) {
          test.set(p.x + d * sin(a), p.y - 0.17, p.z - d * cos(a));
          if (!blocked(test, 0.93)) continue;
          const push = (4.14 - d) * 0.38;
          pilot.wall.x -= sin(a) * push;
          pilot.wall.z += cos(a) * push;
          break;
        }
      }
      relative.copy(wish).normalize();
      const { x, y, z } = relative;
      if (!open(x, y, z)) {
        const h = Math.atan2(x, -z);
        pilot.avoid.set(0, 0.61, 0);
        for (const a of [0.98, -0.98, 1.65, -1.65, 2.38, -2.38, PI]) {
          const q = h + a * pilot.sign,
            v = clamp(y + 0.28, -0.45, 0.58);
          if (open(sin(q), v, -cos(q))) {
            pilot.avoid.set(sin(q) * 0.72, v, -cos(q) * 0.72);
            break;
          }
        }
        pilot.retry = time + 1.14;
      }
    }
    if (time < pilot.retry)
      wish.lerp(pilot.avoid, smoothstep(pilot.retry - time, 0, 0.49));
    if (pilot.wall.lengthSq() > 0.001) {
      const weight = smoothstep(pilot.wall.length(), 0, 1.96);
      relative.copy(pilot.wall).setLength(0.76);
      relative.y = clamp(wish.y + 0.14, -0.46, 0.46);
      wish.lerp(relative, weight);
      if (weight > 0.32) pilot.paused = false;
    }
  }

  function swim(pilot, time, dt, player, current) {
    const { swimmer, rig, sign, i } = pilot,
      p = rig.mesh.position;
    const distance = route(pilot, time, player);
    steer(pilot, time);
    const cruise = distance > 8 && i < 2 ? 1.34 : 1;
    wish.addScaledVector(current, pilot.paused ? -0.69 : -0.83);
    const yaw = swimmer.heading,
      swimYaw = Math.atan2(wish.x, -wish.z);
    const speed = Math.hypot(wish.x, wish.z);
    const inspect = pilot.paused && time >= pilot.retry;
    const turn = inspect
      ? pilot.look + sign * 0.45 * sin(time * 1.07)
      : yaw + angle(swimYaw - yaw) * smoothstep(speed, 0.16, 0.41);
    const look = inspect
      ? -0.53 + 0.19 * cos(time * 1.33)
      : clamp(wish.y * 0.86 - 0.19, -0.53, 0.46);
    const forward = wish.x * sin(yaw) - wish.z * cos(yaw);
    const reverse = inspect || speed < 0.39 || p.distanceToSquared(player) < 9;
    const drive = clamp(
      forward / ((forward < 0 ? 0.46 : 0.92) * cruise),
      reverse ? -1 : 0,
      1,
    );
    const scull = clamp(
      (wish.x * cos(yaw) + wish.z * sin(yaw)) / (0.52 * cruise),
      -0.86,
      0.86,
    );
    const lift = clamp(wish.y / (0.8 * cruise), -0.83, 0.83);
    // Constrain the intended bearing as well as the body's turn rate, so a
    // sudden player turn does not fling the head around the hip pivot.
    pilot.course += clamp(angle(turn - pilot.course), -dt * 1.27, dt * 1.27);
    const effort = pilot.effort.lerp(
      test.set(drive, scull, lift),
      1 - Math.exp(-dt * 5.6),
    );
    old.copy(p);
    swimmer.step(
      p,
      dt,
      pilot.course,
      look,
      effort.x,
      effort.y,
      effort.z,
      cruise,
      current,
    );
    if (blocked(p)) {
      // Slide along a wall while keeping every component bounded by the
      // integrated step. A collision never relocates a buddy across a wall.
      test.copy(p);
      p.copy(old);
      for (const axis of ["y", "x", "z"]) {
        p[axis] = test[axis];
        if (blocked(p)) {
          p[axis] = old[axis];
          swimmer.velocity[axis] = 0;
        }
      }
      pilot.scan = 0;
    }
  }
  return (time, dt, player, heading, current, animate) => {
    formation += clamp(angle(heading - formation), -dt * 0.42, dt * 0.42);
    for (const pilot of pilots) {
      const { rig, swimmer } = pilot;
      const steps = Math.max(1, Math.ceil(dt * 30));
      for (let k = 0; k < steps; k++)
        swim(
          pilot,
          time - dt + ((k + 1) * dt) / steps,
          dt / steps,
          player,
          current,
        );
      rig.mesh.visible = rig.mesh.position.distanceToSquared(player) < 60 ** 2;
      if (rig.mesh.visible)
        animate(
          rig,
          time,
          dt,
          swimmer.heading,
          swimmer.pitch,
          swimmer.velocity.length(),
          swimmer.stroke,
          current,
        );
    }
  };
}

export function createDivers(scene, site, floor, collide) {
  const player = diverRig(scene, 0x28d8cf, "Player");
  const regulator = createRegulator(scene, player);
  const stillWater = V();
  // Metres from crown to heel with the ankle neutral, excluding fin blades.
  const restHeight = 0.123 + 0.763 + 0.42 + 0.395 + 0.055;
  player.mesh.scale.setScalar(1.65 / restHeight);
  // Use the same articulated rig at the ladder, on the deck and in the water.
  scene.userData.stand = (
    position,
    yaw,
    visible,
    effort = 0,
    phase = 0,
    split = 0,
    trim = 0,
    brace = 0,
    slot = scene.userData.party?.selected ?? 1,
    time = 0,
    lean = 0,
    climbing = 0,
  ) => {
    const { mesh, limbs, spine, head } = rigs[slot];
    rigs[slot].lastSwim = undefined;
    mesh.position.copy(position);
    mesh.visible = visible;
    if (!visible) return;
    rigs[slot].poseHead(time, stillWater, 0, 0);
    mesh.rotation.set(PI * 0.5 * (1 - trim), -yaw, 0, "YXZ");
    spine.scale.y = 1;
    // In a walking stance the pelvis shifts toward the planted foot. Keep
    // the torso counter-rotating under the tank rather than twisting the head.
    const shift = effort * sin(phase);
    spine.rotation.set(
      -0.033 * (1 - trim) + 0.018 * effort * cos(phase * 2),
      0.043 * shift + lean,
      0.061 * effort * cos(phase),
    );
    // Take the eye camera's bob out of the planted boot. The difference
    // between standing and stepping comes from the bent support knee.
    mesh.position.y +=
      (0.028 * (1 - effort) + effort * (0.005 - 0.022 * sin(2 * phase))) *
      (1 - trim);
    head.rotation.set(
      -PI * 0.5 * (1 - trim) + 0.019 * shift,
      -lean * 4,
      -0.045 * effort * cos(phase),
    );
    limbs.forEach(
      ({ arm, braceHands, pullRail, thigh, shin, ankle, blade }, i) => {
        const sign = sides[i],
          swing = effort * sign * sin(phase);
        // Two-link inverse kinematics: stance travels aft at walking speed,
        // recovery lifts the heel while the fin stays almost flat.
        const cycle = (((phase / (2 * PI) + (i ? 0.5 : 0)) % 1) + 1) % 1;
        const swingTime = clamp((cycle - 0.56) / 0.44, 0, 1);
        const stepReach =
          effort *
          (cycle < 0.56
            ? 0.24 - (0.48 * cycle) / 0.56
            : -0.24 + 0.48 * smoothstep(swingTime, 0, 1));
        // On the ladder the boots stay in front of the hips. The opposite
        // glove slides up a rail as the knee rises to the next tread.
        const reach = stepReach + climbing * (0.22 - 0.054 * swing - stepReach);
        const lift =
          effort * 0.104 * sin(PI * swingTime) * (1 - climbing) +
          climbing * (0.172 + 0.152 * swing);
        const extension = 0.801 - 0.026 * effort - lift;
        const length = Math.min(0.814, Math.hypot(reach, extension));
        const bend = Math.acos(
          clamp(
            (length ** 2 - 0.42 ** 2 - 0.395 ** 2) / (2 * 0.42 * 0.395),
            -1,
            1,
          ),
        );
        const hip =
          Math.atan2(reach, extension) +
          Math.atan2(0.395 * sin(bend), 0.42 + 0.395 * cos(bend)) +
          0.03;
        const knee = -(1 - trim) * (bend + 0.095 * split) - 0.53 * trim;
        arm.rotation.set(
          (-1.42 - 0.22 * swing) * (1 - trim),
          0,
          sign * (-0.15 + 0.24 * trim),
        );
        braceHands(brace, 1 - trim);
        if (climbing) pullRail(climbing, 0.5 + 0.5 * swing);
        thigh.rotation.set(
          hip * (1 - trim) + sign * 0.56 * split + 0.12 * trim,
          sign * (0.068 + 0.064 * split + 0.028 * trim),
          0,
          "YXZ",
        );
        shin.rotation.set(knee, 0, 0);
        ankle.rotation.set(
          (PI * 0.5 -
            hip -
            knee -
            0.112 -
            0.018 * effort * cos(phase * 2) +
            (0.19 - sign * 0.29) * split +
            0.86 * lift) *
            (1 - trim) +
            0.36 * trim,
          -sign * 0.067 * (1 - trim),
          sign * 0.075 * (1 - trim),
          "YXZ",
        );
        blade.rotation.set(-0.005 - 0.13 * split, 0, 0);
      },
    );
    mesh.updateMatrixWorld(true);
  };
  const group = (
    scene.userData.party ? [gold] : [gold, 0xfa6735, 0xdded54, 0x2685da]
  ).map((c, i) => {
    const rig = diverRig(scene, c, "Buddy " + (i + 1));
    rig.phase = i * 1.7;
    return rig;
  });
  const rigs = [group[0], player, ...group.slice(1)];
  for (const rig of rigs) rig.mesh.scale.copy(player.mesh.scale);
  scene.userData.player = player.mesh;
  player.mesh.material.userData.excludeBeam = true;
  scene.userData.diveLamp = createTorch(scene, player.limbs[1].hand);
  scene.userData.buddies = group.map((rig) => rig.mesh);
  const bubbles = createBubbles(scene, [player, ...group]);
  const buddies =
    !scene.userData.party && buddyPilots(group, site, floor, collide);
  let last = null;
  const probe = V(),
    adjusted = V();
  function obstructed(p) {
    if (p.y > -0.09 || p.y < floor(p.x, p.z) + 0.34) return true;
    adjusted.copy(p);
    collide(adjusted);
    return p.distanceToSquared(adjusted) > 0.012;
  }
  function animate(
    rig,
    t,
    dt,
    yaw,
    pitch,
    speed,
    motion,
    current = stillWater,
  ) {
    const { mesh, limbs, spine, head } = rig;
    // Reseed poses when a diver returns to view or the clock jumps.
    const legStep =
      rig.lastSwim !== undefined &&
      t >= rig.lastSwim &&
      t - rig.lastSwim <= 0.12
        ? dt
        : 0;
    rig.lastSwim = t;
    if (!motion) {
      const effort = Math.min(1, speed * 0.93);
      rig.phase += dt * (1.5 + 3.56 * effort);
      motion = {
        forward: effort,
        side: 0,
        lift: 0,
        turn: 0,
        phase: rig.phase,
        look: 0,
        tilt: 0,
      };
    }
    const {
      side,
      turn,
      phase,
      forward,
      bank = 0,
      vent = 0,
      upright = 0,
      breath = 0,
    } = motion;
    const scull = side * sin(phase - 0.36);
    const back = Math.max(0, -forward);
    rig.poseHead(t, current, speed, turn);
    spine.scale.y = 1 + 0.012 * breath;
    spine.rotation.set(
      0.023 * back * sin(phase - 0.49),
      -0.055 * turn + 0.039 * scull,
      0.012 * breath -
        0.055 * turn -
        0.196 * bank -
        0.085 * side +
        0.044 * scull,
    );
    head.rotation.set(
      motion.tilt,
      -motion.look,
      -0.4 * spine.rotation.z + 0.047 * bank,
      "YXZ",
    );
    limbs.forEach(
      (
        {
          arm,
          forearm,
          hand,
          braceHands,
          inflator,
          retrieve,
          secure,
          gripScooter,
          thigh,
          shin,
          ankle,
          blade,
        },
        i,
      ) => {
        const sign = sides[i],
          k = finStroke(motion, sign);
        arm.rotation.set(
          0.18 +
            0.05 * sin(t * 1.3 + i) +
            0.15 * side * sign * cos(phase) -
            0.35 * upright +
            0.034 * breath,
          -0.12 * turn,
          sign * (0.09 + 0.06 * cos(t * 1.6 + i) - 0.08 * forward) +
            0.16 * side +
            0.07 * turn,
        );
        braceHands(0);
        const relaxed = 1 - Math.min(1, Math.abs(side) + Math.abs(turn));
        forearm.rotation.y = sign * 0.32 * relaxed;
        forearm.rotation.x = upright * (0.19 * sign * sin(phase) - 0.12);
        forearm.rotation.z = 0.119 * scull;
        hand.rotation.x = -0.11 * relaxed;
        hand.rotation.z = 0.22 * side * cos(phase - 0.65);
        if (inflator && vent > 0.001) inflator(vent);
        if (i === 1 && rig === player) {
          // Raise the lamp hand, keeping the elbow bent as the wrist turns.
          rig.reach = T.MathUtils.damp(
            rig.reach ?? 0,
            scene.userData.usingLight ? 1 : 0,
            8,
            dt,
          );
          arm.rotation.x += 0.56 * rig.reach;
          arm.rotation.z += 0.22 * rig.reach;
          forearm.rotation.y *= 1 - 0.7 * rig.reach;
          hand.rotation.x -= 0.48 * rig.reach;
          if (player.retrieve > 0) retrieve(player.retrieve);
          if (player.replace > 0) secure(player.replace);
        }
        if (motion.scooter) gripScooter(motion.scooter);
        if (
          rig === (scene.userData.viewDiver ?? player) &&
          scene.userData.pulse?.stroke
        ) {
          const reach = scene.userData.pulse.stroke;
          arm.rotation.x -= 0.84 * reach;
          arm.rotation.y -= 0.72 * sign * reach;
        }
        poseLeg(thigh, shin, ankle, blade, k, legStep);
      },
    );
    // Probe the rigid pack, knees and moving blades, then adjust trim near
    // the sand, the surface, or an overhang while keeping the head fixed.
    function clear(candidate) {
      mesh.rotation.set(candidate, -yaw, 0, "YXZ");
      // Update each parent before its probe. A blocked pack skips both legs.
      // Only the final pose needs the arms, head and inverse bind matrix.
      mesh.updateWorldMatrix(false, false);
      spine.updateWorldMatrix(false, false);
      if (obstructed(probe.set(0, 0, 0.39).applyMatrix4(spine.matrixWorld)))
        return false;
      if (obstructed(probe.set(0, 0, 0.79).applyMatrix4(spine.matrixWorld)))
        return false;
      for (const { thigh, shin, ankle, blade } of limbs) {
        thigh.updateWorldMatrix(false, false);
        shin.updateWorldMatrix(false, false);
        if (obstructed(probe.setFromMatrixPosition(shin.matrixWorld)))
          return false;
        ankle.updateWorldMatrix(false, false);
        if (obstructed(probe.setFromMatrixPosition(ankle.matrixWorld)))
          return false;
        if (obstructed(probe.set(0, 0, 0.3).applyMatrix4(ankle.matrixWorld)))
          return false;
        blade.updateWorldMatrix(false, false);
        if (obstructed(probe.set(0, 0, 0.416).applyMatrix4(blade.matrixWorld)))
          return false;
      }
      return true;
    }
    // Trim around obstructions smoothly. No 180 degree flip at a wall.
    let trim = 0;
    if (mesh.position.y < -0.32 && !clear(pitch)) {
      for (const delta of trimOffsets) {
        if (Math.abs(pitch + delta) < 1.26 && clear(pitch + delta)) {
          trim = delta;
          break;
        }
      }
    }
    rig.adjustment = T.MathUtils.lerp(
      rig.adjustment,
      trim,
      1 - Math.exp(-dt * (trim ? 7 : 3.6)),
    );
    head.rotation.x = clamp(head.rotation.x - rig.adjustment, -1.15, 0.62);
    mesh.rotation.set(pitch + rig.adjustment, -yaw, 0, "YXZ");
    mesh.updateMatrixWorld(true);
  }
  scene.userData.drawGuide = (time, dt) => {
    const party = scene.userData.party;
    const rig = rigs[0],
      state = party.states[0];
    rig.mesh.position.copy(party.positions[0]);
    rig.mesh.visible =
      rig.mesh.position.distanceToSquared(party.positions[1]) < 60 ** 2;
    if (state && rig.mesh.visible)
      animate(
        rig,
        time,
        dt,
        state.heading,
        state.pitch,
        state.speed,
        state.stroke,
      );
  };
  function update(
    time,
    diverPosition,
    heading,
    pitch,
    speed,
    thirdPerson,
    motion,
    current,
    camera,
  ) {
    const dt = last === null ? 0 : T.MathUtils.clamp(time - last, 0, 0.12);
    last = time;
    regulator.update(time, camera, thirdPerson);
    const party = scene.userData.party;
    if (party?.active) {
      scene.userData.viewDiver = rigs[party.selected];
      for (let i = 0; i < rigs.length; i++) {
        const rig = rigs[i],
          self = i === party.selected;
        const pos = self ? diverPosition : party.positions[i];
        const visible = self
          ? thirdPerson
          : pos.distanceToSquared(diverPosition) < 60 ** 2;
        const pose = party.waiting[i],
          pilot = party.states[i];
        if (pose) {
          scene.userData.stand(
            pos,
            pose.heading,
            visible,
            pose.effort,
            pose.phase,
            pose.split,
            pose.trim,
            pose.brace,
            i,
            time,
          );
        } else {
          rig.mesh.visible = visible;
          rig.mesh.position.copy(pos);
          if (!visible) continue;
          if (self)
            animate(rig, time, dt, heading, pitch, speed, motion, current);
          else if (pilot)
            animate(
              rig,
              time,
              dt,
              pilot.heading,
              pilot.pitch,
              pilot.speed,
              pilot.stroke,
              current,
            );
        }
      }
      bubbles(time, current, camera);
      return;
    }
    player.mesh.visible = thirdPerson;
    player.mesh.position.copy(diverPosition);
    if (thirdPerson)
      animate(player, time, dt, heading, pitch, speed, motion, current);
    buddies?.(time, dt, diverPosition, heading, current, animate);
    bubbles(time, current, camera);
  }
  update.setGear = player.setGear;
  update.toggleRegulator = regulator.toggle;
  update.stepRegulator = regulator.update;
  update.recoverRegulator = regulator.recover;
  Object.defineProperty(update, "regulatorOut", { get: () => regulator.out });
  return update;
}
