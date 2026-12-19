import { orbicularBody } from "../fish-geometry.js";
import { plataxColour } from "../fish-families.js";

export const orbicular = {
  name: "Orbicular batfish",
  scientificName: "Platax orbicularis",
  fieldMarks:
    "Rounded fins, a dark bar at the tail base and scattered small spots",
  gait: ["batfish", 0.045, 0.56, 0.455],
  build: orbicularBody,
  length: 0.371,
  period: 1.41,
  batfish: true,
  pattern: plataxColour(true),
};
