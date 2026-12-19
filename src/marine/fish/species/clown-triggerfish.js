import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const clownTriggerfish = reefResident({
  name: "Clown triggerfish",
  scientificName: "Balistoides conspicillum",
  gait: ["trigger", 0.021, 0.52, 0.174],
  build: triggerBody,
  length: 0.31,
  count: 1,
  sites: [2, 24, 26],
  scarce: true,
  paint: `
  color=ink;
  if(y<.017+.37*x*x && x<.27 && x>-.269){
    vec2 dotUV=(p.xy+vec2(.021,.047))*vec2(8.36,8.68);
    color=mix(ink,ivory,freckles(dotUV,.395));
  }
  if(y>.094+.69*(x-.022)*(x-.022) && x<.156)
    color=mix(vec3(.976,.691,.142),ink,freckles(p.xy*26.,.31));
  if(x<-.31)color=mix(ink,ivory,spot(.03,abs(x+.407+.64*y*y)));
  if(skinSection>.5)color=x<-.11?vec3(.331,.396,.414):ink;
  color=mix(color,ivory,spot(.02,abs(x-.319+.424*y))*smoothstep(.01,.09,y));
  float mouth=length(vec2(x-.514,1.35*(y+.031)));
  color=mix(color,ivory,spot(.096,mouth));
  color=mix(color,ink,spot(.083,mouth));
  color=mix(color,vec3(1.,.516,.019),spot(.068,mouth));
  color=eye(color,(p.xy-vec2(.202,.111))/.028);
`,
});
