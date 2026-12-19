import { schoolMember } from "./families.js";

// Four cobalt lines, white belly.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/03.html
export const lutjanusBengalensis = schoolMember({
  name: "Bengal snapper",
  scientificName: "Lutjanus bengalensis",
  kind: "snapper",
  height: 0.164,
  notch: 0.06,
  length: 0.22,
  count: 8,
  sites: [0, 1, 3, 4, 20, 23, 24, 27],
  reefRange: [8, 28],
  homeRadius: 3.63,
  cruiseSpeed: 0.517,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(ivory,lemon,smoothstep(-.104,-.046,y));
   if(!fin&&abs(lineY-.023)<.074)color=mix(color,vec3(.053,.35,.967),spot(.152,abs(fract((lineY-.023)*27.)-.5)));
`,
});
