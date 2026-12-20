import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import { generator } from "../../environment/terrain.js";
import { growReef } from "../../environment/reef-growth.js";

const { cos, sin, PI } = Math;

// One indexed skin per instanced shape. +Y points out of the sampled
// plating. A recessed foot hides the seam where the growth meets steel.
function skin() {
  const p = [],
    rgb = [],
    indices = [];
  function point(x, y, z, shade) {
    p.push(x, y, z);
    rgb.push(
      shade,
      shade * (0.81 + 0.19 * Math.min(shade, 1.1)),
      shade * (0.67 + 0.33 * Math.min(shade, 1.1)),
    );
    return p.length / 3 - 1;
  }
  function connect(start, sides) {
    for (let i = 0; i < sides; i++) {
      const a = start + i,
        b = start + ((i + 1) % sides);
      indices.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  function cap(start, sides, tip) {
    for (let i = 0; i < sides; i++)
      indices.push(start + i, tip, start + ((i + 1) % sides));
  }
  function geometry() {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("color", new Float32BufferAttribute(rgb, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }
  return { point, connect, cap, geometry };
}

// The outer patch creeps in uneven tongues along a plate. The smaller
// upright tubes curl back inward from a bleached rim to a dark throat.
export function crustRelief(site, tube = false) {
  const { point, connect, cap, geometry } = skin();
  const n = tube ? 5 : 8;
  const profile = tube
    ? [
        [0.7, -0.14, 0.12],
        [0.56, 0.33, 0.78],
        [0.37, 0.88, 1.52],
        [0.21, 0.84, 1.15],
        [0.16, 0.45, 0.08],
      ]
    : [
        [0.89, -0.1, 0.08],
        [1, 0.135, 0.78],
        [0.55, 0.31, 1.21],
      ];
  for (const [row, [r, h, light]] of profile.entries()) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n;
      const fold = sin(2 * a + site) + 0.68 * cos(3 * a - 0.51 * site);
      const radius = r * (1 + fold * (tube ? 0.069 : 0.179));
      const y = h + (row ? fold * (tube ? 0.051 : 0.074) : 0);
      point(
        radius * cos(a) + h * 0.107,
        y,
        radius * sin(a) * (tube ? 1 : 0.68) + h * 0.12,
        light * (0.96 + 0.19 * fold),
      );
    }
    if (row) connect((row - 1) * n, n);
  }
  cap(
    (profile.length - 1) * n,
    n,
    tube ? point(0.04, 0.29, 0.04, 0.015) : point(-0.04, 0.24, 0.06, 0.31),
  );
  return geometry();
}

export function forkedRelief(site) {
  const random = generator(7821 + site * 71);
  const { point, connect, cap, geometry } = skin();
  const v = (x, y, z) => new Vector3(x, y, z);
  // Sweep each bent stem in its own frame. A tapered rim around the
  // lighter terminal buds stays visible even edge-on to a companionway.
  function stem(path, radii, sides) {
    const direction = path.at(-1).clone().sub(path[0]).normalize();
    const u = v(0, 0, 1).cross(direction).normalize(),
      w = u.clone().cross(direction);
    let base;
    for (let j = 0; j < path.length; j++) {
      const p = path[j];
      const light = j === path.length - 1 ? 1.43 : 0.23 + p.y * 0.86;
      for (let i = 0; i < sides; i++) {
        const a = (2 * PI * i) / sides;
        const r = radii[j] * (0.9 + 0.2 * random());
        const sample = p
          .clone()
          .addScaledVector(u, cos(a) * r)
          .addScaledVector(w, sin(a) * r);
        const index = point(
          sample.x,
          sample.y,
          sample.z,
          light * (0.87 + 0.29 * random()),
        );
        if (!i) base = index;
      }
      if (j) connect(base - sides, sides);
    }
    const tip = path
      .at(-1)
      .clone()
      .addScaledVector(direction, radii.at(-1) * 0.89);
    cap(base, sides, point(tip.x, tip.y, tip.z, 1.72));
  }
  const spread = site === 9 ? 0.45 : site === 44 ? 0.8 : 1;
  const stout = site === 40 ? 1.35 : site === 11 ? 1.14 : 1;
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4 + 0.58 * random(),
      r = 0.36 + 0.31 * random();
    const root = v(0.058 * cos(a), -0.065, 0.058 * sin(a));
    const fork = v(
      0.16 * cos(a + 0.16),
      0.24 + 0.17 * random(),
      0.16 * sin(a) * spread,
    );
    const crown = v(r * cos(a), 0.66 + 0.42 * random(), r * sin(a) * spread);
    const joint = fork
      .clone()
      .lerp(crown, 0.48)
      .add(v(0.068, 0.027, -0.047));
    stem(
      [root, fork, joint, crown],
      [0.124, 0.093, 0.072, 0.04].map((r) => r * stout),
      4,
    );
    for (let k = 0; k < 3; k++) {
      const origin = k === 0 ? fork : joint;
      const angle = a + (k === 1 ? 1.25 : -0.88) + 0.77 * random();
      const bud = origin
        .clone()
        .add(
          v(
            0.26 * cos(angle),
            0.17 + 0.29 * random(),
            0.26 * sin(angle) * spread,
          ),
        );
      const crook = origin
        .clone()
        .lerp(bud, 0.6)
        .add(v(0.034, -0.042, 0.048));
      stem(
        [origin, crook, bud],
        [0.063 * stout, 0.043 * stout, 0.032 * stout],
        3,
      );
    }
  }
  return geometry();
}

// One static growth volume covers the whole wreck, including old hand-placed
// sponges and fittings. The two batches sample it in metres so their surface
// scale agrees even on the smallest instance.
export function finishWreck(scene, site, images) {
  const details = scene.children.find((m) => m.userData.wreckDetails);
  if (!details) return;
  const field = growReef(
    site + 619,
    site === 44 ? 0.27 : site === 40 ? 0.94 : 0.67,
  );
  details.material.addEventListener("dispose", () => field.dispose());
  const growth = scene.children.find((m) => m.userData.hullGrowth);
  for (const material of [growth?.material, details.material]) {
    if (!material) continue;
    material.customProgramCacheKey = () => "wreck-skin";
    material.onBeforeCompile = (shader) => {
      shader.uniforms.hullBranches = { value: field };
      shader.uniforms.colonySkin = { value: images.coralline };
      shader.uniforms.colonyGrain = { value: images.grains };
      shader.vertexShader =
        `
        uniform highp sampler3D hullBranches;
      ` +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          // Distort only the free end. Neither roots nor ship fittings move.
          vec3 onPlate=(instanceMatrix*vec4(position,1.)).xyz;
          float relief=textureLod(hullBranches,onPlate*1.91,0.).r;
          float exposed=smoothstep(-.01,.21,position.y);
          transformed.xz*=1.+exposed*(relief-.32)*.32;
          transformed.y+=exposed*(relief-.17)*.19;
        #endif
      `,
        );
      shader.fragmentShader =
        `
        uniform highp sampler3D hullBranches;
        uniform sampler2D colonySkin, colonyGrain;
        vec3 hullSample(sampler2D image, vec3 p,vec3 w){
          return texture2D(image,p.yz).rgb*w.x + texture2D(image,p.xz).rgb*w.y
               + texture2D(image,p.xy).rgb*w.z;
        }
      ` +
        shader.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          `
        #include <normal_fragment_maps>
        {
          vec3 face=normalize(normal*mat3(viewMatrix));
          vec3 w=face*face;
          w=w*w/dot(w,w);
          vec3 p=diveWorld;
          float knobs=texture(hullBranches,p*1.91).r;
          float cups=texture(hullBranches,p.zxy*5.61).r;
          vec3 tissue=hullSample(colonySkin,p*1.26+.027*knobs,w);
          vec3 grain=hullSample(colonyGrain,p*2.21,w);
          float wash=dot(tissue,vec3(.43,.48,.09));
          float edge=1.-smoothstep(.03,.21,abs(cups-.4));
          float pit=smoothstep(.51,.84,cups);
          float fleck=smoothstep(.4,.72,grain.r+.24*wash);
          vec3 living=diffuseColor.rgb*(.28+1.37*wash+.91*grain.r);
          living*=.68+.72*knobs+.41*edge-.61*pit;
          living+=tissue*tissue*(.66+.6*knobs) + vec3(.37,.31,.2)*fleck;
          living*=.57+.51*smoothstep(-.75,.55,face.y);
          #ifdef USE_INSTANCING
            diffuseColor.rgb=living;
          #else
            // Leave the colour and outline of the older steelwork readable.
            diffuseColor.rgb=mix(diffuseColor.rgb,living,.65+.26*knobs);
          #endif
          vec3 dx=dFdx(p), dy=dFdy(p);
          float height=.008*knobs+.004*wash+.002*grain.r+.0019*edge-.003*pit;
          vec3 u=cross(dy,face),v=cross(face,dx);
          float area=dot(dx,u);
          vec3 slope=(u*dFdx(height)+v*dFdy(height))*sign(area)/max(abs(area),1.e-11);
          normal=normalize(normal-mat3(viewMatrix)*slope*inversesqrt(1.+dot(slope,slope)*1.45));
        }
      `,
        );
    };
  }
}
