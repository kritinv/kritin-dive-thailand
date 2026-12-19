import { schoolMember } from "./families.js";

// Yellow fins, brown back and fine golden lines.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/14.html
export const lutjanusMadras = schoolMember({
  name: "Madras snapper",
  scientificName: "Lutjanus madras",
  kind: "snapper",
  height: 0.134,
  notch: 0.02,
  length: 0.21,
  count: 9,
  sites: [0, 2, 4, 5, 9, 20, 25],
  reefRange: [11, 33],
  homeRadius: 3.61,
  cruiseSpeed: 0.514,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(ivory,vec3(.618,.486,.276),smoothstep(-.07,.13,y));
   if(!fin)color=mix(color,vec3(.935,.652,.212),spot(.117,abs(fract(lineY*34.)-.5)));
   else color=skinSection>1.5?ivory:lemon;
`,
});
