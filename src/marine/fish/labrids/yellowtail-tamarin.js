import { profile } from "./profile.js";

// Spotted female with a yellow tail. See docs/labrids.md.
export const yellowtailTamarin = profile({
  name: "Yellowtail tamarin",
  scientificName: "Anampses meleagrides",
  form: "rounded",
  height: 1.3,
  width: 1.12,
  stroke: [0.053, 0.566],
  length: 0.15,
  count: 2,
  sites: [0, 1, 2, 3, 24, 25, 26, 27],
  reefRange: [5, 28],
  homeRadius: 1.6,
  cruiseSpeed: 0.24,
  graze: true,
  paint: `
  color=mix(vec3(.298,.196,.157),vec3(.796,.467,.200),smoothstep(.142,.51,x-.95*y));
  color=mix(color,ivory,freckles(p.xy*26.,.209));
  if(x<-.326)color=lemon;
`,
});
