import { reefResident, smallWrasse } from "../fish-families.js";

// Halichoeres argus, terminal colour phase
export const argusWrasse = reefResident({
  name: "Argus wrasse",
  scientificName: "Halichoeres argus",
  gait: ["wrasse", 0.053, 0.58, 0.126],
  build: smallWrasse,
  length: 0.112,
  count: 1,
  sites: [13, 15, 16, 17, 19],
  reefRange: [2, 13],
  homeRadius: 1.32,
  cruiseSpeed: 0.282,
  graze: true,
  paint: `
  vec3 red=vec3(.921,.293,.129);
  float offset=y-.044+.24*x*x;
  vec2 scaleUV=vec2(x,offset)*vec2(28.,32.)+hueShift;
  color=offset>0.?vec3(.413,.469,.257):vec3(.748,.411,.206);
  if(x<.193){
    color=mix(color,ink,freckles(scaleUV,.324));
    if(offset<0.){
      color=mix(color,azure,freckles(scaleUV,.257));
      color=mix(color,red,freckles(scaleUV,.18));
    }else{
      float breaks=abs(fract((x+.262)*10.7+.5)-.5);
      color=mix(color,ivory,.71*spot(.114,breaks));
    }
  }else{
    float cheek=abs(x-.244+.019*sin(53.*y));
    float snout=abs(y-.032+.22*(x-.32))+.84*max(0.,.303-x);
    float band=min(cheek,snout);
    color=mix(color,azure,spot(.029,band));
    color=mix(color,ink,spot(.023,band));
    color=mix(color,red,spot(.018,band));
  }
  color=eye(color,(p.xy-vec2(.311,.037))/.026);
`,
});
