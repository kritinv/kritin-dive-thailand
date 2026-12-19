import { branching } from "../colony-profiles.js";

// Open blue sprays on silty fringing reefs. See docs/additional-corals.md.
export default branching({
  scientificName: "Acropora vaughani",
  tint: 0x748fa9,
  sites: [30, 31, 33, 34, 36],
  depthRange: [3, 14],
  arms: 9,
  stem: 0.123,
  width: 0.023,
  spread: 0.465,
  height: 0.587,
  taper: 0.061,
  slope: 0.036,
  forks: 3,
  twig: 0.185,
});
