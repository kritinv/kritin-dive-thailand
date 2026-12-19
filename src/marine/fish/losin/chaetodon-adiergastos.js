import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// https://fishesofaustralia.net.au/home/species/2372
export default reefResident({
  name: "Philippine butterflyfish",
  scientificName: "Chaetodon adiergastos",
  fieldMarks:
    "A black oval around the eye, a separate forehead spot and fine diagonal brown lines on white flanks",
  gait: ["reef", 0.065, 0.55, 0.141],
  build: discFish("butterfly", 0.255),
  length: 0.148,
  count: 2,
  sites: [38, 39],
  reefRange: [4, 25],
  homeRadius: 1.54,
  cruiseSpeed: 0.174,
  graze: true,
  paint: `
    float fine=spot(.075,abs(fract((x-.74*y)*19.)-.5));
    color=mix(ivory,vec3(.42,.32,.21),fine*(1.-smoothstep(.139,.209,x)));
    vec3 rim=vec3(.45,.25,.09);
    if(skinSection>.5 && skinSection<1.5)
      color=mix(lemon,rim,smoothstep(.264,.286,length(vec2(.71*x,y))));
    if(x<-.316)color=mix(lemon,rim,smoothstep(.463,.49,-x));
    if(skinSection>1.5 && y<-.18)color=lemon;
    float mask=length(vec2(x-.305+.18*y,y-.045)/vec2(.078,.119));
    color=mix(color,ink,1.-smoothstep(.96,1.03,mask));
    color=mix(color,ink,spot(.034,length(p.xy-vec2(.227,.193))));
    color=eye(color,(p.xy-vec2(.31,.055))/.032);
  `,
});
