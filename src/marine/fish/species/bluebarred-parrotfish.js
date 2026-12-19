import { reefResident, parrotBody } from "../fish-families.js";

// The terminal-phase parrotfish show large coloured plates, paired cheek
// markings and a fused, pale beak. Moon wrasse have a deeply forked tail.
export const bluebar = reefResident({
  name: "Bluebarred parrotfish",
  scientificName: "Scarus ghobban",
  fieldMarks:
    "Terminal males have blue-green bands on the chin and behind the eye",
  gait: ["wrasse", 0.055, 0.55, 0.178],
  build: parrotBody,
  length: 0.385,
  count: 4,
  graze: true,
  paint: `
  vec3 seaGreen=vec3(.084,.641,.601);
  color=mix(vec3(.965,.728,.349),seaGreen,smoothstep(-.047,.092,y));
  color=mix(color,seaGreen,freckles(p.xy*vec2(32.,24.),.336)*(1.-smoothstep(.151,.274,x)));
  color=mix(color,seaGreen,spot(.012,abs(abs(y+.242*x-.098)-.049))*smoothstep(.182,.244,x));
  if(x<-.331 || skinSection>.5)color=abs(y)>.144 || x<-.402?seaGreen:vec3(.95,.529,.231);
  if(x>.471)color=ivory;
  color=eye(color,(p.xy-vec2(.323,.045))/.025);
`,
});
