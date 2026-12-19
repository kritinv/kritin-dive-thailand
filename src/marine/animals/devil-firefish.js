import {
  lionfish,
  lionStroke,
  lionPaint,
  pocket,
  hullPatrol,
} from "./shared/lionfish.js";

export const devilFirefish = {
  name: "Devil firefish",
  build: lionfish,
  bend: lionStroke,
  paint: lionPaint,
  motions(site, floor, anchors) {
    if (site.index === 9) return [hullPatrol(13.7, -1)];
    if ([0, 1, 4, 5, 8, 20, 23, 24, 27].includes(site.index))
      return [pocket(site, floor, anchors, 0.337)];
    return [];
  },
};
