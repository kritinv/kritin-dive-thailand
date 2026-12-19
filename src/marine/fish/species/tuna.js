import { tunaBody } from "../fish-geometry.js";
import { tunaPattern } from "../fish-families.js";

export const tuna = {
  name: "Tuna",
  gait: ["tuna", 0.082, 0.08, 0.101],
  hunting: true,
  build: tunaBody,
  length: 0.79,
  period: 0.427,
  tuna: true,
  pattern: tunaPattern(false),
};
