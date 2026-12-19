import { triggerBody } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

// Strong dorsal and anal strokes propel these fish. In Odonus the upper
// and lower tail lobes extend well past the concave central margin.
const redtoothBody = (loft, paired) => triggerBody(loft, paired, 0.228);

export const redtoothTriggerfish = reefResident({
  name: "Redtooth triggerfish",
  scientificName: "Odonus niger",
  gait: ["trigger", 0.024, 0.33, 0.174],
  build: redtoothBody,
  length: 0.24,
  count: 12,
  sites: [0, 1, 2, 4, 5, 23, 24, 26, 27],
  scarce: false,
  paint: `
  color=mix(vec3(.089,.125,.265),vec3(.192,.351,.635),smoothstep(-.098,.237,y+.17*x));
  color=mix(color,vec3(.193,.535,.652),smoothstep(.174,.396,x));
  float cheek=abs(y+.42*x-.201);
  if(x>.197)color=mix(color,ink,spot(.008,abs(cheek-.023)));
  if(skinSection>.5)color=mix(vec3(.129,.128,.301),azure,.51*smoothstep(.122,.258,abs(y)));
  if(x>.476)color=vec3(.792,.169,.124);
  color=eye(color,(p.xy-vec2(.202,.111))/.029);
`,
});
