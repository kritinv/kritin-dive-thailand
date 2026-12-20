import { entries } from "./entries.js";

// The Hardeep bow faces south. El Bajo's upper ridge follows the northwest
// transects in Jorgensen et al. Keep physics and saved links in local axes.
// Positive bearings also preserve wraparound on the current direction slider.
export const chartOffset = (site) =>
  site?.index === 40 ? 180 : site?.index === 46 ? 315 : 0;

// Horizontal coordinates in the synthetic scene, shared between geometry,
// dive planning AI and charts. These offsets have no GPS interpretation.
export function lineFoot(site) {
  const entry = entries[site.index];
  if (!entry?.line || entry.point == null) return null;
  // Sattakut's SAT3 and PTT3 offsets are rounded from the register,
  // treating the SAT1 wreck fix as the centre of our model. Hardeep's
  // two independent line bases are inferred beside the bow and stern.
  const custom = { 6: [-2, 18], 10: [2, 46], 11: [-42, 35], 40: [7.4, -29] }[
    site.index
  ];
  if (custom) return custom;
  if (site.lineBase) return site.lineBase;
  const [, x, , z] = site.points[entry.point];
  return [x, z];
}
export function secondaryLineFoot(site) {
  return { 11: [-35, -1], 40: [-6, 28], 44: [11, 1] }[site.index] ?? null;
}

// Additional reef lines share the same floor projection for the scene and
// chart. Wreck lines on concrete blocks use secondaryLineFoot instead.
export function extraLineFeet(site) {
  if (site.index === 6)
    return [
      [-20, 3],
      [14, -47],
    ];
  if (site.index === 10) return [[0, -31]];
  return site.extraLines ?? [];
}

// The top of each line is slightly offset from the foot in still water.
export const buoyTop = ([x, z]) => [x + 0.49, z + 0.28];
export function secondaryBuoy(site) {
  const foot = secondaryLineFoot(site);
  return foot && buoyTop(foot);
}
export function approach(site) {
  // Keep the daylight opening clear of the keel. This anchorage is inferred.
  if (site.index === 42) return [9.8, 24];
  // Approach Los Islotes over sand, clear of both haul-out ledges.
  if (site.index === 45) return [10, 38];
  const anchor = lineFoot(site);
  if (anchor) return buoyTop(anchor);
  return [site.spawn[0], site.spawn[2]];
}
