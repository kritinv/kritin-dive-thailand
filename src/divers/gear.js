import { weatherEquipment } from "../environment/materials.js";

// One byte per vertex. Rigid panels have a single ID per triangle. On a
// flexible fin, the remaining range interpolates from centre to outer rail.
export const panel = {
  leg: 1,
  webbing: 2,
  tank: 3,
  boot: 4,
  pocket: 5,
  face: 6,
  blade: 16,
};

const details = `
{
  vec3 p=equipmentPoint;
  float px=max(length(dFdx(p)),length(dFdy(p)));
  float detail=1.-smoothstep(.004,.014,px);
  if(vGearPanel>.5 && detail>0.){
    float small=1.-smoothstep(.0015,.005,px);
    float localX=abs(p.x)-.092;
    float shade=1., glint=0.;
    if(vGearPanel>${panel.blade - 0.5}){
      // Twin stiffeners rise from the vent shoulders. A shallow fillet
      // catches light alongside each recessed channel on both faces.
      float u=(vGearPanel-${panel.blade}.)/${255 - panel.blade}.;
      float z=p.z-1.578;
      float bevel=min(abs(u-.39),abs(u-.87))*.10;
      float root=smoothstep(.226,.309,z);
      float ridge=gearLine(bevel-.005,.0016,px);
      float groove=gearLine(bevel,.0025,px);
      float grip=gearLine(u-.645,.157,px*10.)*root;
      float flutes=gearLine(abs(fract(u*12.5)-.5),.16,px*125.);
      float stop=gearLine(z-.532+.053*u*u,.003,px);
      float centre=1.-smoothstep(.09,.25,u);
      float scallop=gearLine(z-.568-.018*u,.0034,px);
      float rib=gearLine(u-.815,.022,px*10.)*root;
      float notch=gearLine(z-.481+.046*u,.007,px)*grip;
      shade-=.40*groove+.24*small*flutes*grip+.33*stop*grip+.34*notch+.29*scallop;
      glint=.056*ridge+.027*stop*grip+.023*smoothstep(.9,.98,u)+.045*rib;
      diffuseColor.rgb+=vec3(.01,.021,.024)*centre*root*detail;
      specularStrength*=1.+detail*(.54*ridge-.46*groove);
    }else if(vGearPanel>${panel.face - 0.5}){
      // The eyes and face are opaque. The gasket bounds a single virtual
      // pane over each eye, avoiding transparent sorting and a second draw.
      float aperture=smoothstep(.078,.094,-p.z)*
          (1.-smoothstep(.026,.035,abs(p.y-.004)))*
          (1.-smoothstep(.027,.037,abs(abs(p.x)-.038)));
      if(aperture>0.){
        vec3 toEye=normalize(vViewPosition);
        vec3 pane=normalize(vLensAxis);
        vec3 ray=reflect(-toEye,pane)*mat3(viewMatrix);
        float incidence=clamp(dot(toEye,pane),0.,1.);
        float sky=smoothstep(-.05,.36,ray.y);
        float glancing=pow(1.-incidence,3.);
        float sun=pow(max(0.,dot(ray,normalize(vec3(.14,.78,.44)))),36.);
        vec3 reflection=mix(vec3(.018,.039,.051),vec3(.33,.65,.81),sky);
        vec3 glass=diffuseColor.rgb*vec3(.78,.89,.94)*(1.-.32*glancing)
           +reflection*(.092+.4*glancing)+sun*vec3(.37,.44,.45);
        diffuseColor.rgb=mix(diffuseColor.rgb,glass,aperture*detail);
      }
    }else if(vGearPanel>${panel.pocket - 0.5}){
      // Rubber moulding follows the toe taper, with a chevron tread
      // underneath and two curved ribs on top of the foot pocket.
      float z=p.z-1.578;
      float x=abs(localX);
      float toe=smoothstep(.09,.244,z);
      float outline=x+.026*toe;
      float band=gearLine(outline-.037,.0035,px);
      float insole=(1.-smoothstep(.028,.036,outline))
          *smoothstep(-.015,.024,z)*(1.-smoothstep(.16,.20,z));
      float tread=gearLine(fract(52.*(z-.60*x))-.5,.17,52.*px);
      float ribs=gearLine(fract(31.*(z+.44*x))-.5,.105,31.*px);
      float mould=insole*mix(tread,ribs,smoothstep(-.035,.012,p.y));
      shade+=.18*insole-.46*mould-.22*band;
      glint=.018*band+.012*gearLine(outline-.043,.0018,px);
    }else if(vGearPanel>${panel.boot - 0.5}){
      // Rubber bumper and the raised circular lip around the drain holes.
      float r=length(p.xy-vec2(0.,.231));
      float lip=gearLine(r-.065,.004,px)+gearLine(r-.033,.002,px);
      float rim=gearLine(r-.089,.0022,px);
      float bevel=gearLine(r-.057,.002,px);
      glint=.031*lip+.046*rim+.029*bevel;
      shade-=.34*gearLine(r-.075,.003,px);
    }else if(vGearPanel>${panel.tank - 0.5}){
      // Aluminium with circumferential brushing. The bands squeeze out
      // skylight beneath their edges and leave polished tracks alongside.
      float band=min(abs(p.z-.3365),abs(p.z-.6415))-.0265;
      float rub=gearLine(band-.006,.002,px);
      float ring=sin(985.*p.z+1.8*sin(347.*p.z))*
                 (1.-smoothstep(.001,.0031,px));
      float streak=gearLine(p.x+.026-.021*p.z,.0012,px)
                 *smoothstep(.42,.46,p.z)*(1.-smoothstep(.55,.59,p.z));
      shade+=.067*ring-.40*(1.-smoothstep(-.001,.016,band))-.20*streak;
      glint=.072*rub+.035*streak;
      specularStrength*=1.+detail*(.31*ring+.53*rub);
    }else if(vGearPanel>${panel.webbing - 0.5}){
      float stitch=gearLine(fract(p.z*142.)-.5,.185,px*142.);
      shade+=small*(.32*stitch-.12);
    }else{
      // Tailored leg panels, taped seams and articulated knee pads.
      // Bind coordinates keep the stitches registered under skinning.
      float z=p.z-.763;
      float pad=abs(z-.412)+.26*abs(localX);
      float outside=localX-.048+.021*smoothstep(.12,.31,z);
      float margin=min(abs(outside),abs(pad-.087));
      float seam=gearLine(margin,.005,px);
      float edge=gearLine(margin-.005,.0017,px);
      float thread=gearLine(fract(120.*z)-.5,.22,px*120.)*small;
      float knee=1.-smoothstep(.071,.088,pad);
      float rib=gearLine(fract(63.*(z+.19*abs(localX)))-.5,.15,px*63.);
      // The upper gusset curves around the seat. Two raised lines follow
      // the stress panel into the hamstring above the folded knee.
      float curve=localX-.019+.022*sin(z*13.);
      float panelEdge=min(abs(curve),abs(z-.115-.37*localX));
      float rear=smoothstep(.026,.058,p.y)*smoothstep(.065,.124,z)*
                 (1.-smoothstep(.30,.36,z));
      float tape=gearLine(panelEdge,.006,px)*rear;
      float piping=gearLine(panelEdge-.006,.0021,px)*rear;
      float pleat=gearLine(fract(61.*(z-.38*localX))-.5,.13,px*61.);
      shade+=.19*smoothstep(.0,.012,outside)-.29*seam-.25*knee*rib-.42*tape;
      glint=.007*knee+.009*edge+.017*seam*thread+.031*piping
          +rear*smoothstep(0.,.015,curve)*(.008+.005*pleat);
    }
    diffuseColor.rgb*=mix(1.,shade,detail);
    diffuseColor.rgb+=detail*glint*vec3(.68,.82,.88);
  }
}
`;

export function finishDiver(material) {
  weatherEquipment(material, "diver");
  const weather = material.onBeforeCompile;
  material.customProgramCacheKey = () => "diver-panels";
  material.onBeforeCompile = (shader, renderer) => {
    weather(shader, renderer);
    shader.vertexShader =
      "attribute float gearPanel; varying float vGearPanel; varying vec3 vLensAxis;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vGearPanel=gearPanel;
        vLensAxis=vec3(0.,0.,-1.);
        #ifdef USE_SKINNING
          if(gearPanel==${panel.face}.) {
            vLensAxis=normalMatrix*mat3(skinMatrix)*vec3(.16*sign(position.x),.056,-1.);
          }
        #endif`,
      );
    shader.fragmentShader =
      `varying float vGearPanel;
       varying vec3 vLensAxis;
       float gearLine(float offset, float radius, float footprint){
         float aa=max(.00001,footprint*.65);
         return min(1.,radius/aa)*(1.-smoothstep(radius-aa,radius+aa,abs(offset)));
       }\n` +
      shader.fragmentShader.replace(
        "#include <lights_phong_fragment>",
        details + "#include <lights_phong_fragment>",
      );
  };
}
