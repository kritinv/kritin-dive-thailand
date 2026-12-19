import { reefResident, sergeantPaint, sergeantBody } from "../fish-families.js";

export const scissorSergeant = reefResident({
  name: "Scissortail sergeant",
  build: sergeantBody,
  length: 0.124,
  count: 18,
  paint: sergeantPaint(true),
});
