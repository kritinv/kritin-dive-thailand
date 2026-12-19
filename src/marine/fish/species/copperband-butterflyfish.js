import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const copper = reefResident({
  name: "Copperband butterflyfish",
  scientificName: "Chelmon rostratus",
  fieldMarks:
    "A long pointed snout and narrow orange bars widening towards the tail",
  gait: ["reef", 0.061, 0.68, 0.141],
  build: discFish("copper", 0.253),
  length: 0.171,
  count: 2,
  graze: true,
  paint: `
  float q=x+y*(.107-.29*x);
  float d=min(min(abs(q-.271)-.032,abs(q-.145)-.041),
    min(abs(q+.011)-.051,abs(q+.203)-.087));
  color=mix(ivory,vec3(.171,.111,.083),spot(.009,d));
  color=mix(color,mix(vec3(.84,.35,.038),lemon,smoothstep(-.23,.13,y)),spot(.001,d));
  float ocellus=length((p.xy-vec2(-.178,.188))*vec2(.96,1.14));
  color=mix(color,ivory,spot(.069,ocellus));
  color=mix(color,ink,spot(.055,ocellus));
  if(x<-.3)color=mix(ink,ivory,1.-smoothstep(-.381,-.346,x));
  color=eye(color,(p.xy-vec2(.263,.06))/.033);
`,
});
