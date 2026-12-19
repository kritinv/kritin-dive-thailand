import { profile } from "./profile.js";

// Pink back with violet scale edges behind the pectorals. See docs/labrids.md.
export const bluesideFairyWrasse = profile({
  name: "Blueside fairy wrasse",
  scientificName: "Cirrhilabrus cyanopleura",
  form: "rounded",
  height: 1.14,
  width: 1.03,
  stroke: [0.052, 0.56],
  length: 0.1,
  count: 5,
  sites: [6, 12, 13, 18],
  reefRange: [6, 26],
  homeRadius: 1.09,
  cruiseSpeed: 0.194,
  graze: false,
  paint: `
  color=mix(vec3(.820,.322,.400),vec3(.463,.537,.643),smoothstep(-.18,.224,x-y*1.32));
  color=mix(color,vec3(.349,.267,.608),(1.-freckles(p.xy*34.,.435))*spot(.175,abs(x-.057)));
  if(y<-.043)color=mix(color,ivory,.48);
`,
});
