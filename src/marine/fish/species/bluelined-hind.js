import { reefResident, roundtailFish } from "../fish-families.js";

export const bluelinedHind = reefResident({
  name: "Bluelined hind",
  scientificName: "Cephalopholis formosa",
  gait: ["grouper", 0.073, 0.75, 0.162],
  build: roundtailFish("hind"),
  length: 0.227,
  count: 1,
  paint: `
  vec3 streak=vec3(.151,.654,.995);
  color=mix(vec3(.539,.246,.123),vec3(.301,.139,.104),smoothstep(-.117,.14,y));
  float relief=mottling(p.xy*vec2(9.,33.));
  float line=abs(fract((y+.022*x+.09*x*x+.013*relief)*33.)-.5);
  float pigment=mix(spot(.106,line),freckles(p.xy*41.,.204),smoothstep(.075,.268,x));
  if(skinSection>.5 || x<-.342)pigment=freckles(p.xy*33.,.191);
  color=mix(color+.092*relief,streak,pigment);
  color*=1.-.69*spot(.005,abs(y-.427*(x-.475)+.021))*smoothstep(.32,.38,x);
  color=mix(color,vec3(.865,.342,.116),spot(.036,length(p.xy-vec2(.334,.054))));
  color=eye(color,(p.xy-vec2(.334,.054))/.029);
`,
});
