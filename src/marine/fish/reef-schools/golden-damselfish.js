import { schoolMember } from "./families.js";

// Deep golden disc and translucent yellow tail.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/pomacentridae/05.html
export const amblyglyphidodonAureus = schoolMember({
  name: "Golden damselfish",
  scientificName: "Amblyglyphidodon aureus",
  kind: "damsel",
  height: 0.226,
  length: 0.11,
  count: 7,
  sites: [0, 1, 2, 4, 5, 20, 24, 25, 38, 39],
  reefRange: [10, 29],
  homeRadius: 1.23,
  cruiseSpeed: 0.212,
  stroke: 0.086,
  coast: 0.52,
  paint: `
   color=mix(vec3(1.,.891,.233),vec3(1.,.613,.051),smoothstep(-.18,.19,y));
   if(fin)color=mix(color,ivory,.24);
`,
});
