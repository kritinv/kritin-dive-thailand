import { longfinBody } from "../fish-geometry.js";
import { plataxColour } from "../fish-families.js";

export const longfin = {
  name: "Longfin batfish",
  gait: ["batfish", 0.048, 0.47, 0.603],
  build: longfinBody,
  length: 0.428,
  period: 1.36,
  batfish: true,
  pattern: plataxColour(false),
};
