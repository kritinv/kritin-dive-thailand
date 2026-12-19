import { schoolMember } from "./families.js";

// Black tail, amber lower fins.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/top.html
export const lutjanusFulvus = schoolMember({
  name: "Blacktail snapper",
  scientificName: "Lutjanus fulvus",
  kind: "snapper",
  height: 0.18,
  notch: 0.037,
  length: 0.27,
  count: 4,
  sites: [0, 3, 8, 21, 22, 28, 29],
  reefRange: [4, 22],
  homeRadius: 3.7,
  cruiseSpeed: 0.532,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(vec3(.93,.81,.53),vec3(.413,.257,.128),smoothstep(-.13,.139,y));
   color+=.078*cos(251.*lineY);
   if(fin)color=tail||y>.04?mix(ink,ivory,smoothstep(.459,.5,-x)):vec3(.99,.579,.142);
`,
});
