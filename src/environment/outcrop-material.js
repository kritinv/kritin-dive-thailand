import { MeshLambertMaterial } from "three";
import { growReef } from "./reef-growth.js";

// World-space projection keeps millimetre-scale pores the same size on
// neighbouring colonies of very different sizes, including vertical faces.
export function outcropMaterial(images, bed, index) {
  const material = new MeshLambertMaterial({ vertexColors: true });
  const field = growReef(index, bed.cover);
  material.addEventListener("dispose", () => field.dispose());
  material.customProgramCacheKey = () => "outcrop";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.reefField = { value: field };
    shader.uniforms.skinScale = {
      value: 0.67 + bed.cover * 0.43 + (index % 5) * 0.052,
    };
    shader.uniforms.crustCover = { value: bed.cover };
    shader.uniforms.lithic = { value: images.rock };
    shader.uniforms.liveSkin = { value: images.coralline };
    shader.uniforms.pitting = { value: images.grains };
    shader.vertexShader =
      `
      uniform highp sampler3D reefField;
      attribute float honeycomb;
      attribute float coverage;
      varying float reliefCoverage;
      varying float polyps;
    ` +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      polyps=honeycomb;
      reliefCoverage=coverage;
      // Fixed world coordinates join neighbouring formations across the
      // original mesh boundaries. Only the outer surface gains relief.
      vec3 root=(instanceMatrix*vec4(position,1.)).xyz;
      float ridge=textureLod(reefField,root*.278,1.).r;
      float bud=textureLod(reefField,root.zxy*.713,.65).r;
      float skin=smoothstep(-.075,.246,position.y);
      transformed.y+=skin*(.187*ridge+.059*bud-.036);
      transformed.xz+=skin*(ridge-.22)*vec2(.091,-.061);
    `,
      );
    shader.fragmentShader =
      `
      varying float polyps;
      varying float reliefCoverage;
      uniform highp sampler3D reefField;
      uniform float crustCover, skinScale;
      uniform sampler2D lithic,liveSkin,pitting;
      vec3 textureAt(sampler2D tile,vec3 p,vec3 w){
        return texture2D(tile,p.yz).rgb*w.x+texture2D(tile,p.xz).rgb*w.y+texture2D(tile,p.xy).rgb*w.z;
      }
      // Offset adjacent rows and vary the centre and diameter of each cup.
      float calyx(vec2 p){
        p.x+=.5*mod(floor(p.y),2.);
        vec2 seed=fract(floor(p)*vec2(.161,.713)+floor(p.yx)*vec2(.737,.533));
        vec2 v=fract(p)-.5+.18*(seed-.5);
        float r=length(v)*(.86+.23*seed.x);
        return smoothstep(.04,.34,r)*(1.-smoothstep(.35,.55,r))-.25*(1.-smoothstep(.01,.18,r));
      }
    ` +
      shader.fragmentShader
        .replace(
          "#include <clipping_planes_fragment>",
          `
      #include <clipping_planes_fragment>
      // Complementary samples preserve the rock's silhouette and depth.
      // A zero-coverage pass uploads empty batches during the loading screen.
      if (reliefCoverage<1.) {
        float mask=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if (reliefCoverage>=0. ? mask>=reliefCoverage : mask< -reliefCoverage) discard;
      }
    `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
      #include <normal_fragment_maps>
      vec3 axis=normalize(normal*mat3(viewMatrix));
      vec3 w=pow(abs(axis),vec3(4.));
      w/=dot(w,vec3(1.));
      vec3 dx=dFdx(diveWorld),dy=dFdy(diveWorld);
      float footprint=max(length(dx),length(dy));
      // Match the projection on exposed slabs so the seam disappears
      // where the thin flakes meet the side of the parent boulder.
      float slab=1.-smoothstep(.32,.72,crustCover);
      vec3 stone=textureAt(lithic,diveWorld*mix(.71,.44,slab),w);
      vec3 parent=diveWorld*skinScale+.095*sin(diveWorld.zxy*1.63+diveWorld.yzx*.64);
      vec3 skin=textureAt(liveSkin,mix(diveWorld*.61+.015*sin(5.2*diveWorld.zxy),parent,slab),w);
      vec3 chips=textureAt(pitting,diveWorld*1.26,w);
      vec3 p=diveWorld*69.+.12*stone.gbr+.15*sin(29.*diveWorld.zxy);
      float cells=dot(w,vec3(calyx(p.yz),calyx(p.xz),calyx(p.xy)))-.34;
      float fine=1.-smoothstep(.0015,.007,footprint);
      float mouths=cells*polyps*fine;
      // A broad, low-frequency exposure field leaves mineral faces
      // exposed even when there is plenty of encrusting life nearby.
      vec3 bands=texture2D(diveNoise,diveWorld.xz*.151+diveWorld.y*vec2(.096,-.11)).rgb;
      float coat=smoothstep(.39,.89,crustCover+.53*(bands.b-.49));
      vec3 tint=mix(vec3(1.),.22+2.88*skin*skin,coat*(.82-.64*polyps));
      float body=stone.g-.436+coat*.56*(skin.g-.37)+.34*(bands.g-.5);
      float pits=chips.r+.65*chips.g-.32;
      vec3 pattern=clamp(tint*(1.+2.19*body+.92*pits+1.57*mouths),vec3(.054),vec3(3.6));
      diffuseColor.rgb*=pattern*(.25+1.29*smoothstep(-.29,.81,axis.y));
      diffuseColor.rgb*=mix(vec3(1.34,1.15,.89),vec3(1.),coat);
      // Algal rims trace irregular islands around darker, bored rock.
      float open=mix(.75,smoothstep(.11,.42,skin.g+.33*body),coat);
      float bleached=smoothstep(.42,.76,skin.g+.45*body);
      diffuseColor.rgb*=mix(.28+.84*open,1.,polyps);
      diffuseColor.rgb+=vec3(.155,.147,.13)*bleached*bleached*(1.-polyps)*coat;
      float mineral=dot(skin,vec3(.41,.47,.12));
      vec3 feldspar=skin*skin*(.38+.64*stone.g);
      float wear=smoothstep(.063,.36,dot(vColor.rgb,vec3(.3,.6,.1))+.10);
      diffuseColor.rgb=mix(diffuseColor.rgb,feldspar*(.24+wear*1.47)
          *(.48+1.04*smoothstep(-.75,.75,axis.y)),slab*.80*(1.-polyps));
      // Branchlets meet in denser patches, with dark channels between.
      float branch=texture(reefField,diveWorld.zxy*.713).r;
      float tip=texture(reefField,diveWorld.yzx*1.832).r;
      float buds=(.65*branch+.35*tip)*(.58+.42*coat);
      diffuseColor.rgb*=mix(vec3(.83,.86,.89),vec3(1.52,1.32,1.06),buds);
      float bump=buds*.013+body*.008+pits*.0021+.0031*mouths+.0037*open+slab*mineral*.009;
      vec3 u=cross(dy,axis),v=cross(axis,dx);
      float area=dot(dx,u);
      vec3 slope=(u*dFdx(bump)+v*dFdy(bump))*sign(area)/max(1e-12,abs(area));
      slope*=inversesqrt(1.+1.33*dot(slope,slope));
      normal=normalize(normal-mat3(viewMatrix)*slope);
    `,
        );
  };
  return material;
}
