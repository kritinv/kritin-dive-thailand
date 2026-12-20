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
  [387, 473],
  [366, 226],
  [325, 449],
  [333, 315],
  [104, 36],
];
export const countries = ["Thailand", "Mexico", "Maldives", "Indonesia"];
export const countryOf = (site) =>
  site.country ??
  (region(site) === "Baja California Sur" ? "Mexico" : "Thailand");
// Editorial recommendations for a first playthrough. Each successive
// stop offers a different kind of dive. The reconstruction scores are
// deliberately independent of this order. See docs/geography.md.
export const picks = [
  [0, "Glassfish & soft corals"],
  [6, "Scad wall & whale shark"],
  [4, "Crimson coral walls"],
  [7, "Chimney swim-through"],
  [10, "Tower & cargo holds"],
  [1, "Manta cleaning station"],
  [2, "Barracuda schools"],
  [5, "Violet coral ridge"],
  [39, "Staghorn forest"],
  [42, "Heart-shaped skylight"],
  [3, "Granite passages"],
  [40, "Steamship on its side"],
  [8, "Leopard sharks"],
  [45, "Sea lion colony"],
  [46, "Mobulas & tuna"],
  [47, "Canyons & trevallies"],
  [48, "Shark channel drift"],
  [49, "Jack Corner & cleaning blocks"],
  [52, "Historic hammerhead school"],
  [50, "Shotgun drift"],
  [51, "Current split & reef sharks"],
  [20, "Finger Reef & west wall"],
  [12, "Hidden pinnacle"],
  [38, "Table coral shelf"],
  [11, "Bow gun & wheelhouse"],
  [28, "Lagoon & sand pass"],
  [22, "Anemone crown"],
  [41, "Terraces & sea fans"],
  [21, "Fantasy Reef"],
  [9, "Sunken car ferry"],
  [24, "Granite gullies"],
  [25, "Staghorn slope"],
  [16, "Boulders & reef ledges"],
  [23, "Limestone wall"],
  [27, "Manta station"],
  [44, "Twin patrol boats"],
  [14, "Triggerfish pits"],
  [26, "Submerged towers"],
  [19, "Granite maze"],
  [32, "Whip coral crest"],
  [13, "Garden & deep ledge"],
  [18, "Tabletop ridge"],
  [35, "Leather coral garden"],
  [15, "Shallow coral heads"],
  [36, "Cliff & boulder field"],
  [34, "Anemone slope"],
  [43, "Nudibranch rocks"],
  [17, "Sand & shallow reef"],
  [31, "Sea fan point"],
  [37, "Three rocks & whips"],
  [30, "Staghorn garden"],
  [29, "Fire coral garden"],
  [33, "Sand terrace"],
];
const order = new Map(picks.map(([id], i) => [id, i]));
export const highlights = new Map(picks);
export function sitesForCountry(country, zone = null) {
  return sites
    .filter((o) => countryOf(o) === country && (!zone || region(o) === zone))
    .sort((a, b) =>
      zone
        ? mapEvidence(b).score - mapEvidence(a).score ||
          a.name.localeCompare(b.name, "en")
        : order.get(a.index) - order.get(b.index),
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
