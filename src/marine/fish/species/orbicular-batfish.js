import { orbicularBody } from "../fish-geometry.js";
import { plataxColour } from "../fish-families.js";

export const orbicular = {
  name: "Orbicular batfish",
  gait: ["batfish", 0.045, 0.56, 0.455],
  build: orbicularBody,
  length: 0.371,
  period: 1.41,
  batfish: true,
  pattern: plataxColour(true),
};
