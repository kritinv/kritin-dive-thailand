import { test } from "node:test";
import assert from "node:assert/strict";
import { Scene, Vector3 } from "three";
import { createSwimmer } from "../src/controls/swimming.js";
import { createDivers } from "../src/divers/divers.js";

test("a fin strike retries trim without committing intermediate skeleton poses", () => {
  const scene = new Scene();
  const stroke = {
    ...createSwimmer().stroke,
    phase: 1.35,
    forward: 0.83,
    side: -0.24,
  };
  const pose = { heading: 0.51, pitch: -0.26, speed: 0.78, stroke };
  scene.userData.party = {
    positions: [new Vector3(3, -11, 9), new Vector3()],
    states: [pose],
  };
  const probes = [];
  let obstacle;
  createDivers(
    scene,
    {},
    () => -30,
    (p) => {
      probes.push(p.clone());
      if (obstacle && p.distanceTo(obstacle) < 0.01) p.y += 0.3;
    },
  );
  const [guide] = scene.userData.buddies;
  const dt = 1 / 30;
  scene.userData.drawGuide(1, dt);
  // The open-water pass samples the pack twice, then each leg four times.
  assert.equal(probes.length, 10);
  const open = probes.splice(0);
  obstacle = open[5];

  let commits = 0;
  const update = guide.updateMatrixWorld.bind(guide);
  guide.updateMatrixWorld = (force) => {
    commits++;
    update(force);
  };
  scene.userData.drawGuide(1 + dt, dt);
  assert.equal(commits, 1);
  assert.deepEqual(probes.slice(0, 6), open.slice(0, 6));
  assert.equal(probes.length, 16);
  assert.ok(guide.rotation.x < pose.pitch);

  // A fresh traversal should change neither the skin binding nor any joint,
  // including the head and arms that the collision probes never visited.
  const matrices = () => [
    guide.bindMatrixInverse.clone(),
    ...guide.skeleton.bones.map((b) => b.matrixWorld.clone()),
  ];
  const final = matrices();
  update(true);
  assert.deepEqual(matrices(), final);
});
