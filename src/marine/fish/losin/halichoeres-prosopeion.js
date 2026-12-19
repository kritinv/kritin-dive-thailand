import { profile } from "../labrids/profile.js";

// https://fishesofaustralia.net.au/home/species/239
export default profile({
  name: "Twotone wrasse",
  scientificName: "Halichoeres prosopeion",
  fieldMarks:
    "A blue-grey face fading into a yellow rear half and a black spot ringed in blue on the dorsal fin",
  form: "rounded",
  height: 0.92,
  width: 0.93,
  stroke: [0.076, 0.56],
  length: 0.103,
  count: 1,
  sites: [38, 39],
  reefRange: [11, 29],
  homeRadius: 1.65,
  cruiseSpeed: 0.19,
  paint: `
    color=mix(lemon,vec3(.35,.51,.63),smoothstep(-.24,.17,x));
    color=mix(color,ivory,.52*(1.-smoothstep(-.08,-.014,y)));
    float ocellus=length(p.xy-vec2(.127,.085));
    color=mix(color,azure,spot(.017,ocellus));
    color=mix(color,ink,spot(.012,ocellus));
  `,
});
