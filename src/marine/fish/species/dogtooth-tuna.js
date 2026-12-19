import { dogtoothBody } from "../fish-geometry.js";
import { tunaPattern } from "../fish-families.js";

export const dogtooth = {
  name: "Dogtooth tuna",
  hunting: true,
  build: dogtoothBody,
  length: 1.12,
  period: 0.495,
  tuna: true,
  pattern: tunaPattern(true),
};
