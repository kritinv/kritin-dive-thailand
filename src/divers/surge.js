import * as T from "three";
import { generator } from "../environment/terrain.js";

// A dissipating swirl of entrained particles follows the hands. The same
// world-space front is sampled by fish, independent of the active camera.
export function createSurge(scene) {
  const rand = generator(317);
  const n = 336;
  const seeds = Array.from({ length: n }, () => [
    rand() * 6.283,
    rand() ** 0.41,
    rand() - 0.5,
  ]);
  const points = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(n * 3), 3);
  points.setAttribute("position", pos);
  const material = new T.PointsMaterial({
    color: 0xd0faff,
    transparent: true,
    depthWrite: false,
    size: 0.015,
  });
  const cloud = new T.Points(points, material);
  cloud.frustumCulled = false;
  cloud.visible = false;
  scene.add(cloud);
  const pulse = (scene.userData.pulse = {
    id: 0,
    center: cloud.position,
    forward: new T.Vector3(),
    stroke: 0,
    radius: 0,
    power: 0,
  });
  let start = -Infinity;
  const origin = new T.Vector3();
  const reset = () => {
    start = -Infinity;
    cloud.visible = false;
    pulse.power = pulse.stroke = 0;
  };
  return {
    reset,
    push(time, diver, heading, pitch) {
      if (time - start < 1.32) return;
      start = time;
      pulse.id++;
      cloud.rotation.set(pitch, -heading, 0, "YXZ");
      pulse.forward.set(0, 0, -1).applyQuaternion(cloud.quaternion);
      origin.copy(diver);
      origin.y -= 0.16;
    },
    update(time, current) {
      const age = time - start;
      if (age >= 1.65) {
        if (cloud.visible) reset();
        return;
      }
      pulse.stroke = Math.sin(Math.min(age / 0.68, 1) * Math.PI) ** 2;
      const t = age / 1.65,
        reach = 0.32 + 4.8 * t * (1.8 - 0.8 * t);
      pulse.radius = 0.49 + reach * 0.31;
      pulse.power =
        Math.sin(Math.PI * Math.min(1, t * 1.4) * 0.5) * (1 - t * t) * 1.38;
      cloud.position
        .copy(origin)
        .addScaledVector(pulse.forward, reach)
        .addScaledVector(current, age * 0.5);
      cloud.visible = true;
      material.opacity = 0.64 * (1 - t) ** 1.53;
      for (let i = 0; i < n; i++) {
        const [angle, d, noise] = seeds[i],
          a = angle + age * (1.6 - d),
          r =
            d *
            pulse.radius *
            (0.75 + 0.12 * Math.sin(angle * 4 + age * 3 + noise));
        pos.setXYZ(
          i,
          r * Math.cos(a),
          r * Math.sin(a) + age * 0.08,
          noise * (0.11 + t * 1.6) + 0.28 * r,
        );
      }
      pos.needsUpdate = true;
    },
  };
}
