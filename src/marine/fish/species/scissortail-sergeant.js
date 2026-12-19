import { reefResident, sergeantPaint, sergeantBody } from "../fish-families.js";

export const scissorSergeant = reefResident({
  name: "Scissortail sergeant",
  scientificName: "Abudefduf sexfasciatus",
  gait: ["damsel", 0.086, 0.45, 0.159],
  build: sergeantBody,
  length: 0.124,
  count: 18,
  paint: sergeantPaint(true),
});
