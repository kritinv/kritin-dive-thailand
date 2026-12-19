import { reefResident, butterflyBody } from "../fish-families.js";

export const andaman = reefResident({
  name: "Andaman butterflyfish",
  scientificName: "Chaetodon andamanensis",
  fieldMarks:
    "Bright yellow with a blue-edged black eye band and a dark spot at the tail base",
  gait: ["reef", 0.072, 0.53, 0.141],
  build: butterflyBody,
  length: 0.135,
  count: 2,
  graze: true,
  paint: `
  float mask=abs(x-.316+.086*y);
  color=vec3(1.,.794,.054)*(.94+.06*cos(134.*(x-.15*y)));
  color=mix(color,azure,spot(.064,mask));
  color=mix(color,ink,spot(.049,mask));
  color=mix(color,ink,spot(.061,length(p.xy+vec2(.306,0.))));
  if(x<-.457)color=ivory;
  color=eye(color,(p.xy-vec2(.304,.066))/.037);
`,
});
