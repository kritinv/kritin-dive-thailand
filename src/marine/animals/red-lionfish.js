import {
  lionfish,
  lionStroke,
  lionPaint,
  pocket,
  hullPatrol,
} from "./shared/lionfish.js";

const { sin, cos } = Math;

export const redLionfish = {
  name: "Red lionfish",
  build: lionfish,
  bend: lionStroke,
  paint: lionPaint,
  motions(site, floor, anchors) {
    if (site.index === 10) return [hullPatrol(8.7, 1)];
    if (site.index === 11) return [hullPatrol(4.9, -1)];
    if ([6, 7, 12, 14, 16, 18, 31, 34, 36, 38].includes(site.index))
      return [pocket(site, floor, anchors, 0.337)];
    const lions = [];
    if (site.index === 44) {
      // T95 cabin. Fan the pectorals while keeping the silhouette in
      // the window opposite the T94 grouper.
      lions.push((body, t, eye, gesture, i) => {
        body.position.set(
          14.25 + 0.18 * cos(t * 0.36),
          -15.49 + 0.07 * sin(t * 0.55),
          1 + 0.29 * sin(t * 0.32),
        );
        body.rotation.set(
          0.054 * sin(t * 0.71),
          -0.34 + 0.95 * cos(t * 0.26),
          -0.22,
        );
        body.scale.setScalar(0.32);
        gesture.setXY(i, t * 1.72, 0);
      });
    }
    if (site.index === 40)
      lions.push((body, t, eye, gesture, i) => {
        body.position.set(-5.3, -20.8 + 0.06 * sin(t), -14.8 + 0.14 * cos(t));
        body.rotation.set(0.07 * sin(t), -1.2, -0.19);
        body.scale.setScalar(0.32);
        gesture.setXY(i, t * 1.73, 0);
      });

    return lions;
  },
};
