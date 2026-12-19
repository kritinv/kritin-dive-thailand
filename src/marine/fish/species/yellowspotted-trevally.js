import { trevally } from "../fish-geometry.js";

export const spottedTrevally = {
  name: "Yellowspotted trevally",
  scientificName: "Turrum fulvoguttatum",
  fieldMarks: "Fine gold spots across the upper sides and a silvery belly",
  gait: ["trevally", 0.11, 0.49, 0.181],
  hunting: true,
  build: trevally,
  length: 0.72,
  period: 1.06,
  pattern: `
    vec3 color=mix(vec3(.94,.944,.921),vec3(.041,.37,.42),smoothstep(-.078,.14,y));
    vec2 uv=p.xy*26.;
    float seed=hashSpot(floor(uv));
    float dotRadius=length(fract(uv)-.5+.54*(vec2(seed,hashSpot(floor(uv)+1.))-.5));
    if(skinSection>.5) color*=vec3(.7,.65,.234);
    else if(x<.244 && y>-.071 && seed>.42)color=mix(color,vec3(1.,.692,.021),spot(.16,dotRadius));
    if(x>.214)color*=1.-.43*spot(.004,abs(x-.25-1.97*y*y));
    color=eye(color,(p.xy-vec2(.36,.022))/.022);
  `,
};
