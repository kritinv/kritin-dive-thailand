import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Olive silver with pale spots and a dark upper shoulder mark.
// https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=344&genusname=Siganus&speciesname=canaliculatus
export const whiteSpottedRabbitfish = reefResident({
  name: "White-spotted rabbitfish",
  scientificName: "Siganus canaliculatus",
  gait: ["reef", 0.074, 0.507, 0.156],
  build: discFish("rabbit", 0.168),
  length: 0.212,
  count: 7,
  sites: [8, 13, 15, 17, 19, 21, 29],
  reefRange: [2, 14],
  homeRadius: 2.54,
  cruiseSpeed: 0.263,
  graze: true,
  paint: `
  color=mix(vec3(.81,.857,.746),vec3(.291,.371,.222),smoothstep(-.129,.123,y));
  color=mix(color,ivory,freckles(p.xy*22.,.176));
  color=mix(color,ink,spot(.029,length(p.xy-vec2(.187,.087))));
  color=eye(color,(p.xy-vec2(.301,.049))/.028);
`,
});
