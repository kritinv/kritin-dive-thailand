import { moray, morayStroke, morayPaint, crevices } from "./shared/moray.js";

export const giantMoray = {
  name: "Giant moray",
  build: moray,
  bend: morayStroke,
  paint: morayPaint("paint=iris(paint,(p.xy-vec2(.431,.061))/.0105);", true),
  den: true,
  motions(site, floor, anchors, reef) {
    return site.sea === "Andaman Sea" || site.drift
      ? crevices(site, floor, anchors, 1.78, reef)
      : [];
  },
};
