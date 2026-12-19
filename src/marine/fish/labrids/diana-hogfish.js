import { profile } from "./profile.js";

// Brown juvenile with rows of white freckles. See docs/labrids.md.
export const dianaHogfish = profile({
  name: "Diana hogfish",
  scientificName: "Bodianus diana",
  form: "rounded",
  height: 1.29,
  width: 1.22,
  stroke: [0.054, 0.565],
  length: 0.09,
  count: 1,
  sites: [0, 1, 5, 23, 25, 26],
  reefRange: [7, 28],
  homeRadius: 1.18,
  cruiseSpeed: 0.18,
  graze: true,
  paint: `
  color=mix(vec3(.871,.533,.365),vec3(.506,.251,.200),smoothstep(-.11,.041,y));
  color=mix(color,ivory,freckles(p.xy*vec2(23.,28.),.278)*smoothstep(-.059,.009,y));
  if(x<-.33)color=vec3(.792,.533,.310);
`,
});
