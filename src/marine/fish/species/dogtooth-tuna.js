import { dogtoothBody } from "../fish-geometry.js";
import { tunaPattern } from "../fish-families.js";

export const dogtooth = {
  name: "Dogtooth tuna",
  scientificName: "Gymnosarda unicolor",
  fieldMarks: "Blue-black back, pointed teeth and a wavy line along the flank",
  gait: ["tuna", 0.087, 0.12, 0.101],
  hunting: true,
  build: dogtoothBody,
  length: 1.12,
  period: 0.495,
  tuna: true,
  pattern: tunaPattern(true),
};
