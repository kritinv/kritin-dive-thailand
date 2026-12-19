import { schoolMember } from "./families.js";

// Yellow lines and a large black flank spot.
// https://www.kahaku.go.jp/research/db/zoology/Fishes_of_Andaman_Sea/contents/lutjanidae/08.html
export const lutjanusFulviflamma = schoolMember({
  name: "Dory snapper",
  scientificName: "Lutjanus fulviflamma",
  kind: "snapper",
  height: 0.153,
  notch: 0.049,
  length: 0.23,
  count: 8,
  sites: [0, 1, 8, 9, 20, 21, 26, 29],
  reefRange: [5, 30],
  homeRadius: 3.64,
  cruiseSpeed: 0.52,
  stroke: 0.098,
  coast: 0.49,
  paint: `
   color=fin?lemon:mix(ivory,vec3(.54,.572,.491),smoothstep(-.1,.15,y));
   if(!fin){color=mix(color,lemon,spot(.119,abs(fract(lineY*31.)-.5)));color=mix(color,ink,spot(.043,length(p.xy-vec2(-.108,.035))));}
`,
});
