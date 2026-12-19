import { reefResident, damselBody } from "../fish-families.js";

export const bengalSergeant = reefResident({
  name: "Bengal sergeant",
  scientificName: "Abudefduf bengalensis",
  gait: ["damsel", 0.081, 0.51, 0.159],
  build: damselBody(false, 0.209, 0.164, 0.039),
  length: 0.139,
  count: 13,
  sites: [
    7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 30, 31, 32, 33, 34, 35, 36, 37,
    40, 41, 42, 43, 44,
  ],
  reefRange: [2, 21],
  homeRadius: 1.4,
  cruiseSpeed: 0.211,
  hovering: true,
  paint: `
  color=mix(vec3(.916,.925,.897),vec3(.489,.581,.605),smoothstep(-.14,.206,y));
  float stripe=abs(fract((x-.302+.031*y+.19*y*y)*10.68+.5)-.5);
  if(x>-.312 && x<.341) color=mix(color,ink,spot(.152,stripe)*(1.-smoothstep(.154,.204,-y)));
  if(x<-.33)color=vec3(.761,.793,.762);
  color=eye(color,(p.xy-vec2(.342,.055))/.033);
`,
});
