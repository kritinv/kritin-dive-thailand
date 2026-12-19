import { discFish } from "../fish-geometry.js";
import { reefResident } from "../fish-families.js";

// Heniochus diphreutes. The rear stripe reaches the angled anal fin.
export const schoolingBanner = reefResident({
  name: "Schooling bannerfish",
  scientificName: "Heniochus diphreutes",
  fieldMarks: "The rear black band ends at the corner of the anal fin",
  gait: ["reef", 0.073, 0.45, 0.141],
  build: discFish("schoolingBanner", 0.308),
  length: 0.174,
  count: 14,
  paint: `
    float first=x-.48*y;
    float rear=x-.31*y;
    color=mix(ivory,ink,max(spot(.083,abs(first-.181)),spot(.084,abs(rear+.129))));
    if(x<-.321 || (y>.058 && rear<-.211))color=lemon;
    if(x>.422 || (x>.229-.075*y && y>.09-.265*x))color=ink;
    if(y>.307)color=ivory;
    color=eye(color,(p.xy-vec2(.286,.063))/.032);
  `,
});
