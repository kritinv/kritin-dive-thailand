import * as T from "three";
const key = "kritin-dive-log-v1";
let entries = {};
try {
  const saved = JSON.parse(
    localStorage.getItem(key) ?? localStorage.getItem("bluewater-log-v1"),
  );
  for (const [id, entry] of Object.entries(saved || {})) {
    if (!/^\d+$/.test(id) || !entry || typeof entry !== "object") continue;
    entries[id] = {
      spots: Number.isInteger(entry.spots)
        ? Math.max(0, Math.min(5, entry.spots))
        : 0,
      duration: Number.isFinite(entry.duration) ? entry.duration : undefined,
      deepest: Number.isFinite(entry.deepest) ? entry.deepest : 0,
      subject: typeof entry.subject === "string" ? entry.subject : undefined,
      inspected: Array.isArray(entry.inspected)
        ? entry.inspected.filter((name) => typeof name === "string")
        : [],
      species: Array.isArray(entry.species)
        ? entry.species.filter((name) => typeof name === "string")
        : [],
    };
  }
} catch {}
const memory = {};

export function logEntry(site) {
  return (entries[site.index] ??= {});
}
export function recordInspection(site, name) {
  const entry = logEntry(site);
  entry.inspected ??= [];
  if (!name || entry.inspected.includes(name)) return;
  entry.inspected.push(name);
  try {
    localStorage.setItem(key, JSON.stringify(entries));
  } catch {}
}
export function recordDive(site, found, maxDepth, elapsed) {
  const log = logEntry(site);
  log.spots = Math.max(log.spots || 0, found.size);
  log.deepest = Math.max(log.deepest || 0, maxDepth);
  log.duration = Math.max(log.duration || 0, elapsed);
  try {
    localStorage.setItem(key, JSON.stringify(entries));
  } catch {}
}

// Rank the animals in the frame by apparent length and distance from the
// optical centre. Reject fish hidden behind the bottom, rock or ship.
export function identify(scene, camera) {
  const world = new T.Vector3(),
    ndc = new T.Vector3(),
    matrix = new T.Matrix4();
  const candidates = [];
  const solids = [];
  for (const mesh of scene.children) {
    if (!mesh.visible || !mesh.isMesh) continue;
    if (!mesh.isInstancedMesh) {
      if (mesh.material.fog) solids.push(mesh);
      continue;
    }
    if (!mesh.name) continue;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      world.setFromMatrixPosition(matrix);
      const distance = world.distanceTo(camera.position);
      const size = matrix.getMaxScaleOnAxis();
      if (distance > 24 || size / distance < 0.035) continue;
      ndc.copy(world).project(camera);
      if (
        ndc.z > 1 ||
        ndc.z < 0 ||
        Math.abs(ndc.x) > 0.83 ||
        Math.abs(ndc.y) > 0.83
      )
        continue;
      // A close subject at the reticle should win over a much larger fish behind it.
      const focus =
        distance < 1.25 && Math.max(Math.abs(ndc.x), Math.abs(ndc.y)) < 0.36
          ? 2.2
          : 1;
      const score =
        (focus * size) / (distance * (0.16 + ndc.x ** 2 + ndc.y ** 2));
      candidates.push({
        score,
        size,
        distance,
        position: world.clone(),
        name: mesh.name,
      });
    }
  }
  const ray = new T.Raycaster();
  for (const item of candidates.sort((a, b) => b.score - a.score).slice(0, 6)) {
    ray.set(
      camera.position,
      item.position.clone().sub(camera.position).normalize(),
    );
    ray.far = item.distance - 0.05;
    if (!ray.intersectObjects(solids, false).length) return item;
  }
}

export function takePhoto(site, view, subject) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 216;
  const scale = Math.max(
    canvas.width / view.width,
    canvas.height / view.height,
  );
  const x = view.width * scale,
    y = view.height * scale;
  canvas.getContext("2d").drawImage(view, (384 - x) / 2, (216 - y) / 2, x, y);
  const snapshot = canvas.toDataURL("image/jpeg", 0.86);
  const entry = logEntry(site);
  memory[site.index] = snapshot;
  entry.subject = subject?.name;
  if (subject)
    entry.species = [...new Set([...(entry.species || []), subject.name])];
  try {
    localStorage.setItem(key + "-image-" + site.index, snapshot);
  } catch {}
}
export function thumbnail(site) {
  let url = memory[site.index];
  if (!url)
    try {
      url = localStorage.getItem(key + "-image-" + site.index);
    } catch {}
  return url?.startsWith("data:image/jpeg;base64,") ? url : null;
}
