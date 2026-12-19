import { branching } from "../colony-profiles.js";

// Narrow tapering shoots with uneven heights. See docs/additional-corals.md.
export default branching({
  scientificName: "Acropora nasuta",
  tint: 0xb9a086,
  sites: [1, 7, 13, 16, 21, 25, 29, 36, 38, 39],
  depthRange: [3, 16],
  arms: 13,
  stem: 0.116,
  width: 0.029,
  spread: 0.403,
  height: 0.447,
  taper: 0.049,
  slope: 0.024,
  forks: 5,
  twig: 0.164,
});
