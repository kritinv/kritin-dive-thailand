import { reefFish } from "../fish-geometry.js";
export const scissorDamsel = {
  name: "Scissortail damselfish",
  scientificName: "Azurina atrilobata",
  fieldMarks:
    "Two black tail blades and often a white spot near the back of the dorsal fin",
  gait: ["damsel", 0.094, 0.61, 0.13365],
  build: reefFish(0.179),
  length: 0.112,
  period: 0.321,
  count: 27,
  pattern: `
   vec3 color=mix(vec3(.887,.912,.879),vec3(.178,.263,.328),smoothstep(-.119,.094,y));
   color+=vec3(.058,.094,.148)*mottling(p.xy*34.);
   color*=1.-.86*spot(.021,length(p.xy-vec2(.159,.008)));
   if(x<-.294){
     float fork=abs(abs(y)+.804*(x+.301));
     color=mix(vec3(.793,.842,.873),vec3(.045,.063,.08),spot(.028,fork));
   }
   color=mix(color,vec3(.981,.95,.852),spot(.021,length((p.xy-vec2(-.255,.04))*vec2(.68,1.))));
   color=eye(color,(p.xy-vec2(.328,.033))/.045);
 `,
};
