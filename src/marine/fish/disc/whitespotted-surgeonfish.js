import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Pale bars in front and white spots across the dark rear flank.
// https://fishesofaustralia.net.au/home/species/1025
export const whitespottedSurgeonfish = reefResident({
  name: "Whitespotted surgeonfish",
  scientificName: "Acanthurus guttatus",
  gait: ["reef", 0.072, 0.542, 0.156],
  build: discFish("tang", 0.235),
  length: 0.178,
  count: 5,
  sites: [1, 24, 27],
  reefRange: [2, 14],
  homeRadius: 2.27,
  cruiseSpeed: 0.241,
  graze: true,
  paint: `
  color=vec3(.193,.185,.158);
  if(x<.025)color=mix(color,ivory,freckles(p.xy*14.,.217));
  color=mix(color,ivory,spot(.033,min(abs(x-.095+.25*y),abs(x-.229+.18*y))));
  if(x<-.342||skinSection>1.5&&y<-.1)color=lemon;
  color=eye(color,(p.xy-vec2(.31,.051))/.028);
`,
});
