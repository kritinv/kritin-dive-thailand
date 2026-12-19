import * as THREE from "three";
import { animal } from "./animals/shared/body.js";
import { ribbontailRay } from "./animals/bluespotted-ribbontail-ray.js";
import { blacktipShark } from "./animals/blacktip-reef-shark.js";
import { bandedSeaKrait } from "./animals/banded-sea-krait.js";
import { greenTurtle } from "./animals/green-sea-turtle.js";
import { hawksbillTurtle } from "./animals/hawksbill-turtle.js";
import { giantMoray } from "./animals/giant-moray.js";
import { whiteEyedMoray } from "./animals/white-eyed-moray.js";
import { devilFirefish } from "./animals/devil-firefish.js";
import { redLionfish } from "./animals/red-lionfish.js";
// Register in stable draw order to retain the same photo and inventory picks.
const species = [
  ribbontailRay,
  blacktipShark,
  greenTurtle,
  hawksbillTurtle,
  bandedSeaKrait,
  giantMoray,
  whiteEyedMoray,
  devilFirefish,
  redLionfish,
];

const TAU = 2 * Math.PI;
const { sin, cos } = Math;
export function createExtras(scene, site, floor) {
  const groups = [];
  const pose = new THREE.Object3D();

  const [sx, depth, sz] = site.spawn;

  const h = (site.heading * TAU) / 360;
  const near = [sx + 4.5 * sin(h), depth + 2, sz - 4.5 * cos(h)];
  const anchors = [near, ...site.points.map((point) => point.slice(1))];

  for (const model of species) {
    const motions = model.motions(site, floor, anchors).filter(Boolean);
    if (!motions.length) continue;
    const mesh = animal(scene, model, motions.length);
    groups.push({ mesh, motions });
  }
  return function update(time, camera) {
    for (const { mesh, motions } of groups) {
      const gesture = mesh.geometry.attributes.gesture;
      for (let i = 0; i < motions.length; i++) {
        motions[i](pose, time, camera.position, gesture, i);
        pose.updateMatrix();
        mesh.setMatrixAt(i, pose.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      gesture.needsUpdate = true;
    }
  };
}
