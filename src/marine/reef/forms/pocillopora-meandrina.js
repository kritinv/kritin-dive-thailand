import { branching } from "../colony-profiles.js";

// Small salmon bushes with radiating branches. See docs/thai-corals.md.
export default branching({
  scientificName: "Pocillopora meandrina",
  tint: 0xca9279,
  sites: [1, 7, 14, 16, 20, 24, 25, 29, 38],
  depthRange: [2, 13],
  arms: 11,
  stem: 0.054,
  width: 0.03,
  spread: 0.285,
  height: 0.312,
  taper: 0.77,
  slope: 0.33,
  forks: 6,
  twig: 0.073,
});
