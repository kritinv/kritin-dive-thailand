import * as T from "three";

// Only fixed terrain blocks the sun in this pass. The ship, swim-throughs
// and boulders already have world-scale solid meshes. The camera-relative
// detail patch, animals and moored boat would leave stale shadows here.
export function bakeSunShade(renderer, scene, site, direction) {
  if (!renderer) return null;
  const solids = scene.children.filter(
    (m) =>
      m.isMesh &&
      !m.isInstancedMesh &&
      (m.geometry === scene.userData.landmarkGeometry ||
        (m.geometry.attributes.rockAmount && m.name !== "Near reef")),
  );
  if (!solids.length) return null;
  const pass = new T.Scene();
  const matte = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    colorWrite: false,
  });
  for (const m of solids) {
    m.updateWorldMatrix(true, false);
    const proxy = new T.Mesh(m.geometry, matte);
    proxy.matrixAutoUpdate = false;
    proxy.matrix.copy(m.matrixWorld);
    pass.add(proxy);
  }

  const span = site.radius + 8;
  const lens = new T.OrthographicCamera(
    -span,
    span,
    span,
    -span,
    0.1,
    span * 4,
  );
  const center = new T.Vector3(0, -site.maxDepth * 0.5, 0);
  lens.position.copy(center).addScaledVector(direction, 2 * span);
  lens.lookAt(center);
  lens.updateMatrixWorld();
  const projection = new T.Matrix4().multiplyMatrices(
    lens.projectionMatrix,
    lens.matrixWorldInverse,
  );

  // Retain one 16-bit depth field with hardware depth comparisons. No
  // redraw on movement, camera changes or switching between day and night.
  const size = 1024;
  const depth = new T.DepthTexture(size, size, T.UnsignedShortType);
  depth.compareFunction = T.LessEqualCompare;
  depth.minFilter = depth.magFilter = T.LinearFilter;
  const target = new T.WebGLRenderTarget(size, size, {
    format: T.RedFormat,
    depthTexture: depth,
  });
  const previous = renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(target);
    renderer.render(pass, lens);
  } catch (error) {
    target.dispose();
    throw error;
  } finally {
    renderer.setRenderTarget(previous);
    matte.dispose();
  }
  return {
    uniforms: {
      sunCover: { value: depth },
      sunProjection: { value: projection },
      sunPitch: { value: (2 * span) / size },
    },
    dispose: () => target.dispose(),
  };
}

export const sunShadeShader = `
uniform highp sampler2DShadow sunCover;
uniform mat4 sunProjection;
uniform float sunPitch;

float daylightAt(vec3 point, vec3 face, vec3 sun){
  // Offset along the sun-facing side of the surface so that coarse
  // depth texels don't print a grid of shadow acne on steep rock.
  vec3 bias=face*sign(dot(face,sun))*(.92*sunPitch)+sun*(.5*sunPitch+.04);
  vec3 uv=(sunProjection*vec4(point+bias,1.)).xyz*.5+.5;
  vec2 edge=abs(uv.xy-.5);
  float reach=1.-smoothstep(.465,.498,max(edge.x,edge.y));
  return mix(1.,texture(sunCover,uv),reach);
}
`;
