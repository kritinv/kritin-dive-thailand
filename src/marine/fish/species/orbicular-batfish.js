import { orbicularBody } from "../fish-geometry.js";
import { plataxColour } from "../fish-families.js";

export const orbicular = {
  name: "Orbicular batfish",
  build: orbicularBody,
  length: 0.371,
  period: 1.41,
  batfish: true,
  styleHeight: 0.455,
  pattern: plataxColour(true),
};
