import { profile } from "./profile.js";

// Orange cheek patch and sinuous snout stripes. See docs/labrids.md.
export const surfParrotfish = profile({
  name: "Surf parrotfish",
  scientificName: "Scarus rivulatus",
  form: "beaked",
  height: 1.04,
  width: 0.96,
  stroke: [0.053, 0.556],
  length: 0.3,
  count: 3,
  sites: [13, 15, 16, 17, 19, 38, 39],
  reefRange: [2, 17],
  homeRadius: 2.49,
  cruiseSpeed: 0.335,
  graze: true,
  paint: `
  color=mix(vec3(.412,.776,.639),vec3(.180,.486,.455),smoothstep(-.15,.102,y));
  if(x>.16)color=mix(color,vec3(.961,.545,.188),spot(.014,abs(abs(y+.014*sin(39.*x))-.039)));
  color=mix(color,vec3(.973,.604,.227),spot(.063,length(p.xy-vec2(.229,-.031))));
`,
});
