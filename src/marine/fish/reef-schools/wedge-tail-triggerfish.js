import { schoolMember } from "./families.js";

// Eye sash, triangular caudal patch and blue bridle.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/balistidae/08.html
export const rhinecanthusRectangulus = schoolMember({
  name: "Wedge-tail triggerfish",
  scientificName: "Rhinecanthus rectangulus",
  kind: "trigger",
  height: 0.204,
  length: 0.21,
  count: 1,
  sites: [8, 20, 21, 22, 26, 28, 29],
  reefRange: [2, 13],
  homeRadius: 3.01,
  cruiseSpeed: 0.409,
  stroke: 0.026,
  coast: 0.43,
  paint: `
   color=mix(ivory,vec3(.658,.474,.298),smoothstep(-.121,.073,y));
   color=mix(color,ink,spot(.045,abs(x-.053-1.26*y)));
   if(x<.008&&x>-.327)color=mix(color,ink,spot(-.201*x,abs(y+.012)));
   color=mix(color,azure,spot(.009,abs(y-.134+.12*x))*smoothstep(.057,.203,x));
`,
});
