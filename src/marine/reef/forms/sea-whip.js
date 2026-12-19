import { point } from "../colony-math.js";

// Sea whips spiral out of a slender stalk. Every branch follows a separate
// arc so nearby whips do not all read as a single spiralling column.
export function seaWhip(detail, ring, branch) {
  for (let i = 0; i < [2, 3, 4][detail]; i++) {
    const sections = [7, 13, 24][detail];
    let start = point(0, -0.095, 0);
    for (let j = 1; j <= sections; j++) {
      const t = j / sections;
      const azimuth = t * (11.6 + i * 1.46) + i * 3.1;
      const radius = t * (0.063 + 0.019 * i);
      const end = point(
        radius * Math.cos(azimuth) + t * 0.316 * Math.sin(i * 2.41),
        t * (1.24 - 0.153 * i) - 0.045,
        radius * Math.sin(azimuth) + t * 0.284 * Math.cos(i * 2.41),
      );
      branch(
        start,
        end,
        0.017 - 0.006 * t,
        0.016 - 0.006 * t,
        0.43 + 1.22 * t,
        0.58 + 1.46 * t,
        detail ? 4 : 3,
        j === sections,
      );
      start = end;
    }
  }
}
