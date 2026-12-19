import { schoolMember } from "./families.js";

// Small size class with three diagonal red bands.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/19.html
export const lutjanusSebae = schoolMember({
  name: "Emperor red snapper",
  scientificName: "Lutjanus sebae",
  kind: "snapper",
  height: 0.218,
  notch: 0.039,
  length: 0.29,
  count: 2,
  sites: [0, 2, 3, 9, 20, 23, 25],
  reefRange: [9, 33],
  homeRadius: 3.73,
  cruiseSpeed: 0.538,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=vec3(.98,.835,.753);
   float bars=min(abs(x-.373+.79*y),min(abs(x-.084-.29*y),abs(x+.226-.714*y)));
   color=mix(color,vec3(.672,.113,.082),spot(.063,bars));
`,
});
