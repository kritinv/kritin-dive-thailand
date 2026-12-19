import { profile } from "./profile.js";

// Reddish crossbars and dark tips on the dorsal spines. See docs/labrids.md.
export const blacktipGrouper = profile({
  name: "Blacktip grouper",
  scientificName: "Epinephelus fasciatus",
  form: "hind",
  height: 1.09,
  width: 1.03,
  stroke: [0.077, 0.815],
  length: 0.24,
  count: 1,
  sites: [6, 12, 13, 14, 16, 18, 38, 39],
  reefRange: [6, 29],
  homeRadius: 1.36,
  cruiseSpeed: 0.165,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(1.,.765,.604),vec3(.737,.286,.196),.34+.51*spot(.211,abs(fract(x*7.6)-.5)));
  if(skinSection>.5&&y>.141)color=mix(ivory,ink,spot(.36,abs(fract(x*42.)-.5)));
  if(x>.29)color*=vec3(.749,.494,.412);
`,
});
