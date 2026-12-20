import { reefResident } from "../fish-families.js";
import { burrfish } from "./anatomy.js";

// https://fishesofaustralia.net.au/home/species/779
// Regional records and placement limits in docs/reef-specialists.md.
export default reefResident({
  name: "Shortspine porcupinefish",
  scientificName: "Cyclichthys orbicularis",
  fieldMarks:
    "Look for short fixed spines among clusters of tiny dark spots over a mottled brown back.",
  length: 0.159,
  count: 1,
  sites: [13, 16, 19],
  reefRange: [8, 24],
  homeRadius: 1.17,
  cruiseSpeed: 0.102,
  build: burrfish,
  gait: ["puffer", 0.023, 0.7, 0.223],
  hovering: true,
  paint: `
  float cloud=mottling(p.xy*vec2(15.,13.));
  color=mix(vec3(.866,.83,.714),vec3(.394,.323,.251),smoothstep(-.142,.16,y+.23*cloud));
  if(x>-.286&&skinSection<.5){
    float cluster=smoothstep(-.13,.11,cloud);
    color=mix(color,ink,cluster*freckles(p.xy*32.,.218));
  }
  color=eye(color,(p.xy-vec2(.326,.06))/.043);
`,
});
