import { reefResident, angelBody } from "../fish-families.js";

// Pomacanthus sexstriatus, adult
export const sixbarAngel = reefResident({
  name: "Sixbar angelfish",
  scientificName: "Pomacanthus sexstriatus",
  gait: ["reef", 0.065, 0.55, 0.177],
  build: angelBody,
  length: 0.318,
  count: 1,
  sites: [
    0, 1, 2, 3, 4, 5, 6, 8, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25,
    26, 27, 28, 29, 38, 39,
  ],
  reefRange: [5, 30],
  homeRadius: 2.5,
  cruiseSpeed: 0.251,
  graze: true,
  paint: `
  vec3 night=vec3(.046,.085,.204);
  color=mix(vec3(.892,.839,.634),vec3(.579,.483,.281),smoothstep(-.183,.202,y));
  float sweep=x+.34*y*y+.06*y;
  float bars=abs(fract((sweep+.245)*10.+.5)-.5);
  if(sweep>-.295&&sweep<.195)color=mix(color,night,spot(.152,bars));
  if(x<-.32||abs(y)>.247)color=night;
  vec2 scales=vec2(x-.31*y*y,y)*vec2(24.,30.)+hueShift;
  color=mix(color,vec3(.136,.649,1.),freckles(scales,.164));
  if(sweep>.194){
    color=mix(night,ivory,spot(.024,abs(sweep-.245)));
    color=mix(color,azure,spot(.006,abs(y+.026))*smoothstep(.403,.443,x));
  }
  color=eye(color,(p.xy-vec2(.316,.074))/.031);
`,
});
