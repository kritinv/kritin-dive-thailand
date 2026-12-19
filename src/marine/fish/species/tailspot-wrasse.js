import { reefResident, roundtailFish } from "../fish-families.js";

export const tailspotWrasse = reefResident({
  name: "Tailspot wrasse",
  scientificName: "Halichoeres melanurus",
  gait: ["wrasse", 0.043, 0.63, 0.126],
  build: roundtailFish("wrasse"),
  length: 0.108,
  count: 3,
  paint: `
  vec3 jade=vec3(.082,.683,.632),salmon=vec3(.879,.373,.225);
  float row=y+.045*x*x+.006*sin(21.*x);
  float bands=abs(fract(row*36.+.24)-.5);
  color=mix(jade,salmon,spot(.189,bands));
  if(x>.182)color=mix(jade,salmon,spot(.17,abs(fract((row+.031*sin(x*17.))*34.)-.5)));
  if(x<-.341 || skinSection>.5)color=mix(jade,salmon,spot(.147,abs(fract((x+y*y*2.)*29.)-.5)));
  color=mix(color,ink,spot(.023,length(p.xy-vec2(-.294,.014))));
  color=eye(color,(p.xy-vec2(.314,.028))/.024);
`,
});
