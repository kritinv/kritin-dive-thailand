import { reefFish } from "../fish-geometry.js";

export const grouper = {
  name: "Brown-marbled grouper",
  scientificName: "Epinephelus fuscoguttatus",
  fieldMarks:
    "Tiny brown spots cover much larger patches of dark and pale brown",
  gait: ["grouper", 0.085, 0.93, 0.1336],
  hovering: true,
  build: reefFish(0.174, false, true, true),
  length: 1.12,
  period: 1.57,
  pattern: `
    vec3 color=mix(vec3(.84,.81,.69),vec3(.54,.48,.31),smoothstep(-.15,.13,y));
    float patches=mottling(p.xy*11.)*.45+mottling(p.xy*41.)*.11;
    color+=patches;
    vec2 tile=p.xy*43.;
    vec2 dotOffset=fract(tile)-.5+.42*(vec2(hashSpot(floor(tile)),hashSpot(floor(tile)+1.))-.5);
    color*=1.-.53*spot(.18+patches,length(dotOffset));
    if(x>.34) color*=1.-.87*spot(.007,abs(y+.056-.246*(x-.34)));
    color=eye(color,(p.xy-vec2(.365,.051))/.033);
  `,
};
