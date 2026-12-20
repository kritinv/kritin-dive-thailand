import * as T from "three";
import { weatherEquipment } from "../environment/materials.js";

const { PI, sin, cos } = Math;
const { clamp, damp } = T.MathUtils;
const black = 0x15212b,
  graphite = 0x31404c,
  rubber = 0x25313d,
  alloy = 0x94acb6,
  cyan = 0x21dfd2,
  dark = 0x08121b;
const vector = (x, y, z) => new T.Vector3(x, y, z);

// Working dimensions in mm. One opaque indexed draw for each independently
// moving part. Share the tank's wet rubber, brushed metal and neoprene finishes.
function batch(material) {
  const positions = [],
    normals = [],
    colors = [],
    finishes = [],
    indices = [];
  const tint = new T.Color();
  function part(g, paint, finish = 1) {
    const start = finishes.length;
    const { position: p, normal: n } = g.attributes;
    tint.setHex(paint);
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i) * 0.001, p.getY(i) * 0.001, p.getZ(i) * 0.001);
      normals.push(n.getX(i), n.getY(i), n.getZ(i));
      colors.push(tint.r, tint.g, tint.b);
      finishes.push(finish);
    }
    for (const index of g.index.array) indices.push(index + start);
    g.dispose();
    return start;
  }
  function shell(color, profile, finish = 1, n = 48) {
    const rings = profile.map(([z, r]) => new T.Vector2(r, z));
    part(new T.LatheGeometry(rings, n).rotateX(PI / 2), color, finish);
  }
  function box(color, x, y, z, w, h, d, finish = 1, angle = 0) {
    return part(
      new T.BoxGeometry(w, h, d).rotateZ(angle).translate(x, y, z),
      color,
      finish,
    );
  }
  const up = vector(0, 1, 0);
  function bar(color, start, end, r, finish = 1, sides = 10) {
    const axis = end.clone().sub(start),
      center = start.clone().lerp(end, 0.5);
    const q = new T.Quaternion().setFromUnitVectors(
      up,
      axis.clone().normalize(),
    );
    part(
      new T.CylinderGeometry(r, r, axis.length(), sides)
        .applyQuaternion(q)
        .translate(...center),
      color,
      finish,
    );
  }
  function curve(color, points, r, finish = 1, steps = 14) {
    part(
      new T.TubeGeometry(new T.CatmullRomCurve3(points), steps, r, 8),
      color,
      finish,
    );
  }
  function build(name) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setAttribute("finish", new T.Uint8BufferAttribute(finishes, 1));
    g.setIndex(indices);
    const mesh = new T.Mesh(g, material);
    mesh.name = name;
    return mesh;
  }
  return { part, shell, box, bar, curve, build };
}

function housing(material) {
  const { part, shell, box, bar, curve, build } = batch(material);
  // Nose, pressure tube, two compression collars and sealed motor bell.
  shell(black, [
    [-488, 0],
    [-486, 22],
    [-477, 44],
    [-460, 63],
    [-436, 76],
    [-411, 80],
    [-184, 80],
    [-159, 74],
    [-137, 60],
    [-112, 44],
    [-86, 39],
    [-36, 36],
    [-35, 0],
  ]);
  for (const z of [-406, -197]) {
    shell(graphite, [
      [z - 14, 79],
      [z - 10, 85],
      [z + 9, 85],
      [z + 13, 79],
    ]);
    shell(cyan, [
      [z - 5, 85.4],
      [z + 4, 85.4],
    ]);
    for (const s of [-1, 1]) {
      box(rubber, s * 81, 0, z, 12, 32, 37);
      bar(alloy, vector(s * 87, 0, z - 14), vector(s * 87, 0, z + 14), 3, 2);
    }
  }
  shell(graphite, [
    [-92, 38],
    [-86, 43],
    [-74, 43],
    [-69, 38],
    [-36, 38],
    [-34, 0],
  ]);
  shell(
    alloy,
    [
      [-63, 38.4],
      [-57, 38.4],
    ],
    2,
  );
  // A flared intake lip turns back into the bore. The rear spokes sit
  // beyond the blades so the rotor never intersects its protective cage.
  shell(graphite, [
    [-105, 139],
    [-100, 144],
    [-89, 145],
    [-53, 141],
    [29, 141],
    [35, 139],
    [37, 132],
    [36, 127],
    [30, 125],
    [-60, 126],
    [-93, 130],
    [-104, 135],
    [-105, 139],
  ]);
  shell(cyan, [
    [-87, 145],
    [-73, 144],
    [-69, 142],
  ]);
  shell(black, [
    [16, 141],
    [20, 144],
    [34, 143],
    [39, 138],
    [39, 132],
    [37, 130],
  ]);
  shell(cyan, [
    [38, 138],
    [39.4, 137],
    [39.4, 133],
    [38, 132],
  ]);
  shell(
    black,
    [
      [38, 0],
      [38, 30],
      [43, 34],
      [54, 33],
      [60, 25],
      [61, 0],
    ],
    1,
    28,
  );
  shell(
    alloy,
    [
      [60, 24],
      [62, 23],
      [62, 19],
      [60, 18],
    ],
    2,
    28,
  );
  shell(
    cyan,
    [
      [61, 17],
      [63, 13],
      [63, 0],
    ],
    1,
    24,
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + PI / 8;
    const spoke = (r, turn, z) =>
      vector(r * cos(a + turn), r * sin(a + turn), z);
    bar(black, spoke(31, 0, 46), spoke(137, 0.24, 35), 4);
    const screw = spoke(135, 0.24, 39);
    bar(alloy, screw, screw.clone().add(vector(0, 0, 3)), 3, 2, 6);
    if (i % 2 === 0) bar(black, spoke(31, 0, -74), spoke(133, 0.34, -77), 8);
  }
  part(new T.TorusGeometry(83, 2.3, 6, 48).translate(0, 0, 40), black);
  // Rubber throttles with thumb releases, steel end plugs and coiled feeds.
  for (const side of [-1, 1]) {
    const v = (x, y, z) => vector(x * side, y, z);
    bar(graphite, v(113, 53, 0), v(277, 53, 0), 14, 2, 16);
    bar(rubber, v(162, 53, 0), v(278, 53, 0), 18, 1, 20);
    for (const x of [169, 267, 275]) {
      bar(black, v(x - 3, 53, 0), v(x + 3, 53, 0), 21, 1, 18);
    }
    bar(cyan, v(278, 53, 0), v(284, 53, 0), 19, 1, 18);
    bar(alloy, v(284, 53, 0), v(286, 53, 0), 12, 2, 12);
    curve(
      black,
      [
        v(126, 36, -86),
        v(188, 34, -110),
        v(260, 42, -91),
        v(284, 53, -51),
        v(281, 53, -4),
      ],
      8,
    );
    curve(
      graphite,
      [v(152, 49, -10), v(168, 40, -53), v(153, 17, -96), v(61, 3, -188)],
      4,
    );
    box(black, side * 150, 53, 0, 36, 42, 44);
    box(graphite, side * 150, 74, 0, 28, 8, 34);
    box(side > 0 ? 0xff932d : cyan, side * 150, 81, 2, 19, 7, 20);
  }
  // Raised lettering and segmented motor load readout on the upper shroud.
  box(black, 0, 132, 18, 116, 35, 58);
  box(graphite, 0, 131, 47, 110, 31, 5);
  box(dark, 0, 131, 50, 104, 28, 3);
  const paths = [
    [
      [0, 0, 0, 1],
      [0, 0.44, 1, 1],
      [0.36, 0.64, 1, 0],
    ],
    [
      [0, 0, 0, 1],
      [0, 1, 0.88, 1],
      [0.88, 1, 0.88, 0.5],
      [0.88, 0.5, 0, 0.5],
      [0.4, 0.5, 1, 0],
    ],
    [[0.5, 0, 0.5, 1]],
    [
      [0, 1, 1, 1],
      [0.5, 1, 0.5, 0],
    ],
    [[0.5, 0, 0.5, 1]],
    [
      [0, 0, 0, 1],
      [0, 1, 1, 0],
      [1, 0, 1, 1],
    ],
  ];
  paths.forEach((lines, i) => {
    for (const [x, y, u, v] of lines) {
      const dx = 9 * (u - x),
        dy = 12 * (v - y);
      box(
        0xe8fffa,
        (i - 2.5) * 14 + 4.5 * (x + u - 1),
        130 + 6 * (y + v),
        52,
        Math.hypot(dx, dy) + 1.4,
        2.2,
        1.2,
        1,
        Math.atan2(dy, dx),
      );
    }
  });
  const lights = [];
  for (let i = 0; i < 7; i++)
    lights.push(box(dark, 11 * (i - 3), 122, 52, 8, 3, 1.3));
  for (const s of [-1, 1]) {
    for (const y of [122, 140])
      bar(alloy, vector(47 * s, y, 51), vector(47 * s, y, 53), 2.2, 2, 6);
    for (let i = 0; i < 5; i++)
      box(rubber, 70 * s, 120, 17 * i - 50, 8, 14, 7, 1, -s * 0.52);
  }
  const mesh = build("Kritin DPV · pressure housing and duct");
  const color = mesh.geometry.attributes.color;
  const on = new T.Color(0x59ffe3).multiplyScalar(2.8),
    off = new T.Color(0x244346);
  let previous = -1;
  function gauge(throttle) {
    const count = Math.round(throttle * lights.length);
    if (count === previous) return;
    previous = count;
    lights.forEach((start, i) => {
      const c = i < count ? on : off;
      for (let k = 0; k < 24; k++) color.setXYZ(start + k, c.r, c.g, c.b);
    });
    color.clearUpdateRanges();
    color.addUpdateRange(3 * lights[0], 3 * 24 * lights.length);
    color.needsUpdate = true;
  }
  return { mesh, gauge };
}

// Swept, cambered sections lose pitch towards the faster moving tip.
function propeller(material) {
  const { shell, part, build } = batch(material);
  shell(
    black,
    [
      [-34, 0],
      [-34, 33],
      [-27, 36],
      [10, 36],
      [21, 27],
      [22, 0],
    ],
    1,
    24,
  );
  for (let blade = 0; blade < 3; blade++) {
    const points = [],
      faces = [];
    for (let j = 0; j <= 12; j++) {
      const t = j / 12,
        radius = 28 + 88 * t;
      const chord = 14 + 18 * sin(t * 2.55) - 19 * t ** 9,
        twist = 0.86 - 0.54 * t;
      for (let k = 0; k < 10; k++) {
        const angle = (k * PI) / 5,
          w = chord * cos(angle);
        const camber = sin(angle) * (4 - 2 * t) + 3 * sin(angle) ** 2;
        points.push(
          radius,
          w * cos(twist) - camber * sin(twist) + 35 * t * t,
          -8 + w * sin(twist) + camber * cos(twist),
        );
        if (j) {
          const a = j * 10 + k,
            b = j * 10 + ((k + 1) % 10);
          faces.push(a - 10, b - 10, a, b - 10, b, a);
        }
      }
    }
    for (let i = 1; i < 9; i++) faces.push(120, 120 + i, 121 + i);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    part(g.rotateZ((blade * 2 * PI) / 3), 0x67919f, 2);
  }
  return build("Swept three-blade impeller");
}

// Only the view through the mask needs hand meshes. In chase view the
// avatar reaches for exactly these grips using its normal arm skeleton.
function ridingGloves(material) {
  const { part, bar, curve, build } = batch(material);
  for (const side of [-1, 1]) {
    const v = (x, y, z) => vector(x * side, 53 + y, z);
    const pad = (color, x, y, z, w, h, d, angle = 0) => {
      part(
        new T.SphereGeometry(1, 14, 9)
          .scale(w, h, d)
          .rotateX(angle)
          .translate(...v(x, y, z)),
        color,
        0,
      );
    };
    const axis = vector(0.32 * side, -0.24, 1).normalize();
    const q = new T.Quaternion().setFromUnitVectors(vector(0, 1, 0), axis);
    const cuff = (color, start, end, r1, r2, finish = 1) => {
      const mid = v(228, 16, 62).addScaledVector(axis, (start + end) / 2);
      part(
        new T.CylinderGeometry(r2, r1, end - start, 18)
          .applyQuaternion(q)
          .translate(...mid),
        color,
        finish,
      );
    };
    cuff(black, 0, 238, 31, 60, 0);
    cuff(graphite, 31, 72, 40, 43);
    cuff(dark, 36, 65, 41, 44);
    cuff(cyan, 38, 44, 42, 43);
    pad(black, 222, 24, 29, 46, 25, 56, 0.22);
    pad(graphite, 222, 39, 22, 41, 11, 32, 0.18);
    for (let i = 0; i < 4; i++) {
      const x = 191 + 20 * i;
      const curl = i === 3 ? 21 : 26;
      curve(
        rubber,
        [
          v(x, 31, 17),
          v(x, 30, -10),
          v(x, 17, -curl),
          v(x, -8, -curl),
          v(x, -24, -8),
          v(x, -21, 8),
        ],
        10.8,
        0,
        12,
      );
      pad(black, x, 35, -2, 9, 8, 18, -0.23);
      bar(graphite, v(x - 7, 42, -2), v(x + 7, 42, -2), 1.4, 1, 6);
    }
    curve(
      rubber,
      [
        v(201, 18, 48),
        v(183, 11, 35),
        v(177, 8, 18),
        v(170, 19, 8),
        v(163, 26, 4),
      ],
      13,
      0,
      12,
    );
    pad(black, 179, 14, 31, 12, 11, 18, -0.26);
    for (const x of [206, 218, 230, 242])
      pad(rubber, x, 49, 24, 3.5, 2, 12, 0.18);
  }
  return build("Scooter gloves");
}

export function createScooter(scene) {
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 32,
    specular: 0x273841,
  });
  material.userData.excludeBeam = true;
  weatherEquipment(material, "diver");
  const body = new T.Group();
  body.name = "Kritin DPV";
  body.visible = false;
  const { mesh, gauge } = housing(material),
    rotor = propeller(material),
    gloves = ridingGloves(material);
  body.add(mesh, rotor, gloves);
  scene.add(body);
  const offset = new T.Vector3(),
    rotation = new T.Euler(0, 0, 0, "YXZ");
  let load = 0,
    time = 0;
  function update(
    camera,
    diver,
    heading,
    pitch,
    thirdPerson,
    stroke,
    dt,
    visible = true,
  ) {
    const deploy = clamp(stroke.scooter ?? 0, 0, 1);
    body.visible = visible && deploy > 0.015;
    if (!body.visible) {
      load = 0;
      return;
    }
    gloves.visible = !thirdPerson;
    time += dt;
    const throttle = stroke.throttle ?? 0.8 + 0.2 * (stroke.glide ?? 0);
    load = damp(load, deploy * clamp(throttle, 0, 1), 8, dt);
    // Retain angular inertia as the trigger is released. Limit the visual
    // rate to keep three distinct blades legible at battery frame rates.
    rotor.rotation.z = (rotor.rotation.z + load * 17 * dt) % (2 * PI);
    gauge(load);
    const lowered = 1 - deploy;
    if (thirdPerson) {
      const spine = scene.userData.viewDiver?.spine ?? scene.userData.player;
      if (spine)
        spine.matrixWorld.decompose(body.position, body.quaternion, body.scale);
      else {
        body.position.copy(diver);
        body.rotation.set(pitch, -heading, 0, "YXZ");
        body.scale.setScalar(1);
      }
      offset
        .set(0, -0.303 - 0.22 * lowered, -0.31 + 0.48 * lowered)
        .multiply(body.scale);
      body.position.add(offset.applyQuaternion(body.quaternion));
      body.rotateX(-0.76 * lowered);
    } else {
      // Project a fixed hand span into the lower mask. Respect narrow
      // viewports and the flat port crop rather than clipping off one grip.
      const lens = camera.projectionMatrix.elements;
      const distance = Math.max(0.54, 0.25 * lens[5]);
      const scale = Math.min(1, distance / (0.35 * lens[0]));
      const frame = distance / lens[5];
      const sway = 0.013 * (stroke.look ?? 0),
        bank = stroke.bank ?? 0;
      const breath = 0.004 * (stroke.breath ?? 0) + 0.002 * sin(time * 2.7);
      body.scale.setScalar(scale);
      body.position
        .set(
          -sway,
          frame * (-0.89 - 1.25 * lowered) + breath,
          -distance + 0.08 * lowered,
        )
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      rotation.set(
        -0.19 * lowered + 0.006 * sin(time * 1.6),
        sway * 5,
        -0.06 * bank + 0.008 * cos(time * 1.8),
      );
      body.quaternion.setFromEuler(rotation).premultiply(camera.quaternion);
    }
  }
  return { body, rotor, update };
}
