import { reefResident, smallWrasse } from "../fish-families.js";

export const pastelGreenWrasse = reefResident({
  name: "Pastel-green wrasse",
  scientificName: "Halichoeres chloropterus",
  gait: ["wrasse", 0.052, 0.53, 0.126],
  build: smallWrasse,
  length: 0.162,
  count: 2,
  sites: [13, 14, 15, 16, 17, 18, 19, 30, 31, 43],
  reefRange: [2, 18],
  homeRadius: 1.47,
  cruiseSpeed: 0.293,
  graze: true,
  paint: `
  color=mix(vec3(.701,.862,.644),vec3(.162,.595,.441),smoothstep(-.092,.121,y));
  if(x>.172)color=mix(color,vec3(.973,.528,.576),spot(.111,abs(fract(y*28.+.29*sin(x*51.+y*13.))-.5)));
  color=mix(color,vec3(.096,.241,.192),.79*spot(.052,length((p.xy-vec2(-.032,.062))*vec2(.72,1.))));
  color=eye(color,(p.xy-vec2(.311,.037))/.026);
`,
});
