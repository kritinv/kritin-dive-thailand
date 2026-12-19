import { weatherEquipment } from "../environment/materials.js";
import * as T from "three";
import { createSwimmer, finStroke } from "../controls/swimming.js";
import { createBubbles } from "./breathing.js";

const V = (x, y, z) => new T.Vector3(x, y, z);
const { sin, cos, PI } = Math;
const { clamp, smoothstep } = T.MathUtils;
const sides = [-1, 1];
const black = 0x182330,
  rubber = 0x303e4c,
  charcoal = 0x526270,
  webbing = 0x273440,
  piping = 0x82929b,
  alloy = 0xc2d0cd,
  gold = 0xffb623;

// Bind a prone diver in metres, with the eyes at the origin, back up and
// fins along +Z. Rigid equipment follows the spine or the corresponding limb.
function diverRig(scene, accent, name) {
  const pos = [],
    normal = [],
    colors = [],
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
  function add(geometry, paint) {
    const start = pos.length / 3;
    if (offset) geometry.translate(-offset.x, -offset.y, -offset.z);
    geometry.applyMatrix4(joint.matrixWorld);
    const { position: p, normal: n } = geometry.attributes;
    const c = new T.Color(paint);
    if (paint === accent) c.multiplyScalar(1.68);
    const id = bones.indexOf(joint);
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      normal.push(n.getX(i), n.getY(i), n.getZ(i));
      colors.push(c.r, c.g, c.b);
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
  function oval(color, x, y, z, w, h, d, detail = 10) {
    add(
      new T.SphereGeometry(1, detail, Math.ceil(detail * 0.7))
        .scale(w, h, d)
        .translate(x, y, z),
      color,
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

  const head = bone(spine);
  joint = head;
  // Hood, glass mask, silicone skirt, mouthpiece and purge button.
  // Crown, occiput, cheeks and the narrower hinge of the jaw. The hood
  // turns with the mask while the lower neck remains inside the collar.
  suit(
    black,
    [
      [-0.123, 0.001, 0.001, 0.01],
      [-0.116, 0.041, 0.052, 0.011],
      [-0.098, 0.066, 0.084, 0.011],
      [-0.073, 0.084, 0.104, 0.009],
      [-0.04, 0.097, 0.118, 0.008],
      [0, 0.101, 0.12, 0.009],
      [0.028, 0.099, 0.114, 0.007],
      [0.058, 0.092, 0.101, 0.002],
      [0.085, 0.077, 0.084, -0.011],
      [0.106, 0.059, 0.058, -0.029],
      [0.117, 0.028, 0.031, -0.045],
      [0.12, 0.002, 0.002, -0.047],
    ],
    20,
    V(),
    V(0, -1, 0),
  );
  oval(0xba8861, 0, -0.024, -0.073, 0.086, 0.088, 0.054, 16);
  box(black, 0, 0.006, -0.102, 0.185, 0.089, 0.064);
  function lens(s, color, z, width, height, depth) {
    const glass = new T.SphereGeometry(1, 20, 12);
    const a = glass.attributes.position;
    for (let j = 0; j < a.count; j++) {
      const x = a.getX(j),
        y = a.getY(j);
      const rim = Math.max(0.0001, Math.hypot(x, y));
      const shape = rim / Math.max(0.0001, Math.pow(x ** 4 + y ** 4, 0.25));
      a.setXY(j, x * shape * (0.95 + 0.12 * y), y * shape + 0.08 * s * x);
    }
    glass.computeVertexNormals();
    add(
      glass.scale(width, height, depth).translate(0.047 * s, 0.009, z),
      color,
    );
  }
  for (const s of sides) {
    lens(s, rubber, -0.127, 0.051, 0.043, 0.021);
    lens(s, 0x1c6077, -0.14, 0.043, 0.035, 0.013);
    oval(0x8fdfeb, s * 0.055, 0.026, -0.152, 0.024, 0.003, 0.002);
    hose(
      rubber,
      0.011,
      [s * 0.081, 0.008, -0.11],
      [s * 0.103, 0.009, -0.014],
      [s * 0.085, 0.021, 0.076],
      [0, 0.03, 0.129],
    );
    box(accent, 0.104 * s, 0.009, -0.049, 0.012, 0.032, 0.025);
    // Hood seams and split mask strap behind the crown.
    hose(
      charcoal,
      0.0026,
      [s * 0.048, 0.082, -0.068],
      [s * 0.057, 0.102, 0.004],
      [s * 0.047, 0.078, 0.086],
      [s * 0.033, 0.019, 0.121],
      [s * 0.039, -0.058, 0.104],
    );
    hose(
      rubber,
      0.008,
      [s * 0.095, 0.013, 0.04],
      [s * 0.077, -0.02, 0.087],
      [0, -0.022, 0.127],
    );
    rod(
      piping,
      V(0.104 * s, 0.001, -0.036),
      V(0.104 * s, 0.019, -0.036),
      0.003,
    );
    for (let k = 0; k < 3; k++)
      box(black, s * (0.027 + 0.012 * k), -0.088, -0.158, 0.005, 0.016, 0.006);
  }
  oval(black, 0, -0.023, -0.139, 0.02, 0.027, 0.022);
  rod(black, V(0, -0.064, -0.118), V(0, -0.064, -0.18), 0.045, 0.039);
  rod(alloy, V(0, -0.064, -0.179), V(0, -0.064, -0.188), 0.034);
  rod(charcoal, V(0, -0.064, -0.187), V(0, -0.064, -0.192), 0.026);
  rod(accent, V(0, -0.064, -0.192), V(0, -0.064, -0.195), 0.012);
  box(rubber, 0, -0.088, -0.144, 0.123, 0.024, 0.025);
  joint = spine;
  // Torso, jacket, weight belt, shoulder straps and side pockets.
  suit(
    black,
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
  oval(black, 0, 0.061, 0.411, 0.213, 0.116, 0.305);
  for (const s of sides) {
    oval(rubber, s * 0.163, 0.029, 0.425, 0.085, 0.145, 0.281, 12);
    oval(black, s * 0.177, -0.014, 0.527, 0.082, 0.134, 0.166);
    box(charcoal, s * 0.245, 0.017, 0.503, 0.029, 0.113, 0.139);
    box(accent, s * 0.261, 0.017, 0.473, 0.006, 0.085, 0.017);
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
    rod(color, V(0, 0.231, a), V(0, 0.231, b), r, s, 32);
  }
  const cylinderPaint = accent === gold ? 0xfac736 : alloy;
  cylinder(cylinderPaint, 0.23, 0.778, 0.097);
  oval(cylinderPaint, 0, 0.231, 0.232, 0.097, 0.097, 0.077, 16);
  cylinder(black, 0.741, 0.802, 0.102, 0.098);
  cylinder(charcoal, 0.797, 0.805, 0.087);
  cylinder(webbing, 0.805, 0.807, 0.073);
  cylinder(black, 0.807, 0.809, 0.059);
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
  box(0xeae6ce, 0, 0.328, 0.448, 0.055, 0.003, 0.094);
  box(0x258597, 0, 0.331, 0.417, 0.043, 0.002, 0.02);
  for (let i = 0; i < 5; i++)
    box(
      charcoal,
      0,
      0.331,
      0.439 + i * 0.01,
      0.028 + 0.009 * sin(i * 6.8),
      0.002,
      0.003,
    );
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
  rod(alloy, V(-0.061, 0.23, 0.135), V(0.078, 0.23, 0.135), 0.024);
  rod(black, V(0.055, 0.23, 0.135), V(0.105, 0.23, 0.135), 0.032);
  box(rubber, 0, 0.22, 0.092, 0.083, 0.066, 0.048);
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
  // Blend the mouthpiece end of the primary hose into the head bone so
  // the loop stays attached during the transition to an upright stance.
  for (let j = primaryStart; j < pos.length / 3; j++) {
    const blend = smoothstep(primaryUV.getX(j - primaryStart), 0.41, 0.84);
    joints[4 * j + 1] = bones.indexOf(head);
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
      black,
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
    oval(black, elbow.x, elbow.y, elbow.z, 0.051, 0.052, 0.052, 14);
    const forearm = bone(arm, ...elbow);
    joint = forearm;
    offset = elbow;
    suit(
      black,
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
      box(0x6dfbd5, band.x, band.y + 0.058, band.z, 0.048, 0.006, 0.046);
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
    // Solve the entry pose once in shoulder space. The right glove reaches
    // the mask and demand valve, the left secures the waist strap.
    const target = s > 0 ? V(-0.092, -0.181, -0.131) : V(0.103, -0.161, 0.326);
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
    const palmPose = align(
      V(-0.011 * s, 0, -0.1),
      s > 0 ? V(-0.064, 0.012, -0.109) : V(0.083, 0.014, 0.091),
    );
    const elbowPose = shoulderPose.clone().invert().multiply(wristPose);
    const handPose = wristPose.clone().invert().multiply(palmPose);
    function braceHands(strength, standing = 0) {
      arm.quaternion.slerp(shoulderPose, strength);
      forearm.rotation.set(-0.58 * standing, 0, 0);
      forearm.quaternion.slerp(elbowPose, strength);
      hand.quaternion.identity().slerp(handPose, strength);
    }
    const thigh = bone(spine, 0.092 * s, 0, 0.763);
    const shin = bone(thigh, 0, 0, 0.42);
    joint = thigh;
    // One continuous skin from hip to ankle. The thigh fills out on the
    // front and outside. The calf bulges behind the shin and tapers inward.
    const start = pos.length / 3;
    suit(
      black,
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
      if (z > 0.334 && z < 0.489 && y < -0.014) guard.toArray(colors, 3 * i);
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
    const ankle = bone(shin, 0, 0, 0.395);
    const blade = bone(ankle, 0, 0, 0.184);
    blades.set(ankle, bones.indexOf(blade));
    joint = ankle;
    oval(rubber, 0, 0.007, 0.032, 0.054, 0.062, 0.119);
    oval(black, 0, -0.019, 0.122, 0.063, 0.054, 0.123);
    for (const edge of sides) {
      box(rubber, edge * 0.058, 0.004, 0.088, 0.018, 0.041, 0.053);
      box(piping, edge * 0.068, 0.004, 0.087, 0.005, 0.023, 0.034);
      box(webbing, edge * 0.072, 0.005, 0.087, 0.006, 0.019, 0.022);
    }
    hose(
      charcoal,
      0.014,
      [-0.062, -0.01, 0.128],
      [-0.057, 0.026, 0.008],
      [0, 0.04, -0.018],
      [0.057, 0.026, 0.008],
      [0.062, -0.01, 0.128],
    );
    suit(new T.Color(accent).multiplyScalar(0.68), [
      [0.077, 0.057, 0.016],
      [0.198, 0.083, 0.015, -0.009],
      [0.42, 0.108, 0.011, -0.025],
      [0.575, 0.115, 0.006, -0.036],
      [0.591, 0.109, 0.002, -0.036],
    ]);
    for (const edge of sides) {
      hose(
        black,
        0.014,
        [edge * 0.051, 0, 0.09],
        [edge * 0.083, -0.008, 0.2],
        [edge * 0.104, -0.025, 0.418],
        [edge * 0.113, -0.036, 0.58],
      );
      hose(
        rubber,
        0.008,
        [edge * 0.045, 0.011, 0.187],
        [edge * 0.035, -0.009, 0.353],
        [edge * 0.036, -0.031, 0.551],
      );
    }
    hose(
      webbing,
      0.007,
      [0, 0.005, 0.188],
      [0, -0.008, 0.314],
      [0, -0.024, 0.491],
      [0, -0.03, 0.566],
    );
    return { arm, forearm, hand, braceHands, thigh, shin, ankle, blade };
  });

  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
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
  weatherEquipment(mesh.material, "diver");
  mesh.name = name;
  mesh.add(spine);
  mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere = new T.Sphere(V(0, 0, 1), 1.8);
  geometry.addEventListener("dispose", () => mesh.skeleton.dispose());
  scene.add(mesh);
  return { mesh, limbs, spine, head, phase: 0, adjustment: 0 };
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
        );
    }
  };
}

export function createDivers(scene, site, floor, collide) {
  const player = diverRig(scene, 0x28d8cf, "Player");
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
    lean = 0,
  ) => {
    const { mesh, limbs, spine, head } = rigs[slot];
    mesh.position.copy(position);
    mesh.visible = visible;
    if (!visible) return;
    mesh.rotation.set(PI * 0.5 * (1 - trim), -yaw, 0, "YXZ");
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
    limbs.forEach(({ arm, braceHands, thigh, shin, ankle, blade }, i) => {
      const sign = sides[i],
        swing = effort * sign * sin(phase);
      // Two-link inverse kinematics: stance travels aft at walking speed,
      // recovery lifts the heel while the fin stays almost flat.
      const cycle = (((phase / (2 * PI) + (i ? 0.5 : 0)) % 1) + 1) % 1;
      const swingTime = clamp((cycle - 0.56) / 0.44, 0, 1);
      const reach =
        effort *
        (cycle < 0.56
          ? 0.24 - (0.48 * cycle) / 0.56
          : -0.24 + 0.48 * smoothstep(swingTime, 0, 1));
      const lift = effort * 0.104 * sin(PI * swingTime);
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
    });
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
  function animate(rig, t, dt, yaw, pitch, speed, motion) {
    const { mesh, limbs, spine, head } = rig;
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
    const { side, turn, phase, forward } = motion;
    spine.rotation.set(
      0,
      -0.055 * turn,
      0.029 * sin(phase) - 0.17 * turn - 0.12 * side,
    );
    head.rotation.set(
      motion.tilt,
      -motion.look,
      -0.4 * spine.rotation.z,
      "YXZ",
    );
    limbs.forEach(
      ({ arm, forearm, hand, braceHands, thigh, shin, ankle, blade }, i) => {
        const sign = sides[i],
          k = finStroke(motion, sign);
        arm.rotation.set(
          0.18 + 0.05 * sin(t * 1.3 + i) + 0.15 * side * sign * cos(phase),
          -0.12 * turn,
          sign * (0.09 + 0.06 * cos(t * 1.6 + i) - 0.08 * forward) +
            0.16 * side +
            0.07 * turn,
        );
        braceHands(0);
        const relaxed = 1 - Math.min(1, Math.abs(side) + Math.abs(turn));
        forearm.rotation.y = sign * 0.32 * relaxed;
        hand.rotation.x = -0.11 * relaxed;
        if (
          rig === (scene.userData.viewDiver ?? player) &&
          scene.userData.pulse?.stroke
        ) {
          const reach = scene.userData.pulse.stroke;
          arm.rotation.x -= 0.84 * reach;
          arm.rotation.y -= 0.72 * sign * reach;
        }
        thigh.rotation.set(k.hip, k.spread, 0, "YXZ");
        shin.rotation.set(k.knee, 0, 0);
        ankle.rotation.set(k.ankle, k.toe, k.roll, "YXZ");
        blade.rotation.set(k.flex, k.sweep, 0);
      },
    );
    // Probe the rigid pack, knees and moving blades, then adjust trim near
    // the sand, the surface, or an overhang while keeping the head fixed.
    function clear(y, p) {
      mesh.rotation.set(p, -y, 0, "YXZ");
      mesh.updateMatrixWorld(true);
      for (const d of [0.39, 0.79]) {
        probe.set(0, 0, d).applyMatrix4(spine.matrixWorld);
        if (obstructed(probe)) return false;
      }
      for (const { ankle, shin } of limbs) {
        probe.setFromMatrixPosition(shin.matrixWorld);
        if (obstructed(probe)) return false;
        for (const d of [0, 0.3, 0.6]) {
          if (d === 0.6)
            probe.set(0, 0, 0.416).applyMatrix4(ankle.children[0].matrixWorld);
          else probe.set(0, 0, d).applyMatrix4(ankle.matrixWorld);
          if (obstructed(probe)) return false;
        }
      }
      return true;
    }
    // Trim around obstructions smoothly. No 180 degree flip at a wall.
    let trim = 0;
    if (mesh.position.y < -0.32 && !clear(yaw, pitch)) {
      for (const delta of [-0.19, 0.19, -0.38, 0.38, -0.61, 0.61]) {
        if (clear(yaw, pitch + delta)) {
          trim = delta;
          break;
        }
      }
    }
    rig.adjustment = T.MathUtils.lerp(
      rig.adjustment,
      trim,
      1 - Math.exp(-dt * 7),
    );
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
  return function update(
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
          );
        } else {
          rig.mesh.visible = visible;
          rig.mesh.position.copy(pos);
          if (!visible) continue;
          if (self) animate(rig, time, dt, heading, pitch, speed, motion);
          else if (pilot)
            animate(
              rig,
              time,
              dt,
              pilot.heading,
              pilot.pitch,
              pilot.speed,
              pilot.stroke,
            );
        }
      }
      bubbles(time, current, camera);
      return;
    }
    player.mesh.visible = thirdPerson;
    player.mesh.position.copy(diverPosition);
    if (thirdPerson) animate(player, time, dt, heading, pitch, speed, motion);
    buddies?.(time, dt, diverPosition, heading, current, animate);
    bubbles(time, current, camera);
  };
}
