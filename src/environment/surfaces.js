import * as T from "three";
import rockUrl from "../../assets/textures/rock.jpg";
import sandUrl from "../../assets/textures/sand.jpg";
import normalUrl from "../../assets/textures/rock-normal.jpg";

export async function loadSurfaces() {
  const loader = new T.TextureLoader();
  const [rock, sand, normal] = await Promise.all(
    [rockUrl, sandUrl, normalUrl].map((url) => loader.loadAsync(url)),
  );
  for (const map of [rock, sand, normal]) {
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.anisotropy = 4;
  }
  return { rock, sand, normal };
}

// Project onto the three principal planes. The same rock stays continuous
// across shelves, overhangs and near-vertical walls without stretching UVs.
export function cover(material, images, ground = false) {
  material.customProgramCacheKey = () => (ground ? "floor" : "stone");
  material.onBeforeCompile = (shader) => {
    shader.uniforms.stonePhoto = { value: images.rock };
    shader.uniforms.stoneNormal = { value: images.normal };
    shader.uniforms.sandPhoto = { value: images.sand };
    if (ground) {
      shader.vertexShader =
        "attribute float rockAmount; varying float stoneFactor;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nstoneFactor=rockAmount;",
        );
    }
    shader.fragmentShader =
      `
      uniform sampler2D stonePhoto;
      uniform sampler2D stoneNormal;
      uniform sampler2D sandPhoto;
      ${ground ? "varying float stoneFactor;" : ""}
      // Explicit gradients keep mip selection stable inside the close-up
      // distance check. Match the same planes as the original photographs.
      vec3 reefDetail(sampler2D photo, vec3 p, vec3 dx, vec3 dy, vec3 weights){
        return textureGrad(photo,p.yz,dx.yz,dy.yz).rgb*weights.x+
               textureGrad(photo,p.xz,dx.xz,dy.xz).rgb*weights.y+
               textureGrad(photo,p.xy,dx.xy,dy.xy).rgb*weights.z;
      }
    ` +
      shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
      #include <normal_fragment_maps>
      vec3 axis=normalize(normal*mat3(viewMatrix));
      vec3 mixWeights=axis*axis;
      mixWeights*=mixWeights;
      mixWeights/=dot(mixWeights,vec3(1.));
      vec3 pos=diveWorld*.44;
      float blend=${ground ? "stoneFactor" : "1."};
      vec3 stone=texture2D(stonePhoto,pos.yz).rgb*mixWeights.x+
        texture2D(stonePhoto,pos.xz).rgb*mixWeights.y+
        texture2D(stonePhoto,pos.xy).rgb*mixWeights.z;
      vec3 slope=vec3(0.,texture2D(stoneNormal,pos.yz).rg-.5)*mixWeights.x;
      slope.xz+=(texture2D(stoneNormal,pos.xz).rg-.5)*mixWeights.y;
      slope.xy+=(texture2D(stoneNormal,pos.xy).rg-.5)*mixWeights.z;
      normal=normalize(mat3(viewMatrix)*(axis+slope*blend*1.65));
      vec3 sand=texture2D(sandPhoto,diveWorld.xz*.32).rgb;
      float ripple=sin(diveWorld.x*16.+diveWorld.z*4.+3.*sin(diveWorld.z*.95));
      vec3 gravel=sand*(.93+.08*ripple)*1.72;
      vec3 coat=texture2D(diveNoise,pos.xz*.15+pos.y*.062).rgb;
      float coverage=smoothstep(.57,.68,coat.g*.65+stone.g*.32+coat.r*.12);
      vec3 algae=mix(vec3(1.58,.65,.72),vec3(1.68,1.37,1.29),smoothstep(.32,.6,coat.b));
      diffuseColor.rgb *= mix(gravel,stone*stone*4.7*mix(vec3(1.),algae,coverage),blend);

      // Macro photographs of the ground can span only a few centimetres.
      // A second projection brings out mineral seams, coralline patches and
      // fragments of shell. Vary the orientation between the two scales.
      float closeFade=1.-smoothstep(.82,2.15,length(vViewPosition));
      vec3 rockDx=dFdx(diveWorld), rockDy=dFdy(diveWorld);
      float relief=0.;
      if(closeFade>0.){
        vec3 crystal=reefDetail(stonePhoto,diveWorld.zxy*5.8,rockDx.zxy*5.8,rockDy.zxy*5.8,mixWeights.zxy);
        vec3 grains=reefDetail(sandPhoto,diveWorld.yzx*14.3,rockDx.yzx*14.3,rockDy.yzx*14.3,mixWeights.yzx);
        float mineral=crystal.g-.435;
        float grit=grains.g-.46;
        float shell=smoothstep(.52,.68,grains.g)*smoothstep(.31,.56,crystal.r);
        float crust=smoothstep(.115,.205,crystal.r-crystal.b)*(.27+.73*coverage);
        vec3 rockDetail=vec3(1.+1.03*mineral+.59*grit)+shell*vec3(.27,.25,.21);
        rockDetail*=mix(vec3(1.),vec3(1.18,.89,.96),crust);
        vec3 sandDetail=vec3(1.+1.51*grit+.41*mineral)+shell*vec3(.18,.15,.12);
        diffuseColor.rgb*=mix(vec3(1.),clamp(mix(sandDetail,rockDetail,blend),.49,1.61),closeFade);
        relief=closeFade*(mix(.00012,.00058,blend)*mineral+
                         mix(.00036,.00014,blend)*grit+.000056*shell+.000076*crust);
      }
      // The same pits and flecks catch the light. Compute the derivative
      // before branching so distant rock skips the tangent reconstruction.
      vec2 ridges=vec2(dFdx(relief),dFdy(relief));
      if(closeFade>0.){
        vec3 tx=cross(rockDy,axis), ty=cross(axis,rockDx);
        float area=dot(rockDx,tx);
        vec3 perturb=(tx*ridges.x+ty*ridges.y)*sign(area)/max(1.e-12,abs(area));
        normal=normalize(normal-mat3(viewMatrix)*clamp(perturb,vec3(-.34),vec3(.34)));
      }
    `,
      );
  };
}
