import { branching } from "../colony-profiles.js";

// Green horizontal frame with upright spurs. See docs/additional-corals.md.
export default branching({
  scientificName: "Acropora solitaryensis",
  tint: 0x616a49,
  sites: [3, 14, 16, 19, 24, 31, 38],
  depthRange: [2, 12],
  arms: 12,
  stem: 0.105,
  width: 0.042,
  spread: 0.469,
  height: 0.242,
  taper: 0.078,
  slope: 0.007,
  forks: 4,
  twig: 0.119,
});
