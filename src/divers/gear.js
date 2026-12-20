import { weatherEquipment } from "../environment/materials.js";

// One byte per vertex. Rigid panels have a single ID per triangle. On a
// flexible fin, the remaining range interpolates from centre to outer rail.
export const panel = {
  leg: 1,
  webbing: 2,
  tank: 3,
  boot: 4,
  pocket: 5,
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
      shade-=.31*groove+.16*small*flutes*grip+.26*stop*grip;
      glint=.041*ridge+.024*stop*grip+.018*smoothstep(.9,.98,u);
      specularStrength*=1.+detail*(.54*ridge-.46*groove);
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
      glint=.022*lip;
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
      shade+=.19*smoothstep(.0,.012,outside)-.29*seam-.25*knee*rib;
      glint=.007*knee+.009*edge+.017*seam*thread;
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
      "attribute float gearPanel; varying float vGearPanel;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvGearPanel=gearPanel;",
      );
    shader.fragmentShader =
      `varying float vGearPanel;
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
