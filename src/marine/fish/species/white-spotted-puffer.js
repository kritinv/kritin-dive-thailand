import { pufferBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const puffer = reefResident({
  name: "White-spotted puffer",
  scientificName: "Arothron hispidus",
  fieldMarks:
    "White spots on the back and curved dark stripes across the pale belly",
  gait: ["puffer", 0.023, 0.51, 0.223],
  build: pufferBody,
  length: 0.307,
  count: 1,
  cruiseSpeed: 0.138,
  hovering: true,
  paint: `
  color=mix(vec3(.259,.281,.155),ivory,freckles(p.xy*29.,.197));
  float belly=1.-smoothstep(-.085,-.057,y-.064*x*x);
  color=mix(color,mix(ivory,ink,spot(.126,abs(fract((x-y*y*3.7)*18.)-.5))),belly);
  float gill=length(p.xy-vec2(.181,-.011));
  if(gill<.079)color=mix(ink,ivory,spot(.006,abs(gill-.062)));
  if(skinSection>.5)color=vec3(.662,.61,.369);
  color=mix(color,ink,smoothstep(.371,.449,x-y*y));
  if(x>.466)color=ivory;
  color=eye(color,(p.xy-vec2(.325,.065))/.042);
`,
});
