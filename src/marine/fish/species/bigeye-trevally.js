import { trevally } from "../fish-geometry.js";

export const jack = {
  name: "Bigeye trevally",
  hunting: true,
  build: trevally,
  length: 0.54,
  period: 0.76,
  pattern: `
    vec3 color=mix(vec3(.78,.84,.851),vec3(.109,.278,.32),smoothstep(-.04,.14,y));
    float flank=y-.058*smoothstep(-.12,.16,x);
    color+=.08*spot(.005,abs(flank));
    if(skinSection>.5) color*=vec3(.43,.43,.37);
    if(x>.215) color*=1.-.42*spot(.004,abs(x-.258-1.94*y*y));
    if(length(p.xy-vec2(.26,.066))<.008) color*=.14;
    color=eye(color,(p.xy-vec2(.363,.023))/.028);
  `,
};
