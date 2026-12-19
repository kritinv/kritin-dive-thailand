import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const picassoTriggerfish = reefResident({
  name: "Picasso triggerfish",
  scientificName: "Rhinecanthus aculeatus",
  gait: ["trigger", 0.022, 0.51, 0.174],
  build: triggerBody,
  length: 0.19,
  count: 1,
  sites: [8, 20, 21, 28, 29],
  scarce: false,
  paint: `
  color=mix(ivory,vec3(.674,.588,.414),smoothstep(-.069,.05,y));
  if(x<-.331 || skinSection>.5)color=vec3(.687,.742,.708);
  if(x<-.155 && x>-.315)color=mix(color,ink,spot(.011,abs(abs(y)-.021)));
  if(y<.047 && x>-.198 && x<.228)color=mix(color,ink,spot(.083,abs(x+.043-.91*y)));
  float bridle=x-.203+.42*(y-.111);
  if(y>.014 && x>.08)color=mix(color,ink,spot(.066,abs(bridle)));
  if(y>.036 && x>.08)color=mix(color,azure,spot(.008,abs(abs(bridle)-.046)));
  if(x>.159)color=mix(color,vec3(.959,.588,.042),spot(.018,abs(y+.294*x-.107)));
  color=eye(color,(p.xy-vec2(.202,.111))/.028);
`,
});
