import { schoolMember } from "./families.js";

// White centre bar and two dorsal spots.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/20.html
export const chrysipteraBiocellata = schoolMember({
  name: "Twospot demoiselle",
  scientificName: "Chrysiptera biocellata",
  kind: "damsel",
  height: 0.183,
  length: 0.07,
  count: 2,
  sites: [8, 13, 14, 15, 16, 17, 19, 21, 22, 28, 29, 30, 33, 35, 37],
  reefRange: [1, 11],
  homeRadius: 1.18,
  cruiseSpeed: 0.2,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(.387,.465,.304),ivory,spot(.031,abs(x-.043)));
   color=mix(color,ink,spot(.027,min(length(p.xy-vec2(-.049,.152)),length(p.xy-vec2(-.183,.109)))));
`,
});
