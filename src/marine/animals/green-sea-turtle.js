import { route } from "./shared/routes.js";

import { turtle, turtleStroke, turtlePaint } from "./shared/turtle.js";

export const greenTurtle = {
  name: "Green sea turtle",
  megafauna: true,
  build(loft, pair) {
    turtle(loft, pair, {
      serrated: false,
      crown: 0.146,
      width: 0.293,
      taper: 0.25,
      beak: [
        [0.462, 0.043, -0.05, 0.056],
        [0.484, 0.021, -0.039, 0.036],
        [0.492, 0.008, -0.025, 0.011],
      ],
    });
  },
  bend: turtleStroke,
  paint: turtlePaint({
    profile: ".293*(1.+.25*x)",
    plates: "vec3(.103,.105,.063),vec3(.463,.425,.225)",
    bill: ".094*(x-.434)",
  }),
  motions(site, floor) {
    return [13, 16, 17, 18, 35, 38, 39, 43].includes(site.index)
      ? [route(site, floor, { turtle: true, ordinal: 1, size: 1.083 })]
      : [];
  },
};
