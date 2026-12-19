import {
  reefResident,
  smallWrasse,
  wrasseBody,
  parrotBody,
  hindShape,
} from "../fish-families.js";

const forms = {
  // Geometry, lateral fin span, eye centre and iris radius in body lengths.
  rounded: [smallWrasse, 0.126, 0.312, 0.035, 0.025],
  forked: [wrasseBody, 0.132, 0.319, 0.038, 0.023],
  beaked: [parrotBody, 0.178, 0.323, 0.045, 0.025],
  hind: [hindShape, 0.162, 0.334, 0.054, 0.029],
};

// Scale the cross sections at construction time. Fin roots follow body
// width and height, and nose and tail stay a metre apart before scaling.
// Adapt both the eye position and the pectoral stroke to the new outline.
export function profile({ form, height, width, stroke, paint, ...fields }) {
  const [body, span, eyeX, eyeY, iris] = forms[form];
  const build = (loft, paired) =>
    body(
      (rings, axis, sides) =>
        loft(
          rings.map(([s, top, bottom, radius]) =>
            axis === "y"
              ? [s * height, top, bottom, radius * width]
              : [s, top * height, bottom * height, radius * width],
          ),
          axis,
          sides,
        ),
      (rings, sides) =>
        paired(
          rings.map(([z, front, back, radius, y]) => [
            z * width,
            front,
            back,
            radius * height,
            y * height,
          ]),
          sides,
        ),
    );
  const gait = [
    form === "hind" ? "grouper" : "wrasse",
    ...stroke,
    span * width,
  ];
  const eye = `color=eye(color,(p.xy-vec2(${eyeX},${(eyeY * height).toFixed(5)}))/${iris});`;
  const jaw =
    form === "hind"
      ? "color*=1.-.57*spot(.004,abs(y-.443*(x-.461)+.022))*smoothstep(.321,.39,x);"
      : form === "beaked"
        ? "if(x>.477)color=ivory;"
        : "color*=1.-.43*spot(.0026,abs(y+.021))*smoothstep(.429,.466,x);";
  return reefResident({ ...fields, gait, build, paint: paint + jaw + eye });
}
