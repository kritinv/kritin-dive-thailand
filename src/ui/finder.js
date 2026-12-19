import { MathUtils, Matrix4, Vector3 } from "three";

// The roster groups regional meshes by growth form. Preserve the exact
// binomial when one was requested, even within a mixed colony.
const forms = [
  ["Soft coral", "Leather coral"],
  ["Sea fan"],
  ["Branching coral", "Staghorn coral", "Finger coral", "Cauliflower bush"],
  ["Tube sponge"],
  [
    "Plate or table coral",
    "Plate coral",
    "Table coral",
    "Scroll coral",
    "Montipora shelves",
    "Cabbage coral",
    "Pavona fronds",
  ],
  ["Anemone"],
  ["Sea urchin", "Long-spined urchin"],
  ["Sea whip"],
  [
    "Massive coral",
    "Boulder coral",
    "Lobed coral",
    "Diploastrea dome",
    "Porites helmet",
    "Platygyra maze",
    "Galaxea cups",
    "Mushroom disk",
  ],
];

function realCenter(mesh, index, pose, point) {
  const g = mesh.geometry;
  if (!g.boundingSphere) g.computeBoundingSphere();
  mesh.getMatrixAt(index, pose);
  pose.premultiply(mesh.matrixWorld);
  return point.copy(g.boundingSphere.center).applyMatrix4(pose);
}

// Jumping to a reef outside the frustum must use its permanent colony
// records. The three LOD batches only retain the current camera's subset.
export function findOtherLife(
  name,
  scene,
  site,
  floor,
  collide,
  diver,
  density = 1,
) {
  const candidates = [];
  const kind = forms.findIndex(([label]) => name === label);
  const fish = name === "Pink anemonefish";
  if (fish && density > 0) {
    for (const point of scene.userData.anemones ?? [])
      candidates.push({ point, radius: 0.24 });
  } else {
    for (const colony of scene.userData.colonies ?? []) {
      if (colony.speciesIndex !== kind && colony.scientificName !== name)
        continue;
      const point = colony.transform
        ? new Vector3(0, 0.2, 0).applyMatrix4(colony.transform)
        : colony.p;
      candidates.push({
        point,
        radius: Math.max(0.24, (colony.scale ?? 1) * 0.58),
      });
    }
  }
  if (!candidates.length && density > 0) {
    const pose = new Matrix4();
    for (const mesh of scene.children) {
      if (!mesh.visible || !mesh.isInstancedMesh || mesh.name !== name)
        continue;
      for (let i = 0; i < mesh.count; i++) {
        const point = realCenter(mesh, i, pose, new Vector3());
        const radius = Math.max(
          0.28,
          mesh.geometry.boundingSphere.radius * pose.getMaxScaleOnAxis(),
        );
        candidates.push({ point, radius });
      }
    }
  }
  candidates.sort(
    (a, b) =>
      a.point.distanceToSquared(diver) - b.point.distanceToSquared(diver),
  );
  const lens = new Vector3(),
    probe = new Vector3(),
    test = new Vector3();
  function clear(point) {
    const steps = Math.ceil(lens.distanceTo(point) / 0.21);
    for (let j = 0; j < steps; j++) {
      probe.lerpVectors(lens, point, j / steps);
      if (probe.y < floor(probe.x, probe.z) + 0.06) return false;
      test.copy(probe);
      collide?.(test);
      // Only the lens needs room for a full diver. Sight lines can pass
      // close to rock faces and through the opening of a moray's shelter.
      if (test.distanceToSquared(probe) > (j ? 0.31 : 0.001) ** 2) return false;
    }
    return true;
  }
  for (const { point, radius } of candidates) {
    // A few shelf colonies extend beyond the playable radius. Aim from
    // inside the boundary, keeping the diver within the permitted area.
    const inset =
      Math.hypot(point.x, point.z) - (site.radius ?? Infinity) + 0.75;
    const distance = Math.max(1.25, radius * 2.5, inset);
    const bearing =
      inset > 0
        ? Math.atan2(-point.x, -point.z)
        : Math.atan2(diver.x - point.x, diver.z - point.z);
    for (const step of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const a = bearing + (step * Math.PI) / 4;
      lens.set(
        point.x + distance * Math.sin(a),
        point.y + Math.max(0.48, 1.18 * inset),
        point.z + distance * Math.cos(a),
      );
      if (
        Math.hypot(lens.x, lens.z) > site.radius - 0.55 ||
        site.coastBlocked?.(lens.x, lens.z, 0.5)
      )
        continue;
      lens.y = Math.max(lens.y, floor(lens.x, lens.z) + 1.12);
      if (
        !Number.isFinite(lens.y) ||
        lens.y > -0.6 ||
        lens.y - point.y > Math.max(2.4, 1.25 * inset) ||
        !clear(point)
      )
        continue;
      const angle = 2 * Math.atan2(radius * 1.5, lens.distanceTo(point));
      return [
        name,
        lens.x,
        -lens.y,
        lens.z,
        Math.atan2(point.x - lens.x, lens.z - point.z),
        Math.atan2(point.y - lens.y, distance),
        MathUtils.clamp(MathUtils.radToDeg(angle), 19, 58),
      ];
    }
  }
  return null;
}

export function focusMark(el) {
  const pose = new Matrix4(),
    world = new Vector3(),
    screen = new Vector3();
  const previous = new Vector3(),
    winner = new Vector3(),
    nearest = new Vector3();
  let subject, labels, until, tracking;
  function clear() {
    subject = null;
    tracking = false;
    el.hidden = true;
  }
  return {
    clear,
    start(name, time) {
      clear();
      subject = name;
      labels = forms.find(([label]) => name === label) ?? [name];
      until = time + 5;
    },
    draw(scene, camera, time) {
      if (!subject) return;
      if (time >= until) {
        clear();
        return;
      }
      let best = Infinity;
      for (const mesh of scene.children) {
        if (!mesh.visible || !mesh.isInstancedMesh || !mesh.count) continue;
        const { growthForm, reefLabel } = mesh.userData;
        if (
          mesh.name !== subject &&
          !labels.includes(growthForm) &&
          !labels.includes(reefLabel)
        )
          continue;
        const coverage = mesh.geometry.attributes.coverage;
        for (let i = 0; i < mesh.count; i++) {
          if (coverage && coverage.getX(i) < 0.35) continue;
          realCenter(mesh, i, pose, world);
          screen.copy(world).project(camera);
          if (
            Math.abs(screen.x) >= 1 ||
            Math.abs(screen.y) >= 1 ||
            Math.abs(screen.z) >= 1
          )
            continue;
          // Instances can switch LOD or be reordered. Track continuity
          // in world space rather than locking onto a stale index.
          const score = tracking
            ? previous.distanceToSquared(world)
            : screen.x ** 2 +
              screen.y ** 2 +
              0.0001 * world.distanceToSquared(camera.position);
          if (score >= best) continue;
          best = score;
          winner.copy(screen);
          nearest.copy(world);
        }
      }
      el.hidden = !Number.isFinite(best);
      if (el.hidden) return;
      previous.copy(nearest);
      tracking = true;
      el.style.left = 50 * (1 + winner.x) + "%";
      el.style.top = 50 * (1 - winner.y) + "%";
    },
  };
}
