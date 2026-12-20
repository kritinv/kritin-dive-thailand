import * as T from "three";
import { coralSpecies } from "../marine/reef/coral-species.js";
import * as profiles from "../marine/fish/fish-species.js";

const fish = new Map(
  [
    ...profiles.residents,
    ...Object.values(profiles).filter((p) => p?.build && p.name),
  ].map((p) => [p.name, p]),
);
export function scientific(name) {
  return fish.get(name)?.scientificName ?? "";
}
const reefProfiles = new Map(
  coralSpecies.map((form) => [form.scientificName, form]),
);
export function fieldMarks(name) {
  const coral = reefProfiles.get(name);
  if (!coral) return fish.get(name)?.fieldMarks ?? "";
  const form = { 2: "Branching coral", 4: "Plate coral", 8: "Massive coral" }[
    coral.category
  ];
  return [form, coral.depthRange && coral.depthRange.join("–") + " m in game"]
    .filter(Boolean)
    .join(" · ");
}
const basis = new T.Matrix4(),
  sphere = new T.Sphere(),
  cursor = new T.Vector2();
const ray = new T.Raycaster(),
  proxy = new T.Mesh(),
  hits = [];
const silhouette = new T.MeshBasicMaterial({ side: T.DoubleSide });

// Ordinary InstancedMesh.raycast walks every triangle batch. First test
// each visible instance's bounding sphere and visit only potential hits.
export function pickLife(scene, camera, x, y, range = 21) {
  ray.setFromCamera(cursor.set(x, y), camera);
  ray.far = range;
  let winner = null;
  for (const m of scene.children) {
    if (
      !m.visible ||
      !m.isInstancedMesh ||
      (!m.name && !m.userData.reefLabel) ||
      !m.count
    )
      continue;
    const g = m.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    proxy.geometry = g;
    proxy.material = silhouette;
    const mask = g.attributes.coverage;
    const trailing = m.material?.userData?.chaseCamera?.value;
    for (let i = 0; i < m.count; i++) {
      if (mask) {
        // The coarser reef mesh draws the complement of its partner's
        // screen-door mask. A value of -0.1 still covers 90% of its pixels.
        const coverage = mask.getX(i);
        if ((coverage < 0 ? 1 + coverage : coverage) < 0.35) continue;
      }
      m.getMatrixAt(i, basis);
      proxy.matrixWorld.multiplyMatrices(m.matrixWorld, basis);
      sphere.copy(g.boundingSphere).applyMatrix4(proxy.matrixWorld);
      if (
        !ray.ray.intersectsSphere(sphere) ||
        sphere.center.distanceTo(ray.ray.origin) - sphere.radius > ray.far ||
        (trailing && profiles.coveredByLens(proxy.matrixWorld, ray.ray.origin))
      )
        continue;
      hits.length = 0;
      proxy.raycast(ray, hits);
      for (const hit of hits)
        if (hit.distance < ray.far) {
          ray.far = hit.distance;
          winner = {
            name: m.name || m.userData.reefLabel,
            reef: m.userData.reefLabel,
            form: m.userData.growthForm,
            length:
              (fish.has(m.name) || m.userData.den) && !m.userData.reefLabel
                ? Math.hypot(...proxy.matrixWorld.elements.slice(0, 3))
                : undefined,
            depth: -hit.point.y,
            distance: hit.distance,
          };
        }
    }
  }
  proxy.geometry = null;
  hits.length = 0;
  if (!winner) return null;
  ray.far = Math.max(0, ray.far - 0.035);
  for (const m of scene.children) {
    if (
      !m.isMesh ||
      m.isInstancedMesh ||
      !m.visible ||
      !m.material?.fog ||
      m.material.transparent
    )
      continue;
    m.raycast(ray, hits);
    if (hits.length) return null;
  }
  return winner;
}

export function fieldNotes(item) {
  const f = fish.get(item.name);
  if (reefProfiles.has(item.form))
    return [item.form, fieldMarks(item.form), ""];
  if (item.reef)
    return [
      item.form || item.name,
      item.form && item.form !== item.reef ? item.reef : "Reef life",
      "Attached to the reef",
    ];
  const length = item.length ?? f?.length;
  const size = length
    ? length >= 1
      ? length.toFixed(1) + " m"
      : Math.round(length * 100) + " cm"
    : "";
  const behavior = f?.schooling
    ? "Schooling"
    : /triggerfish/i.test(item.name)
      ? "Reef patrol"
      : f?.graze
        ? "Grazing"
        : f?.pursuit || f?.hunting
          ? "Hunting"
          : f?.hovering
            ? "Hovering"
            : f?.count > 4
              ? "Schooling"
              : f?.reefRange
                ? "Reef resident"
                : "";
  return [
    item.name,
    f?.scientificName || "",
    [size, behavior, f?.reefRange ? f.reefRange.join("–") + " m" : ""]
      .filter(Boolean)
      .join(" · "),
  ];
}
export function inspection(view, popover, select) {
  const sight = new T.Raycaster(),
    target = new T.Vector3();
  let last, lastX, lastY, press;
  function coords(x, y) {
    const r = view.getBoundingClientRect();
    return cursor.set(
      (2 * (x - r.left)) / r.width - 1,
      1 - (2 * (y - r.top)) / r.height,
    );
  }
  function nearby(x, y) {
    return (
      last &&
      Math.hypot(x - lastX, y - lastY) < 12 &&
      performance.now() < linger
    );
  }
  let pointer,
    deadline = 0,
    linger = 0;
  const [title, latin, notes, where] = popover.children;
  function clear() {
    pointer = null;
    popover.hidden = true;
    linger = 0;
  }
  view.addEventListener("pointerleave", clear);

  view.addEventListener("pointermove", (e) => {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 7)
      press = null;
    if (e.buttons || e.pointerType === "touch") return;
    pointer = { x: e.clientX, y: e.clientY };
  });
  view.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    const { x, y } = coords(e.clientX, e.clientY);
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      hit: select?.pick(x, y) ?? (nearby(e.clientX, e.clientY) ? last : null),
    };
    clear();
  });
  view.addEventListener("pointercancel", () => {
    press = null;
  });
  view.addEventListener("pointerup", (e) => {
    const record = press;
    press = null;
    if (
      !record ||
      record.id !== e.pointerId ||
      Math.hypot(e.clientX - record.x, e.clientY - record.y) >= 8
    )
      return;
    if (record.hit) select.open(record.hit, e);
  });
  return {
    clear,
    aim(camera, floor, macro, third) {
      if (!pointer) return null;
      const { x, y } = pointer;
      sight.setFromCamera(coords(x, y), camera);
      const line = sight.ray;
      let reach = nearby(x, y) ? last.distance : 0;
      if (!reach) {
        const end = macro ? 2 : 11;
        for (
          let t = macro ? 0.19 : third ? 2.5 : 0.6;
          t <= end;
          t += macro ? 0.08 : 0.18
        ) {
          line.at(t, target);
          if (target.y <= floor(target.x, target.z)) {
            reach = t;
            break;
          }
        }
      }
      return line.at(reach || (macro ? 0.58 : third ? 6.6 : 4.4), target);
    },
    update(scene, camera, visibility) {
      if (!pointer) return;
      const t = performance.now();

      if (t < deadline) return;
      deadline = t + 142;
      const { x, y } = pointer,
        r = view.getBoundingClientRect();
      const item = pickLife(
        scene,
        camera,
        (2 * (x - r.left)) / r.width - 1,
        1 - (2 * (y - r.top)) / r.height,
        Math.min(24, visibility * 1.2),
      );
      if (!item) {
        if (t > linger) popover.hidden = true;
        return;
      }
      last = item;
      lastX = x;
      lastY = y;
      linger = t + 230;
      const [label, scientific, description] = fieldNotes(item);
      title.textContent = label;
      latin.textContent = scientific;
      notes.textContent = [description, fish.get(item.name)?.fieldMarks]
        .filter(Boolean)
        .join("\n");
      where.textContent =
        Math.max(0, item.depth).toFixed(1) +
        " m deep · " +
        item.distance.toFixed(1) +
        " m away";
      popover.hidden = false;
      popover.style.left =
        Math.max(
          6,
          Math.min(
            innerWidth - popover.offsetWidth - 6,
            x + popover.offsetWidth + 26 > innerWidth
              ? x - popover.offsetWidth - 16
              : x + 16,
          ),
        ) + "px";
      popover.style.top =
        Math.max(
          6,
          Math.min(
            innerHeight - popover.offsetHeight - 6,
            y > innerHeight * 0.6 ? y - popover.offsetHeight - 12 : y + 18,
          ),
        ) + "px";
    },
  };
}
