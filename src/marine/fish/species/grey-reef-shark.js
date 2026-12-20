import { guideFish } from "../guide/profile.js";

// The dark caudal margin separates this species from the white-tip model.
// https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/grey-reef-shark/
export const greyReef = guideFish({
  name: "Grey reef shark",
  scientificName: "Carcharhinus amblyrhynchos",
  fieldMarks:
    "A broad charcoal rim runs down the back edge of the tail. The belly is pale and the back slate grey.",
  length: 1.64,
  count: 1,
  shape: "shark",
  body: "#666e76",
  accent: "#dbdfd8",
  mark: "belly",
});
