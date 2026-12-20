import { Vector3 } from "three";

// Space pairs over the bed once. The grid is discarded after placement.
// Spacing is a visual density choice, not a survey of occupied colonies.
export function anemoneHomes(tips) {
  const cells = new Map();
  const spacing = 1.38;
  const homes = [];
  for (const [i, tip] of tips.entries()) {
    const x = Math.floor(tip.x / spacing);
    const z = Math.floor(tip.z / spacing);
    let taken = false;
    for (let u = x - 1; u <= x + 1 && !taken; u++)
      for (let v = z - 1; v <= z + 1 && !taken; v++) {
        const other = cells.get(u * 65536 + v);
        if (other)
          taken = other.some(
            (p) => p.distanceToSquared(tip) < spacing * spacing,
          );
      }
    if (taken) continue;
    const k = x * 65536 + z;
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(tip);
    homes.push({ tip, phase: i * 2.39996, distance: 0, visited: -Infinity });
  }
  // The drawing pool only holds 48 pairs. Reuse the nearest list while
  // hovering, and keep movement state with each host as the draw order changes.
  const nearby = [];
  const last = new Vector3(Infinity, 0, 0);
  function nearest(eye) {
    if (eye.distanceToSquared(last) > 0.025) {
      last.copy(eye);
      nearby.length = 0;
      for (const home of homes) {
        home.distance = eye.distanceToSquared(home.tip);
        if (home.distance < 95) nearby.push(home);
      }
      nearby.sort((a, b) => a.distance - b.distance);
    }
    return nearby;
  }
  return { tips: homes.map((h) => h.tip), nearest };
}
