import { entries } from "./entries.js";

// Horizontal coordinates in the synthetic scene, shared between geometry,
// dive planning AI and charts. These offsets have no GPS interpretation.
export function lineFoot(site) {
  const entry = entries[site.index];
  if (!entry?.line || entry.point == null) return null;
  const [, x, , z] = site.points[entry.point];
  return (
    { 6: [-2, 18], 10: [2, 46], 11: [-2.2, 18], 40: [2.11, -27.32] }[
      site.index
    ] ?? [x, z]
  );
}
export function approach(site) {
  // Keep the daylight opening clear of the keel. This anchorage is inferred.
  if (site.index === 42) return [9.8, 24];
  // Approach Los Islotes over sand, clear of both haul-out ledges.
  if (site.index === 45) return [10, 38];
  const anchor = lineFoot(site);
  if (anchor) {
    const [x, z] = anchor;
    return site.index === 40 ? [x, z] : [x + 0.49, z + 0.28];
  }
  return [site.spawn[0], site.spawn[2]];
}
