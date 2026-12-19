import { branching } from "../colony-profiles.js";

// Small blue tables with broad horizontal branches. See docs/additional-corals.md.
export default branching({
  scientificName: "Acropora acuminata",
  tint: 0x829dbe,
  sites: [1, 14, 19, 25, 32, 34, 38],
  depthRange: [5, 20],
  arms: 14,
  stem: 0.13,
  width: 0.032,
  spread: 0.449,
  height: 0.264,
  taper: 0.072,
  slope: 0.01,
  forks: 4,
  twig: 0.087,
});
