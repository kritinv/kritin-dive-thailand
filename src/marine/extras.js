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

export function createExtras(scene, site, floor, settings = {}) {
  if (site.sea === "Gulf of California") return () => {};
  const groups = [];
  const pose = new THREE.Object3D();

  const [sx, depth, sz] = site.spawn;
  const h = (site.heading * TAU) / 360;
  const near = [sx + 4.5 * sin(h), depth + 2, sz - 4.5 * cos(h)];
  const anchors = [near, ...site.points.map((point) => point.slice(1))];

  for (const model of species) {
    const motions = model
      .motions(site, floor, anchors, scene.userData.reefContact)
      .filter(Boolean);
    if (!motions.length) continue;
    const mesh = animal(scene, model, motions.length);
    if (model.den) mesh.userData.den = true;
    groups.push({
      mesh,
      motions,
      visit: site.encounters?.group(model.name, motions.length, "other"),
    });
  }
  return function update(time, camera, density = 1) {
    for (const { mesh, motions, visit } of groups) {
      const gesture = mesh.geometry.attributes.gesture;
      const perShelter = mesh.userData.den;
      const capacity = perShelter
        ? motions.length
        : (visit?.count() ?? motions.length);
      let active = 0;
      for (let i = 0; i < capacity; i++) {
        if (perShelter && visit && !visit.present(i)) continue;
        motions[i](
          pose,
          time + (visit?.offset ?? 0),
          camera.position,
          gesture,
          active,
          settings.night,
        );
        pose.updateMatrix();
        mesh.setMatrixAt(active++, pose.matrix);
      }
      mesh.count = Math.round(active * density);
      mesh.visible = mesh.count > 0;
      mesh.instanceMatrix.needsUpdate = mesh.visible;
      gesture.needsUpdate = true;
    }
  };
}
