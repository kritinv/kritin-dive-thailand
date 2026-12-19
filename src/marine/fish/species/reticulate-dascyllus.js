import { reefResident, damselBody } from "../fish-families.js";

export const reticulateDascyllus = reefResident({
  name: "Reticulate dascyllus",
  scientificName: "Dascyllus reticulatus",
  gait: ["damsel", 0.076, 0.61, 0.159],
  build: damselBody(true),
  length: 0.072,
  count: 14,
  sites: [
    6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 30, 31, 34, 35, 36, 37, 38,
    39, 41, 42, 43,
  ],
  reefRange: [2, 22],
  homeRadius: 0.87,
  cruiseSpeed: 0.132,
  hovering: true,
  paint: `
  color=mix(vec3(.903,.86,.79),vec3(.439,.34,.261),smoothstep(-.142,.242,y));
  if(x>.247)color=mix(color,vec3(.405,.527,.373),.47);
  float bars=min(abs(x-.158+.126*y),abs(x+.153-.077*y)*1.23);
  color=mix(color,ink,spot(.053,bars));
  if(skinSection>.5 && abs(y)>.173)color*=.193;
  if(x<-.293)color=mix(ivory,vec3(.417,.485,.562),smoothstep(.328,.5,-x));
  color=eye(color,(p.xy-vec2(.346,.066))/.047);
`,
});
