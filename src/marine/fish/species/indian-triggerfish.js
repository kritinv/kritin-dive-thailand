import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

const indianBody = (loft, paired) => triggerBody(loft, paired, 0.164);

export const indianTriggerfish = reefResident({
  name: "Indian triggerfish",
  scientificName: "Melichthys indicus",
  gait: ["trigger", 0.021, 0.49, 0.174],
  build: indianBody,
  length: 0.23,
  count: 6,
  sites: [1, 2, 3, 20, 24, 25, 27],
  scarce: false,
  paint: `
  color=mix(vec3(.099,.113,.127),vec3(.224,.289,.173),smoothstep(.174,.372,x));
  color+=.046*freckles(p.xy*vec2(27.,34.),.358);
  if(skinSection>.5)color=ink;
  float base=abs(y)-.19-.46*x;
  if(x>-.274 && x<.012)color=mix(color,vec3(.739,.902,.933),spot(.009,abs(base)));
  if(x<-.331) color=mix(ink,ivory,spot(.01,abs(x+.395+3.63*y*y)));
  color=eye(color,(p.xy-vec2(.202,.111))/.024);
`,
});
