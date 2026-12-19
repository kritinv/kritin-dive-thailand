import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

export const banner = reefResident({
  name: "Longfin bannerfish",
  scientificName: "Heniochus acuminatus",
  fieldMarks: "The rear black band extends past the corner of the anal fin",
  gait: ["reef", 0.067, 0.5, 0.141],
  build: discFish("banner", 0.303),
  length: 0.209,
  count: 6,
  paint: `
  float bars=x-.39*y;
  color=mix(ivory,ink,max(spot(.071,abs(bars-.184)),spot(.084,abs(bars+.142))));
  if(x<-.327 || skinSection>1.5 || (y>.071 && bars<-.221))color=lemon;
  if(x>.385 || (x>.22-.095*y && y>.081-.248*x))color=ink;
  if(y>.307)color=ivory;
  color=eye(color,(p.xy-vec2(.281,.069))/.033);
`,
});
