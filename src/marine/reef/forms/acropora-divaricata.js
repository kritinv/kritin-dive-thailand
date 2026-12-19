import { branching } from "../colony-profiles.js";

// Olive cushion with gaps between broad arms. See docs/additional-corals.md.
export default branching({
  scientificName: "Acropora divaricata",
  tint: 0x807447,
  sites: [13, 15, 17, 21, 25, 29, 33],
  depthRange: [4, 16],
  arms: 14,
  stem: 0.107,
  width: 0.026,
  spread: 0.474,
  height: 0.336,
  taper: 0.068,
  slope: 0.01,
  forks: 5,
  twig: 0.111,
});
