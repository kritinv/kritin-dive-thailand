import { schoolMember } from "./families.js";

// Alternating red and white bands and red cheek slash.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/holocentridae/08.html
export const sargocentronRubrum = schoolMember({
  name: "Redcoat squirrelfish",
  scientificName: "Sargocentron rubrum",
  kind: "squirrel",
  height: 0.156,
  length: 0.19,
  count: 4,
  sites: [0, 3, 8, 9, 20, 21, 22, 23, 26, 28, 29, 38, 39],
  reefRange: [2, 23],
  homeRadius: 1.8,
  cruiseSpeed: 0.255,
  stroke: 0.082,
  coast: 0.55,
  paint: `
   color=vec3(.689,.124,.076);
   if(!fin&&x<.259)color=mix(color,ivory,spot(.241,abs(fract(lineY*26.)-.5)));
   if(x>.256)color*=1.-.57*spot(.017,abs(y-.973*(x-.327)));
`,
});
