import * as THREE from "three";

import { moray, morayStroke, morayPaint, crevices } from "./shared/moray.js";

const { hypot, sin } = Math;

export const whiteEyedMoray = {
  name: "White-eyed moray",
  build: moray,
  bend: morayStroke,
  paint: morayPaint(`
  float d=length(p.xy-vec2(.431,.061));
  paint=mix(paint,vec3(.983,.969,.88),mark(.012,d));
  paint*=1.-.92*mark(.005,d);
`),
  den: true,
  motions(site, floor, anchors, reef) {
    if (site.sea === "Andaman Sea" || site.drift) return [];
    const eels = crevices(site, floor, anchors, 0.78, reef);
    if (site.index === 44) {
      // A moray noses out from under the equipment locker aft in T95.
      eels.push((body, t, eye, gesture, i) => {
        const alert =
          1 -
          THREE.MathUtils.smoothstep(
            hypot(eye.x - 14.24, eye.y + 16.29, eye.z - 4.2),
            0.42,
            1.35,
          );
        body.position.set(
          14.05 + 0.034 * sin(t * 0.73) - 0.134 * alert,
          -16.29,
          4.2,
        );
        body.rotation.set(
          0.034 * sin(t * 0.56),
          0.14 * sin(t * 0.41),
          0.27 - 0.11 * alert,
        );
        body.scale.setScalar(0.66);
        gesture.setXY(i, t * 2.53, 0);
      });
    }

    return eels;
  },
};
