import { Color, MeshLambertMaterial } from "three";
import { growReef } from "./reef-growth.js";
import { crustDetail } from "./seabed-grains.js";

// World-space projection keeps millimetre-scale pores the same size on
// neighbouring colonies of very different sizes, including vertical faces.
export function outcropMaterial(images, bed, index, polypMap) {
  const material = new MeshLambertMaterial({ vertexColors: true });
  const field = growReef(index, bed.cover);
  material.addEventListener("dispose", () => field.dispose());
  material.customProgramCacheKey = () => "outcrop";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.reefField = { value: field };
    shader.uniforms.tissueTile = { value: polypMap };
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
      attribute vec3 growth;
      attribute float coverage;
      varying float reliefCoverage;
      varying vec3 reefSurface;
      varying float cupScale;
      varying float foot;
    ` +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      reefSurface=growth;
      // A whole mound shares its characteristic pore spacing, including
      // the transition to its distant counterpart.
      float family=fract(dot(instanceMatrix[3].xyz,vec3(.631,.337,.899)));
      cupScale=mix(8.2,29.6,smoothstep(.38,.91,family))*(.92+.17*family);
      reliefCoverage=coverage;
      // Fixed world coordinates join neighbouring formations across the
      // original mesh boundaries. Only the outer surface gains relief.
      vec3 root=(instanceMatrix*vec4(position,1.)).xyz;
      float ridge=textureLod(reefField,root*.278,1.32).r;
      float bud=textureLod(reefField,root.zxy*.713,1.05).r;
      foot=1.-smoothstep(.012,.26,position.y);
      float skin=smoothstep(.016,.30,position.y);
      // Shear each shoulder as one piece, including the encrusting
      // layer. Fast changes in displacement can pinch small lobes closed.
      vec2 drift=fract(instanceMatrix[3].xz*vec2(.793,.443))-.5;
      float reach=skin*max(0.,position.y);
      transformed.y+=skin*(.127*ridge+.034*bud-.023)+reach*dot(drift,position.xz)*.51;
      transformed.xz+=skin*(ridge-.22)*vec2(.067,-.043)+reach*drift*.36;
    `,
      );
    shader.fragmentShader =
      `
      varying vec3 reefSurface;
      varying float cupScale;
      uniform sampler2D tissueTile;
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
      float surfaceKind=reefSurface.x;
      float polyps=max(surfaceKind,0.);
      float tube=max(-surfaceKind,0.);
      float rock=1.-abs(surfaceKind);
      float root=foot*rock;
      float slab=max(root,1.-smoothstep(.32,.72,crustCover));
      vec3 stone=textureAt(lithic,diveWorld*.44,w).rgb;
      vec3 parent=diveWorld*skinScale+.095*sin(diveWorld.zxy*1.63+diveWorld.yzx*.64);
      vec3 skin=textureAt(liveSkin,parent,w).rgb;
      vec4 chips=textureAt(pitting,grainCoords(diveWorld),w);
      // Use the coral material's filtered skeletal relief for the
      // small embedded domes as well. Open pockets, ridges between
      // neighbouring polyps and the septa share a single height field.
      float mouths=0.;
      float resolve=polyps*(1.-smoothstep(.17,.59,12.*cupScale*footprint));
      if(resolve>.001){
        vec3 q=(diveWorld+.006*sin(27.*diveWorld.zxy+9.*diveWorld.yzx))*cupScale;
        vec3 gx=dx*cupScale,gy=dy*cupScale;
        vec4 tissue=textureGrad(tissueTile,q.yz,gx.yz,gy.yz)*w.x
                  +textureGrad(tissueTile,q.xz,gx.xz,gy.xz)*w.y
                  +textureGrad(tissueTile,q.xy,gx.xy,gy.xy)*w.z;
        float wall=smoothstep(.52,.87,tissue.g);
        float well=1.-smoothstep(.1,.44,tissue.r);
        float ribs=(tissue.r-.51)*.76+(tissue.a-.5)*.21;
        float ring=1.-smoothstep(.024,.119,abs(tissue.r-.37));
        mouths=resolve*(.31*wall-.58*well+ribs+.17*ring);
      }
      // A broad, low-frequency exposure field leaves mineral faces
      // exposed even when there is plenty of encrusting life nearby.
      vec3 bands=texture2D(diveNoise,diveWorld.xz*.151+diveWorld.y*vec2(.096,-.11)).rgb;
      float coat=smoothstep(.39,.89,crustCover+.53*(bands.b-.49));
      vec3 tint=mix(vec3(1.),.22+2.88*skin*skin,coat*(.82-.64*polyps));
      float body=stone.g-.436+coat*.56*(skin.g-.37)+.34*(bands.g-.5);
      float microFade=(1.-smoothstep(1.25,3.7,length(vViewPosition)))*
        (1.-smoothstep(-.65,-.06,diveWorld.y))*rock;
      float pits=(chips.r+.65*chips.g-.32)*(1.-microFade*.72);
      // A continuous film of pigment remains visible when individual
      // cups become smaller than a pixel. Keep mineral grit on the rock.
      float blush=smoothstep(.20,.67,.48*skin.g+.33*bands.b+.19*stone.r);
      tint=mix(tint,mix(vec3(.61,.73,.77),vec3(1.44,1.12,.74),blush),polyps);
      vec3 pattern=clamp(tint*(1.+(2.19-.92*polyps)*body+(.92-.63*polyps)*pits+1.13*mouths),vec3(.054),vec3(3.6));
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
      float bump=(buds*.013+body*.008+pits*.0021+.0037*open+slab*mineral*.009)*(1.-.64*polyps)+.025*mouths/cupScale;
      // Follow the same 3D field that displaces the silhouette. The
      // sheltered foot of a ledge is darker than its chipped shoulder.
      // Break the contour with local mineral grain, leaving bare patches
      // and the honeycomb relief untouched.
      float weather=rock*(1.-root)*(1.-smoothstep(.003,.016,footprint))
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
      // The cup mesh carries its own bright lip, fluted side and dark
      // throat. Keep the much coarser rock grain out of these openings.
      vec2 local=reefSurface.yz;
      float span=max(length(dFdx(local)),length(dFdy(local)));
      if(tube>.5){
        // Filter by the projected spacing, including the narrowing
        // inner walls. No polar seam in the derivatives at +/- pi.
        float radius=length(local);
        float detail=1.-smoothstep(.057,.22,span/max(.01,radius));
        float angle=atan(local.y,local.x+.00001);
        float rays=detail*cos(12.*angle+.6*body)*(.72+.28*cos(6.*angle));
        vec3 rim=vColor.rgb*(.58+.78*skin.r+.31*chips.g+.42*rays);
        diffuseColor.rgb=mix(diffuseColor.rgb,rim,.86);
        bump=.0023*body+.0012*pits+.00046*rays;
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
