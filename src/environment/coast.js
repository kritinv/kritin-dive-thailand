import * as T from "three";
import { generator } from "./terrain.js";

const { sin, cos, PI, abs, hypot } = Math;
const V = (x, y, z) => new T.Vector3(x, y, z);
const smooth = T.MathUtils.smoothstep;
const up = V(0, 1, 0),
  sides = [-1, 1];
const teak = 0x8c5632,
  dark = 0x433122,
  ash = 0xceaa79,
  cream = 0xf8f1d5,
  steel = 0x859095,
  rope = 0xb89e68,
  red = 0xcd3025,
  blue = 0x09719a,
  black = 0x222522;

// Art direction, not surveyed elevations. The visitable port is compressed
// into the scene. Each row gives its relief, ridge bias, beach width and
// scale of the outer islands. Keep offsets out of the navigation footprint.
const shoreProfiles = [
  //         relief  peak   sand  distant
  ["open", 19, -0.27, 13, 0.24], // Richelieu
  ["karst", 48, 0.48, 6, 0.81], // Koh Bon
  ["granite", 42, -0.13, 15, 0.66], // Tachai
  ["granite", 37, 0.28, 8, 0.83], // Elephant Head
  ["open", 18, 0.56, 7, 0.15], // Hin Daeng
  ["open", 14, -0.44, 8, 0.12], // Hin Muang
  ["open", 27, -0.54, 8, 0.33], // Chumphon Pinnacle
  ["open", 20, 0.02, 10, 0.22], // Sail Rock
  ["karst", 35, 0.38, 9, 0.57], // Shark Point
  ["open", 26, -0.19, 10, 0.42], // King Cruiser
  ["mountain", 71, 0.18, 8, 1.31], // Chang
  ["granite", 52, -0.39, 11, 0.82], // Sattakut
  ["open", 24, 0.48, 7, 0.28], // Southwest
  ["granite", 43, 0.14, 10, 0.74], // White Rock
  ["granite", 37, 0.55, 6, 0.85], // Green Rock
  ["saddle", 27, -0.52, 17, 0.53], // Japanese Gardens
  ["granite", 38, -0.23, 6, 0.92], // Shark Island
  ["saddle", 44, 0.48, 16, 0.72], // Aow Leuk
  ["granite", 58, 0.29, 5, 1.01], // Hin Wong
  ["granite", 46, -0.54, 5, 0.77], // Laem Thian
  ["karst", 52, -0.12, 5, 1.03], // Bida Nok
  ["karst", 45, 0.59, 7, 1.24], // Bida Nai
  ["karst", 29, -0.42, 9, 0.41], // Anemone Reef
  ["karst", 61, 0.23, 4, 0.88], // Dok Mai
  ["granite", 48, -0.53, 6, 0.94], // Christmas Point
  ["granite", 36, 0.34, 14, 0.68], // East of Eden
  ["granite", 23, 0.04, 9, 0.46], // Boulder City
  ["granite", 57, -0.33, 6, 1.01], // Racha Noi
  ["karst", 43, -0.55, 13, 1.18], // Koh Haa
  ["saddle", 32, 0.32, 19, 0.61], // Lak Siam
  ["dry", 24, -0.16, 9, 0.69], // Shark Fin
  ["dry", 32, 0.47, 6, 0.73], // Koh Chan
  ["open", 16, 0.15, 10, 0.17], // Hin Phloeng
  ["saddle", 22, -0.38, 16, 0.49], // Koh Talu
  ["mountain", 63, -0.34, 8, 1.11], // Hin Luk Bat
  ["mountain", 55, 0.54, 10, 1.19], // Hin Raab
  ["karst", 48, -0.48, 5, 1.31], // Ngam Yai
  ["open", 17, 0.23, 6, 0.32], // Hin Pae
  ["shoal", 5, -0.25, 0, 0.03], // Losin NW
  ["shoal", 5, 0.24, 0, 0.03], // Losin S
  ["dry", 21, -0.35, 7, 0.48], // Hardeep
  ["karst", 34, -0.48, 4, 0.2], // Ran Ped
  ["karst", 38, 0.32, 2, 0.19], // Ran Gai
  ["dry", 28, -0.29, 6, 0.52], // Rong Nang
  ["saddle", 32, 0.26, 8, 0.35], // Twin Ships
];
Object.assign(shoreProfiles, {
  48: ["open", 5, 0.06, 16, 0.05],
  49: ["saddle", 6, 0.11, 18, 0.09],
  50: ["dry", 53, -0.18, 6, 1.13],
  51: ["dry", 43, 0.26, 5, 0.79],
  52: ["saddle", 5, -1.49, 13, 0.11],
});

function shoreStyle(id) {
  const [kind, relief, peak, strand, horizon] = shoreProfiles[id];
  const [sand, rock, forest, foliage] = {
    mountain: [0xe4ca96, 0x827d75, 0x203f27, 0x4a883b],
    granite: [0xf9e7bf, 0xb4a594, 0x31511f, 0x789939],
    dry: [0xe6cfac, 0xbab2a4, 0x4f5625, 0x99994b],
    karst: [0xfdeac3, 0xb3b3ab, 0x1f492b, 0x618933],
    saddle: [0xfff4d7, 0xc6b49f, 0x285532, 0x77a449],
    open: [0xf2ddb2, 0x938c7b, 0x365228, 0x6f8e3d],
    shoal: [0x746f68, 0x999084, 0x645f58, 0x625f53],
  }[kind];
  return { kind, relief, peak, strand, horizon, sand, rock, forest, foliage };
}

// Repeatable two-dimensional value noise. Warping the sample positions
// bends ridge lines, preserving broad slopes and smaller drainage cuts.
function ridgeNoise(seed) {
  const random = generator(seed);
  const field = Float32Array.from({ length: 4096 }, () => random() * 2 - 1);
  const sample = (i, j) => field[(i + 61 * j) & 4095];
  return (x, z) => {
    const i = Math.floor(x),
      j = Math.floor(z);
    const u = smooth(x - i, 0, 1),
      v = smooth(z - j, 0, 1);
    return (
      (1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j)) +
      v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1))
    );
  };
}

// All the static geometry of a structure is one mesh. Vertex colours carry
// the broad shapes and shade, and world-space grain adds detail up close.
function batch(parent, name, grain = "none", surfaces = null) {
  const uv = [],
    xyz = [],
    rgb = [],
    normal = [],
    idx = [];
  function vertex(p, c, shade = 1, n = up) {
    const k = xyz.length / 3;
    xyz.push(p.x, p.y, p.z);
    rgb.push(c.r * shade, c.g * shade, c.b * shade);
    normal.push(n.x, n.y, n.z);
    return k;
  }
  function quad(a, b, c, d, color, shade = 1) {
    const n = V(0, 0, 0)
      .crossVectors(b.clone().sub(a), c.clone().sub(a))
      .normalize();
    const ink = new T.Color(color);
    const k = vertex(a, ink, shade, n);
    vertex(b, ink, shade, n);
    vertex(c, ink, 1, n);
    vertex(d, ink, 1, n);
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  function add(g, color) {
    const off = xyz.length / 3,
      ink = new T.Color(color);
    const p = g.attributes.position,
      n = g.attributes.normal;
    const v = V(),
      norm = V();
    for (let i = 0; i < p.count; i++)
      vertex(
        v.fromBufferAttribute(p, i),
        ink,
        1,
        norm.fromBufferAttribute(n, i),
      );
    if (g.index) for (const i of g.index.array) idx.push(i + off);
    else for (let i = 0; i < p.count; i++) idx.push(i + off);
  }
  function box(c, x, y, z, w, h, d, pitch = 0, yaw = 0, roll = 0) {
    add(
      new T.BoxGeometry(w, h, d)
        .rotateX(pitch)
        .rotateZ(roll)
        .rotateY(yaw)
        .translate(x, y, z),
      c,
    );
  }
  function rod(c, r, a, b, tip = r, sides = 7) {
    const v = b.clone().sub(a),
      center = a.clone().lerp(b, 0.5);
    add(
      new T.CylinderGeometry(tip, r, v.length(), sides, 1)
        .applyQuaternion(
          new T.Quaternion().setFromUnitVectors(up, v.normalize()),
        )
        .translate(center.x, center.y, center.z),
      c,
    );
  }
  function loop(c, x, y, z, r, w, ry = 0, rx = 0) {
    add(
      new T.TorusGeometry(r, w, 6, 22)
        .rotateX(rx)
        .rotateY(ry)
        .translate(x, y, z),
      c,
    );
  }
  // Give each crown a round normal field to soften the intersections.
  function crown(x, y, z, w, h, c, angle, flip) {
    const tint = new T.Color(c);
    const along = V(cos(angle), 0, sin(angle));
    const bend = V(-sin(angle), 0, cos(angle));
    const center = V(x, y, z);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const side = j - 1,
          top = i - 1;
        const p = center
          .clone()
          .addScaledVector(along, w * side)
          .addScaledVector(up, h * top)
          .addScaledVector(bend, w * ((1 - side * side) * 0.22 - top * 0.18));
        const normal = up
          .clone()
          .addScaledVector(along, side * 0.84)
          .normalize();
        const k = vertex(p, tint, 1 + 0.66 * top, normal);
        uv.push(flip ? 1 - j / 2 : j / 2, i / 2);
        if (i && j) idx.push(k - 4, k - 3, k, k, k - 1, k - 4);
      }
  }
  function commit({ smoothNormals = false, map = null } = {}) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    g.setIndex(idx);
    if (uv.length) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    if (smoothNormals) g.computeVertexNormals();
    const m = new T.MeshLambertMaterial({
      fog: false,
      vertexColors: true,
      side: T.DoubleSide,
      map,
      alphaTest: map ? 0.42 : 0,
    });
    const mesh = new T.Mesh(g, m);
    mesh.name = name;
    parent.add(mesh);
    m.customProgramCacheKey = () =>
      "coast-" + grain + (surfaces ? "-photo" : "");
    m.onBeforeCompile = (shader) => {
      shader.uniforms.coastNight =
        parent.userData.night ?? parent.parent.userData.night;
      shader.vertexShader =
        "varying vec3 shorePos;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n shorePos=(modelMatrix*vec4(transformed,1.)).xyz;",
        );
      shader.fragmentShader =
        `
     varying vec3 shorePos;
     uniform float coastNight;
     float shoreHash(vec3 p){
       vec3 q=fract(p*vec3(.1031,.1030,.0973));
       q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
     }
     float shoreNoise(vec3 p){
       vec3 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
       vec2 u=vec2(1.,0.);
       return mix(mix(mix(shoreHash(a),shoreHash(a+u.xyy),f.x),
         mix(shoreHash(a+u.yxy),shoreHash(a+u.xxy),f.x),f.y),
         mix(mix(shoreHash(a+u.yyx),shoreHash(a+u.xyx),f.x),
         mix(shoreHash(a+u.yxx),shoreHash(a+u.xxx),f.x),f.y),f.z);
     }
   ` +
        shader.fragmentShader
          .replace(
            "#include <color_fragment>",
            `
     #include <color_fragment>
     ${
       grain === "wood"
         ? `
      vec3 grainDir=shorePos*vec3(.84,18.,50.);
      diffuseColor.rgb*=.67+.55*shoreNoise(grainDir)+.12*shoreHash(floor(shorePos*160.));
     `
         : grain === "land"
           ? `
      vec3 grainDir=shorePos*vec3(.83,.45,.78);
      float fleck=shoreNoise(grainDir*14.);
      float layer=shoreNoise(grainDir*.58)*.6+shoreNoise(grainDir*2.32)*.4;
      diffuseColor.rgb*=.53+.61*layer+.32*fleck;
      float wash=shorePos.y+.16*(layer-.5)+.037*fleck;
      float wrack=(1.-smoothstep(.0,.095,abs(wash-.57)))*smoothstep(.39,.69,layer);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.38,.24),wrack);
     `
           : grain === "forest"
             ? `
      float shade=shoreNoise(shorePos*.26)*.59+shoreNoise(shorePos*1.7)*.41;
      diffuseColor.rgb*=.36+1.14*shade;
      diffuseColor.rgb*=mix(vec3(.46,.71,.92),vec3(1.18,1.,.98),smoothstep(.22,.84,shade));
      diffuseColor.rgb*=.79+.34*smoothstep(.1,.75,shoreNoise(shorePos*.062));
           `
             : ""
     }
   `,
          )
          .replace(
            "#include <opaque_fragment>",
            `
     vec3 eye=vec3(cameraPosition.x,abs(cameraPosition.y),cameraPosition.z);
     float range=length(eye-shorePos);
     float haze=1.-exp(-pow(max(0.,range-32.)*.00206,1.83));
     outgoingLight=mix(outgoingLight,vec3(.31,.533,.72),haze);
     // Shore meshes are rendered in air without the underwater fog
     // shader. Match the moonlit ridges in the sky and reflection.
     if(coastNight>.5) outgoingLight=outgoingLight*vec3(.009,.021,.047)
       +vec3(.001,.002,.005)*haze;
     #include <opaque_fragment>
   `,
          );
      if (grain === "forest" || grain === "palm") {
        shader.uniforms.windTime = parent.userData.wind;
        shader.vertexShader =
          "uniform float windTime;\n" +
          shader.vertexShader.replace(
            "shorePos=(modelMatrix*vec4(transformed,1.)).xyz;",
            `
           shorePos=(modelMatrix*vec4(transformed,1.)).xyz;
           transformed.x+=.061*sin(windTime*1.65+shorePos.z*.7+shorePos.y*.96)*cos(shorePos.x*.29+windTime*.36);
           transformed.y+=.029*cos(windTime*1.99+shorePos.x*1.42+shorePos.y*.43);`,
          );
      }
      // Sample the same photographs as the submerged stone. Sun-bleached
      // limestone, vertical rain streaks and a wet tide mark above water.
      if (surfaces && (grain === "rock" || grain === "desert")) {
        shader.uniforms.coastStone = { value: surfaces.rock };
        shader.uniforms.coastNormal = { value: surfaces.normal };
        shader.fragmentShader =
          "uniform sampler2D coastStone,coastNormal;\n" +
          shader.fragmentShader.replace(
            "#include <normal_fragment_maps>",
            `
           #include <normal_fragment_maps>
           vec3 axis=normalize(normal*mat3(viewMatrix));
           vec3 weights=axis*axis;weights*=weights;weights/=max(.001,dot(weights,vec3(1.)));
           vec3 p=shorePos*.27;
           vec3 stone=texture2D(coastStone,p.yz).rgb*weights.x+texture2D(coastStone,p.xz).rgb*weights.y+texture2D(coastStone,p.xy).rgb*weights.z;
           vec3 slope=vec3(0.,texture2D(coastNormal,p.yz).rg-.5)*weights.x;
           slope.xz+=(texture2D(coastNormal,p.xz).rg-.5)*weights.y;
           slope.xy+=(texture2D(coastNormal,p.xy).rg-.5)*weights.z;
           normal=normalize(mat3(viewMatrix)*(axis+slope*1.84));
           float tone=dot(stone,vec3(.36,.52,.12));
           float weather=shoreNoise(shorePos*vec3(.67,.082,.67))*.59+shoreNoise(shorePos*vec3(2.8,.46,2.8))*.32+.21*tone;
           float salt=smoothstep(.51,.64,weather);
           float tide=shorePos.y+.54*tone+.18*weather;
           diffuseColor.rgb*=mix(vec3(.46,.52,.58),vec3(1.47,1.32,1.19),salt)*pow(tone*2.26,2.05);
           diffuseColor.rgb*=mix(vec3(.21,.28,.28),vec3(1.),smoothstep(.9,1.16,tide));
           diffuseColor.rgb*=1.+.58*(1.-smoothstep(0.,.18,abs(tide-1.25)));
           float band=abs(fract((shorePos.y+.25*weather+shorePos.x*.085-shorePos.z*.12)*.41)-.5);
           float joint=(1.-smoothstep(.0,.044,band))*(1.-abs(axis.y))*(1.-salt*.7);
           diffuseColor.rgb*=1.-joint*.47;
           ${
             grain === "desert"
               ? `
           float beds=shorePos.y*.59+shorePos.x*.061-shorePos.z*.035+weather*.55;
           float seam=abs(fract(beds)-.5);
           float outcrop=smoothstep(.18,.73,1.-abs(axis.y));
           diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.54,.48),outcrop*(1.-smoothstep(.015,.12,seam)));
           diffuseColor.rgb*=1.+.15*sin(beds*2.5+weather)*smoothstep(.4,1.2,tide);
           `
               : `
           float moss=smoothstep(.54,.84,weather)*smoothstep(.28,.89,axis.y)*smoothstep(1.4,4.6,tide);
           diffuseColor.rgb*=mix(vec3(1.),vec3(.36,.58,.22),moss);
           `
           }
           `,
          );
      }
      if (surfaces && grain === "land") {
        shader.uniforms.coastSand = { value: surfaces.sand };
        shader.fragmentShader =
          "uniform sampler2D coastSand;\n" +
          shader.fragmentShader.replace(
            "#include <normal_fragment_maps>",
            `
           #include <normal_fragment_maps>
           vec3 sand=texture2D(coastSand,shorePos.xz*.36).rgb;
           diffuseColor.rgb *= sand*1.55;
           float wet=shorePos.y+.16*layer+.085*fleck;
           diffuseColor.rgb *= mix(vec3(.64,.58,.52),vec3(1.),smoothstep(.41,.52,wet));
           `,
          );
      }
      // Both sides of a leafy crown receive sunlight from above. Keep
      // the curved normal field the same when seen through another tree.
      if (grain === "forest")
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <normal_fragment_begin>",
          "#include <normal_fragment_begin>\n normal *= faceDirection;",
        );
    };
    return mesh;
  }
  return { add, box, rod, loop, quad, vertex, idx, crown, commit, uv };
}

// Ko Losin, both approaches. The small rock belongs to the underwater
// chart. The tower follows it, independently of the fictional return pier.
function losinLight(group, site, floor) {
  const [cx, cz] = site.reefs.find((row) => row[4] < 0);
  const x = cx - site.dock[0],
    z = cz - site.dock[1];
  const tower = batch(group, "Ko Losin light");
  const y = floor(cx, cz),
    top = y + 9.72;
  const white = 0xf5f2df;
  tower.box(black, x, y + 0.15, z, 3.28, 2.25, 3.28);
  tower.box(white, x, y + 0.79, z, 3.31, 0.33, 3.31);
  tower.box(0x97958c, x, y + 1.32, z, 3.38, 0.17, 3.38);
  tower.box(white, x, top, z, 2.47, 0.21, 2.47);
  for (const sx of sides)
    for (const sz of sides) {
      const corner = (t, side = sx) =>
        V(
          x + side * (1.31 - 0.52 * t),
          y + 1.37 + t * (top - y - 1.37),
          z + sz * (1.31 - 0.52 * t),
        );
      tower.rod(white, 0.107, corner(0), corner(1), 0.074, 5);
      for (let i = 0; i < 4; i++) {
        const a = i / 4,
          b = (i + 1) / 4;
        const p = corner(a),
          q = corner(b);
        if (sx === 1) tower.rod(white, 0.043, p, corner(a, -sx), 0.043, 4);
        if (sz === 1)
          tower.rod(white, 0.043, p, V(p.x, p.y, 2 * z - p.z), 0.043, 4);
        tower.rod(white, 0.046, p, corner(b, -sx), 0.046, 4);
        tower.rod(white, 0.046, p, V(q.x, q.y, 2 * z - q.z), 0.046, 4);
      }
      const post = V(x + sx * 1.12, top + 0.88, z + sz * 1.12);
      tower.rod(white, 0.036, V(post.x, top, post.z), post);
      if (sx === 1)
        tower.rod(white, 0.036, post, V(2 * x - post.x, post.y, post.z));
      if (sz === 1)
        tower.rod(white, 0.036, post, V(post.x, post.y, 2 * z - post.z));
    }
  tower.rod(white, 0.38, V(x, top, z), V(x, top + 0.67, z));
  tower.rod(0xcfe9e2, 0.27, V(x, top + 0.67, z), V(x, top + 1.12, z));
  tower.rod(black, 0.34, V(x, top + 1.12, z), V(x, top + 1.27, z), 0.1);
  tower.commit();
}

function pier(group, rng) {
  const floating = new T.Group();
  group.add(floating);
  const dock = batch(floating, "Pontoon and ramp", "wood");
  const rail = batch(floating, "Mooring hardware");
  const fixed = batch(group, "Weathered piles", "wood");
  const slats = [0x997351, 0xa88764, 0xab835e, 0xb28b69, 0xa5794e, 0xa98769];
  function deckY(z) {
    return 0.66 + Math.max(0, -z - 15) * 0.057;
  }
  for (let i = 0; i < 177; i++) {
    const z = 11.89 - i * 0.22,
      y = deckY(z);
    dock.box(
      slats[Math.floor(rng() * slats.length)],
      -5.025,
      y,
      z,
      3.35,
      0.116,
      0.212,
      z < -15 ? 0.057 : 0,
    );
    if (i % 2 === 0)
      for (const x of [-6.38, -3.67])
        rail.box(0x645543, x, y + 0.059, z, 0.026, 0.005, 0.026);
  }
  for (const s of sides) {
    const x = -5.025 + s * 1.54;
    for (let z = -13.5; z < 12; z += 3) {
      dock.box(0x384a4d, x - s * 0.18, 0.125, z, 0.52, 0.65, 2.92);
      dock.box(0x60432d, x, 0.487, z, 0.2, 0.28, 2.985);
      for (const t of sides)
        rail.box(steel, x, 0.474, z + t * 1.36, 0.208, 0.297, 0.075);
    }
    dock.box(teak, x, 0.796, -21, 0.23, 0.275, 12.11, 0.057);
    for (let i = 0; i <= 9; i++) {
      const z = 11.46 - i * 4,
        top = 1.58 + 0.11 * rng() + Math.max(0, -z - 15) * 0.057;
      const pile = x + s * 0.016;
      fixed.rod(0x6b4a33, 0.128, V(pile, -1.45, z), V(pile, top, z), 0.107, 9);
      fixed.rod(0x33402d, 0.133, V(pile, -0.63, z), V(pile, 0.18, z), 0.132);
      fixed.rod(
        0xe7dbbc,
        0.113,
        V(pile, top - 0.28, z),
        V(pile, top, z),
        0.116,
        9,
      );
      fixed.rod(
        blue,
        0.119,
        V(pile, top - 0.21, z),
        V(pile, top - 0.145, z),
        0.119,
        9,
      );
      for (let k = 0; k < 3; k++)
        fixed.loop(
          rope,
          pile,
          top - 0.36 - k * 0.038,
          z,
          0.114,
          0.02,
          0,
          PI / 2,
        );
      if (i < 9 && (s === -1 || i > 5)) {
        let old = V(pile, top - 0.33, z);
        for (let j = 1; j <= 10; j++) {
          const t = j * 0.1,
            q = V(
              pile,
              1.285 -
                0.246 * sin(t * PI) +
                Math.max(0, -z + t * 4 - 15) * 0.057,
              z - t * 4,
            );
          fixed.rod(rope, 0.024, old, q, 0.024, 5);
          old = q;
        }
      }
      if (i > 6) continue;
      rail.loop(black, x + s * 0.196, 0.33, z + 0.31, 0.287, 0.105, PI / 2);
      for (const side of sides)
        rail.rod(
          rope,
          0.019,
          V(x + s * 0.2, 0.579, z + 0.31 + side * 0.13),
          V(x, 0.763, z + 0.31),
        );
      rail.box(steel, x - s * 0.25, 0.75, z + 0.78, 0.15, 0.058, 0.32);
      rail.rod(
        steel,
        0.047,
        V(x - s * 0.25, 0.74, z + 0.78),
        V(x - s * 0.25, 0.89, z + 0.78),
      );
      rail.box(0xadbabc, x - s * 0.25, 0.887, z + 0.78, 0.09, 0.074, 0.48);
    }
  }
  for (const z of [-11.9, 8.6]) {
    rail.rod(steel, 0.034, V(-6.34, 0.68, z), V(-6.34, 1.87, z));
    rail.loop(0xfa4810, -6.22, 1.42, z, 0.342, 0.081, PI / 2);
    for (let i = 0; i < 4; i++) {
      const a = PI * 0.5 * i + 0.785;
      rail.rod(
        cream,
        0.085,
        V(-6.22, 1.42 + 0.34 * sin(a - 0.18), z + 0.34 * cos(a - 0.18)),
        V(-6.22, 1.42 + 0.34 * sin(a + 0.18), z + 0.34 * cos(a + 0.18)),
      );
    }
  }
  for (let j = 0; j < 5; j++)
    rail.loop(rope, -5.76, 0.744, 4, 0.17 + j * 0.041, 0.023, 0, PI / 2);
  dock.commit();
  rail.commit();
  fixed.commit();
  return floating;
}

function harborBoat(group, panga) {
  const craft = new T.Group();
  craft.position.set(-8.22, 0, 1.56);
  group.add(craft);
  const { rod, box, quad, commit } = batch(
    craft,
    panga ? "Outboard panga" : "Longtail taxi",
  );
  const hull = panga
    ? [0x304764, 0xe2e1d6, 0x096788, 0xf4edde, 0xf2e8ca, 0x273433]
    : [0x5a2d1e, 0x94642c, 0x058696, 0xf7c32b, 0xe7502b, 0x5a2417];
  for (const s of sides) {
    let prev;
    for (let j = 0; j <= 22; j++) {
      const t = j / 22,
        z = 4 - 9 * t,
        w = 0.91 * (1 - 0.28 * (1 - t) ** 4 - 0.985 * t ** 5),
        lift = 0.14 * (1 - t) ** 3 + (panga ? 0.38 : 0.87) * t ** 5;
      const edge = [-0.48, 0.26, 0.38, 0.446, 0.516, 0.6, 0.674].map((h, i) =>
        V(s * w * (i === 0 ? 0.43 : 0.84 + (0.17 * i) / 6), h + lift, z),
      );
      if (prev)
        for (let k = 0; k < 6; k++)
          quad(prev[k], edge[k], edge[k + 1], prev[k + 1], hull[k]);
      prev = edge;
    }
    for (let j = 0; j < 3; j++)
      rod(
        steel,
        0.024,
        V(s * 0.84, 0.53, -2 + j * 2),
        V(s * 0.75, 1.96, -2 + j * 2),
      );
    quad(
      V(0, 2.15, 2.28),
      V(s * 0.92, 1.94, 2.28),
      V(s * 0.92, 1.94, -2.2),
      V(0, 2.15, -2.2),
      blue,
    );
    box(cream, s * 0.92, 1.93, 0.04, 0.025, 0.1, 4.5);
  }
  box(panga ? cream : teak, 0, 0.096, 0.52, 1.25, 0.08, 6.82);
  for (let i = 0; i < 6; i++)
    box(panga ? 0x86b9c1 : ash, 0, 0.51, -2.6 + i, 1.43, 0.073, 0.36);
  box(panga ? cream : teak, 0, 0.2, 3.96, 1.17, 0.95, 0.118);
  if (panga) {
    box(black, 0, 0.75, 4.27, 0.49, 0.56, 0.65);
    box(steel, 0, 0.72, 4.27, 0.5, 0.034, 0.66);
    box(black, 0, 0.02, 4.26, 0.19, 0.92, 0.42, 0.16);
    rod(steel, 0.025, V(-0.18, 1.03, 4.14), V(-0.18, 1.32, 4.14));
    box(cream, 0, 0.86, 1.33, 0.63, 0.77, 0.42);
    box(0x1d4356, 0, 1.39, 1.21, 0.61, 0.37, 0.038, 0.18);
    commit();
    return craft;
  }
  box(dark, 0, 0.83, 3.72, 0.84, 0.51, 0.57);
  for (let i = 0; i < 3; i++)
    box(steel, -0.25 + i * 0.25, 1.11, 3.66, 0.19, 0.078, 0.363);
  rod(black, 0.056, V(0, 1, 3.82), V(-0.44, -0.11, 6.81));
  rod(teak, 0.112, V(0, 0.69, -4.44), V(0, 2.42, -5.48), 0.083, 6);
  for (let i = 0; i < 5; i++) {
    const y = 1.46 + i * 0.091,
      z = -4.9 - i * 0.053,
      col = [0x00a789, 0xf6be09, 0xef2241, 0xe70060, 0xff9722][i];
    rod(col, 0.135, V(0, y, z), V(0, y + 0.096, z - 0.057));
    quad(
      V(0, y, z),
      V(0.08, y + 0.025, z),
      V(0.37 + i * 0.034, y - 0.59, z + 0.165),
      V(0.26 + i * 0.034, y - 0.56, z + 0.21),
      col,
    );
  }
  commit();
  return craft;
}

// Build a small alpha-tested leaf canopy. Dark inner leaves and clusters of
// lighter dots follow the same branch so the crown reads at a distance.
function crownMap() {
  const rng = generator(2381),
    n = 192;
  const data = new Uint8Array(n * n * 4);
  for (let i = 0; i < 52; i++) {
    const a = 2.4 * i,
      dist = Math.sqrt(rng()) * 0.345;
    const cx = 0.5 + dist * cos(a),
      cy = 0.48 + dist * sin(a);
    const r = 0.064 + 0.083 * rng();
    const sun = 0.48 + 0.7 * rng();
    for (let j = 0; j < 194; j++) {
      const angle = rng() * PI * 2;
      const radius = r * (0.1 + rng());
      const x = Math.floor(n * (cx + radius * cos(angle)));
      const y = Math.floor(n * (cy + radius * sin(angle)));
      const light =
        sun *
        (0.42 + cy * 0.74 + radius * sin(angle) * 3.64) *
        (0.61 + rng() * 0.74);
      const size = 1 + Math.floor(rng() * 2);
      for (let u = -size; u <= size; u++)
        for (let v = -1; v <= 1; v++) {
          if (
            x + u < 0 ||
            x + u >= n ||
            y + v < 0 ||
            y + v >= n ||
            abs(u + v) > size
          )
            continue;
          const k = ((y + v) * n + x + u) * 4;
          data[k] = Math.min(255, 258 * light * light);
          data[k + 1] = Math.min(255, 250 * light);
          data[k + 2] = Math.min(255, 220 * light);
          data[k + 3] = 255;
        }
    }
  }
  const map = new T.DataTexture(data, n, n);
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// The wet rock band tracks the floor grid exactly, including its triangle
// diagonals. Add the fluted limestone and granite relief above the tide only.
function reefCapes(site, floor, rock, clump, tree, style, noise, rng) {
  const bound = site.radius + 25,
    stride = bound * 4 + 1;
  const points = new Map(),
    cells = new Set();
  const losin = site.index === 38 || site.index === 39;
  const sail = site.index === 7 || losin;
  const karst = style.kind === "karst" || site.index === 31;
  const stone = sail ? 0x817c73 : style.rock;
  function point(x, z) {
    const key = (z + bound) * 2 * stride + (x + bound) * 2;
    if (points.has(key)) return points.get(key);
    const level = floor(x, z),
      localX = x - site.dock[0],
      localZ = z - site.dock[1];
    const crack =
      sin(x * 1.87 + 0.75 * z) +
      cos(1.41 * z - x * 0.63) +
      sin(3.1 * x - z * 2.3) * 0.62;
    const ridge = sin(0.37 * x + z * 0.12) + cos(0.29 * z - x * 0.15);
    const fold = noise(x * 0.087, z * 0.087);
    const seam = abs(noise(x * 0.21 + fold * 0.35, z * 0.19));
    const steep = site.index === 31 ? 1.16 : site.index === 23 ? 2.16 : 1.74;
    const peak = karst
      ? steep + 0.32 * fold + 0.18 * seam
      : 1.04 + (sail ? 0 : 0.17 * fold);
    const lift = smooth(level, 0.02, 2.48);
    const height =
      0.14 +
      level +
      (peak - 1) * Math.max(0, level) +
      lift *
        Math.max(
          0.13,
          (karst ? 1.72 : losin ? 0.25 : 0.88) *
            (0.98 + crack * 0.46 + ridge * 0.45),
        );
    const outward =
      smooth(level, 0.02, 1.1) * (0.28 + 0.15 * ridge + 0.096 * crack);
    const dx = floor(x - 0.5, z) - floor(x + 0.5, z),
      dz = floor(x, z - 0.5) - floor(x, z + 0.5);
    const rise = hypot(dx, dz);
    const shift = outward / Math.max(0.32, rise);
    const v = rock.vertex(
      V(localX + dx * shift, height, localZ + dz * shift),
      new T.Color(stone).lerp(
        new T.Color(style.forest),
        smooth(level, 2.5, 9) *
          (1 - smooth(rise, 0.38, 1.3)) *
          (sail ? 0 : 0.72),
      ),
      (0.86 + 0.105 * crack + 0.04 * ridge + 0.19 * rng()) *
        (0.67 + 0.35 * smooth(seam, 0, 0.29)),
    );
    points.set(key, v);
    if (level > 0.54 && level < 2.7 && rng() < 0.097) {
      const r = 0.25 + 0.69 * rng();
      clump(
        localX,
        height - 0.47 * r,
        localZ,
        r,
        karst ? 1.74 * r : r,
        r * 0.96,
        stone,
      );
    }
    if (!sail && level > 2.4 && rng() < 0.09 + fold * 0.055) {
      const size =
        (0.61 + 1.61 * rng()) * smooth(level, 1.12, 5) * (1 + fold * 0.29);
      if (rise < (karst ? 0.94 : 1.56) || rng() < 0.09)
        tree(
          localX + dx * shift,
          height + size * 0.18,
          localZ + dz * shift,
          size,
        );
    }
    return v;
  }
  for (const [cx, cz, rx, rz, d] of site.reefs) {
    if (d > 1.5) continue;
    const x0 = Math.max(-bound, Math.floor(cx - rx - 2)),
      x1 = Math.min(bound, cx + rx + 2);
    const z0 = Math.max(-bound, Math.floor(cz - rz - 2)),
      z1 = Math.min(bound, cz + rz + 2);
    for (let z = z0; z < z1; z += 0.5)
      for (let x = x0; x < x1; x += 0.5) {
        const key = (z + bound) * 2 * stride + (x + bound) * 2;
        if (cells.has(key)) continue;
        if (
          Math.max(
            floor(x, z),
            floor(x + 0.5, z),
            floor(x, z + 0.5),
            floor(x + 0.5, z + 0.5),
          ) < -0.25
        )
          continue;
        cells.add(key);
        const a = point(x, z),
          b = point(x, z + 0.5),
          c = point(x + 0.5, z),
          e = point(x + 0.5, z + 0.5);
        rock.idx.push(a, b, c, c, b, e);
      }
  }
}

// The playable return dock is fictional. Keep El Bajo offshore, with only
// a floating platform at the head of the ramp. The inshore landings have
// separate ridgelines, a banded rock face and a sand or cobble foreshore.
function bajaLanding(group, site, solids, surfaces) {
  if (site.index === 46) {
    const float = batch(group, "Offshore work platform");
    float.box(0x324a54, -5, 0.44, -29.8, 8.2, 1.65, 5.7);
    float.box(0xb89e76, -5, 1.28, -29.8, 8.3, 0.15, 5.8);
    for (let i = 0; i < 6; i++)
      float.rod(
        steel,
        0.046,
        V(-9 + i * 1.6, 1.32, -32.5),
        V(-9 + i * 1.6, 2.36, -32.5),
      );
    for (const y of [1.82, 2.36])
      float.rod(steel, 0.041, V(-9, y, -32.5), V(-1, y, -32.5));
    float.commit();
    solids.push((x, z, m) => abs(x + 5) < 4.15 + m && abs(z + 29.8) < 2.9 + m);
    return;
  }

  const pulmo = site.index === 47;
  const rock = batch(group, "Dry coastal ridges", "desert", surfaces);
  const noise = ridgeNoise(2307 + site.index * 177);
  const random = generator(3764 + site.index * 743);
  const width = pulmo ? 185 : 131;
  const depth = pulmo ? 117 : 91;
  const height = pulmo ? 28 : 38;
  const sand = new T.Color(pulmo ? 0xe8cfac : 0xcba884);
  const stone = new T.Color(pulmo ? 0xb49275 : 0xa96f54);
  const ash = new T.Color(pulmo ? 0x917561 : 0x775047);
  const shore = (x) =>
    -24 + smooth(abs(x), 9, 58) * (12 * noise(x / 31, 2) + 3 * sin(x / 9));
  const span = (x) => depth * (1 - smooth(abs(x) / width, 0.68, 1));
  solids.push((x, z, m) => {
    const d = shore(x) - z;
    return abs(x) < width + m && d > -m && d < span(x) + m;
  });

  // Lift a broken crest behind the strand. Cut gullies through it from
  // crest to waterline, exposing the darker beds on the steeper shoulders.
  const cols = 216,
    rows = 68,
    stride = cols + 1;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const x = width * ((2 * i) / cols - 1);
      const length = span(x);
      const d = (j / rows) * (length + 12) - 6;
      const z = shore(x) - d;
      const distance = Math.min(d, length - d);
      const bend = noise(x / 28, z / 39);
      const spur = x + 8 * bend + 0.17 * z;
      const ravine = abs(noise(spur / 12, z / 29));
      const crest = 0.53 + 0.12 * noise(x / 50, 0);
      const shoulder = Math.max(0, 1 - abs(crest - d / depth) * 2.4);
      const base = height * shoulder * (0.73 + 0.44 * bend + 0.26 * ravine);
      const relief =
        base + 1.21 * noise(x / 5, z / 4) + 0.65 * sin(base * 1.14 + x / 7);
      const rise = smooth(distance, pulmo ? 13 : 6, pulmo ? 31 : 18);
      const y = 0.17 * Math.min(distance, 11) + rise * Math.max(0, relief);
      const strata = sin(y * 1.04 + x / 14 + bend) + noise(x / 4, z / 4);
      const c = sand
        .clone()
        .lerp(stone, smooth(distance + 4 * bend, 4, pulmo ? 17 : 9));
      c.lerp(ash, rise * smooth(strata, -1.3, 0.64) * 0.82);
      const k = rock.vertex(
        V(x, y, z),
        c,
        0.82 + 0.18 * ravine + 0.12 * random(),
      );
      if (i && j)
        rock.idx.push(k - stride - 1, k - stride, k, k, k - 1, k - stride - 1);
    }
  }
  // Flattened fragments collect along the waterline. Keep the ramp clear.
  const chip = new T.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 345; i++) {
    const x = width * (random() - 0.5) * 1.72;
    if (abs(x + 5) < 4.6) continue;
    const d = 0.4 + 6.2 * random();
    const r = 0.064 + (pulmo ? 0.43 : 1.22) * random() ** 3;
    rock.add(
      chip
        .clone()
        .scale(r * 1.3, r * 0.64, r)
        .rotateY(6.28 * random())
        .translate(x, d * 0.17 - r * 0.13, shore(x) - d),
      stone.clone().lerp(ash, random()),
    );
  }
  rock.commit({ smoothNormals: true });
}

// Irregular rings give a beach a gentle waterline while keeping the inland
// silhouettes independent of the shape of the bay.
function landscape(group, site, rng, solids, floor, surfaces) {
  const style = shoreStyle(site.index);
  const noise = ridgeNoise(31059 + site.index * 143);
  const shoal = style.kind === "shoal";
  const island = batch(group, "Sand and forested hills", "land", surfaces);
  const forest = batch(group, "Canopy", "forest");
  const granite = batch(group, "Sea cliffs", "rock", surfaces);
  // Contact shading remains visible beyond the moving boat's shadow map.
  const shade = new Uint8Array(512 * 128 * 4).fill(255);
  function shadow(x, z, w, d, strength) {
    const cx = 256 + x * 4,
      cz = (z + 47) * 4;
    for (
      let y = Math.max(1, Math.floor(cz - d * 4));
      y < Math.min(127, cz + d * 4);
      y++
    ) {
      for (
        let i = Math.max(1, Math.floor(cx - w * 4));
        i < Math.min(511, cx + w * 4);
        i++
      ) {
        const r = ((i - cx) / (w * 4)) ** 2 + ((y - cz) / (d * 4)) ** 2;
        const alpha = strength * (1 - smooth(r, 0.28, 0.98)),
          k = 4 * (512 * y + i);
        shade[k] *= 1 - alpha;
        shade[k + 1] *= 1 - alpha * 0.88;
        shade[k + 2] *= 1 - alpha * 0.71;
      }
    }
  }
  const sand = new T.DataTexture(shade, 512, 128);
  sand.magFilter = T.LinearFilter;
  sand.minFilter = T.LinearMipmapLinearFilter;
  sand.generateMipmaps = true;
  sand.needsUpdate = true;
  shadow(-5, -26, 2.12, 4.7, 0.65);
  const karst = style.kind === "karst";
  const side = rng() > 0.5 ? 1 : -1,
    width = 98 + 49 * rng(),
    depth = 68 + 22 * rng(),
    high = style.relief * (0.94 + 0.12 * rng());
  const detail = generator(45217 + site.index * 239);
  const phase = site.index * 1.731;
  const z0 = -24 - depth;
  function coast(a) {
    return (
      1 +
      smooth(abs(sin(a)), 0, 0.55) *
        (0.055 * sin(a * 6 + phase) +
          0.038 * cos(5 * a - 0.5 * phase) +
          0.022 * sin(a * 14 + phase)) +
      0.094 * Math.sin(a * 2) ** 2
    );
  }
  function inland(x, z) {
    const u = x / width,
      v = (z - z0) / depth;
    return (coast(Math.atan2(u, v)) - hypot(u, v)) * depth;
  }
  function height(x, z, d = inland(x, z)) {
    const warp = noise(x / 42, z / 31);
    const u = (x + warp * 9) / width,
      v = (z - z0 + noise(x / 38, z / 41) * 11) / depth;
    const saddle = style.kind === "saddle";
    const crest = (a, b, spread) =>
      Math.exp(-(((u - a) / spread) ** 2 + ((v - b) * 1.81) ** 2));
    const main = crest(style.peak, 0, saddle ? 0.29 : karst ? 0.38 : 0.57);
    const spur = crest(-Math.sign(style.peak) * 0.57, 0.13, 0.34);
    const flank = Math.max(main, (saddle ? 0.96 : 0.67) * spur);
    const gullies =
      abs(noise(x / 19 + warp, z / 32)) +
      0.36 * abs(noise(x / 10, z / 11 + warp));
    const hill =
      high *
      (Math.pow(flank, karst ? 0.59 : 0.93) *
        (1.04 + 0.21 * warp - 0.25 * gullies) +
        0.08 * noise(x / 13, z / 17) +
        0.042 * noise(x / 6, z / 5));
    const foot = Math.max(style.strand + 2, 18 - 11 * smooth(abs(x), 38, 72));
    return (
      0.177 * Math.min(9, d) +
      smooth(d, 5, 15) * 0.75 +
      smooth(d, foot, foot + (karst ? 17 : 26)) * Math.max(0, hill) +
      (0.125 * sin(x * 0.48) + 0.098 * sin(z * 0.91 - x * 0.27)) *
        smooth(d, 0, 9)
    );
  }
  const n = 151,
    bands = 42;
  for (let i = 0; i <= bands; i++) {
    const t = i / bands;
    for (let j = 0; j < n; j++) {
      const a = (j * PI * 2) / n,
        q = coast(a) * (1.112 * (1 - (1 - t) ** 1.36)),
        x = width * sin(a) * q,
        z = z0 + depth * cos(a) * q;
      const d = inland(x, z),
        y = height(x, z, d);
      const scrub = noise(x / 11, z / 14);
      const vegetation = smooth(
        d + 2.91 * scrub,
        style.strand - 2,
        style.strand + 3,
      );
      const color = new T.Color(style.sand)
        .multiplyScalar(0.75 + 0.25 * smooth(d, 1, 4))
        .lerp(new T.Color(style.forest), vegetation)
        .lerp(
          new T.Color(style.rock),
          vegetation * smooth(scrub, 0.37, 0.83) * 0.58,
        );
      island.uv.push((x + 64) / 128, (z + 47) / 32);
      const v = island.vertex(
        V(x, y, z),
        color,
        (0.92 + 0.21 * rng()) * (0.62 + 0.44 * smooth(d, -0.55, 1.4)),
      );
      if (i) {
        const next = j === n - 1 ? v - n + 1 : v + 1;
        island.idx.push(v - n, v, next, next, next - n, v - n);
      }
    }
  }
  solids.push((x, z, m) => inland(x, z) >= -m);
  const boulder = new T.IcosahedronGeometry(1, 1).attributes.position;
  function lump(b, geom, x, y, z, w, h, d, c, rough = 0.13, random = rng) {
    const color = new T.Color(c);
    for (let i = 0; i < geom.count; i++) {
      const a = geom.getX(i),
        v = geom.getY(i),
        f = geom.getZ(i);
      const scale =
        1 +
        rough *
          (0.66 * sin(9 * a - 8 * f + 1.31 * x) +
            0.5 * cos(11 * f + 3.1 * v + z));
      const k = b.vertex(
        V(
          x + (a + v * 0.21 * sin(z)) * w * scale,
          y + h * (v - 0.1 * a) * scale,
          z + f * d * scale,
        ),
        color,
        0.72 + 0.39 * v + 0.17 * random(),
      );
      b.idx.push(k);
    }
  }
  const leaves = [
    0x355825, 0x45692b, 0x285329, 0x357034, 0x57762b, 0x748c30, 0x285d3e,
  ];
  function canopy(x, y, z, size, detail = false, random = rng) {
    // Keep all three draws even on bare terrain. The original placement
    // stream also chooses the centres of the outlying collision volumes.
    const base = leaves[Math.floor(random() * leaves.length)];
    const a = random() * PI,
      proportion = 0.54 + 0.34 * random();
    if (shoal) return;
    const sun = noise(x * 0.063, z * 0.063);
    const exposed = smooth(y / high, 0.38, 0.89);
    size *=
      (style.kind === "mountain" ? 1.11 : style.kind === "dry" ? 0.76 : 0.96) *
      (1 + 0.24 * sun - 0.19 * exposed);
    const tint = new T.Color(base).lerp(
      new T.Color(style.forest).lerp(
        new T.Color(style.foliage),
        0.53 + 0.39 * sun + 0.08 * exposed,
      ),
      0.66,
    );
    const h = size * proportion;
    const num = detail ? 3 : 2;
    for (let i = 0; i < num; i++)
      forest.crown(x, y, z, size * 1.27, h, tint, a + (i * PI) / num, i % 2);
  }
  for (let i = 0; i < 1610; i++) {
    const x = (rng() * 2 - 1) * width,
      z = z0 + (rng() * 2 - 1) * depth;
    const d = inland(x, z);
    if (d < 10 || (d < 19 && abs(x) < 33)) continue;
    const r = Math.min(2.76 + 4.41 * rng(), d * 0.27);
    canopy(x, height(x, z, d) + r * 0.34, z, r, d < 17);
  }
  const palms = [];
  for (let i = 0; i < 68; i++) {
    const x = (rng() - 0.5) * width * 1.76;
    if (abs(x + 5) < 2.7) continue;
    let z = z0;
    for (let k = 0; k < 38; k++) z += inland(x, z) * 0.8;
    z -= 6.4 + rng() * 12;
    if (i < 40 && (abs(x) > 37 || z > -34)) palms.push([x, height(x, z), z]);
    if (abs(x) > 30 || inland(x, z) > 14)
      canopy(x, height(x, z), z, 1 + rng() * 3.6, true);
  }
  // Exposed granite and tall, fluted karst stacks.
  function cliff(x, z, r, h, steep, remote = false) {
    if (remote) {
      const shoulder =
        0.86 + 0.29 * noise(x / 78, z / 82) + 0.11 * Math.sign(x * style.peak);
      h *= style.horizon * shoulder;
    } else h *= 0.72 + style.relief / 149;
    const steps = remote ? 14 : 26,
      rows = remote ? 8 : 16;
    const phase = rng() * 6.28;
    const color = new T.Color(style.rock);
    const crown = [],
      buttresses = [];
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      for (let j = 0; j < steps; j++) {
        const a = (j * PI * 2) / steps;
        const bulge = steep
          ? 0.89 +
            0.128 * sin(PI * t) +
            0.067 * sin(6.8 * t + phase) -
            0.32 * t ** 5
          : (1 - t * 0.99) ** 0.57;
        const q =
          bulge *
          (1 +
            0.094 * sin(4 * a + phase + t) +
            0.087 * sin(7 * a - t * 2.17) +
            0.07 * cos(12 * a + phase) +
            0.085 * rng());
        const w = (i === rows ? 0 : q) * r;
        const weather = noise(
          cos(a) * 1.57 + x * 0.088,
          sin(a) * 1.57 + z * 0.098,
        );
        const top =
          h *
          (1 +
            0.082 * sin(4 * a + phase) +
            0.153 * cos(a * 2 - phase) +
            0.105 * weather);
        const y = t * (i === rows ? h * 1.13 : top + 1) - 1;
        const u = x + w * sin(a) + r * sin(phase) * t * 0.32,
          v = z + w * 0.82 * cos(a);
        const green = smooth(
          t + 0.13 * cos(a * 4),
          steep ? 0.73 : 0.19,
          steep ? 0.96 : 0.63,
        );
        const c = color
          .clone()
          .lerp(new T.Color(style.forest), green * (0.86 + 0.14 * weather));
        const index = granite.vertex(
          V(u, y, v),
          c,
          (0.61 + 0.34 * rng() + 0.21 * sin(12 * a)) *
            (0.49 + 0.56 * smooth(y, 0.03, 2)),
        );
        if (i) {
          const k = j === steps - 1 ? index - steps + 1 : index + 1;
          granite.idx.push(
            index - steps,
            k - steps,
            index,
            k - steps,
            k,
            index,
          );
        }
        if (!remote && i === rows - 1) crown.push([u, y, v]);
        if (y > 4 && j % 2 === 0 && detail() < (remote ? 0.17 : 0.36)) {
          const size = r * (remote ? 0.095 : 0.117) * (0.74 + detail());
          if (green > 0.68 || detail() < 0.35)
            canopy(u, y, v, size, false, detail);
          else if (!remote) buttresses.push([u, y, v, size]);
        }
      }
    }
    for (const p of crown) canopy(...p, r * (0.14 + 0.12 * rng()));
    for (const [u, y, v, size] of buttresses)
      lump(
        granite,
        boulder,
        u,
        y,
        v,
        size,
        size * 2.2,
        size,
        0xa3998b,
        0.28,
        detail,
      );
    solids.push((a, b, m) => hypot(a - x, (b - z) / 0.82) < r * 1.23 + m * 1.2);
  }
  if (karst)
    for (let i = 0; i < 5; i++)
      cliff(
        side * (56 + i * 12),
        -41 - 18 * rng(),
        13 + rng() * 9,
        31 + 32 * rng(),
        true,
      );
  for (const s of sides)
    for (let i = 0; i < 13; i++) {
      const x = s * (42 + 56 * rng()),
        z = -31 - rng() * 17,
        r = 1 + 6 * rng();
      lump(
        granite,
        boulder,
        x,
        -0.46,
        z,
        r * 1.29,
        r * (0.67 + 0.57 * rng()),
        r,
        style.rock,
        0.24,
      );
      solids.push(
        (a, b, m) => hypot(a - x, (b - z) * 1.22) < r * 1.32 + m * 1.22,
      );
    }
  // Distant islands stay clear of east/west approach routes.
  for (const s of sides) {
    const x = s * (211 + 48 * rng()),
      z = site.radius + 38 + 152 + rng() * 43;
    for (let j = 0; j < 6; j++)
      cliff(
        x + s * (j * 18 - 45),
        z + 16 * rng(),
        19 + 31 * rng(),
        16 + 46 * rng(),
        karst,
        true,
      );
  }
  island.commit({ smoothNormals: true, map: sand });
  // Use a separate stream for detail so the collision geometry never shifts.
  const chip = new T.IcosahedronGeometry(1, 0).attributes.position;
  const stone = (...args) => lump(granite, chip, ...args, 0.27, detail);
  const shrub = (...args) => canopy(...args, false, detail);
  for (let i = 0; i < 545; i++) {
    const x = (detail() - 0.5) * 1.9 * width,
      z = z0 + depth * (detail() - 0.36) * 1.49;
    const d = inland(x, z);
    if (d < 7 || (d < 19 && abs(x) < 33)) continue;
    const y = height(x, z, d);
    const r = d < 13 ? 0.6 + 1.28 * detail() : 1.52 + detail() * 3.04;
    shrub(x, y + r * 0.38, z, r);
    if (d < 13) shadow(x, z, r * 1.4, r * 1.2, 0.65);
    if (y > 12 && detail() < (style.kind === "granite" ? 0.25 : 0.136)) {
      const s = r * (1.2 + 1.3 * detail());
      lump(
        granite,
        boulder,
        x,
        y - s * 0.26,
        z,
        s,
        s * 1.51,
        s * 0.85,
        style.rock,
        0.22,
        detail,
      );
      shrub(x, y + 1.26 * s, z, s * 0.56);
    }
  }
  for (let i = 0; i < 361; i++) {
    const x = (detail() - 0.5) * width * 1.74;
    if (abs(x) < 27) continue;
    let z = z0;
    for (let j = 0; j < 24; j++) z += inland(x, z) * 0.8;
    z -= detail() * 11;
    const r = 0.11 + detail() ** 3 * (abs(x) > 50 ? 1.73 : 0.54);
    stone(x, height(x, z) - r * 0.19, z, r * 1.28, r * 0.71, r, style.rock);
    shadow(x, z, r * 1.56, r * 1.21, 0.65);
  }
  // Group shoreline rubble and low fan-shaped grass in the shelter of
  // each other. Stay inland and outside the working dock and beach huts.
  const fringe = batch(group, "Shore grasses", "palm");
  for (let i = 0; i < 98; i++) {
    const x = (detail() - 0.5) * 1.78 * width,
      z = z0 + (detail() * 0.55 + 0.49) * depth;
    if (abs(x) < 33) continue;
    const d = inland(x, z);
    if (d < 2 || d > style.strand + 6) continue;
    const patch = noise(x * 0.095, z * 0.077);
    for (let j = 0; j < 12; j++) {
      const a = x + detail() * 5 - 2.5,
        b = z + detail() * 2.6 - 1.3,
        depth = inland(a, b);
      if (depth < 0.7) continue;
      const y = height(a, b, depth);
      if (patch > 0.11 || depth < style.strand * 0.68) {
        const r = 0.06 + detail() ** 3 * 0.41;
        stone(a, y - 0.21 * r, b, r * 1.2, r * 0.71, r, style.rock);
        shadow(a, b, r * 1.28, r, 0.53);
      } else {
        const size = 0.26 + 0.59 * detail();
        const c = new T.Color(style.foliage).lerp(
          new T.Color(style.forest),
          detail(),
        );
        for (let leaf = 0; leaf < 8; leaf++) {
          const angle = 2.4 * leaf + patch;
          const along = V(cos(angle), 0, sin(angle)),
            across = V(-along.z, 0, along.x);
          const p = V(a, y - 0.09, b),
            m = p
              .clone()
              .addScaledVector(up, size * 0.87)
              .addScaledVector(along, size * 0.41);
          const tip = p
            .clone()
            .addScaledVector(along, size * 0.95)
            .addScaledVector(up, size * (0.49 + 0.42 * detail()));
          fringe.quad(
            p,
            m.clone().addScaledVector(across, 0.095),
            tip,
            m.clone().addScaledVector(across, -0.095),
            c,
            0.56,
          );
        }
        shadow(a, b, size * 0.84, size * 0.71, 0.43);
      }
    }
  }
  if (fringe.idx.length) fringe.commit();
  reefCapes(site, floor, granite, stone, shrub, style, noise, detail);
  if (shoal) losinLight(group, site, floor);
  else forest.commit({ map: crownMap() });
  granite.commit({ smoothNormals: true });
  return { palms, height, shadow };
}

function buildVillage(group, site, land, rng) {
  const hut = batch(group, "Beach village");
  const bark = batch(group, "Coconut trees", "wood");
  const canopy = batch(group, "Palm crowns", "palm");
  const palm = (x, y, z) => {
    land.shadow(x, z, 0.91, 1.22, 0.56);
    const h = 5.2 + rng() * 6.4,
      lean = (rng() - 0.5) * 4.51,
      lateral = 0.38 + 1.85 * rng();
    let p = V(x, y - 0.4, z);
    for (let i = 1; i <= 6; i++) {
      const t = i / 6,
        u = V(x + lean * sin(t * 1.29), y + h * t, z + lateral * t * t);
      bark.rod(0x816548, 0.216 - 0.104 * t, p, u, 0.195 - 0.091 * t, 6);
      p = u;
    }
    const a = rng() * 6.28;
    land.shadow(p.x, p.z, 3.16, 2.73, 0.25);
    for (let i = 0; i < 13; i++) {
      const theta = a + i * 2.4,
        axis = V(cos(theta), 0, sin(theta)),
        across = V(-sin(theta), 0, cos(theta));
      const len = 2.64 + 1.88 * rng();
      const lift = 1.63 - (3.8 * i) / 13;
      const color = [0x669328, 0x7d9e2a, 0x396c22, 0x4c7724][i % 4];
      function rib(t) {
        return p
          .clone()
          .addScaledVector(axis, t * len)
          .addScaledVector(up, 4.7 * t * (1 - t) + lift * t);
      }
      for (let j = 0; j < 9; j++) {
        const t = j / 9,
          m = (j + 0.84) / 9;
        const w = 0.51 * Math.sin(PI * (m * 0.85 + 0.086));
        for (const s of sides) {
          const f = rib(t)
            .addScaledVector(across, w * s)
            .addScaledVector(axis, 0.21);
          f.y -= w * 0.86;
          const g = rib(m)
            .addScaledVector(across, w * s * (0.68 + 0.3 * rng()))
            .addScaledVector(axis, 0.23);
          g.y -= w * 0.96;
          canopy.quad(rib(t), rib((j + 1) / 9), g, f, color, 1.22);
        }
      }
    }
  };
  for (const p of land.palms) palm(...p);
  for (const x of [-20, -9, 1.9, 14, 26]) {
    const z = -31.8 - 1.6 * rng();
    palm(x, land.height(x, z), z);
  }
  const roofColors = [0x9c3521, 0xa05222, 0x007773, 0x967039];
  const quiet = [
    0, 1, 2, 3, 4, 5, 7, 23, 24, 25, 26, 27, 28, 32, 37, 38, 39,
  ].includes(site.index);
  const frame = 0x723b1d;
  function sala(x, z, open) {
    const base = land.height(x, z) + 0.6;
    land.shadow(x, z, 5.44, 4.83, 0.79);
    const roof = roofColors[(site.index + Math.floor(abs(x * 0.21))) % 4];
    hut.box(teak, x, base, z, 6.4, 0.31, 4.96);
    for (const s of sides)
      for (const t of sides) {
        hut.box(
          frame,
          x + s * 2.87,
          base + 0.64,
          z + t * 2.22,
          0.245,
          4.4,
          0.245,
        );
        hut.box(
          ash,
          x + s * 2.874,
          base + 2.49,
          z + t * 2.23,
          0.33,
          0.136,
          0.33,
        );
      }
    for (const t of sides) {
      const tip = V(x, base + 5.09, z + t * 2.39);
      hut.quad(
        V(x - 3.2, base + 2.53, z + t * 2.39),
        V(x + 3.2, base + 2.53, z + t * 2.39),
        tip,
        tip,
        teak,
      );
      for (let i = -6; i <= 6; i++) {
        const h = 2.38 - Math.abs(i) * 0.32;
        hut.box(
          frame,
          x + i * 0.42,
          base + 2.48 + h * 0.5,
          z + t * 2.42,
          0.068,
          h,
          0.085,
        );
      }
    }
    if (!open) {
      hut.box(0xb07a4a, x, base + 1.34, z, 5.57, 2.68, 3.95);
      hut.box(dark, x, base + 1.08, z + 2.01, 1.16, 2.18, 0.13);
      for (const s of sides) {
        hut.box(0x273d3f, x + s * 1.84, base + 1.5, z + 2, 1.36, 1.23, 0.13);
        hut.box(cream, x + s * 1.84, base + 1.5, z + 2.1, 0.064, 1.23, 0.072);
        for (const t of sides) {
          hut.box(
            ash,
            x + s * 1.84,
            base + 1.5 + t * 0.61,
            z + 2.1,
            1.52,
            0.061,
            0.124,
          );
          hut.box(
            frame,
            x + s * 1.84 + t * 0.73,
            base + 1.5,
            z + 2.1,
            0.17,
            1.23,
            0.124,
          );
        }
      }
    } else {
      for (const s of sides) {
        hut.box(ash, x + s * 2.17, base + 0.77, z + 2.3, 1.5, 0.095, 0.15);
        for (let i = 0; i < 4; i++)
          hut.box(
            teak,
            x + s * (1.46 + i * 0.38),
            base + 0.44,
            z + 2.3,
            0.089,
            0.69,
            0.091,
          );
        hut.rod(
          dark,
          0.022,
          V(x + s * 2.08, base + 2.48, z + 2.54),
          V(x + s * 2.08, base + 2.12, z + 2.54),
        );
        hut.rod(
          0xf3551d,
          0.19,
          V(x + s * 2.08, base + 1.81, z + 2.54),
          V(x + s * 2.08, base + 2.2, z + 2.54),
          0.19,
          12,
        );
        hut.rod(
          0xfac444,
          0.026,
          V(x + s * 2.08, base + 1.62, z + 2.54),
          V(x + s * 2.08, base + 1.81, z + 2.54),
        );
      }
    }
    for (const s of sides) {
      hut.box(
        roof,
        x + s * 1.75,
        base + 3.82,
        z,
        4.35,
        0.21,
        6.11,
        0,
        0,
        -s * 0.64,
      );
      hut.box(frame, x + s * 3.49, base + 2.57, z, 0.19, 0.27, 6.21);
      for (const t of sides) {
        hut.rod(
          0xd59338,
          0.091,
          V(x, base + 5.22, z + t * 3.1),
          V(x + s * 3.61, base + 2.49, z + t * 3.1),
        );
        hut.rod(
          0xe0a944,
          0.148,
          V(x, base + 5.15, z + t * 2.97),
          V(x, base + 5.87, z + t * 3.35),
          0.039,
        );
      }
      for (let j = 0; j < 23; j++) {
        hut.rod(
          roof,
          0.063,
          V(x, base + 5.27, z - 3 + j * 0.27),
          V(x + s * 3.54, base + 2.67, z - 3 + j * 0.27),
          0.077,
          4,
        );
      }
    }
    hut.box(frame, x, base + 5.16, z, 0.29, 0.28, 6.35);
    hut.box(frame, x, base + 2.44, z + 2.19, 6.17, 0.32, 0.31);
    for (let i = 0; i < 5; i++)
      hut.box(teak, x, base - 0.22 * i, z + 2.64 + 0.33 * i, 2.3, 0.27, 0.35);
  }
  sala(-5, -35, true);
  for (const s of sides) {
    const buildings = quiet ? +(s === 1) : 2 + Math.floor(2 * rng());
    for (let i = 0; i < buildings; i++)
      sala(s * (12 + 10.3 * i + rng() * 2), -37 - rng() * 4, false);
    if (quiet)
      for (let j = 0; j < 5; j++) {
        const x = s * (16 + 4 * j + rng() * 3),
          z = -33 - rng() * 6;
        palm(x, land.height(x, z), z);
      }
  }
  for (let i = 0; i < 8; i++) {
    if (quiet ? i !== 0 && i !== 1 : rng() < 0.16) continue;
    const x = i < 4 ? -14 - i * 6.7 : 8 + (i - 4) * 6.63,
      z = -29 - rng() * 2.9,
      y = land.height(x, z);
    land.shadow(x, z, 2.05, 2.09, 0.54);
    hut.rod(teak, 0.043, V(x, y - 0.21, z), V(x, y + 2.6, z));
    for (let j = 0; j < 12; j++) {
      const edge = (a) => V(x + 1.81 * cos(a), y + 2.03, z + 1.81 * sin(a));
      const tip = V(x, y + 2.69, z);
      hut.quad(
        tip,
        edge((j * PI) / 6),
        edge(((j + 1) * PI) / 6),
        tip,
        j % 2 === 0 ? cream : [blue, red, 0xe78614][i % 3],
      );
    }
    for (const s of sides) {
      hut.box(cream, x + s * 0.88, y + 0.11, z + 0.64, 0.69, 0.21, 1.87, 0.14);
      hut.box(ash, x + s * 0.88, y + 0.53, z - 0.47, 0.69, 0.18, 0.86, 0.79);
    }
  }
  bark.commit();
  canopy.commit();
  hut.commit();
}

export function createCoast(scene, site, floor, surfaces) {
  const rng = generator(17017 + site.index * 311);
  const group = new T.Group(),
    solids = [];
  const [x, z] = site.dock;
  scene.userData.coast = group;
  group.name = "Harbor and islands";
  group.userData.wind = { value: 0 };
  group.userData.night = { value: 0 };
  group.position.set(x, 0, z);
  scene.add(group);
  function block(x0, x1, z0, z1) {
    solids.push(
      (u, v, m) => u >= x0 - m && u <= x1 + m && v >= z0 - m && v <= z1 + m,
    );
  }
  block(-6.86, -3.28, -27, 12);
  block(-9.23, -7.23, -4.05, 8.4);
  const floating = pier(group, rng);
  const baja = site.region === "Baja California Sur";
  const taxi = harborBoat(group, baja);
  if (baja) bajaLanding(group, site, solids, surfaces);
  else {
    const land = landscape(group, site, rng, solids, floor, surfaces);
    if (site.index !== 38 && site.index !== 39)
      buildVillage(group, site, land, rng);
  }
  site.coastBlocked = (east, south, margin = 0) => {
    const u = east - x,
      v = south - z;
    for (const hit of solids) if (hit(u, v, margin)) return true;
    return false;
  };
  return (time, camera) => {
    group.userData.wind.value = time;
    group.visible = camera.position.y > 0;
    if (!group.visible) return;
    floating.position.y = 0.039 * sin(time * 1.45);
    taxi.position.y = 0.056 * sin(time * 1.3 + 0.76);
    taxi.rotation.x = 0.016 * cos(time * 0.79);
    taxi.rotation.z = 0.055 * sin(time * 1.46);
  };
}
