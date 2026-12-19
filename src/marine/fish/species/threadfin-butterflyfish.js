import { reefFish } from "../fish-geometry.js";

export const butterfly = {
  name: "Threadfin butterflyfish",
  scientificName: "Chaetodon auriga",
  fieldMarks:
    "Chevron markings on white and a black eyespot near the rear of the dorsal fin",
  gait: ["reef", 0.068, 0.53, 0.1336],
  build: reefFish(0.277, false, true),
  length: 0.21,
  period: 0.43,
  pattern: `
    vec3 color=vec3(.98,1.,.92);
    color*=.76+.24*cos((x+abs(y)*.94)*139.);
    color=mix(vec3(1.,.79,.081),color,smoothstep(-.09,.014,x-.51*y));
    if(abs(x-.32+.28*y)<.05 || length(p.xy-vec2(-.147,.217))<.051) color=vec3(.05,.1,.14);
    if(x<-.341) color=mix(color,vec3(1.),1.-smoothstep(-.495,-.455,x));
    color=eye(color,(p.xy-vec2(.313,.054))/.038);
  `,
};
