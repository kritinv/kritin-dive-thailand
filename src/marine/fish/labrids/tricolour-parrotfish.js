import { profile } from "./profile.js";

// Initial phase with dark back, blue midsection and orange belly. See docs/labrids.md.
export const tricolourParrotfish = profile({
  name: "Tricolour parrotfish",
  scientificName: "Scarus tricolor",
  form: "beaked",
  height: 1.07,
  width: 1.06,
  stroke: [0.053, 0.557],
  length: 0.27,
  count: 2,
  sites: [0, 1, 2, 3, 4, 5, 21, 23, 25, 26, 29, 38, 39],
  reefRange: [5, 26],
  homeRadius: 2.52,
  cruiseSpeed: 0.313,
  graze: true,
  paint: `
  color=mix(vec3(.965,.639,.220),vec3(.145,.557,.608),smoothstep(-.121,-.035,y));
  color=mix(color,vec3(.224,.141,.251),smoothstep(-.035,.064,y));
  if(x<-.336)color=vec3(.800,.267,.149);
  color*=.87+.13*freckles(p.xy*19.,.428);
`,
});
