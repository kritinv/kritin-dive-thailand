import { profile } from "./profile.js";

// Red ground with faint vertical bands and elongated blue head marks. See docs/labrids.md.
export const sixblotchHind = profile({
  name: "Sixblotch hind",
  scientificName: "Cephalopholis sexmaculata",
  form: "hind",
  height: 1.02,
  width: 1.01,
  stroke: [0.076, 0.814],
  length: 0.3,
  count: 1,
  sites: [0, 1, 2, 4, 5, 23, 25, 26],
  reefRange: [10, 34],
  homeRadius: 1.5,
  cruiseSpeed: 0.167,
  graze: false,
  hovering: true,
  paint: `
  color=mix(vec3(.651,.216,.133),vec3(.929,.392,.212),.62+.31*cos(x*35.));
  vec2 grid=x>.19?vec2(16.,31.):vec2(22.,20.);
  color=mix(color,vec3(.396,.725,.929),freckles(p.xy*grid,.179));
`,
});
