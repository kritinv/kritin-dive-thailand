import { reefFish } from "../fish-geometry.js";
// The Los Islotes descriptions do not resolve the bait ball to species.
export const silversides = {
  name: "Silversides",
  gait: ["school", 0.095, 0.45, 0.067716],
  build: reefFish(0.072, true),
  length: 0.096,
  period: 0.239,
  cadence: 1.87,
  pattern: `
   vec3 color=mix(vec3(.759,.838,.816),vec3(.266,.395,.322),smoothstep(-.051,.047,y));
   color*=1.-.57*spot(.007,abs(y+.016));
   color+=vec3(.38,.48,.62)*spot(.013,abs(y-.023*x));
   if(skinSection>.5)color*=.72;
   color=eye(color,(p.xy-vec2(.34,.011))/.033);
 `,
};
