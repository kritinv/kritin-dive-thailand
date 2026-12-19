import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Grey centre framed in black with a yellow caudal fin.
// https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=144&genusname=Apolemichthys&speciesname=xanthurus
export const indianYellowtailAngelfish = reefResident({
  name: "Indian yellowtail angelfish",
  scientificName: "Apolemichthys xanthurus",
  gait: ["reef", 0.065, 0.55, 0.177],
  build: discFish("angel", 0.25),
  length: 0.124,
  count: 2,
  sites: [0, 1, 2, 23],
  reefRange: [7, 28],
  homeRadius: 1.54,
  cruiseSpeed: 0.174,
  graze: true,
  paint: `
  float rim=length((p.xy-vec2(.038,.004))*vec2(.83,1.));
  color=mix(vec3(.774,.736,.613),ink,smoothstep(.161,.242,rim));
  if(x<-.336)color=lemon;
  color=mix(color,lemon,spot(.029,length(p.xy-vec2(.302,.128))));
  color=eye(color,(p.xy-vec2(.318,.065))/.032);
`,
});
