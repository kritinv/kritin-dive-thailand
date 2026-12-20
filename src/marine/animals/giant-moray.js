import { moray, morayStroke, morayPaint, crevices } from "./shared/moray.js";

export const giantMoray = {
  name: "Giant moray",
  build: (loft, pair) => moray(loft, pair, true),
  bend: morayStroke,
  paint: morayPaint(
    `
    vec2 lens=(p.xy-vec2(.431,.061))/.0082;
    paint=iris(paint,lens);
    paint*=.93+.07*sin(32.*atan(lens.y,lens.x));
  `,
    true,
  ),
  den: true,
  motions(site, floor, anchors, reef) {
    return site.sea === "Andaman Sea" || site.drift
      ? crevices(site, floor, anchors, 1.78, reef)
      : [];
  },
};
