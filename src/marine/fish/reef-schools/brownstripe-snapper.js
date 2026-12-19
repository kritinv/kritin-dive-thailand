import { schoolMember } from "./families.js";

// Eye-to-tail stripe on pinkish silver.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/20.html
export const lutjanusVitta = schoolMember({
  name: "Brownstripe snapper",
  scientificName: "Lutjanus vitta",
  kind: "snapper",
  height: 0.133,
  notch: 0.034,
  length: 0.24,
  count: 6,
  sites: [
    6, 7, 10, 11, 12, 14, 15, 20, 21, 23, 26, 28, 30, 31, 32, 34, 35, 36, 37,
    40, 43, 44,
  ],
  reefRange: [6, 32],
  homeRadius: 3.66,
  cruiseSpeed: 0.523,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=mix(ivory,vec3(.823,.633,.527),smoothstep(-.101,.131,y));
   if(!fin){color*=.93+.07*cos(232.*(lineY+.574*max(y-.043,.0)));color=mix(color,vec3(.227,.119,.075),spot(.018,abs(lineY-.024)));}
`,
});
