import { moray, morayStroke, morayPaint, crevices } from "./shared/moray.js";

export const giantMoray = {
  name: "Giant moray",
  build: moray,
  bend: morayStroke,
  paint: morayPaint("paint=iris(paint,(p.xy-vec2(.431,.061))/.009);"),
  motions(site, floor, anchors) {
    return site.sea === "Andaman Sea"
      ? crevices(site, floor, anchors, 1.7)
      : [];
  },
};
