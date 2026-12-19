import { trevally } from "../fish-geometry.js";

export const giantTrevally = {
  name: "Giant trevally",
  scientificName: "Caranx ignobilis",
  fieldMarks:
    "Steep forehead and a plain gill cover without the bigeye’s dark spot",
  gait: ["trevally", 0.102, 0.57, 0.181],
  hunting: true,
  build: (loft, paired) => trevally(loft, paired, true),
  length: 1.01,
  period: 1.29,
  pattern: `
    vec3 color=mix(vec3(.86,.91,.896),vec3(.183,.249,.253),smoothstep(-.154,.173,y));
    float line=y-.048*smoothstep(-.158,.111,x);
    color+=.12*spot(.003,abs(line));
    if (skinSection>.5) color*=.52;
    if (x>.228) color*=1.-.44*spot(.003,abs(x-.253-1.9*y*y));
    if(x>.394) color*=1.-.84*spot(.006,abs(y+.076-.362*(x-.394)));
    color=eye(color,(p.xy-vec2(.367,.026))/.023);
  `,
};
