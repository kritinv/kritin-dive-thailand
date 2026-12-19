import { reefResident, sergeantPaint, sergeantBody } from "../fish-families.js";

export const indoSergeant = reefResident({
  name: "Indo-Pacific sergeant",
  scientificName: "Abudefduf vaigiensis",
  gait: ["damsel", 0.082, 0.48, 0.159],
  build: sergeantBody,
  length: 0.143,
  count: 13,
  paint: sergeantPaint(false),
});
