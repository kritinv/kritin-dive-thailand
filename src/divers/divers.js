import { weatherEquipment } from "../environment/materials.js";
import * as T from "three";
import { createSwimmer, finStroke } from "../controls/swimming.js";
import { createBubbles } from "./breathing.js";

const V = (x, y, z) => new T.Vector3(x, y, z);
const { sin, cos, PI } = Math;
const { clamp, smoothstep } = T.MathUtils;
const sides = [-1, 1];
const black = 0x111823,
  rubber = 0x263140,
  charcoal = 0x364555,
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
  function add(geometry, paint) {
    const start = pos.length / 3;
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
  function hose(color, r, ...points) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    add(new T.TubeGeometry(curve, points.length * 3, r, 6), color);
  }
  // Elliptical sections shape the torso, neoprene and flexible fin blades.
  function suit(color, sections) {
    const n = 12,
      pts = [],
      tris = [];
    for (const [j, [z, rx, ry, y = 0]] of sections.entries()) {
      for (let i = 0; i < n; i++) {
        const a = (2 * PI * i) / n;
        pts.push(cos(a) * rx, y + sin(a) * ry, z);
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
    add(g, color);
  }

  const head = bone(spine);
  joint = head;
  // Hood, glass mask, silicone skirt, mouthpiece and purge button.
  oval(black, 0, 0, 0.003, 0.103, 0.123, 0.126, 16);
  oval(0xba8861, 0, -0.017, -0.065, 0.089, 0.095, 0.062);
  box(black, 0, 0.006, -0.102, 0.185, 0.089, 0.064);
  for (const s of sides) {
    oval(rubber, s * 0.047, 0.007, -0.127, 0.052, 0.049, 0.025);
    oval(0x237991, s * 0.047, 0.01, -0.139, 0.043, 0.037, 0.017);
    oval(0x8fdfeb, s * 0.055, 0.026, -0.154, 0.026, 0.005, 0.002);
    hose(
      rubber,
      0.011,
      [s * 0.081, 0.008, -0.11],
      [s * 0.103, 0.009, -0.014],
      [s * 0.085, 0.021, 0.076],
      [0, 0.03, 0.129],
    );
    box(accent, 0.104 * s, 0.009, -0.049, 0.012, 0.032, 0.025);
  }
  rod(black, V(0, -0.064, -0.118), V(0, -0.064, -0.18), 0.045, 0.039);
  rod(alloy, V(0, -0.064, -0.179), V(0, -0.064, -0.188), 0.034);
  rod(charcoal, V(0, -0.064, -0.187), V(0, -0.064, -0.192), 0.026);
  box(rubber, 0, -0.088, -0.144, 0.123, 0.024, 0.025);
  joint = spine;
  // Torso, jacket, weight belt, shoulder straps and side pockets.
  suit(black, [
    [0.06, 0.08, 0.068],
    [0.15, 0.12, 0.085],
    [0.218, 0.209, 0.116],
    [0.36, 0.191, 0.132],
    [0.56, 0.144, 0.106],
    [0.73, 0.172, 0.114],
    [0.82, 0.162, 0.103],
    [0.895, 0.083, 0.048],
  ]);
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
  box(alloy, 0, -0.127, 0.663, 0.093, 0.018, 0.065);
  for (const s of sides)
    box(charcoal, 0.163 * s, -0.043, 0.677, 0.07, 0.091, 0.068);
  // Single aluminium cylinder, tank bands, boot, valve and stage-one block.
  function cylinder(color, a, b, r, s = r) {
    rod(color, V(0, 0.231, a), V(0, 0.231, b), r, s, 20);
  }
  const cylinderPaint = accent === gold ? 0xfac736 : alloy;
  cylinder(cylinderPaint, 0.23, 0.778, 0.097);
  oval(cylinderPaint, 0, 0.231, 0.232, 0.097, 0.097, 0.077, 16);
  cylinder(black, 0.741, 0.802, 0.102, 0.098);
  cylinder(charcoal, 0.797, 0.805, 0.087);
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
    box(charcoal, 0.095, 0.25, z + 0.026, 0.026, 0.079, 0.057);
    box(alloy, 0.107, 0.255, z + 0.026, 0.012, 0.063, 0.032);
  }
  cylinder(accent, 0.238, 0.269, 0.099);
  cylinder(alloy, 0.108, 0.187, 0.028);
  rod(alloy, V(-0.061, 0.23, 0.135), V(0.078, 0.23, 0.135), 0.024);
  rod(black, V(0.055, 0.23, 0.135), V(0.105, 0.23, 0.135), 0.032);
  box(rubber, 0, 0.22, 0.092, 0.083, 0.066, 0.048);
  const primaryStart = pos.length / 3;
  hose(
    black,
    0.012,
    [0.03, 0.23, 0.103],
    [0.254, 0.152, 0.122],
    [0.318, -0.042, 0.061],
    [0.26, -0.131, -0.166],
    [0.046, -0.062, -0.148],
  );
  // Blend the mouthpiece end of the primary hose into the head bone so
  // the loop stays attached during the transition to an upright stance.
  for (let j = primaryStart; j < pos.length / 3; j++) {
    const blend = smoothstep(-pos[j * 3 + 2], -0.048, 0.14);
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
  hose(
    black,
    0.021,
    [-0.043, 0.23, 0.118],
    [-0.202, 0.197, 0.232],
    [-0.243, 0.105, 0.156],
    [-0.23, -0.068, 0.126],
    [-0.179, -0.161, 0.275],
  );
  box(rubber, -0.18, -0.165, 0.282, 0.052, 0.06, 0.093);
  box(accent, -0.178, -0.197, 0.276, 0.033, 0.015, 0.033);

  const limbs = sides.map((s) => {
    const arm = bone(spine, s * 0.198, 0, 0.236);
    joint = arm;
    const elbow = V(0.129 * s, -0.244, 0.082),
      wrist = V(0.011 * s, -0.307, -0.144);
    oval(black, 0, 0, 0, 0.079, 0.087, 0.094);
    rod(black, V(), elbow, 0.077, 0.052);
    rod(
      charcoal,
      elbow.clone().multiplyScalar(0.27),
      elbow.clone().multiplyScalar(0.44),
      0.074,
      0.069,
    );
    rod(
      accent,
      elbow.clone().multiplyScalar(0.44),
      elbow.clone().multiplyScalar(0.5),
      0.07,
      0.069,
    );
    oval(black, elbow.x, elbow.y, elbow.z, 0.056, 0.057, 0.056);
    rod(black, elbow, wrist, 0.057, 0.037);
    const band = elbow.clone().lerp(wrist, 0.77);
    rod(rubber, band, band.clone().lerp(wrist, 0.77), 0.047);
    if (s === -1) {
      box(rubber, band.x, band.y + 0.044, band.z, 0.068, 0.025, 0.065);
      box(0x6dfbd5, band.x, band.y + 0.058, band.z, 0.048, 0.006, 0.046);
    }
    oval(black, 0.002 * s, -0.307, -0.182, 0.047, 0.028, 0.067);
    for (let i = 0; i < 4; i++) {
      const dx = (i - 1.5) * 0.02;
      rod(
        rubber,
        V(dx, -0.305, -0.203),
        V(dx - s * 0.021, -0.316, -0.27 + 0.01 * Math.abs(i - 1.4)),
        0.013,
        0.009,
      );
    }
    rod(
      rubber,
      V(-0.024 * s, -0.31, -0.175),
      V(-0.064 * s, -0.326, -0.233),
      0.019,
      0.012,
    );
    const thigh = bone(spine, 0.092 * s, 0, 0.763);
    joint = thigh;
    suit(black, [
      [0, 0.081, 0.108],
      [0.092, 0.094, 0.103],
      [0.21, 0.088, 0.092],
      [0.381, 0.062, 0.071],
      [0.431, 0.058, 0.062],
    ]);
    hose(
      charcoal,
      0.014,
      [s * 0.079, 0.033, 0.076],
      [s * 0.074, 0.044, 0.199],
      [s * 0.046, 0.044, 0.365],
    );
    oval(rubber, 0, 0, 0.42, 0.063, 0.066, 0.069);
    const shin = bone(thigh, 0, 0, 0.42);
    joint = shin;
    suit(black, [
      [0, 0.06, 0.06],
      [0.08, 0.065, 0.067],
      [0.156, 0.066, 0.072],
      [0.275, 0.048, 0.052],
      [0.4, 0.036, 0.043],
    ]);
    suit(accent, [
      [0.235, 0.055, 0.061],
      [0.254, 0.053, 0.058],
    ]);
    const ankle = bone(shin, 0, 0, 0.395);
    const blade = bone(ankle, 0, 0, 0.184);
    blades.set(ankle, bones.indexOf(blade));
    joint = ankle;
    oval(rubber, 0, 0.007, 0.032, 0.054, 0.062, 0.119);
    oval(black, 0, -0.019, 0.122, 0.063, 0.054, 0.123);
    hose(
      charcoal,
      0.014,
      [-0.062, -0.01, 0.128],
      [-0.057, 0.026, 0.008],
      [0, 0.04, -0.018],
      [0.057, 0.026, 0.008],
      [0.062, -0.01, 0.128],
    );
    suit(accent, [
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
    return { arm, thigh, shin, ankle, blade };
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
    mesh.position.y -=
      effort * 0.024 * (0.5 + 0.5 * cos(2 * phase)) * (1 - trim);
    head.rotation.set(
      -PI * 0.5 * (1 - trim) + 0.019 * shift,
      -lean * 4,
      -0.045 * effort * cos(phase),
    );
    limbs.forEach(({ arm, thigh, shin, ankle, blade }, i) => {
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
      const length = Math.min(0.814, Math.hypot(reach, 0.775 - lift));
      const bend = Math.acos(
        clamp(
          (length ** 2 - 0.42 ** 2 - 0.395 ** 2) / (2 * 0.42 * 0.395),
          -1,
          1,
        ),
      );
      const hip =
        Math.atan2(reach, 0.775 - lift) +
        Math.atan2(0.395 * sin(bend), 0.42 + 0.395 * cos(bend)) +
        0.03;
      const knee = -(1 - trim) * (bend + 0.095 * split) - 0.44 * trim;
      arm.rotation.set(
        (-1.42 - 0.22 * swing) * (1 - brace) * (1 - trim) +
          (i ? 0.04 : -0.98) * brace,
        0,
        sign * (-0.15 - 0.51 * brace),
      );
      thigh.rotation.set(
        hip * (1 - trim) + sign * 0.56 * split + 0.12 * trim,
        sign * (0.046 + 0.16 * split),
        0,
        "YXZ",
      );
      shin.rotation.set(knee, 0, 0);
      ankle.rotation.set(
        (PI * 0.5 - hip - knee + 0.046 - sign * 0.29 * split + 0.62 * lift) *
          (1 - trim),
        sign * 0.093,
        0,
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
    limbs.forEach(({ arm, thigh, shin, ankle, blade }, i) => {
      const sign = sides[i],
        k = finStroke(motion, sign);
      arm.rotation.set(
        0.05 * sin(t * 1.3 + i) + 0.15 * side * sign * cos(phase),
        -0.12 * turn,
        sign * (0.09 + 0.06 * cos(t * 1.6 + i) - 0.08 * forward) +
          0.16 * side +
          0.07 * turn,
      );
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
    });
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
