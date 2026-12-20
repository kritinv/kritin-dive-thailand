import * as THREE from "three";
import { jawSetback } from "./shark-swim.js";
const TAU = Math.PI * 2;
const { cos, sin, min, max } = Math;
// Midpoints of a monotone cubic curve round the profiles without pulling
// thin fins through their own edges. Reuse the original stations for LOD.
function smoothProfile(rings) {
  const slope = (a, b) => (a * b > 0 ? (2 * a * b) / (a + b) : 0);
  const result = [];
  for (let i = 0; i < rings.length - 1; i++) {
    const a = rings[i],
      b = rings[i + 1];
    const middle = a.map((v, j) => {
      const d = (b[j] ?? 0) - v;
      const before = i ? slope(v - (rings[i - 1][j] ?? 0), d) : d;
      const after =
        i + 2 < rings.length
          ? slope(d, (rings[i + 2][j] ?? 0) - (b[j] ?? 0))
          : d;
      return 0.5 * (v + (b[j] ?? 0)) + 0.125 * (before - after);
    });
    result.push(a, middle);
  }
  result.push(rings[rings.length - 1]);
  return result;
}

// Local +X points to the snout. One unit is total length, or disc width for rays.
// A cross section gives station, upper/lower extents and half-width. The same
// loft builds the torso, tapered fins, curled cephalic lobes and whip tail.
function animalGeometry(build, keepFins = false) {
  const vertices = [];
  const indices = [];
  const distant = [];
  const tiny = [];
  const sections = [];
  const jaw = build === whaleShark ? [] : null;
  let part = 0;

  function loft(rings, axis = "x", sides = 10) {
    // Smooth the full-resolution flank and fork even on a dense school.
    // The medium index buffer skips inserted stations to keep its cost.
    const subdivided = keepFins || part < 2;
    if (subdivided) rings = smoothProfile(rings);
    const base = vertices.length / 3;
    const whaleBody = build === whaleShark && part === 0;
    const lip = whaleBody ? rings.findIndex(([x]) => x === 0.5) : -1;
    for (let i = 0; i < rings.length; i++) {
      const [station, high, low, width, offset = 0] = rings[i];
      for (let j = 0; j < sides; j++) {
        const a = (j * TAU) / sides;
        const armored =
          build === boxfishBody &&
          part === 0 &&
          station > -0.24 &&
          station < 0.39;
        const major =
          (high +
            low +
            (high - low) * (armored ? squareEdge(cos(a)) : cos(a))) /
          2;
        const shark = build === leopardShark;
        const ridge =
          shark && axis === "x"
            ? 1 +
              0.063 *
                max(0, cos(a * 12)) ** 7 *
                max(0, 1 - Math.abs(station - 0.026) / 0.347)
            : 1;
        const minor =
          offset + width * (armored ? squareEdge(sin(a)) : sin(a)) * ridge;
        const palate = whaleBody && i > lip;
        sections.push(palate ? -1 : axis === "x" ? 0 : axis === "y" ? 1 : 2);
        if (jaw) {
          jaw.push(whaleBody ? jawTravel(station, cos(a), palate) : 0);
        }
        if (whaleBody) whaleFlank(vertices, station, major, minor, a, palate);
        else if (axis === "x") vertices.push(station, major, minor);
        else if (axis === "y") vertices.push(major, station, -minor);
        else vertices.push(major, minor, station);

        if (!i) continue;
        const here = base + i * sides + j;
        const next = base + i * sides + ((j + 1) % sides);
        indices.push(
          here - sides,
          next - sides,
          here,
          here,
          next - sides,
          next,
        );
      }
    }
    const end = base + (rings.length - 1) * sides;
    for (let j = 1; j < sides - 1; j++) {
      indices.push(base, base + j + 1, base + j, end, end + j, end + j + 1);
    }
    // At distance only the silhouette is visible. Reuse alternate stations
    // of the torso and a thin tail so even large shoals stay inexpensive.
    if (part++ < 2 || (keepFins && axis === "y")) {
      const stride = (part === 1 ? 2 : 1) * (subdivided ? 2 : 1);
      for (let ring = stride; ring < rings.length; ring += stride) {
        for (let j = 0; j < sides; j += 2) {
          const a = base + ring * sides + j;
          const b = base + ring * sides + ((j + 2) % sides);
          const skip = sides * stride;
          distant.push(a - skip, b - skip, a, a, b - skip, b);
        }
      }
      // Twelve triangles suffice for a distant, few-pixel fish with a
      // forked tail. Keep proper depth and lighting even at this scale.
      if (part === 1) {
        const waist = base + Math.floor(rings.length / 2) * sides;
        const side = Math.floor(sides / 4);
        const corners = [
          waist,
          waist + side,
          waist + sides / 2,
          waist + sides - side,
        ];
        for (let j = 0; j < 4; j++) {
          const a = corners[j],
            b = corners[(j + 1) % 4];
          tiny.push(a, base, b, a, b, end);
        }
      } else if (part === 2) {
        const neck = base + Math.floor(rings.length / 2) * sides,
          fork = neck + sides / 2;
        tiny.push(
          base,
          neck,
          fork,
          fork,
          neck,
          base,
          end,
          neck,
          fork,
          fork,
          neck,
          end,
        );
      }
    }
  }

  function paired(rings, sides = 10) {
    loft(rings, "z", sides);
    loft(
      rings.map(([z, ...section]) => [-z, ...section]).reverse(),
      "z",
      sides,
    );
  }

  build(loft, paired);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3),
  );
  geometry.setAttribute(
    "section",
    new THREE.Float32BufferAttribute(sections, 1),
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  if (jaw) bindFeedingPose(geometry, jaw);
  geometry.setIndex([...indices, ...distant, ...tiny]);
  geometry.userData.detail = indices.length;
  geometry.userData.medium = distant.length;
  geometry.setDrawRange(0, indices.length);
  return geometry;
}

// The floor of the throat expands all the way back to the gills.
// At the lips the corners drop with the jaw, rounding the opening into
// an ellipse. Leave the eye sockets clear of the flexible cheek.
function jawTravel(station, height, palate) {
  const along = THREE.MathUtils.clamp((station - 0.235) / 0.255, 0, 1);
  const throat = along * THREE.MathUtils.smoothstep(station, 0.235, 0.323);
  const hinge = THREE.MathUtils.lerp(
    throat,
    THREE.MathUtils.smoothstep(station, 0.372, 0.49),
    THREE.MathUtils.smoothstep(height, -0.1, 0.1),
  );
  const corner = palate ? 1 : THREE.MathUtils.smoothstep(station, 0.464, 0.492);
  const arc = (height < 0 ? 0.745 : 0.255) * height;
  return 0.059 * hinge * (arc - 0.245 * corner * (1 - Math.abs(height)));
}

// Bake the second set of normals once. The GPU can then roll light over
// the lips as the jaw drops without rebuilding the mesh during a dive.
function bindFeedingPose(geometry, jaw) {
  const { position, normal } = geometry.attributes;
  const feeding = position.clone();
  for (let i = 0; i < feeding.count; i++) {
    feeding.setY(i, feeding.getY(i) + jaw[i]);
    feeding.setX(i, feeding.getX(i) + jawSetback * min(0, jaw[i]));
  }
  geometry.setAttribute("position", feeding);
  geometry.deleteAttribute("normal");
  geometry.computeVertexNormals();
  const open = geometry.attributes.normal;
  const pose = new THREE.BufferAttribute(
    new Float32Array(feeding.count * 4),
    4,
  );
  for (let i = 0; i < feeding.count; i++)
    pose.setXYZW(i, jaw[i], open.getX(i), open.getY(i), open.getZ(i));
  geometry.setAttribute("jawPose", pose);
  geometry.setAttribute("position", position);
  geometry.setAttribute("normal", normal);
}

// The two upper ridges end on the trunk. The lowest one spreads into a
// keel at the tail. Sculpt these in the mesh so light follows the ridges
// as the spine curves. Angle zero is dorsal, pi/2 is the lateral line.
function whaleFlank(vertices, x, y, z, angle, palate) {
  const arc = Math.acos(cos(angle));
  const ridge = (centre, width) =>
    max(0, 1 - Math.abs(arc - centre) / width) ** 2;
  const shoulder = THREE.MathUtils.smoothstep(x, 0.125, 0.239);
  const trunk = THREE.MathUtils.smoothstep(x, -0.24, -0.095) * (1 - shoulder);
  const keel =
    THREE.MathUtils.smoothstep(x, -0.389, -0.32) *
    (1 - THREE.MathUtils.smoothstep(x, -0.286, -0.151));
  let relief =
    trunk * (0.0031 * ridge(0.785, 0.205) + 0.0038 * ridge(1.134, 0.22));
  relief +=
    (0.0043 * (1 - shoulder) + 0.011 * keel) *
    ridge(Math.PI / 2, 0.24 + 0.26 * keel) *
    THREE.MathUtils.smoothstep(x, -0.39, -0.34);
  // Five gill flaps wrap around each shoulder. The trailing lip stands
  // proud of the slit while both ends taper flush with the back and belly.
  const slit = (x - 0.226) / 0.022;
  if (slit > -0.5 && slit < 4.5) {
    const k = Math.round(slit);
    const t = slit - k;
    const edge =
      1 - THREE.MathUtils.smoothstep(Math.abs(y + 0.006), 0.031, 0.063);
    x -= (2.35 * y * y - 0.052 * y) * edge * min(1, 1.5 - 2 * Math.abs(t));
    relief +=
      edge *
      (0.0027 * Math.exp(-62 * (t - 0.21) ** 2) -
        0.003 * Math.exp(-86 * t * t));
  }
  if (x > 0.4) {
    const rim = THREE.MathUtils.smoothstep(x, 0.4, 0.5);
    const side = (z / 0.095) ** 2;
    x -= rim * (0.003 * side + 0.01 * side ** 3);
    y += rim * 0.0016 * side;
    if (!palate)
      relief +=
        0.0022 * Math.exp(-((x - 0.455) ** 2 + (y - 0.005) ** 2) / 0.000038);
  }
  vertices.push(x, y, z + Math.sign(z) * relief);
}

function whaleShark(loft, paired) {
  const flaps = [];
  for (let i = 0; i < 5; i++) {
    for (const f of [-0.3, 0, 0.21]) {
      const t = (i + f) / 4;
      flaps.push([
        0.226 + 0.022 * (i + f),
        0.093 - 0.011 * t,
        -0.071 + 0.005 * t,
        0.08 + 0.008 * t,
      ]);
    }
  }
  loft(
    [
      [-0.39, 0.018, -0.012, 0.003],
      [-0.35, 0.022, -0.023, 0.013],
      [-0.31, 0.021, -0.02, 0.014],
      [-0.24, 0.031, -0.027, 0.021],
      [-0.16, 0.043, -0.035, 0.032],
      [-0.09, 0.055, -0.043, 0.04],
      [0, 0.069, -0.054, 0.053],
      [0.09, 0.084, -0.064, 0.066],
      [0.18, 0.093, -0.068, 0.075],
      ...flaps,
      [0.35, 0.07, -0.058, 0.093],
      [0.4, 0.06, -0.05, 0.098],
      [0.433, 0.05, -0.046, 0.1005],
      [0.455, 0.041, -0.041, 0.101],
      [0.464, 0.037, -0.038, 0.1005],
      [0.47, 0.033, -0.035, 0.1],
      [0.481, 0.027, -0.029, 0.099],
      [0.49, 0.021, -0.022, 0.097],
      [0.497, 0.014, -0.014, 0.095],
      [0.5, 0.008, -0.008, 0.0925],
      // Turn back over the lips to form a continuous tapered cavity.
      // The cap now closes the throat behind the funnel.
      [0.498, 0.0035, -0.0035, 0.089],
      [0.493, 0.0013, -0.0013, 0.081],
      [0.481, 0.0019, -0.0021, 0.068],
      [0.472, 0.0025, -0.004, 0.06],
      [0.452, 0.008, -0.012, 0.054],
      [0.417, 0.012, -0.021, 0.041],
      [0.383, 0.005, -0.011, 0.018],
    ],
    "x",
    72,
  );
  // Tall, crescent-shaped caudal fin with a longer upper lobe.
  loft(
    [
      [-0.124, -0.464, -0.468, 0.001],
      [-0.117, -0.449, -0.464, 0.002],
      [-0.09, -0.415, -0.444, 0.004],
      [-0.055, -0.375, -0.415, 0.007],
      [-0.028, -0.345, -0.395, 0.009],
      [0, -0.333, -0.389, 0.012],
      [0.03, -0.344, -0.393, 0.01],
      [0.06, -0.365, -0.409, 0.008],
      [0.1, -0.405, -0.437, 0.006],
      [0.14, -0.456, -0.475, 0.003],
      [0.163, -0.497, -0.5, 0.0005],
    ],
    "y",
    16,
  );
  loft(
    [
      [0.035, 0.044, -0.122, 0.015],
      [0.06, 0.033, -0.105, 0.014],
      [0.084, 0.02, -0.087, 0.013],
      [0.107, 0.004, -0.082, 0.011],
      [0.143, -0.032, -0.081, 0.008],
      [0.162, -0.062, -0.083, 0.004],
      [0.165, -0.076, -0.082, 0.001],
    ],
    "y",
    16,
  );
  loft(
    [
      [0.022, -0.177, -0.248, 0.007],
      [0.047, -0.202, -0.235, 0.004],
      [0.067, -0.232, -0.234, 0.001],
    ],
    "y",
  );
  loft(
    [
      [-0.061, -0.246, -0.248, 0.001],
      [-0.041, -0.218, -0.249, 0.004],
      [-0.02, -0.189, -0.26, 0.007],
    ],
    "y",
  );
  paired(
    [
      [0.038, 0.228, 0.071, 0.023, -0.032],
      [0.078, 0.197, 0.08, 0.015, -0.048],
      [0.114, 0.17, 0.071, 0.013, -0.062],
      [0.157, 0.13, 0.055, 0.01, -0.079],
      [0.192, 0.082, 0.041, 0.006, -0.09],
      [0.219, 0.035, 0.022, 0.003, -0.096],
      [0.222, 0.023, 0.021, 0.001, -0.096],
    ],
    16,
  );
  paired([
    [0.005, -0.041, -0.136, 0.014, -0.033],
    [0.043, -0.067, -0.13, 0.008, -0.05],
    [0.069, -0.115, -0.133, 0.002, -0.059],
  ]);
}

function leopardShark(loft, paired) {
  loft(
    [
      [-0.5, 0.034, 0.032, 0.0004],
      [-0.48, 0.037, 0.025, 0.003],
      [-0.434, 0.034, 0.006, 0.004],
      [-0.39, 0.031, 0.007, 0.006],
      [-0.29, 0.027, -0.008, 0.008],
      [-0.18, 0.025, -0.021, 0.011],
      [-0.09, 0.022, -0.025, 0.014],
      [0, 0.025, -0.02, 0.02],
      [0.09, 0.035, -0.028, 0.025],
      [0.16, 0.048, -0.042, 0.04],
      [0.22, 0.059, -0.05, 0.051],
      [0.3, 0.065, -0.053, 0.061],
      [0.355, 0.058, -0.05, 0.065],
      [0.419, 0.043, -0.045, 0.062],
      [0.47, 0.033, -0.032, 0.05],
      [0.49, 0.024, -0.025, 0.036],
      [0.5, 0.007, -0.012, 0.013],
    ],
    "x",
    48,
  );
  loft(
    [
      [0.03, 0.21, 0.071, 0.01],
      [0.06, 0.188, 0.092, 0.01],
      [0.098, 0.139, 0.1, 0.006],
      [0.106, 0.116, 0.104, 0.001],
    ],
    "y",
  );
  loft(
    [
      [0.019, 0.063, -0.018, 0.007],
      [0.043, 0.045, -0.007, 0.005],
      [0.062, 0.001, -0.004, 0.001],
    ],
    "y",
  );
  paired([
    [0.033, 0.368, 0.195, 0.019, -0.03],
    [0.073, 0.341, 0.209, 0.015, -0.04],
    [0.12, 0.305, 0.195, 0.009, -0.049],
    [0.15, 0.267, 0.208, 0.005, -0.052],
    [0.155, 0.244, 0.236, 0.001, -0.053],
  ]);
  paired([
    [0.01, 0.14, 0.043, 0.009, -0.025],
    [0.055, 0.093, 0.049, 0.006, -0.03],
    [0.062, 0.077, 0.061, 0.002, -0.03],
  ]);
}

function manta(loft, paired) {
  const wing = [
    [0, 0.237, -0.208, 0.062, 0.003],
    [0.06, 0.233, -0.2, 0.054, 0.003],
    [0.09, 0.222, -0.18, 0.048, 0.002],
    [0.108, 0.2, -0.161, 0.04, 0.001],
    [0.12, 0.161, -0.151, 0.035, 0],
    [0.146, 0.145, -0.14, 0.029, 0],
    [0.18, 0.129, -0.129, 0.025, 0],
    [0.215, 0.115, -0.12, 0.022, 0],
    [0.25, 0.098, -0.115, 0.018, 0],
    [0.29, 0.075, -0.114, 0.015, 0],
    [0.33, 0.048, -0.12, 0.012, 0],
    [0.37, 0.015, -0.127, 0.009, 0],
    [0.406, -0.018, -0.136, 0.007, 0],
    [0.44, -0.052, -0.143, 0.006, 0],
    [0.47, -0.088, -0.15, 0.004, 0],
    [0.492, -0.123, -0.151, 0.003, 0],
    [0.5, -0.149, -0.15, 0.0004, 0],
  ];
  loft(
    [
      ...wing
        .slice(1)
        .reverse()
        .map(([z, ...part]) => [-z, ...part]),
      ...wing,
    ],
    "z",
    28,
  );
  // Rolled cephalic fins and the eyes on the outer corners of the head.
  for (const sign of [-1, 1]) {
    loft(
      [
        [0.178, 0.031, -0.042, 0.025, sign * 0.08],
        [0.219, 0.024, -0.045, 0.022, sign * 0.086],
        [0.256, 0.015, -0.049, 0.015, sign * 0.089],
        [0.29, 0.016, -0.041, 0.011, sign * 0.085],
        [0.31, 0.018, -0.028, 0.009, sign * 0.079],
        [0.32, 0.013, -0.012, 0.003, sign * 0.076],
      ],
      "x",
      14,
    );
  }
  paired([
    [0.092, 0.223, 0.181, 0.02, 0.008],
    [0.109, 0.219, 0.188, 0.016, 0.009],
    [0.116, 0.207, 0.199, 0.004, 0.009],
  ]);
  loft(
    [
      [0.021, -0.107, -0.216, 0.012],
      [0.052, -0.131, -0.207, 0.009],
      [0.088, -0.174, -0.202, 0.006],
      [0.094, -0.191, -0.2, 0.001],
    ],
    "y",
  );
  loft([
    [-0.705, 0.0008, -0.0008, 0.0007],
    [-0.54, 0.002, -0.002, 0.002],
    [-0.35, 0.004, -0.004, 0.004],
    [-0.219, 0.008, -0.006, 0.007],
    [-0.166, 0.019, -0.012, 0.012],
  ]);
}

// The slimmer fusiliers and barracuda have a deeply forked tail. The
// butterflyfish has a short round tail with extended dorsal and anal fins.
function reefFish(height, slender = false, round = false, blunt = false) {
  return (loft, paired) => {
    const width = min(0.081, height * 0.57);
    const profile = blunt
      ? [
          [-0.34, 0.385, -0.382, 0.21],
          [-0.261, 0.525, -0.53, 0.32],
          [-0.15, 0.771, -0.705, 0.58],
          [-0.03, 0.929, -0.87, 0.845],
          [0.102, 0.98, -0.96, 1],
          [0.236, 0.909, -0.885, 0.99],
          [0.329, 0.716, -0.81, 0.802],
          [0.403, 0.505, -0.685, 0.713],
          [0.442, 0.289, -0.593, 0.584],
          [0.47, 0.125, -0.467, 0.402],
          [0.5, 0.028, -0.246, 0.219],
        ]
      : round
        ? [
            [-0.34, 0.21, -0.21, 0.12],
            [-0.261, 0.52, -0.53, 0.28],
            [-0.153, 0.81, -0.82, 0.61],
            [-0.029, 0.983, -0.95, 0.87],
            [0.086, 1, -0.99, 1],
            [0.213, 0.916, -0.871, 0.94],
            [0.317, 0.64, -0.65, 0.78],
            [0.395, 0.297, -0.382, 0.53],
            [0.448, 0.046, -0.196, 0.221],
            [0.476, -0.007, -0.123, 0.14],
            [0.5, -0.019, -0.106, 0.103],
          ]
        : [
            [-0.34, 0.25, -0.25, 0.12],
            [-0.28, 0.31, -0.31, 0.27],
            [-0.14, 0.58, -0.64, 0.59],
            [0.028, 0.89, -0.89, 0.89],
            [0.15, 1, -0.95, 1],
            [0.259, 0.88, -0.83, 0.94],
            [0.351, 0.62, -0.61, 0.73],
            [0.434, 0.24, -0.33, 0.44],
            [0.5, 0.054, -0.148, 0.13],
          ];
    loft(profile.map(([x, t, b, w]) => [x, t * height, b * height, w * width]));
    const tail = slender ? 0.102 : 0.174;
    if (round) {
      loft(
        [
          [-0.5, 0.046, -0.05, 0.002],
          [-0.486, 0.082, -0.089, 0.004],
          [-0.451, 0.12, -0.115, 0.005],
          [-0.409, 0.107, -0.099, 0.008],
          [-0.31, 0.06, -0.06, 0.012],
        ],
        "x",
        8,
      );
    } else {
      loft(
        [
          [-tail, -0.487, -0.5, 0.001],
          [-tail * 0.53, -0.383, -0.43, 0.004],
          [0, -0.279, -0.378, 0.013],
          [tail * 0.53, -0.383, -0.43, 0.004],
          [tail, -0.487, -0.5, 0.001],
        ],
        "y",
        6,
      );
    }
    if (round) {
      loft(
        [
          [0.37 * height, 0.202, -0.269, 0.013],
          [height, 0.159, -0.26, 0.009],
          [height * 1.093, 0.044, -0.215, 0.006],
          [height * 1.15, -0.086, -0.166, 0.003],
        ],
        "y",
        8,
      );
      loft(
        [
          [-height * 1.09, -0.08, -0.145, 0.003],
          [-height * 0.94, 0.021, -0.236, 0.008],
          [-height * 0.37, 0.123, -0.268, 0.013],
        ],
        "y",
        8,
      );
      if (height > 0.2)
        loft(
          [
            [height, -0.023, -0.082, 0.009],
            [height * 1.19, -0.112, -0.139, 0.004],
            [height * 1.268, -0.208, -0.217, 0.002],
            [height * 1.306, -0.36, -0.364, 0.0008],
          ],
          "y",
          6,
        );
    } else {
      loft(
        [
          [0.46 * height, 0.216, -0.254, 0.018],
          [height, 0.186, -0.043, 0.009],
          [height * 1.33, 0.048, 0.032, 0.002],
        ],
        "y",
        6,
      );
      loft(
        [
          [-height * 1.19, -0.15, -0.166, 0.003],
          [-height * 0.45, 0.089, -0.253, 0.015],
        ],
        "y",
        6,
      );
    }
    paired(
      [
        [width * 0.72, 0.25, 0.139, width * 0.23, -height * 0.18],
        [width * 1.65, 0.043, 0.018, 0.003, -height * 0.56],
      ],
      5,
    );
  };
}

// Fins meet the body below the skin. These short, rounded blades can
// scull independently of the caudal fin on slow-moving reef fish.
function pectorals(paired, width, x, length) {
  paired(
    [
      [width * 0.68, x + 0.034, x - 0.027, 0.026, -0.013],
      [width, x + 0.018, x - 0.053, 0.028, -0.021],
      [width + 0.043, x - 0.012, x - 0.11, 0.023, -0.037],
      [width + 0.064, x - 0.048, x - length, 0.015, -0.054],
      [width + 0.072, x - 0.077, x - length + 0.015, 0.003, -0.062],
    ],
    8,
  );
}

function tailFin(loft, span, notch) {
  const outline = [
    [0, -0.291, -0.5 + notch, 0.016],
    [0.27, -0.34, -0.5 + notch * 0.91, 0.011],
    [0.59, -0.395, -0.5 + notch * 0.63, 0.006],
    [0.84, -0.434, -0.497 + notch * 0.33, 0.004],
    [1, -0.482, -0.5, 0.001],
  ];
  loft(
    [
      ...outline
        .slice(1)
        .reverse()
        .map(([y, ...ring]) => [-y, ...ring]),
      ...outline,
    ].map(([y, ...ring]) => [y * span, ...ring]),
    "y",
    8,
  );
}

// The fins contribute much of the outline of a laterally flattened fish.
// Vary the forehead, protruding snout, fin sweep and caudal notch by family.
function discFish(family, height) {
  const schooling = family === "schoolingBanner";
  const kite = family === "ocellate",
    sail = family === "scopas";
  const banner = family === "banner" || schooling,
    copper = family === "copper";
  const tang = family === "tang",
    angel = family === "angel";
  const rabbit = family === "rabbit",
    forked = tang || rabbit;
  const width = angel ? 0.105 : forked ? 0.084 : 0.069;
  const forehead = angel
    ? 0.393
    : schooling
      ? 0.353
      : banner
        ? 0.322
        : copper
          ? 0.307
          : 0.351;
  const beak = copper ? 0.372 : banner ? 0.414 : 0.458;
  return (loft, paired) => {
    const h = height;
    loft(
      [
        [-0.345, 0.049, -0.049, 0.014],
        [-0.286, h * 0.43, -h * 0.42, width * 0.31],
        [-0.224, h * 0.65, -h * 0.66, width * 0.54],
        [-0.156, h * 0.79, -h * 0.82, width * 0.74],
        [-0.041, h * 0.934, -h * 0.945, width * 0.92],
        [0.072, h, -h, width],
        [0.175, h * 0.938, -h * 0.928, width * 0.97],
        [0.251, h * 0.798, -h * (schooling ? 0.868 : 0.783), width * 0.91],
        [forehead, h * 0.427, -h * (schooling ? 0.566 : 0.475), width * 0.71],
        [(beak + forehead) * 0.5, h * 0.19, -h * 0.29, width * 0.46],
        [
          beak,
          -h * 0.037,
          -h * (angel ? 0.24 : 0.178),
          width * (copper ? 0.18 : 0.29),
        ],
        [0.484, -h * 0.053, -h * 0.162, 0.011],
        [0.5, -h * 0.053, -h * 0.139, 0.009],
      ],
      "x",
      14,
    );
    if (forked) tailFin(loft, rabbit ? 0.139 : 0.169, rabbit ? 0.061 : 0.083);
    else
      loft(
        [
          [-0.5, 0.044, -0.044, 0.002],
          [-0.486, 0.081, -0.081, 0.003],
          [-0.456, 0.105, -0.105, 0.005],
          [-0.394, 0.09, -0.09, 0.008],
          [-0.318, 0.05, -0.05, 0.013],
        ],
        "x",
        8,
      );
    loft(
      [
        [h * 0.28, 0.21, -0.293, 0.022],
        [h * 0.64, 0.245, -0.306, 0.017],
        [h * 0.89, 0.228, -0.276, 0.013],
        [h * 1.03, 0.143, -0.264, 0.01],
        [
          h * (kite ? 1.33 : sail ? 1.31 : 1.118),
          kite ? 0.103 : 0.039,
          angel ? -0.366 : kite ? -0.061 : -0.217,
          0.007,
        ],
        [
          h * (kite ? 1.597 : sail ? 1.397 : 1.145),
          kite ? 0.058 : -0.083,
          angel ? -0.39 : kite ? 0.027 : -0.155,
          0.002,
        ],
      ],
      "y",
      8,
    );
    loft(
      [
        [
          -h * (schooling ? 1.17 : sail ? 1.33 : 1.088),
          angel ? -0.218 : schooling ? -0.194 : -0.088,
          angel ? -0.36 : schooling ? -0.227 : -0.151,
          0.002,
        ],
        [-h * (sail ? 1.217 : 1.04), -0.034, angel ? -0.298 : -0.195, 0.006],
        [-h * 0.819, 0.079, -0.269, 0.013],
        [-h * 0.52, 0.108, -0.303, 0.015],
        [-h * 0.24, 0.11, -0.265, 0.018],
      ],
      "y",
      8,
    );
    if (banner)
      loft(
        [
          [0.21, 0.228, 0.087, 0.019],
          [0.34, 0.127, 0.026, 0.014],
          [0.427, 0.02, -0.042, 0.009],
          [0.513, -0.119, -0.151, 0.007],
          [0.592, -0.266, -0.293, 0.006],
          [0.663, -0.46, -0.475, 0.004],
          [0.685, -0.604, -0.619, 0.002],
          [0.683, -0.751, -0.759, 0.0008],
        ],
        "y",
        8,
      );
    paired(
      [
        [0.018, 0.128, 0.084, 0.012, -h * 0.822],
        [0.035, 0.09, 0.006, 0.011, -h * 1.02],
        [0.045, -0.023, -0.037, 0.002, -h * 1.167],
      ],
      6,
    );
    pectorals(paired, width, angel ? 0.166 : 0.142, 0.153);
  };
}

function triggerBody(loft, paired, lyre = 0) {
  loft(
    [
      [-0.32, 0.051, -0.051, 0.022],
      [-0.271, 0.068, -0.061, 0.038],
      [-0.198, 0.101, -0.093, 0.057],
      [-0.076, 0.153, -0.163, 0.088],
      [0.039, 0.192, -0.206, 0.104],
      [0.135, 0.204, -0.195, 0.111],
      [0.216, 0.183, -0.172, 0.104],
      [0.312, 0.125, -0.134, 0.09],
      [0.411, 0.044, -0.091, 0.061],
      [0.468, 0.008, -0.067, 0.038],
      [0.5, -0.016, -0.044, 0.026],
    ],
    "x",
    14,
  );
  if (lyre) {
    const lobes = [
      [0, -0.298, -0.395, 0.015],
      [0.037, -0.315, -0.398, 0.011],
      [0.081, -0.354, -0.416, 0.008],
      [0.122, -0.391, -0.448, 0.005],
      [0.15, -0.436, -0.471, 0.002],
      [lyre, -0.496, -0.5, 0.0006],
    ];
    loft(
      [
        ...lobes
          .slice(1)
          .reverse()
          .map(([y, ...row]) => [-y, ...row]),
        ...lobes,
      ],
      "y",
      8,
    );
  } else
    loft(
      [
        [-0.5, 0.064, -0.064, 0.002],
        [-0.48, 0.111, -0.111, 0.003],
        [-0.449, 0.139, -0.139, 0.004],
        [-0.403, 0.118, -0.118, 0.008],
        [-0.362, 0.078, -0.078, 0.011],
        [-0.299, 0.05, -0.05, 0.019],
      ],
      "x",
      10,
    );
  // First dorsal spine and its locking spine. The tall second dorsal and
  // anal fin form the opposed, undulating propulsors of a triggerfish.
  loft(
    [
      [0.184, 0.162, 0.083, 0.014],
      [0.222, 0.13, 0.067, 0.009],
      [0.284, 0.064, 0.051, 0.002],
    ],
    "y",
    8,
  );
  loft(
    [
      [0.169, 0.084, 0.036, 0.009],
      [0.229, 0.048, 0.041, 0.003],
    ],
    "y",
    6,
  );
  const blade = [
    [0.052, -0.043, -0.275, 0.022],
    [0.124, 0.03, -0.267, 0.016],
    [0.181, 0.034, -0.228, 0.012],
    [0.239, -0.047, -0.195, 0.008],
    [0.267, -0.128, -0.182, 0.003],
  ];
  loft(blade, "y", 8);
  loft(blade.map(([y, x, back, w]) => [-y, x, back, w]).reverse(), "y", 8);
  pectorals(paired, 0.102, 0.154, 0.126);
}

// The plates of a young boxfish form a rounded square in cross section.
// The soft tail and the narrow bases of both opposed fins stay mobile.
function squareEdge(t) {
  return Math.sign(t) * Math.abs(t) ** 0.44;
}
function boxfishBody(loft, paired) {
  loft(
    [
      [-0.325, 0.045, -0.036, 0.026],
      [-0.262, 0.06, -0.059, 0.046],
      [-0.177, 0.102, -0.117, 0.109],
      [-0.054, 0.173, -0.175, 0.168],
      [0.048, 0.211, -0.196, 0.183],
      [0.153, 0.222, -0.201, 0.187],
      [0.247, 0.212, -0.199, 0.185],
      [0.323, 0.17, -0.198, 0.158],
      [0.371, 0.102, -0.187, 0.135],
      [0.411, 0.012, -0.154, 0.086],
      [0.445, -0.057, -0.121, 0.05],
      [0.469, -0.068, -0.121, 0.034],
      [0.5, -0.083, -0.114, 0.022],
    ],
    "x",
    20,
  );
  loft(
    [
      [-0.5, 0.061, -0.037, 0.002],
      [-0.478, 0.109, -0.089, 0.007],
      [-0.429, 0.098, -0.068, 0.008],
      [-0.316, 0.034, -0.019, 0.019],
    ],
    "x",
    8,
  );
  loft(
    [
      [0.08, -0.089, -0.218, 0.022],
      [0.161, -0.114, -0.23, 0.012],
      [0.227, -0.189, -0.267, 0.004],
      [0.241, -0.239, -0.254, 0.002],
    ],
    "y",
    8,
  );
  loft(
    [
      [-0.194, -0.156, -0.238, 0.003],
      [-0.15, -0.093, -0.224, 0.009],
      [-0.064, -0.08, -0.195, 0.023],
    ],
    "y",
    8,
  );
  pectorals(paired, 0.171, 0.162, 0.164);
}

// The adult Napoleon wrasse has a prominent forehead and two heavy lips.
// A bird wrasse has a low profile and a downcurved, almost tubular snout.
function wrasseProfile(hump) {
  return (loft, paired) => {
    const h = hump ? 0.171 : 0.096;
    const w = hump ? 0.103 : 0.061;
    const head = hump
      ? [
          [0.221, 0.196, -0.173, 0.093],
          [0.29, 0.208, -0.158, 0.083],
          [0.342, 0.176, -0.141, 0.071],
          [0.37, 0.082, -0.126, 0.066],
          [0.422, 0.004, -0.117, 0.059],
          [0.461, -0.022, -0.098, 0.043],
          [0.476, -0.026, -0.086, 0.041],
        ]
      : [
          [0.19, 0.085, -0.084, 0.055],
          [0.263, 0.059, -0.067, 0.047],
          [0.31, 0.028, -0.054, 0.032],
          [0.364, -0.004, -0.043, 0.019],
          [0.416, -0.021, -0.054, 0.016],
          [0.478, -0.053, -0.078, 0.01],
          [0.5, -0.069, -0.086, 0.006],
        ];
    loft(
      [
        [-0.325, 0.35 * h, -0.36 * h, w * 0.255],
        [-0.232, 0.56 * h, -0.54 * h, w * 0.489],
        [-0.173, 0.72 * h, -0.63 * h, w * 0.643],
        [-0.081, 0.904 * h, -0.81 * h, w * 0.783],
        [0.01, h, -h * 0.974, w * 0.931],
        [0.089, 1.026 * h, -h, w],
        ...head,
      ],
      "x",
      16,
    );
    if (hump) {
      loft(
        [
          [-0.5, 0.056, -0.068, 0.002],
          [-0.477, 0.137, -0.126, 0.004],
          [-0.44, 0.143, -0.121, 0.008],
          [-0.319, 0.052, -0.055, 0.023],
        ],
        "x",
        8,
      );
      for (const lip of [-0.039, -0.078])
        loft(
          [
            [0.421, lip + 0.012, lip - 0.013, 0.044],
            [0.464, lip + 0.024, lip - 0.022, 0.04],
            [0.491, lip + 0.018, lip - 0.014, 0.031],
            [0.5, lip + 0.003, lip - 0.004, 0.021],
          ],
          "x",
          8,
        );
    } else tailFin(loft, 0.131, 0.06);
    loft(
      [
        [0.4 * h, 0.198, -0.28, 0.021],
        [0.82 * h, 0.181, -0.275, 0.018],
        [h, 0.166, -0.266, 0.013],
        [1.24 * h, 0.117, -0.219, 0.009],
        [1.29 * h, 0.053, -0.144, 0.004],
      ],
      "y",
      8,
    );
    loft(
      [
        [-h * 1.14, -0.099, -0.217, 0.003],
        [-h * 0.893, 0.03, -0.249, 0.011],
        [-h * 0.36, 0.074, -0.262, 0.017],
      ],
      "y",
      8,
    );
    pectorals(paired, w, 0.167, 0.183);
  };
}

function pufferBody(loft, paired) {
  loft(
    [
      [-0.325, 0.035, -0.038, 0.026],
      [-0.25, 0.064, -0.059, 0.046],
      [-0.162, 0.088, -0.085, 0.082],
      [-0.073, 0.108, -0.13, 0.115],
      [0.034, 0.131, -0.162, 0.139],
      [0.138, 0.148, -0.18, 0.16],
      [0.243, 0.157, -0.174, 0.158],
      [0.33, 0.149, -0.155, 0.143],
      [0.394, 0.095, -0.128, 0.112],
      [0.445, 0.053, -0.086, 0.085],
      [0.483, 0.036, -0.049, 0.05],
      [0.492, 0.041, -0.047, 0.041],
      [0.5, 0.021, -0.034, 0.034],
    ],
    "x",
    16,
  );
  loft(
    [
      [-0.5, 0.055, -0.055, 0.002],
      [-0.48, 0.11, -0.11, 0.004],
      [-0.435, 0.128, -0.128, 0.006],
      [-0.392, 0.097, -0.097, 0.008],
      [-0.302, 0.032, -0.032, 0.016],
    ],
    "x",
    8,
  );
  loft(
    [
      [0.052, -0.046, -0.184, 0.016],
      [0.128, -0.092, -0.219, 0.009],
      [0.173, -0.176, -0.228, 0.005],
    ],
    "y",
    8,
  );
  loft(
    [
      [-0.185, -0.173, -0.218, 0.004],
      [-0.125, -0.103, -0.213, 0.009],
      [-0.05, -0.081, -0.19, 0.013],
    ],
    "y",
    8,
  );
  pectorals(paired, 0.151, 0.184, 0.127);
}

function elongatedFish(family) {
  const lips = family === "sweetlips",
    wrasse = family === "wrasse";
  const h = lips ? 0.181 : wrasse ? 0.102 : 0.153;
  const width = wrasse ? 0.06 : lips ? 0.091 : 0.106;
  return (loft, paired) => {
    loft(
      [
        [-0.337, 0.045, -0.043, 0.023],
        [-0.272, h * 0.422, -h * 0.39, width * 0.326],
        [-0.194, h * 0.605, -h * 0.519, width * 0.583],
        [-0.088, h * 0.819, -h * 0.705, width * 0.793],
        [0.023, h * 0.966, -h * 0.861, width * 0.933],
        [0.13, h, -h * 0.98, width],
        [0.239, h * 0.94, -h, width * 0.954],
        [0.333, h * 0.747, -h * 0.89, width * 0.839],
        [0.388, h * (wrasse ? 0.418 : 0.597), -h * 0.717, width * 0.685],
        [0.424, h * (wrasse ? 0.22 : 0.361), -h * 0.564, width * 0.54],
        [0.46, h * 0.041, -h * 0.451, width * 0.4],
        [0.481, -h * 0.017, -h * 0.447, width * 0.34],
        [0.5, -h * 0.103, -h * 0.334, width * 0.278],
      ],
      "x",
      14,
    );
    if (lips) {
      loft(
        [
          [-0.5, 0.042, -0.042, 0.002],
          [-0.488, 0.096, -0.096, 0.004],
          [-0.441, 0.113, -0.113, 0.007],
          [-0.373, 0.071, -0.071, 0.01],
          [-0.312, 0.043, -0.043, 0.022],
        ],
        "x",
        8,
      );
      for (const offset of [-0.028, -0.057])
        loft(
          [
            [0.453, offset + 0.008, offset - 0.008, 0.034],
            [0.481, offset + 0.016, offset - 0.016, 0.037],
            [0.499, offset + 0.008, offset - 0.008, 0.028],
          ],
          "x",
          8,
        );
    } else tailFin(loft, wrasse ? 0.142 : 0.162, wrasse ? 0.101 : 0.066);
    loft(
      [
        [0.042, 0.193, -0.282, 0.019],
        [h * 0.701, 0.257, -0.278, 0.014],
        [h * 1.005, 0.23, -0.229, 0.01],
        [h * 1.153, 0.166, -0.121, 0.009],
        [h * (lips ? 1.338 : 1.216), 0.094, 0.028, 0.004],
      ],
      "y",
      8,
    );
    loft(
      [
        [-h * 1.024, -0.024, -0.135, 0.002],
        [-h * 0.788, 0.036, -0.236, 0.009],
        [-h * 0.56, 0.077, -0.272, 0.014],
        [-0.038, 0.083, -0.251, 0.019],
      ],
      "y",
      8,
    );
    pectorals(paired, width, 0.208, lips ? 0.19 : 0.217);
  };
}

// Round-faced adult longfins have a tall, swept median fin pair.
// The orbicular's crown and brow follow a much rounder contour.
// A young P. pinnatus is dominated by two trailing blades.
function plataxBody(loft, paired, height, round, juvenile = false) {
  const arc = round ? 0.386 : 0.349;
  loft(
    [
      [-0.378, 0.055, -0.06, 0.016],
      [-0.319, 0.149, -0.153, 0.039],
      [-0.238, 0.238, -0.258, 0.058],
      [-0.118, arc * 0.88, -arc * 0.883, 0.076],
      [0.024, arc, -arc, 0.091],
      [0.144, arc * 0.96, -arc * 0.934, 0.095],
      [0.244, arc * 0.852, -arc * 0.795, 0.087],
      [0.331, round ? 0.242 : 0.205, -0.227, 0.072],
      [0.397, 0.125, -0.16, 0.055],
      [0.46, 0.032, -0.095, 0.026],
      [0.5, -0.016, -0.053, 0.009],
    ],
    "x",
    14,
  );
  loft(
    [
      [-0.5, 0.098, -0.098, 0.004],
      [-0.484, 0.121, -0.118, 0.008],
      [-0.429, 0.112, -0.108, 0.013],
      [-0.365, 0.068, -0.066, 0.018],
    ],
    "x",
    8,
  );
  for (const sign of [1, -1]) {
    const h = height * (sign > 0 ? 1 : 0.92),
      drift = juvenile ? 0.19 : 0.025;
    const fins = [
      [0.139 * sign, 0.134, -0.324, 0.014],
      [0.282 * sign, 0.175, -0.302, 0.014],
      [
        (0.292 + 0.27 * (h - 0.292)) * sign,
        round ? 0.118 : 0.171,
        -0.281,
        0.012,
      ],
      [
        (0.292 + 0.62 * (h - 0.292)) * sign,
        round ? 0.031 : 0.043,
        -0.249 - drift * 0.4,
        0.01,
      ],
      [
        (0.292 + 0.87 * (h - 0.292)) * sign,
        -0.086 - drift * 0.8,
        -0.224 - drift * 0.83,
        0.008,
      ],
      [h * sign, -0.179 - drift, -0.206 - drift, 0.002],
    ];
    loft(sign > 0 ? fins : fins.reverse(), "y", 12);
  }
  paired(
    [
      [0.066, 0.228, 0.064, 0.023, -0.076],
      [0.112, 0.085, -0.024, 0.013, -0.119],
      [0.14, -0.03, -0.053, 0.004, -0.133],
    ],
    8,
  );
  // Narrow paired pelvic fins trail below the belly.
  for (const sign of [-1, 1])
    loft(
      [
        [juvenile ? -0.736 : -0.454, 0.035, 0.02, 0.002, sign * 0.037],
        [-0.388, 0.142, 0.034, 0.006, sign * 0.032],
        [-0.266, 0.211, 0.123, 0.009, sign * 0.021],
      ],
      "y",
      8,
    );
}
function longfinBody(loft, paired) {
  plataxBody(loft, paired, 0.603, false);
}
function orbicularBody(loft, paired) {
  plataxBody(loft, paired, 0.455, true);
}
function ribbonBody(loft, paired) {
  plataxBody(loft, paired, 1.185, false, true);
}
function pinnateBatfish(loft, paired) {
  loft([
    [-0.368, 0.065, -0.071, 0.013],
    [-0.305, 0.139, -0.151, 0.027],
    [-0.207, 0.236, -0.26, 0.047],
    [-0.071, 0.314, -0.333, 0.079],
    [0.064, 0.35, -0.341, 0.093],
    [0.181, 0.319, -0.29, 0.095],
    [0.318, 0.182, -0.22, 0.074],
    [0.391, 0.049, -0.141, 0.042],
    [0.465, -0.017, -0.094, 0.02],
    [0.5, -0.02, -0.059, 0.011],
  ]);
  loft(
    [
      [-0.5, 0.095, -0.093, 0.003],
      [-0.467, 0.127, -0.123, 0.009],
      [-0.36, 0.083, -0.074, 0.015],
    ],
    "x",
    8,
  );
  loft(
    [
      [0.131, 0.139, -0.327, 0.015],
      [0.312, 0.185, -0.302, 0.015],
      [0.409, 0.064, -0.274, 0.009],
      [0.485, -0.089, -0.229, 0.006],
      [0.499, -0.163, -0.19, 0.003],
    ],
    "y",
    8,
  );
  loft(
    [
      [-0.47, -0.172, -0.215, 0.002],
      [-0.432, -0.043, -0.261, 0.004],
      [-0.32, 0.093, -0.279, 0.009],
      [-0.139, 0.106, -0.314, 0.012],
    ],
    "y",
    8,
  );
  paired([
    [0.067, 0.214, 0.08, 0.023, -0.09],
    [0.124, 0.05, -0.014, 0.009, -0.146],
    [0.135, -0.018, -0.027, 0.004, -0.153],
  ]);
}

// Bigeye proportions follow the side view in the field log. Keep the
// trunk and fork first so distant fish reuse only their two silhouettes.
export function bigeyeTrevally(loft, paired) {
  loft(
    [
      [-0.354, 0.022, -0.021, 0.012],
      [-0.273, 0.034, -0.032, 0.018],
      [-0.171, 0.073, -0.066, 0.036],
      [-0.062, 0.111, -0.097, 0.055],
      [0.049, 0.138, -0.122, 0.072],
      [0.162, 0.145, -0.135, 0.081],
      [0.239, 0.139, -0.133, 0.078],
      [0.266, 0.134, -0.132, 0.082],
      [0.335, 0.107, -0.122, 0.071],
      [0.389, 0.075, -0.108, 0.062],
      [0.439, 0.034, -0.087, 0.049],
      [0.477, -0.007, -0.068, 0.034],
      [0.496, -0.035, -0.047, 0.014],
    ],
    "x",
    12,
  );
  loft(
    [
      [-0.161, -0.472, -0.483, 0.001],
      [-0.124, -0.418, -0.465, 0.003],
      [-0.057, -0.346, -0.408, 0.006],
      [0, -0.297, -0.382, 0.012],
      [0.059, -0.342, -0.411, 0.006],
      [0.131, -0.416, -0.475, 0.003],
      [0.172, -0.487, -0.5, 0.001],
    ],
    "y",
    8,
  );
  // Low webs follow the back and belly behind the swept fin lobes.
  loft(
    [
      [0.026, 0.107, -0.306, 0.005],
      [0.056, 0.088, -0.235, 0.006],
      [0.104, 0.079, -0.123, 0.005],
      [0.138, 0.066, -0.059, 0.004],
      [0.174, 0.003, -0.066, 0.003],
      [0.205, -0.074, -0.085, 0.001],
    ],
    "y",
    6,
  );
  loft(
    [
      [-0.184, -0.09, -0.1, 0.001],
      [-0.151, -0.029, -0.083, 0.003],
      [-0.106, 0.017, -0.087, 0.004],
      [-0.071, 0.034, -0.184, 0.005],
      [-0.028, 0.045, -0.294, 0.005],
    ],
    "y",
    6,
  );
  // Thin pectoral blades sweep upwards from a short base behind the
  // gill cover. The anchor is buried inside the moving shoulder.
  paired(
    [
      [0.052, 0.248, 0.183, 0.017, -0.05],
      [0.08, 0.237, 0.161, 0.016, -0.052],
      [0.101, 0.207, 0.126, 0.013, -0.048],
      [0.124, 0.166, 0.095, 0.01, -0.036],
      [0.146, 0.115, 0.067, 0.007, -0.021],
      [0.169, 0.052, 0.027, 0.004, -0.003],
      [0.181, -0.032, -0.036, 0.001, 0.013],
    ],
    8,
  );
  // A projecting lower lip preserves the mouth in a head-on view.
  loft(
    [
      [0.37, -0.052, -0.105, 0.037],
      [0.427, -0.05, -0.098, 0.047],
      [0.472, -0.044, -0.079, 0.035],
      [0.493, -0.044, -0.065, 0.026],
      [0.5, -0.048, -0.058, 0.012],
    ],
    "x",
    8,
  );
  // Recess both edges of the lens in the cheek. Body sections share
  // the skin's eye shader and head motion instead of the fin stroke.
  for (const side of [-1, 1])
    loft(
      [
        [0.352, 0.01, 0.006, 0.002, side * 0.059],
        [0.366, 0.033, -0.017, 0.009, side * 0.059],
        [0.386, 0.038, -0.022, 0.013, side * 0.056],
        [0.407, 0.031, -0.015, 0.009, side * 0.05],
        [0.42, 0.01, 0.006, 0.002, side * 0.045],
      ],
      "x",
      8,
    );
}

// A steep forehead, deep chest and long sickle-shaped pectorals give a
// mature giant trevally a heavier silhouette than the schooling bigeyes.
function trevally(loft, paired, giant = false) {
  const body = giant
    ? [
        [-0.36, 0.029, -0.029, 0.013],
        [-0.26, 0.046, -0.047, 0.022],
        [-0.16, 0.085, -0.086, 0.047],
        [-0.054, 0.132, -0.136, 0.069],
        [0.06, 0.17, -0.166, 0.088],
        [0.17, 0.192, -0.171, 0.102],
        [0.27, 0.19, -0.157, 0.097],
        [0.348, 0.163, -0.133, 0.083],
        [0.428, 0.094, -0.107, 0.066],
        [0.469, 0.013, -0.075, 0.054],
        [0.5, -0.016, -0.056, 0.03],
      ]
    : [
        [-0.36, 0.024, -0.024, 0.012],
        [-0.28, 0.031, -0.032, 0.019],
        [-0.17, 0.068, -0.073, 0.032],
        [-0.055, 0.106, -0.112, 0.059],
        [0.062, 0.139, -0.148, 0.076],
        [0.176, 0.153, -0.147, 0.086],
        [0.265, 0.139, -0.137, 0.082],
        [0.352, 0.103, -0.11, 0.068],
        [0.427, 0.061, -0.083, 0.051],
        [0.477, 0.021, -0.047, 0.032],
        [0.5, -0.003, -0.024, 0.017],
      ];
  loft(body, "x", 16);
  loft(
    [
      [-0.181, -0.492, -0.5, 0.001],
      [-0.122, -0.419, -0.448, 0.004],
      [0, -0.29, -0.376, 0.011],
      [0.126, -0.414, -0.441, 0.004],
      [0.18, -0.493, -0.5, 0.001],
    ],
    "y",
    8,
  );
  loft(
    [
      [0.045, 0.088, -0.309, 0.008],
      [0.131, 0.06, -0.15, 0.007],
      [0.17, 0.031, -0.075, 0.006],
      [0.206, 0.003, -0.057, 0.004],
      [0.241, -0.036, -0.048, 0.001],
    ],
    "y",
    8,
  );
  loft(
    [
      [-0.216, -0.076, -0.082, 0.001],
      [-0.123, 0.019, -0.14, 0.007],
      [-0.053, 0.026, -0.27, 0.008],
    ],
    "y",
    8,
  );
  paired([
    [0.055, 0.257, 0.164, 0.032, -0.05],
    [0.086, 0.227, 0.127, 0.03, -0.057],
    [0.116, 0.176, 0.079, 0.019, -0.068],
    [0.138, 0.123, 0.049, 0.011, -0.065],
    [0.161, 0.043, 0.012, 0.006, -0.049],
    [0.181, -0.085, -0.09, 0.002, -0.024],
  ]);
}

// Keep the markings in the undeformed frame so that spots move with the skin.
// These colors are specified in display space and converted before lighting.
function scadBody(loft, paired) {
  // A thin, keeled tail base and short second dorsal keep even the
  // near-camera silhouette economical in the densest part of a shoal.
  loft(
    [
      [-0.331, 0.018, -0.018, 0.006],
      [-0.263, 0.034, -0.035, 0.013],
      [-0.161, 0.073, -0.064, 0.025],
      [-0.018, 0.103, -0.092, 0.041],
      [0.135, 0.118, -0.108, 0.052],
      [0.237, 0.102, -0.102, 0.048],
      [0.341, 0.078, -0.072, 0.038],
      [0.437, 0.035, -0.035, 0.023],
      [0.5, 0.007, -0.013, 0.005],
    ],
    "x",
    8,
  );
  loft(
    [
      [-0.115, -0.481, -0.5, 0.001],
      [-0.066, -0.397, -0.447, 0.004],
      [0, -0.314, -0.377, 0.008],
      [0.066, -0.397, -0.447, 0.004],
      [0.115, -0.481, -0.5, 0.001],
    ],
    "y",
    4,
  );
  loft(
    [
      [0.058, 0.185, -0.195, 0.008],
      [0.136, 0.043, 0.022, 0.002],
    ],
    "y",
    4,
  );
  loft(
    [
      [-0.102, -0.062, -0.131, 0.001],
      [-0.045, 0.018, -0.215, 0.007],
    ],
    "y",
    4,
  );
  paired(
    [
      [0.041, 0.236, 0.159, 0.014, -0.016],
      [0.089, 0.049, 0.016, 0.003, -0.052],
    ],
    4,
  );
}

// Rainbow runner. A torpedo-shaped trunk narrows to a thin keel in
// front of a deeply forked tail. Finlets share the body geometry and
// disappear in the two lower detail levels.
function runnerBody(loft, paired) {
  loft([
    [-0.323, 0.014, -0.014, 0.008],
    [-0.263, 0.026, -0.023, 0.018],
    [-0.157, 0.047, -0.051, 0.032],
    [0.006, 0.068, -0.074, 0.044],
    [0.132, 0.079, -0.076, 0.052],
    [0.245, 0.071, -0.066, 0.049],
    [0.34, 0.055, -0.051, 0.04],
    [0.436, 0.029, -0.029, 0.021],
    [0.5, 0.009, -0.013, 0.006],
  ]);
  tailFin(loft, 0.137, 0.137);
  // Short first dorsal followed by the longer swept dorsal and anal fins.
  loft(
    [
      [0.066, 0.178, 0.061, 0.008],
      [0.105, 0.135, 0.092, 0.003],
      [0.116, 0.117, 0.108, 0.001],
    ],
    "y",
    6,
  );
  for (const side of [-1, 1]) {
    const fin = (rings) => loft(side === 1 ? rings : rings.reverse(), "y", 6);
    fin([
      [0.041 * side, 0.006, -0.196, 0.008],
      [0.068 * side, -0.002, -0.114, 0.005],
      [0.103 * side, -0.035, -0.081, 0.003],
      [0.117 * side, -0.063, -0.078, 0.001],
    ]);
    for (const [x, y] of [
      [-0.215, 0.033],
      [-0.259, 0.023],
    ]) {
      fin([
        [y * side, x + 0.017, x - 0.014, 0.003],
        [(y + 0.023) * side, x - 0.006, x - 0.02, 0.001],
      ]);
    }
  }
  paired(
    [
      [0.045, 0.237, 0.174, 0.012, -0.008],
      [0.068, 0.154, 0.081, 0.007, -0.018],
      [0.08, 0.076, 0.052, 0.002, -0.024],
    ],
    6,
  );
}

// Scombrids have a stiff, tapering trunk, narrow caudal peduncle and
// crescent tail. Dogtooth tuna have the longer jaw and a slimmer trunk.
// The second loft is the tail for the low-detail silhouette.
function tunaBody(loft, paired, dogtooth = false) {
  const girth = dogtooth ? 1 : 1.18;
  loft(
    [
      [-0.355, 0.011, -0.012, 0.008],
      [-0.325, 0.013, -0.014, 0.009],
      [-0.286, 0.019, -0.019, 0.013],
      [-0.213, 0.033, -0.032, 0.023],
      [-0.14, 0.047, -0.045, 0.036],
      [-0.06, 0.063, -0.064, 0.05],
      [0.04, 0.079, -0.081, 0.062],
      [0.136, 0.087, -0.088, 0.067],
      [0.228, 0.084, -0.083, 0.066],
      [0.302, 0.074, -0.074, 0.056],
      [0.371, 0.055, -0.059, 0.041],
      [0.429, 0.035, -0.04, 0.03],
      [0.467, 0.017, -0.026, 0.018],
      [0.491, 0.008, -0.013, 0.009],
      [0.5, 0.001, -0.004, 0.002],
    ].map(([x, hi, lo, w]) => {
      const k = x < -0.14 || x > 0.302 ? 1 : girth;
      return [x, hi * k, lo * k, w * k];
    }),
    "x",
    16,
  );
  const blade = [
    [0, -0.332, -0.385, 0.011],
    [0.036, -0.358, -0.398, 0.007],
    [0.077, -0.395, -0.426, 0.005],
    [0.127, -0.449, -0.467, 0.003],
    [0.16, -0.492, -0.5, 0.001],
  ];
  loft(
    [
      ...blade
        .slice(1)
        .reverse()
        .map(([y, ...v]) => [-y, ...v]),
      ...blade,
    ],
    "y",
    8,
  );
  // Horizontal keels catch light on either side of the tail stock.
  paired(
    [
      [0.007, -0.267, -0.38, 0.005],
      [0.014, -0.292, -0.364, 0.003],
      [0.023, -0.326, -0.357, 0.001],
    ],
    6,
  );
  paired(
    [
      [0.052, 0.279, 0.217, 0.015, -0.013],
      [0.078, 0.206, 0.156, 0.01, -0.027],
      [0.098, 0.122, 0.094, 0.005, -0.035],
      [0.101, 0.077, 0.073, 0.001, -0.035],
    ],
    8,
  );
  // Broad first dorsal slopes back towards the second.
  loft(
    [
      [0.067 * girth, 0.242, -0.015, 0.008],
      [0.086 * girth, 0.221, 0.043, 0.005],
      [0.114 * girth, 0.191, 0.127, 0.004],
      [0.143 * girth, 0.161, 0.153, 0.001],
    ],
    "y",
    8,
  );
  for (const side of [1, -1]) {
    const fin = (rings) => loft(side === 1 ? rings : rings.reverse(), "y", 6);
    const offset = side < 0 ? -0.016 : 0;
    fin([
      [0.043 * side, -0.005 + offset, -0.138 + offset, 0.006],
      [0.074 * side, -0.029 + offset, -0.108 + offset, 0.004],
      [0.106 * side, -0.077 + offset, -0.116 + offset, 0.003],
      [0.137 * side, -0.124 + offset, -0.131 + offset, 0.001],
    ]);
    const count = dogtooth ? (side === 1 ? 7 : 6) : 8;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1),
        x = -0.147 - 0.157 * t,
        y = 0.043 - 0.03 * t;
      fin([
        [side * y, x + 0.011, x - 0.011, 0.003],
        [side * (y + 0.013), x - 0.004, x - 0.016, 0.002],
        [side * (y + 0.019), x - 0.017, x - 0.021, 0.0007],
      ]);
    }
  }
}
function dogtoothBody(loft, paired) {
  tunaBody(loft, paired, true);
}

export {
  tunaBody,
  dogtoothBody,
  runnerBody,
  animalGeometry,
  whaleShark,
  leopardShark,
  manta,
  reefFish,
  pectorals,
  tailFin,
  discFish,
  triggerBody,
  boxfishBody,
  wrasseProfile,
  pufferBody,
  elongatedFish,
  pinnateBatfish,
  longfinBody,
  orbicularBody,
  ribbonBody,
  trevally,
  scadBody,
};
