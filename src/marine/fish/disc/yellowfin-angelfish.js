import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Dark chocolate body with a yellow pectoral fin.
// https://www.fishbase.se/FieldGuide/FieldGuideSummary.php?c_code=360&genusname=Centropyge&speciesname=flavipectoralis
export const yellowfinAngelfish = reefResident({
  name: "Yellowfin angelfish",
  scientificName: "Centropyge flavipectoralis",
  gait: ["reef", 0.061, 0.535, 0.177],
  build: discFish("angel", 0.222),
  length: 0.082,
  count: 2,
  sites: [3, 4, 22, 24],
  reefRange: [5, 24],
  homeRadius: 0.78,
  cruiseSpeed: 0.127,
  graze: true,
  paint: `
  color=mix(vec3(.082,.054,.041),vec3(.237,.163,.091),.5+.41*cos(57.*x));
  if(skinSection>1.5&&y>-.11)color=lemon;
  if(skinSection>.5&&y<-.206)color=azure;
  color=eye(color,(p.xy-vec2(.318,.065))/.032);
`,
});
