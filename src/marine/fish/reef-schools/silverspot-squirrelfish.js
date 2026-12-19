import { schoolMember } from "./families.js";

// Bright red body and white tail saddle.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/holocentridae/05.html
export const sargocentronCaudimaculatum = schoolMember({
  name: "Silverspot squirrelfish",
  scientificName: "Sargocentron caudimaculatum",
  kind: "squirrel",
  height: 0.163,
  length: 0.18,
  count: 3,
  sites: [0, 1, 3, 4, 5, 8, 21, 23, 24, 26, 27],
  reefRange: [5, 29],
  homeRadius: 1.78,
  cruiseSpeed: 0.252,
  stroke: 0.082,
  coast: 0.55,
  paint: `
   color=vec3(.882,.187,.109)+.192*(1.-freckles(p.xy*vec2(27.,33.),.427));
   color=mix(color,ivory,spot(.051,length(p.xy-vec2(-.221,.065))));
`,
});
