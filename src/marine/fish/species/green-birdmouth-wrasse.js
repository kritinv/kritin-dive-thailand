import { wrasseProfile } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const greenBirdmouthWrasse = reefResident({
  name: "Green birdmouth wrasse",
  scientificName: "Gomphosus caeruleus",
  gait: ["wrasse", 0.051, 0.44, 0.133],
  build: wrasseProfile(false),
  length: 0.23,
  count: 1,
  sites: [1, 2, 4, 5, 20, 24, 25, 26, 27],
  scarce: false,
  paint: `
  color=mix(vec3(.077,.712,.568),vec3(.136,.313,.314),smoothstep(-.063,.103,y));
  color+=vec3(.019,.082,.077)*freckles(p.xy*vec2(32.,46.),.393);
  color=mix(color,vec3(.321,.716,.147),smoothstep(.218,.431,x));
  if(skinSection>1.5 || x<-.338)color=vec3(.089,.281,.412);
  color=eye(color,(p.xy-vec2(.236,.027))/.025);
`,
});
