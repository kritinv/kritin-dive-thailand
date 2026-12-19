import { route } from "./shared/routes.js";

import { turtle, turtleStroke, turtlePaint } from "./shared/turtle.js";

export const hawksbillTurtle = {
  name: "Hawksbill turtle",
  megafauna: true,
  build(loft, pair) {
    turtle(loft, pair, {
      serrated: true,
      crown: 0.17,
      width: 0.27,
      taper: 0.46,
      beak: [
        [0.462, 0.034, -0.043, 0.044],
        [0.482, 0.009, -0.037, 0.029],
        [0.497, -0.017, -0.05, 0.012],
        [0.5, -0.04, -0.049, 0.004],
      ],
    });
  },
  bend: turtleStroke,
  paint: turtlePaint({
    profile: ".27*(1.+.46*x)",
    plates: "vec3(.176,.095,.041),vec3(.903,.614,.175)",
    bill: ".195*(x-.434)+3.8*(x-.434)*(x-.434)",
  }),
  motions(site, floor) {
    return [
      8, 10, 11, 13, 16, 17, 18, 20, 21, 24, 25, 27, 28, 29, 31, 33, 34, 36,
    ].includes(site.index)
      ? [route(site, floor, { turtle: true, ordinal: 0, size: 0.96 })]
      : [];
  },
};
