import * as T from "three";
import { weatherEquipment } from "../environment/materials.js";

// Bind the back of the hand toward +Z, fingers upward, with the wrist at
// the origin. Dimensions are in millimetres here and metres in the scene.
function glove(side) {
  const p = [],
    triangles = [],
    colours = [],
    finish = [],
    joints = [],
    weights = [],
    bones = [];
  function bone(parent, x = 0, y = 0, z = 0) {
    const b = new T.Bone();
    b.position.set(x * side, y, z).multiplyScalar(0.001);
    parent?.add(b);
    bones.push(b);
    return b;
  }
  const sleeve = bone(),
    wrist = bone(sleeve);
  function rings(joint, paint, kind, sections, n = 16) {
    const id = bones.indexOf(joint);
    const c = new T.Color(paint);
    for (const [
      row,
      [y, rx, rz, x = 0, z = 0, shade = 1],
    ] of sections.entries()) {
      const base = p.length / 3;
      for (let i = 0; i < n; i++) {
        const angle = (i * Math.PI * 2) / n;
        p.push(
          (side * x + rx * Math.cos(angle)) / 1000,
          y / 1000,
          (z + rz * Math.sin(angle)) / 1000,
        );
        colours.push(c.r * shade, c.g * shade, c.b * shade);
        finish.push(kind);
        joints.push(id, 0, 0, 0);
        weights.push(1, 0, 0, 0);
        if (row) {
          const a = base + i,
            b = base + ((i + 1) % n);
          triangles.push(a - n, a, b, b, b - n, a - n);
        }
      }
    }
  }
  const rubber = 0x252f35,
    cloth = 0x33424c,
    trim = 0x10191f;
  rings(sleeve, 0x1b2b35, 0, [
    [-355, 54, 54],
    [-210, 56, 55],
    [-110, 46, 43],
    [-70, 41, 39],
    [-55, 43, 39],
    [-49, 42, 37],
    [-44, 43, 38],
    [-39, 40, 35],
    [7, 32, 29],
  ]);
  rings(sleeve, trim, 1, [
    [-44, 39, 35],
    [-41, 45, 40],
    [-37, 45, 40],
    [-35, 44, 39],
    [-11, 41, 36],
    [-8, 41, 36],
    [-5, 35, 33],
    [2, 32, 31],
    [4, 0, 0],
  ]);
  rings(sleeve, 0x28bcae, 1, [
    [-36, 45, 40],
    [-32, 45, 40],
  ]);
  rings(
    wrist,
    cloth,
    0,
    [
      [-20, 0, 0],
      [-12, 30, 26],
      [2, 36, 31],
      [17, 39, 28, -2],
      [35, 45, 25, -4],
      [54, 46, 22, -2],
      [70, 47, 20],
      [81, 45, 16],
      [89, 39, 13, -2],
      [94, 32, 9, -4],
      [97, 0, 0],
    ],
    24,
  );
  const digits = [];
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4;
    const x = [-33, -10, 12, 32, -32][i];
    const y = [82, 86, 83, 73, 25][i];
    const z = thumb ? -5 : 0;
    const length = [80, 87, 82, 70, 75][i];
    const radius = [11.6, 11.5, 11, 10, 15.3][i];
    const base = bone(wrist, x, y, z);
    const knuckle = bone(base, 0, length * 0.49);
    const tip = bone(knuckle, 0, length * 0.28);
    digits.push({ base, knuckle, tip });
    // The curved cuffs overlap at the joints through the entire stroke.
    for (const [j, part] of [base, knuckle, tip].entries()) {
      const r = radius * (1 - j * 0.08);
      const a = y + length * [0, 0.49, 0.77][j];
      const b = y + length * [0.49, 0.77, 1][j];
      rings(part, j === 2 ? rubber : cloth, j === 2 ? 1 : 0, [
        [a - r, 0, 0, x, z],
        [a - r * 0.64, r * 0.86, r * 0.89, x, z],
        [a, r, r, x, z],
        [a + 2, r, r, x, z],
        [b - 8, r * 0.91, r * 0.9, x, z],
        [b - 5, r * 0.95, r * 0.89, x, z],
        [b - 2, r * 0.85, r * 0.82, x, z],
        [b + 1, r * 0.61, r * 0.58, x, z],
        [b + 2, 0, 0, x, z],
      ]);
    }
    if (thumb) continue;
    // Raised rubber ribs and individual knuckle pads on the dorsal panel.
    rings(wrist, rubber, 1, [
      [25, 0, 0, x * 0.61, 20],
      [50, 4, 4, x * 0.79, 19],
      [69, 10, 5, x, 18 - Math.abs(x) * 0.12],
      [y, 9, 6, x, 13],
      [y + 6, 0, 0, x, 9],
    ]);
    for (let j = 0; j < 3; j++)
      rings(
        base,
        j === 0 ? 0x56727b : trim,
        1,
        [
          [y + 9 + 5 * j, 7, 1.6, x, radius - 1],
          [y + 11 + 5 * j, 7, 1.6, x, radius - 1],
        ],
        8,
      );
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colours, 3));
  geo.setAttribute("finish", new T.Uint8BufferAttribute(finish, 1));
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(joints, 4));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  geo.setIndex(triangles);
  geo.computeVertexNormals();
  const mat = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 24,
    specular: 0x293439,
  });
  mat.userData.excludeBeam = true;
  weatherEquipment(mat, "diver");
  const mesh = new T.SkinnedMesh(geo, mat);
  mesh.name = side > 0 ? "Right glove" : "Left glove";
  mesh.frustumCulled = false;
  mesh.add(sleeve);
  mesh.bind(new T.Skeleton(bones));
  geo.addEventListener("dispose", () => mesh.skeleton.dispose());
  return { side, mesh, wrist, digits };
}

export function createGloves(scene) {
  const rig = new T.Group();
  rig.name = "First-person water push";
  const hands = [glove(-1), glove(1)];
  for (const { mesh } of hands) rig.add(mesh);
  scene.add(rig);
  const mount = new T.Vector3();
  const { smoothstep } = T.MathUtils;
  return (age, camera) => {
    rig.visible = !!camera && age >= 0 && age < 0.86;
    const pulse = scene.userData.pulse;
    pulse.wrist = null;
    if (!rig.visible) return;
    rig.position.copy(camera.position);
    rig.quaternion.copy(camera.quaternion);
    for (const { side, mesh, wrist, digits } of hands) {
      const t = age - (side < 0 ? 0.017 : 0);
      const open = smoothstep(t, 0, 0.22) * (1 - smoothstep(t, 0.41, 0.83));
      const press =
        smoothstep(t, 0.085, 0.33) * (1 - smoothstep(t, 0.52, 0.85));
      const sweep = smoothstep(t, 0.27, 0.68);
      const depth = 0.32 + 0.22 * press;
      const h = depth / camera.projectionMatrix.elements[5];
      const width = h * camera.aspect;
      mesh.scale.setScalar(Math.min(1, width / 0.185, h / 0.235));
      mesh.position.set(
        side *
          Math.min(width * 0.59, 0.178 - 0.056 * press) *
          (1 + 0.9 * sweep),
        -h * (1.95 - 1.34 * open),
        -depth,
      );
      mesh.rotation.set(
        -0.77 - 0.26 * press,
        0,
        side * (0.41 - 0.19 * sweep),
        "ZXY",
      );
      wrist.rotation.set(
        0.28 + 0.54 * open,
        side * (0.29 - 0.25 * open),
        side * (-0.37 + 0.18 * press - 0.5 * sweep),
        "XZY",
      );
      for (let i = 0; i < digits.length; i++) {
        const { base, knuckle, tip } = digits[i];
        const curl = 0.045 + (1 - open) * (0.54 + i * 0.096);
        const spread =
          i === 4 ? 0.51 + 0.27 * open : (1.38 - i) * (0.036 + 0.073 * open);
        base.rotation.set(-curl * 0.53, 0, side * spread, "ZXY");
        knuckle.rotation.x = -curl;
        tip.rotation.x = -curl * 0.59;
      }
      if (side > 0 && open > 0.01) {
        mesh.updateWorldMatrix(true, false);
        pulse.wrist = mount
          .set(0, -0.049, 0.063)
          .applyMatrix4(mesh.matrixWorld);
      }
    }
  };
}
