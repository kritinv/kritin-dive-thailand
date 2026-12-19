import { reefResident } from "../fish-families.js";
import { discFish } from "../fish-geometry.js";

// Broken eye band, fine vertical lines and a black saddle.
// https://www.fishbase.org/FieldGuide/FieldGuideSummary.php?GenusName=Chaetodon&SpeciesName=oxycephalus&print=&sps=
export const spotnapeButterflyfish = reefResident({
  name: "Spotnape butterflyfish",
  scientificName: "Chaetodon oxycephalus",
  gait: ["reef", 0.068, 0.552, 0.141],
  build: discFish("butterfly", 0.254),
  length: 0.185,
  count: 2,
  sites: [2, 3, 20],
  reefRange: [6, 22],
  homeRadius: 1.83,
  cruiseSpeed: 0.2,
  graze: true,
  paint: `
  color=mix(ivory,ink,spot(.082,abs(fract(x*21.)-.5)));
  if(x<-.285||skinSection>.5)color=lemon;
  color=mix(color,ink,spot(.156,length(p.xy-vec2(-.197,.144))));
  if(x>.185)color=mix(ivory,ink,spot(.046,abs(x-.32+.33*y))*step(.021,abs(y-.13)));
  color=eye(color,(p.xy-vec2(.307,.067))/.03);
`,
});
