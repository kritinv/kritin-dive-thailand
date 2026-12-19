import { schoolMember } from "./families.js";

// Golden fins and one broad lateral stripe.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/mullidae/top.html
export const mulloidichthysVanicolensis = schoolMember({
  name: "Yellowfin goatfish",
  scientificName: "Mulloidichthys vanicolensis",
  kind: "goat",
  height: 0.115,
  length: 0.23,
  count: 7,
  sites: [0, 1, 2, 3, 4, 8, 20, 21, 24, 26, 28, 29],
  reefRange: [3, 28],
  homeRadius: 2.59,
  cruiseSpeed: 0.316,
  stroke: 0.097,
  coast: 0.47,
  paint: `
   color=fin?lemon:mix(ivory,vec3(.822,.503,.416),smoothstep(-.06,.119,y));
   if(!fin)color=mix(color,lemon,spot(.022,abs(lineY-.023)));
`,
});
