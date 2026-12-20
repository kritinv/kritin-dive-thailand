import { Vector3 } from "three";
import { specials, extraViews } from "./views.js";

// Keep the charted route in order and place each camera stop on a specific
// leg. Numbers are how many chart landmarks have already been reached.
// Columns follow the site's camera keys 6, 7, 8 and 9, respectively.
// Later shots on the same leg are inserted closer to its start. Missing
// entries leave a redundant or out-of-the-way shot on its hotkey.
const after = {
  0: [0], // Open on the soft coral garden before descending off the horseshoe.
  1: [2], // Cross the shoal on the approach to the cleaning station.
  2: [4, 1], // Southern granite on the outbound leg, staghorn on the return.
  3: [0],
  4: [3, 1, 2], // Western overhang, northern canyon, then the red garden.
  5: [1],
  6: [4], // Cross the scad wall on the way south to Barracuda Rock.
  7: [2],
  8: [1],
  9: [2, 2],
  10: [5, 0], // Enter the tank deck first, finish with the tower in blue water.
  11: [4, 2], // Both grouper views occupy the same passage.
  12: [0],
  13: [1],
  14: [4, 0],
  15: [3],
  16: [2],
  17: [1],
  18: [5],
  19: [0, 1],
  20: [4],
  21: [2],
  22: [3],
  23: [0, 0, 1],
  24: [0, 1],
  25: [4],
  26: [0, 1], // Approach the north blocks via the crevice, exit through the slabs.
  27: [4],
  28: [2],
  29: [4],
  30: [5],
  31: [2],
  32: [0],
  33: [1], // Pass the shoal on the way south to Hin Saphan.
  34: [0, 4],
  35: [4],
  36: [1, 5],
  37: [5, 1],
  38: [3],
  39: [0], // Look into the forest at entry, then return across its far edge.
  40: [1, null, 5, 2], // Descend on the line. Leave the long sand leg for last.
  41: [2],
  42: [2, 0, null, 2], // Cup corals, heart aperture, then Light Cave.
  43: [1],
  44: [2],
  45: [0, 2],
  46: [4, 1],
  47: [3, 2],
  48: [1],
  49: [0],
  50: [2],
  51: [0],
  52: [1],
};

const position = ([, x, depth, z]) => new Vector3(x, -depth, z);

export function scenicStops(site, order) {
  const landmarks = order.map((landmark) => {
    const row = site.points[landmark];
    const p = position(row);
    // Pass above the stern cannon. Its chart marker sits on the breech.
    if (site.index === 11 && landmark === 3) p.y = -20.2;
    return { name: row[0], position: p, landmark };
  });
  const legs = after[site.index];
  if (!legs || landmarks.length !== 5) return landmarks;

  const views = [specials[site.index], ...extraViews(site)];
  const stops = [...landmarks];
  for (const [i, leg] of legs.entries()) {
    if (leg === null) continue;
    const shot = views[i];
    const p = position(shot);
    const [, , , , yaw, pitch] = shot;
    // The heart and the south channel are already viewpoints. Stop once,
    // facing the opening, rather than asking both divers to double back.
    const same = landmarks.find((stop) => stop.position.distanceTo(p) < 2.35);
    if (same) {
      Object.assign(same, { position: p, yaw, pitch });
    } else {
      const before = leg ? stops.indexOf(landmarks[leg - 1]) + 1 : 0;
      const name = landmarks.some((stop) => stop.name === shot[0])
        ? shot[0] + " lookout"
        : shot[0];
      stops.splice(before, 0, {
        name,
        position: p,
        landmark: null,
        yaw,
        pitch,
      });
    }
  }
  return stops;
}
