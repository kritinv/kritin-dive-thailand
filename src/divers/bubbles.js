import * as T from "three";

// The water is created after the divers and the hand jet. Bind its live
// uniform objects on first use so both see the same lamp, sun and night mode
// even when the lamp moves after the particle update.
export function bubbleLight(scene) {
  const uniforms = {
    underwaterSun: { value: new T.Vector3(0, 1, 0) },
    torch: { value: 0 },
    lampLens: { value: new T.Vector3() },
    beamAxis: { value: new T.Vector3(0, 0, -1) },
    diveNight: { value: 0 },
    caveShade: { value: 0 },
    irradiance: { value: 1 },
    lagoon: { value: new T.Vector3(0.06, 0.32, 0.45) },
  };
  let bound = false;
  return {
    uniforms,
    bind(...materials) {
      if (bound) return;
      const ocean = scene.getObjectByName("Ocean surface")?.material.uniforms;
      if (!ocean?.underwaterSun) return;
      for (const key in uniforms) {
        for (const material of materials)
          material.uniforms[key] = ocean[key] ?? uniforms[key];
      }
      bound = true;
    },
  };
}

export const bubbleIllumination = `
  uniform vec3 lampLens,beamAxis;
  uniform float torch,diveNight,caveShade,irradiance;
  vec2 illumination(vec3 world){
    vec3 ray=world-lampLens;
    float dist2=max(.00001,dot(ray,ray));
    float beam=smoothstep(.773,.991,dot(ray,beamAxis)*inversesqrt(dist2));
    float ambient=mix(.47+.53*irradiance,.12,diveNight)
                 *(1.-.75*caveShade)*exp(.018*min(0.,world.y));
    return vec2(ambient,torch*beam/(1.+.044*dist2));
  }
`;

// One analytical lens per point sprite. Use a sky / seabed approximation
// for the transmitted colour, without copying the frame or sorting sprites.
export function bubbleMaterial(lighting, spray = false) {
  return new T.ShaderMaterial({
    uniforms: {
      ...lighting.uniforms,
      sight: { value: 18 },
      resolution: { value: 900 },
      strength: { value: 1 },
      age: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      ${bubbleIllumination}
      attribute float size,phase;
      uniform float sight,resolution,strength,age;
      varying vec4 shape;
      varying vec4 lighting;
      varying vec3 toEye;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        vec3 world=(modelMatrix*vec4(position,1.)).xyz;
        float distance=max(.04,-mv.z);
        float diameter=size*projectionMatrix[1][1]*resolution/distance;
        gl_PointSize=clamp(diameter*1.14,1.6,${spray ? "43." : "94."});
        float t=phase+age*9.;
        // Gravity flattens larger bubbles. Looking straight up the same
        // plume shows the round underside, even with a rolled camera.
        float flattening=smoothstep(.0013,.014,size);
        vec2 up=vec2(viewMatrix[1].x,-viewMatrix[1].y);
        float tilt=flattening*.27*sin(.86*t);
        up=mat2(1.,tilt,-tilt,1.)*up;
        shape=vec4(up,flattening*(.42+.17*cos(t)),flattening*.064*sin(t*1.31));
        float haze=distance/sight;
        float alpha=strength*smoothstep(.09,.27,distance)*exp(-.66*haze-.53*haze*haze)
                 *smoothstep(.18,1.35,diameter)*(1.-smoothstep(-.065,.015,world.y));
        lighting=vec4(illumination(world),alpha,smoothstep(1.2,6.5,diameter));
        toEye=-mv.xyz/max(.001,length(mv.xyz));
      }`,
    fragmentShader: `
      varying vec4 shape;
      varying vec4 lighting;
      varying vec3 toEye;
      uniform vec3 underwaterSun,lagoon;
      void main(){
        vec2 q=(gl_PointCoord*2.-1.)*1.14;
        vec2 up=shape.xy;
        float along=dot(q,up),side=dot(q,vec2(-up.y,up.x));
        q+=up*(shape.z*along+shape.w*(1.-3.*side*side));
        // Preserve apparent volume as the pocket changes shape.
        q-=vec2(-up.y,up.x)*side*(.16*shape.z);
        float r2=dot(q,q);
        float aa=clamp(fwidth(r2),.014,.46);
        if(r2>1.)discard;
        float sky=lighting.x,beam=lighting.y;
        float exposure=min(1.15,sky+beam*.93);
        float cover=1.-smoothstep(1.-aa,1.,r2);
        float micro=1.-lighting.w;
        // Subpixel bubbles catch a single broken highlight instead of
        // aliasing two bright arcs across a distant guide's exhaust.
        vec3 tint=vec3(.04,.115,.155)+.41*lagoon;
        vec3 sparkle=vec3(.81,.952,1.);
        if(micro>=.999){
          gl_FragColor=vec4(sparkle*exposure,.71*lighting.z*cover);
          return;
        }
        float z=sqrt(max(0.,1.-r2));
        vec2 nxy=q+up*(shape.z*dot(q,up));
        vec3 n=normalize(vec3(nxy.x,-nxy.y,z));
        vec3 reflection=reflect(-toEye,n);
        vec3 vertical=viewMatrix[1].xyz;
        float height=dot(reflection,vertical);
        // The critical angle for a water-to-air ray is near r = 0.75.
        // Below it, bend the transmitted ray at both sides of the pocket.
        float cosAir=sqrt(max(0.,1.-1.777*r2));
        float bend=1.333*z-cosAir;
        vec3 through=2.*bend*(z*cosAir+1.333*r2)*vec3(q.x,-q.y,0.)
                   +(2.*r2*bend*bend-1.)*toEye;
        float refracted=smoothstep(-.3,.88,dot(through,vertical));
        float mirror=smoothstep(.53-aa*.66,.57+aa*.66,r2);
        float fresnel=.021+.36*(1.-cosAir)*(1.-cosAir);
        float horizon=smoothstep(-.15,.64,height);
        float window=smoothstep(.62,.84,height);
        float sun=dot(reflection,mat3(viewMatrix)*underwaterSun);
        float glint=sky*smoothstep(.935,.998,sun)+beam*smoothstep(.937,.999,dot(reflection,toEye));
        vec3 reflected=mix(tint*.32,sparkle,.36*horizon+.59*window);
        vec3 inner=mix(tint*.24,sparkle,.77*refracted);
        vec3 colour=mix(inner,reflected,mix(fresnel,1.,mirror));
        float opacity=mix(.075+.21*refracted+fresnel,.58+.25*window,mirror);
        colour=mix(colour,sparkle,micro)*exposure+glint*.89;
        opacity=mix(opacity,.71,micro)+.75*glint;
        gl_FragColor=vec4(colour,min(1.,opacity)*lighting.z*cover);
      }`,
  });
}
