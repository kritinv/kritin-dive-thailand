import * as T from "three";

// The ocean, haze and sky shaders work in display values. Three normally
// switches its built-in materials to linear output on an offscreen pass.
// Keep the *same* transfer before applying haze in every view, including
// the reflected and refracted boat and the direct Performance view.
export function displayMaterials(scene) {
  const seen = new Set();
  scene.traverse((object) => {
    if (!object.material) return;
    for (const m of [].concat(object.material)) {
      if (m.isShaderMaterial || seen.has(m)) continue;
      seen.add(m);
      const previous = m.onBeforeCompile.bind(m);
      const key = m.customProgramCacheKey();
      m.customProgramCacheKey = () => key + "-display";
      m.onBeforeCompile = (shader, renderer) => {
        previous(shader, renderer);
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <colorspace_fragment>",
          "gl_FragColor=sRGBTransferOETF(gl_FragColor);",
        );
      };
    }
  });
}

const fragmentShader = `
uniform sampler2D colour;
uniform highp sampler2D depths;
uniform vec2 pixel;
uniform vec2 planes;
uniform float focalPixels;
uniform float wet;
uniform bool retainDepth;
varying vec2 uv0;

float metres(vec2 uv){
  float raw=texture2D(depths,uv).r;
  return planes.x*planes.y/(planes.x+(1.-raw)*(planes.y-planes.x));
}
// An opposing pair of horizon samples cancels the slope of a flat wall.
// Only nearby geometry can darken a surface. In particular a fish in the
// foreground must never cast a silhouette on a reef many metres behind it.
float horizon(float dz,float r){
  return dz*inversesqrt(dz*dz+r*r)*(1.-smoothstep(2.*r,5.*r,dz));
}
float crease(vec2 axis,float radius,float z,float pitch){
  vec2 shift=axis*radius*pixel;
  float a=z-metres(uv0+shift), b=z-metres(uv0-shift);
  float r=radius*pitch;
  return max(0.,horizon(a,r)+horizon(b,r)-.096);
}
float contact(float z){
  if (z>16.) return 0.;
  float pitch=z/focalPixels;
  float nearRing=clamp(.022/pitch,1.5,6.);
  float outerRing=clamp(.115/pitch,3.,19.);
  float small=crease(vec2(1,0),nearRing,z,pitch)
             +crease(vec2(0,1),nearRing,z,pitch)
             +crease(vec2(.707,.707),nearRing*1.51,z,pitch)
             +crease(vec2(-.707,.707),nearRing*1.51,z,pitch);
  float wide=crease(vec2(.924,.383),outerRing,z,pitch)
            +crease(vec2(-.383,.924),outerRing,z,pitch)
            +crease(vec2(-.924,.383),outerRing*.73,z,pitch)
            +crease(vec2(.383,.924),outerRing*.73,z,pitch);
  return min(.32,(small*.066+wide*.042))*(1.-smoothstep(6.,16.,z));
}
vec3 sampleAt(vec2 offset){return texture2D(colour,uv0+offset*pixel).rgb;}
void main(){
  gl_FragDepth=retainDepth?texture2D(depths,uv0).r:1.;
  float depth=metres(uv0);
  vec3 base=sampleAt(vec2(0));
  vec3 n=sampleAt(vec2(0,1)), s=sampleAt(vec2(0,-1));
  vec3 e=sampleAt(vec2(1,0)), w=sampleAt(vec2(-1,0));
  vec3 mean=.25*(n+s+e+w);
  vec3 lo=min(min(n,s),min(e,w)),hi=max(max(n,s),max(e,w));
  // Restore small-scale texture contrast without outlining high-contrast fins.
  vec3 strength=.36*(1.-smoothstep(vec3(.06),vec3(.32),hi-lo));
  vec3 c=base+strength*clamp(base-mean,vec3(-.043),vec3(.043));
  c*=1.-contact(depth);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  // Modest exposure recovery in open water. Maintain the black point of
  // wreck openings and let distance haze and site water colour show through.
  c+=c*(1.-c)*(.08+wet*.20);
  c+=wet*.058*(c-vec3(luma));
  vec2 offset=uv0-.5;
  c*=1.-.13*dot(offset,offset);
  gl_FragColor=vec4(c,1.);
}
`;

export function createOptics(renderer) {
  const scene = new T.Scene(),
    lens = new T.Camera();
  const uniforms = {
    colour: { value: null },
    depths: { value: null },
    pixel: { value: new T.Vector2() },
    planes: { value: new T.Vector2() },
    focalPixels: { value: 1 },
    wet: { value: 0 },
    retainDepth: { value: false },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: T.NoBlending,
    vertexShader: `varying vec2 uv0;
      void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader,
  });
  const view = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  view.frustumCulled = false;
  scene.add(view);
  let target;
  const resolution = new T.Vector2();
  function prepareTarget(quality, savePower) {
    if (quality === "Performance") {
      target?.dispose();
      target = undefined;
      uniforms.colour.value = uniforms.depths.value = null;
      return;
    }
    renderer.getDrawingBufferSize(resolution);
    const { x: w, y: h } = resolution;
    const samples =
      savePower || w * h > 3600000
        ? 0
        : Math.min(4, renderer.capabilities.maxSamples);
    if (
      !target ||
      target.samples !== samples ||
      target.width !== w ||
      target.height !== h
    ) {
      target?.dispose();
      // Bound multisample memory on 4K screens. Ultra already supersamples
      // lower-resolution displays. Keep colour and depth at identical sizes.
      target = new T.WebGLRenderTarget(w, h, {
        samples,
        depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
      });
      uniforms.colour.value = target.texture;
      uniforms.depths.value = target.depthTexture;
      uniforms.pixel.value.set(1 / w, 1 / h);
    }
  }
  function render(world, camera, quality, savePower = false) {
    prepareTarget(quality, savePower);
    if (!target) {
      renderer.render(world, camera);
      return;
    }
    const { y: h } = resolution;
    uniforms.planes.value.set(camera.near, camera.far);
    uniforms.focalPixels.value = 0.5 * h * camera.projectionMatrix.elements[5];
    uniforms.wet.value = T.MathUtils.smoothstep(-camera.position.y, 0, 1.4);
    const surfaceLayer = camera.position.y > 0 && world.userData.surfaceLayer;
    // Return the same depth to the canvas before drawing the refracted
    // surface. Divers, the hull and spray still intersect each wave in 3D.
    uniforms.retainDepth.value = !!surfaceLayer;
    material.depthTest = material.depthWrite = !!surfaceLayer;
    material.depthFunc = T.AlwaysDepth;
    const layers = camera.layers.mask,
      clear = renderer.autoClear;
    try {
      if (surfaceLayer) surfaceLayer(true);
      renderer.setRenderTarget(target);
      renderer.render(world, camera);
      renderer.setRenderTarget(null);
      renderer.render(scene, lens);
      if (surfaceLayer) {
        surfaceLayer(true, camera, target);
        renderer.autoClear = false;
        camera.layers.set(2);
        renderer.render(world, camera);
      }
    } finally {
      if (surfaceLayer) surfaceLayer(false);
      camera.layers.mask = layers;
      renderer.autoClear = clear;
    }
  }

  // Three keys programs by output colour space. Compiling against the
  // canvas misses almost every program used on the linear underwater pass.
  // Match the actual framebuffer, including the separate spray pass in air.
  render.prepare = (world, camera, quality, savePower = false) => {
    prepareTarget(quality, savePower);
    if (!target) return renderer.compileAsync(world, camera);
    const previous = renderer.getRenderTarget();
    const layers = camera.layers.mask;
    try {
      renderer.setRenderTarget(target);
      const wet = renderer.compileAsync(world, camera);
      renderer.setRenderTarget(null);
      camera.layers.set(2);
      const spray = world.getObjectByName("Propeller wash and entry spray");
      return spray
        ? Promise.all([wet, renderer.compileAsync(spray, camera, world)])
        : wet;
    } finally {
      camera.layers.mask = layers;
      renderer.setRenderTarget(previous);
    }
  };
  return render;
}
