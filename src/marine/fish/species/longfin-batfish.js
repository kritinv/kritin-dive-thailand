import { longfinBody } from "../fish-geometry.js";
import { plataxColour } from "../fish-families.js";

export const longfin = {
  name: "Longfin batfish",
  build: longfinBody,
  length: 0.428,
  period: 1.36,
  batfish: true,
  styleHeight: 0.603,
  pattern: plataxColour(false),
};
