import { MathUtils } from "three";

// A flat port with an air pocket. All distances are in game metres.
// See docs/boats.md for the optical model and its limits.
const index = 4 / 3;
const eyeRelief = 0.03;
const halfField = Math.tan(MathUtils.degToRad(85 / 2));

export function maskImmersion(depth, aboard, thirdPerson, macroMode) {
  // Blend over the height of the wash across the lens. Use eye depth,
  // independent of the third-person camera arm and breathing bob.
  if (aboard || thirdPerson || macroMode) return 0;
  return MathUtils.smoothstep(depth, 0, 0.14);
}

export function maskFov(aspect, immersion) {
  const dry = aspect < 1 ? 70 : 58;
  if (!immersion) return dry;
  const slope = Math.tan(MathUtils.degToRad(dry / 2));
  // Scale focal length, then crop only if a very wide viewport would
  // show more than the mask opening. Do not magnify the crop a second time.
  const wet = Math.min(slope / index, halfField / aspect);
  return (
    2 * MathUtils.radToDeg(Math.atan(MathUtils.lerp(slope, wet, immersion)))
  );
}

// With the pupil e metres behind the pane a target at distance d has
// apparent depth e + (d - e) / n. Moving the virtual pinhole backwards
// by e(n - 1) after increasing focal length by n reproduces that relation.
export const pupilOffset = eyeRelief * (index - 1);
