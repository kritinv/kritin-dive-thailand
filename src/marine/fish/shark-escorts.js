import * as T from "three";
import golden from "./checklist/gnathanodon-speciosus.js";
import { remora, skin } from "./fish-species.js";
import { animalGeometry } from "./fish-geometry.js";

// See docs/shark-motion.md. Local +X points at the snout, +Z across the
// body. Positions are in host lengths. Fish lengths are in metres.
// The first three ride using their dorsal discs, the others swim freely.
// [station, height, lateral offset, total length, roll when attached]
const riders = [
  [0.165, 0.013, 0.082, 0.47, -Math.PI / 2],
  [0.245, -0.068, 0, 0.51, 0],
  [0.115, 0.013, -0.076, 0.42, Math.PI / 2],
  [0.355, -0.012, 0.134, 0.39],
  [-0.092, -0.114, -0.057, 0.46],
  [0.31, -0.02, -0.145, 0.52],
  [-0.135, 0.009, 0.106, 0.43],
  [-0.223, 0.019, -0.138, 0.37],
];
const shoal = [
  [0.416, 0.043, 0.152, 0.211],
  [0.348, 0.065, -0.124, 0.189],
  [0.474, 0.025, -0.162, 0.236],
  [0.295, 0.028, 0.196, 0.217],
  [0.373, 0.083, 0.127, 0.163],
  [0.39, 0.006, -0.203, 0.204],
  [0.214, 0.072, -0.162, 0.215],
  [0.527, 0.024, 0.103, 0.184],
];

export function sharkEscorts(scene, clock, chaseCamera, hostMesh, length) {
  function batch(species, slots, count) {
    const geometry = animalGeometry(species.build, true);
    const beats = new T.InstancedBufferAttribute(
      new Float32Array(2 * count),
      2,
    );
    const effort = new T.InstancedBufferAttribute(
      new Float32Array(3 * count),
      3,
    );
    for (let i = 0; i < count; i++)
      beats.setXY(
        i,
        ((2 * Math.PI) / species.period) * (0.88 + 0.037 * i),
        i * 2.4,
      );
    geometry.setAttribute("beat", beats);
    geometry.setAttribute("effort", effort.setUsage(T.DynamicDrawUsage));
    const mesh = new T.InstancedMesh(
      geometry,
      skin(species, clock, null, chaseCamera),
      count,
    );
    mesh.boundingSphere = hostMesh.boundingSphere;
    mesh.name = species.name;
    mesh.visible = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    return { mesh, species, slots, effort };
  }
  const members = [
    batch(remora, riders, Math.min(8, Math.round(length) + 1)),
    batch(golden, shoal, Math.min(8, Math.ceil(length * 1.1))),
  ];
  const frame = new Float32Array(4);
  const local = new T.Object3D();
  const { sin, cos } = Math;
  function pose(host, spine, time, density) {
    for (const { mesh, slots, effort, species } of members) {
      mesh.count = host ? Math.round(mesh.instanceMatrix.count * density) : 0;
      mesh.visible = !!mesh.count;
      if (!mesh.visible) continue;
      const jack = species === golden;
      for (let i = 0; i < mesh.count; i++) {
        const [x, y, z, metres, roll] = slots[i];
        const size = metres / length;
        if (roll !== undefined) {
          // Anchor the centre of the disc rather than the fish midpoint.
          const [cx, cz, c, s] = spine.sample(x, frame);
          const along = -0.286 * size;
          const side = z + sin(roll) * -0.078 * size;
          local.position.set(
            cx + c * along - s * side,
            y - cos(roll) * 0.078 * size,
            cz + s * along + c * side,
          );
          local.rotation.set(roll, -Math.atan2(s, c), 0, "YZX");
        } else {
          // Loose escorts hold station by advancing and falling back. The
          // coordinated surge reaches the rear of the school slightly later.
          const t = time * (jack ? 1.5 : 0.93) + x * 3;
          const phase = t * (1 + 0.035 * i) + i * 2.4;
          const surge = 0.023 * sin(t) + 0.017 * sin(phase);
          const lift = 0.012 * cos(t * 0.81) + 0.009 * sin(phase * 1.28);
          const side = z + 0.016 * cos(phase) + 0.011 * sin(t * 0.87);
          const station = x + surge;
          const [cx, cz, c, s] = spine.sample(station, frame);
          // Continue forwards along the snout tangent when a juvenile
          // pulls ahead. The spine itself terminates at x=0.5.
          const lead = Math.max(0, station - 0.5);
          local.position.set(
            cx + c * lead - s * side,
            y + lift,
            cz + s * lead + c * side,
          );
          const yaw = 0.177 * sin(phase) - 0.112 * cos(t * 0.87);
          const pitch = 0.087 * cos(phase * 1.28) - 0.085 * sin(t * 0.81);
          local.rotation.set(
            -yaw * 0.73,
            -Math.atan2(s, c) + yaw,
            pitch,
            "YZX",
          );
          effort.setXYZ(
            i,
            0.35 + 0.16 * cos(t) + 0.16 * cos(phase),
            yaw * 2.8,
            0.46 * sin(phase),
          );
        }
        local.scale.setScalar(size);
        local.updateMatrix();
        mesh.setMatrixAt(i, local.matrix.premultiply(host));
      }
      mesh.instanceMatrix.needsUpdate = true;
      effort.needsUpdate = true;
    }
  }
  return { members, pose };
}
