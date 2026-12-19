import { reefResident, sergeantPaint, sergeantBody } from "../fish-families.js";

export const indoSergeant = reefResident({
  name: "Indo-Pacific sergeant",
  build: sergeantBody,
  length: 0.143,
  count: 13,
  paint: sergeantPaint(false),
});
