import { profile } from "./profile.js";

// Large pale flecks among fine spots on a grey-brown flank. See docs/labrids.md.
export const whitespottedGrouper = profile({
  name: "Whitespotted grouper",
  scientificName: "Epinephelus caeruleopunctatus",
  form: "hind",
  height: 1.04,
  width: 1.17,
  stroke: [0.076, 0.82],
  length: 0.46,
  count: 1,
  sites: [6, 12, 14, 18],
  reefRange: [10, 34],
  homeRadius: 1.91,
  cruiseSpeed: 0.182,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.380,.365,.325),vec3(.647,.600,.510),.46+mottling(p.xy*8.));
  color=mix(color,ivory,max(freckles(p.xy*11.,.196),.73*freckles(p.xy*38.,.129)));
`,
});
