import { schoolMember } from "./families.js";

// Pink-silver sides, red lines and pale spine tips.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/holocentridae/09.html
export const sargocentronTiereoides = schoolMember({
  name: "Pink squirrelfish",
  scientificName: "Sargocentron tiereoides",
  kind: "squirrel",
  height: 0.143,
  length: 0.17,
  count: 3,
  sites: [1, 2, 3, 4, 8, 20, 23, 24, 25, 27],
  reefRange: [5, 31],
  homeRadius: 1.77,
  cruiseSpeed: 0.249,
  stroke: 0.082,
  coast: 0.55,
  paint: `
   color=mix(vec3(.991,.732,.691),vec3(.819,.219,.135),spot(.124,abs(fract(lineY*32.)-.5)));
   if(fin)color=mix(vec3(.784,.209,.105),ivory,smoothstep(.176,.204,y));
`,
});
