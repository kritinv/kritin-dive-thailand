import { wrasseProfile } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const humpheadWrasse = reefResident({
  name: "Humphead wrasse",
  scientificName: "Cheilinus undulatus",
  gait: ["wrasse", 0.047, 0.57, 0.175],
  build: wrasseProfile(true),
  length: 0.93,
  count: 1,
  sites: [2, 25],
  scarce: true,
  paint: `
  color=mix(vec3(.247,.691,.566),vec3(.13,.372,.282),smoothstep(-.129,.175,y));
  float squiggle=x+.012*sin(82.*y)+.021*sin(28.*x+51.*y);
  if(x>.134)squiggle=y+.019*sin(31.*x+34.*y)+.012*sin(45.*x-23.*y);
  color=mix(color,vec3(.068,.235,.217),spot(.117,abs(fract(squiggle*39.)-.5)));
  if(x>.431)color=vec3(.683,.594,.322);
  if(skinSection>.5 || x<-.333)color=mix(vec3(.084,.352,.398),azure,freckles(p.xy*42.,.219));
  if(x>.16 && x<.34)color=mix(color,ink,spot(.006,abs(abs(y-.18*x-.009)-.016)));
  color=eye(color,(p.xy-vec2(.321,.065))/.021);
`,
});
