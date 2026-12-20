import { regionalFish } from "./anatomy.js";

// Satapoomin (2011), PDF p. 27. See docs/regional-fishes.md.
export default regionalFish({
  name: "Malabar grouper",
  scientificName: "Epinephelus malabaricus",
  fieldMarks: "Dark flecks and pale spots cover five broken bars on the flank.",
  shape: "hind",
  proportions: [1.13, 1.11],
  body: "#978c66",
  accent: "#222630",
  mark: "dots",
  detail: `
    float scatterPigment=mottling(p.xy*vec2(28.,32.));
    float bands=abs(fract((x+.24*y+.024*scatterPigment)*7.7)-.5);
    float broken=1.-smoothstep(.12,.29,bands);
    float flankBand=smoothstep(-.36,-.28,x)*(1.-smoothstep(.28,.34,x));
    color*=1.-.46*broken*flankBand*smoothstep(-.13,.03,y+.14*scatterPigment);
    color=mix(color,ivory,.43*freckles((p.xy+.177)*vec2(16.,21.),.22));
    color*=1.-.52*freckles((p.xy+scatterPigment*.005)*vec2(45.,46.),.16);
    if(skinSection>.5)color=mix(color,baseTone,.26);
  `,
  length: 1,
  adultRange: [0.92, 1.19],
  count: 1,
  sites: [0, 1, 2],
  reefRange: [7, 33],
  homeRadius: 4.12,
  cruiseSpeed: 0.564,
  stroke: [0.085, 0.579],
});
