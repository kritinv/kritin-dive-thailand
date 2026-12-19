import { schoolMember } from "./families.js";

// Plain charcoal fins, pale scale centres.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/haemulidae/03.html
export const plectorhinchusGibbosus = schoolMember({
  name: "Brown sweetlips",
  scientificName: "Plectorhinchus gibbosus",
  kind: "grunt",
  height: 0.17,
  length: 0.39,
  count: 2,
  sites: [0, 2, 3, 8, 20, 22, 23, 27, 28],
  reefRange: [4, 27],
  homeRadius: 2.81,
  cruiseSpeed: 0.383,
  stroke: 0.088,
  coast: 0.61,
  paint: `
   color=mix(vec3(.474,.398,.339),vec3(.216,.194,.173),smoothstep(-.118,.126,y));
   if(!fin)color+=.102*freckles(p.xy*vec2(28.,33.),.33);
`,
});
