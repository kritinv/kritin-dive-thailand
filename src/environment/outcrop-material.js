import { Color, MeshLambertMaterial } from "three";
import { growReef } from "./reef-growth.js";
import { crustDetail } from "./seabed-grains.js";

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
    shader.uniforms.microTile = { value: images.microAt(index) };
    shader.uniforms.crustTone = { value: new Color(bed.crust) };
    shader.uniforms.bedTone = { value: new Color(bed.stone) };
    shader.vertexShader =
      `
      uniform highp sampler3D reefField;
      attribute float honeycomb;
      attribute float coverage;
      varying float reliefCoverage;
      varying float polyps;
      varying float foot;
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
      foot=1.-smoothstep(.012,.26,position.y);
      float skin=smoothstep(.016,.30,position.y);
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
      uniform vec3 crustTone,bedTone;
      varying float foot;
      ${crustDetail}
      uniform sampler2D lithic,liveSkin,pitting;
      vec4 textureAt(sampler2D tile,vec3 p,vec3 w){
        return texture2D(tile,p.yz)*w.x+texture2D(tile,p.xz)*w.y+texture2D(tile,p.xy)*w.z;
      }
      // Offset adjacent rows and vary the centre and diameter of each cup.
      float calyx(vec2 p){
        p.x+=.5*mod(floor(p.y),2.);
        vec2 seed=fract(floor(p)*vec2(.161,.713)+floor(p.yx)*vec2(.737,.533));
        vec2 v=fract(p)-.5+.27*(seed-.5);
        float r=length(v)*(.96+.33*seed.x);
        float lip=smoothstep(.045,.30,r)*(1.-smoothstep(.31,.49,r));
        return lip*(.85+.29*seed.y)-.23*(1.-smoothstep(.01,.18,r));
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
      vec3 dx=dFdx(diveWorld),dy=dFdy(diveWorld);
      // The interpolated normal still describes the original surface.
      // At a displaced lip it can select an edge-on projection, stretching
      // pores into stripes. Use the true face where the two disagree.
      vec3 face=cross(dx,dy);
      face/=max(length(face),1.e-12);
      float fold=1.-smoothstep(.37,.86,abs(dot(axis,face)));
      vec3 w=mix(axis*axis,face*face,.91*fold);
      w*=w;
      w/=dot(w,vec3(1.));
      float footprint=max(length(dx),length(dy));
      // A changing world-space UV scale pinches metres of texture into
      // the few centimetres at each foot, especially far from the origin.
      // Use the parent projection throughout. Blend pigment, never UVs.
      float root=foot*(1.-polyps);
      float slab=max(root,1.-smoothstep(.32,.72,crustCover));
      vec3 stone=textureAt(lithic,diveWorld*.44,w).rgb;
      vec3 parent=diveWorld*skinScale+.095*sin(diveWorld.zxy*1.63+diveWorld.yzx*.64);
      vec3 skin=textureAt(liveSkin,parent,w).rgb;
      vec4 chips=textureAt(pitting,grainCoords(diveWorld),w);
      vec3 p=diveWorld*76.+.12*stone.gbr+.37*sin(35.*diveWorld.zxy+19.*diveWorld.yzx);
      float cells=dot(w,vec3(calyx(p.yz),calyx(p.xz),calyx(p.xy)))-.29;
      float fine=1.-smoothstep(.0015,.007,footprint);
      float mouths=cells*polyps*fine;
      // A broad, low-frequency exposure field leaves mineral faces
      // exposed even when there is plenty of encrusting life nearby.
      vec3 bands=texture2D(diveNoise,diveWorld.xz*.151+diveWorld.y*vec2(.096,-.11)).rgb;
      float coat=smoothstep(.39,.89,crustCover+.53*(bands.b-.49));
      vec3 tint=mix(vec3(1.),.22+2.88*skin*skin,coat*(.82-.64*polyps));
      float body=stone.g-.436+coat*.56*(skin.g-.37)+.34*(bands.g-.5);
      float microFade=(1.-smoothstep(1.25,3.7,length(vViewPosition)))*
        (1.-smoothstep(-.65,-.06,diveWorld.y))*(1.-polyps);
      float pits=(chips.r+.65*chips.g-.32)*(1.-microFade*.72);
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
      // Match the granite grain and stain at the junction. Keep a dark
      // recessed seam, then blend into the exposed crust on the shoulder.
      float stain=smoothstep(.26,.73,.62*bands.g+.38*stone.r);
      vec3 foundation=mix(bedTone,crustTone,.54*stain*crustCover)*stone*stone*4.5;
      diffuseColor.rgb=mix(diffuseColor.rgb,foundation*(.34+.53*open),.76*root);
      diffuseColor.rgb*=1.-root*root*.39;
      // Branchlets meet in denser patches, with dark channels between.
      float branch=texture(reefField,diveWorld.zxy*.713).r;
      float tip=texture(reefField,diveWorld.yzx*1.832).r;
      float buds=(.65*branch+.35*tip)*(.58+.42*coat);
      diffuseColor.rgb*=mix(vec3(.83,.86,.89),vec3(1.52,1.32,1.06),buds);
      float bump=buds*.013+body*.008+pits*.0021+.0031*mouths+.0037*open+slab*mineral*.009;
      // Follow the same 3D field that displaces the silhouette. The
      // sheltered foot of a ledge is darker than its chipped shoulder.
      // Break the contour with local mineral grain, leaving bare patches
      // and the honeycomb relief untouched.
      float weather=(1.-polyps)*(1.-root)*(1.-smoothstep(.003,.016,footprint))
        *(1.-smoothstep(-.65,-.06,diveWorld.y));
      float edge=branch+.32*tip+.27*body;
      float undercut=weather*(1.-smoothstep(.03,.24,abs(edge-.23)))*(.91-.57*open);
      // Broken patches on the ridge, avoiding luminous outlines around
      // every bump. The mineral itself supplies most of the colour.
      float exposed=smoothstep(.37,.83,.42*stain+.39*open+.37*tip+.19*chips.g);
      float shoulder=weather*smoothstep(.29,.62,edge)*exposed;
      diffuseColor.rgb*=1.-.46*undercut+.31*shoulder;
      diffuseColor.rgb+=feldspar*.16*shoulder;
      bump+=.005*shoulder-.008*undercut;
      if(microFade>.001){
        vec3 q=poreCoords(diveWorld);
        vec3 rockDx=dx*4.17,rockDy=dy*4.17;
        vec3 structure=textureGrad(microTile,q.yz,rockDx.yz,rockDy.yz).rgb*w.x
                     +textureGrad(microTile,q.xz,rockDx.xz,rockDy.xz).rgb*w.y
                     +textureGrad(microTile,q.xy,rockDx.xy,rockDy.xy).rgb*w.z;
        // Leave exposed faces between patches, especially on bare granite.
        float settlement=.47*bands.g+.23*skin.g+.26*coat+.19*branch;
        float colonies=smoothstep(.47,.80,settlement);
        bump+=rockSkin(diffuseColor.rgb,chips,structure,crustTone,colonies,footprint,microFade);
      }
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
