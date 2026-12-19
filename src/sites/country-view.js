import { region } from "../controls/navigation.js";
import { sites } from "./sites.js";
import { mapEvidence } from "./site-scores.js";

// Schematic atlas positions on the 640 x 720 illustration. Sites sharing
// a reef or island are spread apart so they can be selected separately.
// These never feed boat navigation, dive coordinates or share links.
export const siteDots = [
  [144, 163],
  [135, 256],
  [141, 212],
  [112, 317],
  [228, 548],
  [208, 554],
  [286, 276],
  [350, 369],
  [210, 487],
  [225, 494],
  [515, 174],
  [295, 326],
  [275, 348],
  [295, 307],
  [311, 281],
  [309, 300],
  [328, 346],
  [328, 327],
  [329, 289],
  [331, 308],
  [238, 513],
  [249, 501],
  [218, 505],
  [193, 488],
  [115, 294],
  [130, 328],
  [111, 342],
  [181, 551],
  [264, 528],
  [202, 464],
  [406, 118],
  [387, 130],
  [442, 151],
  [464, 130],
  [501, 191],
  [520, 196],
  [275, 212],
  [284, 233],
  [476, 522],
  [481, 544],
  [402, 145],
  [296, 168],
  [315, 173],
  [388, 108],
  [421, 132],
  [248, 213],
  [275, 193],
  [420, 417],
];
export const isMexico = (site) => region(site) === "Baja California Sur";
export function sitesForCountry(mexico, zone = null) {
  return sites
    .filter((o) => isMexico(o) === mexico && (!zone || region(o) === zone))
    .sort(
      (a, b) =>
        mapEvidence(b).score - mapEvidence(a).score ||
        (zone ? a.name.localeCompare(b.name, "en") : a.index - b.index),
    );
}
// Resolve crowding in screen space, keeping the map usable on phones.
export function spreadDots(list, w, h, isWater = () => true) {
  const points = [];
  const gap = Math.min(23, Math.max(14, Math.min(w, h) * 0.058));
  for (const site of list) {
    const [u, v] = siteDots[site.index],
      cx = (u * w) / 640,
      cy = (v * h) / 720;
    for (let i = 0; i < 520; i++) {
      const r = gap * 0.48 * Math.sqrt(i),
        x = cx + Math.cos(i * 2.4) * r,
        y = cy + Math.sin(i * 2.4) * r;
      if (x < gap / 2 || y < gap / 2 || x > w - gap / 2 || y > h - gap / 2)
        continue;
      if (points.some((p) => (x - p.x) ** 2 + (y - p.y) ** 2 < gap * gap))
        continue;
      if (!isWater((x * 640) / w, (y * 720) / h)) continue;
      points.push({ site, x, y });
      break;
    }
  }
  return points;
}
