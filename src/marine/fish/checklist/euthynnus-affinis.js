import { specimen } from "./forms.js";

// Satapoomin (2011), PDF p. 41. See docs/checklist.md.
export default specimen({
  name: "Kawakawa tuna",
  scientificName: "Euthynnus affinis",
  fieldMarks: "Irregular dark lines across the rear of the back",
  shape: "tuna",
  proportions: [1.057, 0.942],
  body: "#b9c7ce",
  accent: "#377979",
  mark: "back",
  detail:
    "if(y>.024&&x<.076)color*=1.-.65*spot(.117,abs(fract(17.*x+sin(y*71.)*.25)-.5));",
  length: 0.49,
  count: 5,
  sites: [1, 2, 24],
  reefRange: [9, 30],
  homeRadius: 5.671,
  cruiseSpeed: 0.831,
  stroke: [0.105, 0.262],
});
