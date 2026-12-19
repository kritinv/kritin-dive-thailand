import * as T from "three";
import { anatomy } from "./animals/shared/medusa.js";
import { vertex, fragment } from "./animals/shared/medusa-shader.js";
import { boxJellyfish } from "./animals/box-jellyfish.js";
import { cyaneaJellyfish } from "./animals/cyanea-jellyfish.js";
import { seaNettle } from "./animals/sea-nettle.js";
import { whiteSpottedJellyfish } from "./animals/white-spotted-jellyfish.js";

// Local sightings inform the choice of form. See docs/jellyfish.md for the
// distinction between a site observation and a regional anatomical reference.
const species = [
  boxJellyfish,
  cyaneaJellyfish,
  seaNettle,
  whiteSpottedJellyfish,
];
const { sin, cos, PI } = Math;

export function createJellies(scene, site, floor) {
  const model = species.find((s) => s.sightings[site.index]);
  if (!model) {
    const idle = () => {};
    idle.view = () => null;
    return idle;
  }

  const local = model.sightings[site.index];
  const { name, pulse, focus, offset, reach } = model;
  const visit = site.encounters?.group(name, local.length, "jelly");
  const uniforms = {
    time: { value: 0 },
    density: { value: site.fog },
    flow: { value: new T.Vector2() },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    defines: { PULSE: pulse.toFixed(4) },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: vertex,
    fragmentShader: fragment(model),
  });
  const mesh = new T.InstancedMesh(anatomy(model), material, local.length);
  mesh.name = name;
  mesh.userData.jellyfish = true;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  // Transparent tissue blends over the underside of the ocean surface.
  mesh.renderOrder = 2;
  scene.add(mesh);
  const pose = new T.Object3D(),
    target = new T.Vector3();
  const drift = new T.Vector2(),
    flow = uniforms.flow.value;
  // Look across the Losin plateaus to avoid framing large passing sharks
  // directly behind these much smaller animals in the photo finder.

  const across = model.viewAngles?.[site.index] ?? 0;
  const heading = ((site.heading + across) * PI) / 180;
  let previous = 0;
  function update(time, camera, current, density = 1) {
    const dt = Math.max(0, Math.min(0.25, time - previous));
    previous = time;
    uniforms.time.value = time;
    uniforms.density.value = scene.fog?.density ?? site.fog ?? 0.06;
    mesh.count = density > 0 ? (visit?.count() ?? local.length) : 0;
    flow.x = T.MathUtils.damp(flow.x, current?.x || 0, 1.15, dt);
    flow.y = T.MathUtils.damp(flow.y, current?.z || 0, 1.15, dt);
    // Keep this encounter in the same patch of water. A slow return flow
    // prevents a visiting jelly from drifting into the island or off the map.
    drift
      .multiplyScalar(Math.exp(-dt / 11))
      .addScaledVector(flow, 0.48 * dt)
      .clampLength(0, 3.25);
    let near = false;
    for (const [i, [east, depth, south, width]] of local.entries()) {
      const phase = i * 2.399963,
        stroke = time * pulse + phase;
      const slow = time * 0.119 + phase;
      const x = east + drift.x + 0.42 * sin(slow) + 0.19 * sin(slow * 1.89);
      const z =
        south + drift.y + 0.31 * sin(slow * 1.31) - 0.25 * sin(slow * 0.58);
      const beat = 0.108 * width * sin(stroke - 0.83);
      const y =
        -depth +
        beat +
        0.345 * sin(0.19 * time + phase) +
        0.143 * sin(0.31 * time + phase);
      const above = floor(x, z) + 1.32 + width * (reach + 0.44);
      pose.position.set(x, Math.min(-2.38, Math.max(y, above)), z);
      pose.rotation.set(
        0.16 * cos(slow * 1.28) + 0.032 * sin(stroke),
        0.51 + slow * 0.56 + 0.37 * sin(slow),
        0.136 * sin(slow * 1.2) - 0.024 * cos(stroke),
        "YXZ",
      );
      pose.scale.setScalar(width);
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
      if (!i) target.copy(pose.position);
      if (!camera || camera.position.distanceToSquared(pose.position) < 24 * 24)
        near = true;
    }
    mesh.visible = near && mesh.count > 0;
    mesh.instanceMatrix.needsUpdate = true;
  }
  // A close, slightly upward view leaves room below the rim for the arms.
  // Capture on demand as the perspective follows the actual animal's drift.
  update.view = () => {
    if (visit ? !visit.count() : !mesh.count) return null;
    const width = local[0][3],
      distance = width * focus;
    const x = target.x - Math.sin(heading) * distance,
      z = target.z + Math.cos(heading) * distance;
    const depth = -target.y + width * offset;
    return [name, x, depth, z, heading, 0.055];
  };
  update(0);
  return update;
}
