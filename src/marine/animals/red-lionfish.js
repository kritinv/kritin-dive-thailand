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
    if (site.index === 42) {
      // Local accounts identify lionfish around the Light Cave. Hover
      // beneath the near lip, back away when a diver approaches the ledge.
      lions.push((body, t, eye, gesture, i) => {
        const x = 7.7 + 0.34 * sin(t * 0.27);
        const y = -13.62 + 0.09 * sin(t * 0.59);
        const range = Math.hypot(eye.x - x, eye.y - y, eye.z + 1.12);
        const retreat = Math.max(0, 1 - range / 1.7);
        body.position.set(x, y - 0.13 * retreat, -1.12 + 0.21 * retreat);
        body.rotation.set(
          0.07 * sin(t * 0.69),
          1.56 + 0.49 * cos(t * 0.27),
          -0.18,
        );
        body.scale.setScalar(0.296);
        gesture.setXY(i, t * 1.65 + 0.34 * retreat, 0);
      });
    }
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
