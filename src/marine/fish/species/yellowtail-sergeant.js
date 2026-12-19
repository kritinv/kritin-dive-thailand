import { reefResident, damselBody } from "../fish-families.js";

export const yellowSergeant = reefResident({
  name: "Yellowtail sergeant",
  scientificName: "Abudefduf notatus",
  gait: ["damsel", 0.073, 0.54, 0.159],
  build: damselBody(false, 0.216, 0.167, 0.066),
  length: 0.127,
  count: 7,
  sites: [
    1, 2, 3, 6, 8, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27,
    28, 29,
  ],
  reefRange: [1, 16],
  homeRadius: 1.48,
  cruiseSpeed: 0.219,
  hovering: true,
  paint: `
  color=mix(vec3(.691,.753,.684),vec3(.199,.316,.294),smoothstep(-.184,.131,y));
  float arc=x+.23*y*y-.06*y;
  float bars=abs(fract((arc+.265)*8.+.5)-.5);
  if(arc>-.318&&arc<.285)color=mix(color,ivory,.72*spot(.086,bars));
  color*=.927+.073*freckles(p.xy*39.,.306);
  if(x<-.315)color=mix(lemon,ivory,.27*spot(.007,abs(y)));
  color=mix(color,ink,spot(.014,length(p.xy-vec2(.22,.086))));
  color=eye(color,(p.xy-vec2(.341,.062))/.038);
`,
});
