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
    `,
      );
  };
}
