import { branching } from "../colony-profiles.js";

// Tapering yellow conifer silhouette on upper slopes. See docs/additional-corals.md.
export default branching({
  scientificName: "Acropora elseyi",
  tint: 0xd5bc76,
  sites: [16, 21, 29, 36, 38],
  depthRange: [3, 14],
  arms: 11,
  stem: 0.122,
  width: 0.03,
  spread: 0.339,
  height: 0.647,
  taper: 0.069,
  slope: 0.052,
  forks: 5,
  twig: 0.127,
});
