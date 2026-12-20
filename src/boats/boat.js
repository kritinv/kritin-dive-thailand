import { ladderOffset, railSpread } from "./deck.js";
import { wheelhouse, propWash } from "./helm.js";
import { weatherEquipment } from "../environment/materials.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { generator } from "../environment/terrain.js";

const V = (x, y, z) => new T.Vector3(x, y, z);
const { PI, cos, sin } = Math;
const white = 0xf8f5e7,
  navy = 0x0c2945,
  sea = 0x027aa5,
  teal = 0x04b5bd,
  sky = 0x309aaa;
const orange = 0xff5a21,
  gold = 0xffb021,
  wood = 0xb97e46,
  metal = 0xb3c3c7,
  black = 0x121b26;
const sides = [-1, 1];

// Shade in the moving vessel's frame. Side light reaches the aisle
// through the open rails, and falls off underneath the cylinder racks.
function finishDeck(material, workLights) {
  const finish = material.onBeforeCompile;
  const steelRGB = new T.Color(metal)
    .toArray()
    .map((c) => c.toFixed(4))
    .join(",");
  material.customProgramCacheKey = () => "teak-and-enamel";
  material.onBeforeCompile = (shader, renderer) => {
    finish(shader, renderer);
    // Diffusers share the equipment draw and shadow pass. Only the
    // lenses emit. The water shader supplies the wider pools of light.
    shader.uniforms.workLights = workLights;
    shader.vertexShader =
      "uniform float workLights; attribute float lampPower; varying float litLens;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlitLens = lampPower * workLights;",
      );
    shader.fragmentShader =
      "varying float litLens;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\ntotalEmissiveRadiance += litLens * vColor.rgb;",
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
      {
        vec3 deckP=equipmentPoint;
        float edge=abs(deckP.x);
        float aisle=smoothstep(-.55,.05,deckP.z)*(1.-smoothstep(6.87,7.74,deckP.z));
        float planks=1.-smoothstep(.012,.054,abs(deckP.y-1.363+.021*(deckP.z-1.84)));
        float timber=smoothstep(.041,.145,diffuseColor.r-diffuseColor.b);
        float shade=smoothstep(1.16,1.9,edge);
        float hatch=length(max(abs(deckP.xz-vec2(0.,3.63))-vec2(.83,.73),vec2(0.)));
        float contact=1.-smoothstep(.01,.16,hatch);
        float ambient=1.-aisle*planks*(.41*shade+.23*contact);
        // The rail reflects a broad sky band above the horizon, warm timber
        // inboard and blue water outboard. Blur the band at a distance.
        float footprint=length(fwidth(deckP));
        if(distance(diffuseColor.rgb,vec3(${steelRGB}))<.008){
          vec3 ray=reflect(-normalize(vViewPosition),normal);
          float elevation=inverseTransformDirection(ray,viewMatrix).y;
          float water=smoothstep(1.96,2.52,edge);
          vec3 below=mix(vec3(.29,.218,.16),vec3(.068,.24,.307),water);
          vec3 above=mix(vec3(.79,.91,.98),vec3(.28,.54,.76),max(0.,elevation));
          float blur=.11+min(.64,footprint*3.);
          vec3 sheen=mix(below,above,smoothstep(-blur,blur,elevation));
          diffuseColor.rgb=mix(diffuseColor.rgb,sheen,.7);
        }
        // The cross-laid tread at the stern is often wet near the ladder.
        float platform=smoothstep(7.48,7.59,deckP.z)*(1.-smoothstep(1.2,1.24,deckP.y));
        if(platform>.01){
          float lane=abs(edge-${ladderOffset});
          vec2 stem=vec2(lane-${railSpread},deckP.z-8.36);
          float apron=length(stem);
          float wet=platform*smoothstep(7.96,8.87,deckP.z)
                    *(1.-smoothstep(.39,.96,lane+.29*stipple(deckP*8.)));
          ambient*=1.-.43*platform*(1.-smoothstep(.08,.24,apron));
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.59,.67,.74),wet);
          float glancing=1.-abs(dot(normal,normalize(vViewPosition)));
          diffuseColor.rgb+=vec3(.049,.097,.128)*wet*glancing*glancing;
        }
        // Salt spray wears pale streaks into long lengths of varnished teak.
        if(timber>.01){
          float fine=1.-smoothstep(.002,.022,footprint);
          vec3 board=mix(deckP,deckP.zyx,platform);
          float warp=.024*sin(board.z*2.3+4.*sin(board.x*5.9));
          float wood=sin(367.*board.x+7.*sin(board.x*18.+warp*13.)+5.*sin(board.z*1.95));
          float rub=stipple(board*vec3(57.,5.,2.6));
          float wash=stipple(board*vec3(6.,3.,.92));
          diffuseColor.rgb*=1.+timber*(.15*wash+.24*rub+.088*wood*fine);
          diffuseColor.rgb+=vec3(.041,.032,.022)*timber*smoothstep(.1,.45,wash+rub);
        }
        // Soft occlusion around the engine controls and wheelhouse sill.
        float bench=1.-smoothstep(.0,.08,abs(deckP.y-2.295));
        float panel=length(max(abs(deckP.xz-vec2(0.,-4.09))-vec2(.51,.101),vec2(0.)));
        ambient*=1.-.52*bench*(1.-smoothstep(.02,.18,panel));
        float glow=1.-smoothstep(.01,.62,abs(edge-1.614));
        diffuseColor.rgb*=ambient*(1.+.18*glow*aisle);
      }`,
    );
  };
}

// All fixed equipment shares one set of buffers. The hull and decks move
// together, while the flag and the little ripples have separate animation.
function fittings(boat) {
  const vertices = [],
    normals = [],
    indices = [],
    colors = [],
    lenses = [];
  function add(g, color, power = 0) {
    const offset = vertices.length / 3;
    const { position, normal } = g.attributes;
    if (power) lenses.push([power, offset, offset + position.count]);
    const paint = new T.Color(color);
    const glass = color === 0x19495e || color === 0x18485a;
    const skyGlint = new T.Color(0x71a9bb);
    for (let i = 0; i < position.count; i++) {
      vertices.push(position.getX(i), position.getY(i), position.getZ(i));
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      if (glass) {
        const h = position.getY(i) - (color === 0x19495e ? 5.43 : 2.82);
        paint.set(color).lerp(skyGlint, Math.max(0, h * 1.74));
      }
      colors.push(paint.r, paint.g, paint.b);
    }
    if (g.index) for (const i of g.index.array) indices.push(offset + i);
    else for (let i = 0; i < position.count; i++) indices.push(offset + i);
  }
  function box(c, x, y, z, w, h, d, pitch = 0, yaw = 0) {
    add(
      new T.BoxGeometry(w, h, d).rotateX(pitch).rotateY(yaw).translate(x, y, z),
      c,
    );
  }
  function oval(c, x, y, z, w, h, d, yaw = 0) {
    add(
      new T.SphereGeometry(1, 10, 7)
        .scale(w, h, d)
        .rotateY(yaw)
        .translate(x, y, z),
      c,
    );
  }
  function line(c, r, points, n = points.length * 3) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    add(new T.TubeGeometry(curve, n, r, 6), c);
  }
  function rod(c, r, from, to, tip = r, n = 8) {
    const a = V(...from),
      b = V(...to),
      delta = b.clone().sub(a),
      center = a.lerp(b, 0.5);
    const geometry = new T.CylinderGeometry(tip, r, delta.length(), n);
    geometry.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), delta.normalize()),
    );
    add(geometry.translate(center.x, center.y, center.z), c);
  }
  function ring(c, x, y, z, r, t, yaw = 0) {
    add(new T.TorusGeometry(r, t, 7, 22).rotateY(yaw).translate(x, y, z), c);
  }
  function rail(a, b) {
    const A = V(...a),
      B = V(...b),
      n = Math.ceil(A.distanceTo(B) / 1.24);
    for (let i = 0; i <= n; i++) {
      const p = A.clone().lerp(B, i / n);
      rod(metal, 0.026, p.toArray(), [p.x, p.y + 0.82, p.z]);
    }
    for (const h of [0.38, 0.81])
      rod(
        h > 0.5 ? white : metal,
        0.03,
        [A.x, A.y + h, A.z],
        [B.x, B.y + h, B.z],
      );
  }
  function commit(workLights) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    const mesh = new T.Mesh(
      g,
      new T.MeshPhongMaterial({
        vertexColors: true,
        fog: false,
        side: T.DoubleSide,
        shininess: 22,
        specular: 0x383838,
      }),
    );
    weatherEquipment(mesh.material, "boat");
    if (workLights) {
      const power = new Uint8Array(vertices.length / 3);
      for (const [level, start, end] of lenses) power.fill(level, start, end);
      g.setAttribute("lampPower", new T.BufferAttribute(power, 1));
      finishDeck(mesh.material, workLights);
    }
    mesh.castShadow = mesh.receiveShadow = true;
    boat.add(mesh);
  }
  return { add, box, oval, rod, ring, rail, line, commit };
}

// The waterline is fixed to the same row on the port and starboard UVs.
// Paint this once at load time, including the planking and salt deposits.
function hullPaint() {
  if (typeof document === "undefined") return null;
  const random = generator(3829);
  const sheet = document.createElement("canvas");
  const w = (sheet.width = 2048),
    h = (sheet.height = 512);
  const ctx = sheet.getContext("2d");
  const strip = (top, bottom, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, top, w, bottom - top);
  };
  strip(0, h, "#8e392a"); // copper antifouling
  strip(0, 152, "#0b3049");
  strip(5, 83, "#f1f1e5");
  strip(83, 93, "#00a4ac");
  strip(94, 131, "#106792");
  strip(131, 136, "#eee4ca");
  strip(139, 145, "#0b273e");
  // Slender blue and ochre sweeps below the bow.
  for (const side of sides) {
    ctx.save();
    ctx.translate(side > 0 ? 0 : w, 0);
    ctx.scale(side, 1);
    for (const [off, color] of [
      [0, "#183c5d"],
      [4, "#caaa61"],
    ]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 55 + off);
      ctx.bezierCurveTo(173, 74 + off, 318, 79 + off, 568, 83);
      ctx.lineTo(0, 83);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.fillStyle = "#163550";
  ctx.font = "italic 900 46px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("KRITIN’S FIN & TONIC", 1685, 56, 588);
  ctx.font = "bold 24px Arial, sans-serif";
  ctx.fillText("THAILAND", 282, 45);
  // A tide stain with an irregular edge and a few trails of brown oxide.
  let stain = 0;
  for (let x = 0; x < w; x++) {
    stain = stain * 0.94 + (random() - 0.5) * 2.3;
    const y = 166 + stain + 2 * sin(x * 0.068);
    const dark = ctx.createLinearGradient(0, y - 16, 0, y + 74);
    dark.addColorStop(0, "rgba(67,79,43,0)");
    dark.addColorStop(0.17, "rgba(33,46,26,.6)");
    dark.addColorStop(1, "rgba(41,52,25,0)");
    ctx.fillStyle = dark;
    ctx.fillRect(x, y - 16, 1, 92);
  }
  for (let i = 0; i < 120; i++) {
    const x = random() * w;
    const h = 9 + 106 * random() ** 3;
    const streak = ctx.createLinearGradient(0, 0, 0, h);
    streak.addColorStop(0, "rgba(133,72,35,.44)");
    streak.addColorStop(1, "rgba(131,82,42,0)");
    ctx.fillStyle = streak;
    ctx.fillRect(x, 4, 1 + 4 * random(), h);
  }
  for (let y = 13; y < h; y += 21) {
    strip(y, y + 1, "rgba(0,0,0,.17)");
    strip(y + 1, y + 2, "rgba(255,233,196,.08)");
    ctx.fillStyle = "rgba(19,15,9,.31)";
    for (let x = 29; x < w; x += 67) ctx.fillRect(x, y + 4, 1.6, 1.6);
  }
  for (let i = 0; i < 6700; i++) {
    const x = random() * w,
      y = i < 2400 ? 149 + 55 * random() ** 2 : h * random();
    ctx.fillStyle =
      random() > 0.5 ? "rgba(23,19,9,.22)" : "rgba(239,218,176,.28)";
    ctx.fillRect(x, y, 0.6 + random() ** 7 * 22, 0.6 + random() * 1.7);
  }
  const grain = ctx.getImageData(0, 0, w, h);
  const data = grain.data;
  const knots = Float32Array.from({ length: 128 * 32 }, random);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (x + y * w) * 4;
      const k = (x >> 4) + (y >> 4) * 128;
      const u = (x % 16) / 16,
        v = (y % 16) / 16;
      const noise =
        (1 - v) * T.MathUtils.lerp(knots[k], knots[(k + 1) % 4096], u) +
        v *
          T.MathUtils.lerp(knots[(k + 128) % 4096], knots[(k + 129) % 4096], u);
      const grit = (random() - 0.5) * 12 + (noise - 0.5) * (y > 145 ? 38 : 10);
      for (let c = 0; c < 3; c++) data[i + c] += grit;
    }
  }
  ctx.putImageData(grain, 0, 0);
  const paint = new T.CanvasTexture(sheet);
  paint.colorSpace = T.SRGBColorSpace;
  paint.anisotropy = 4;
  return paint;
}

// Loft the vessel from offsets along the keel. Each frame is a section
// through the full beam. The bilge rises aft to leave room for twin screws.
function hull(boat, { add, rod, line, box, oval, ring }) {
  const curve = new T.CatmullRomCurve3(
    [
      [0.026, 2.25, -9],
      [0.83, 1.93, -8.14],
      [1.85, 1.62, -6.6],
      [2.65, 1.45, -4.5],
      [3.08, 1.39, -2],
      [3.19, 1.26, 3.5],
      [2.98, 1.2, 7.6],
      [2.48, 1.13, 8.42],
      [2.17, 1.04, 8.82],
    ].map((p) => V(...p)),
  );
  const positions = [],
    uv = [],
    indices = [];
  const rows = [];
  const n = 56;
  // Half-breadth, height relative to freeboard or draft, girth UV.
  const profile = [
    [0, -1, 0],
    [0.11, -0.975, 0.05],
    [0.28, -0.91, 0.13],
    [0.5, -0.79, 0.23],
    [0.68, -0.645, 0.32],
    [0.785, -0.51, 0.4],
    [0.855, -0.34, 0.5],
    [0.901, -0.17, 0.59],
    [0.924, 0, 0.68],
    [0.952, 0.27, 0.7664],
    [0.978, 0.56, 0.8592],
    [0.995, 0.85, 0.952],
    [1, 1, 1],
  ];
  const span = profile.length - 1;
  const pos = (row, i) => rows[row][i + span];
  const vertex = (p, u, v) => {
    positions.push(...p);
    uv.push(u, v);
  };
  const quad = (a, b, c, d) => indices.push(a, b, c, a, c, d);
  for (let i = 0; i <= n; i++) {
    const { x: beam, y: sheer, z } = curve.getPoint(i / n);
    const fore = T.MathUtils.smoothstep(-z, 4, 9);
    const aft = T.MathUtils.smoothstep(z, 3, 8.82);
    const draft = 1.13 - 0.61 * aft - 0.21 * fore;
    const row = [];
    for (let j = -span; j <= span; j++) {
      const [w, f, v] = profile[Math.abs(j)];
      const rise = fore * (f < 0 ? 0.83 - f * 0.86 : (1 - f) * 0.83);
      const x = Math.sign(j) * beam * w * (1 - fore * (1 - f) * 0.19);
      const p = [
        x,
        f * (f < 0 ? draft : sheer),
        z + rise - aft * Math.max(0, -f) * 0.15,
      ];
      row.push(p);
      const u = (z + 9) / 17.82;
      vertex(p, j > 0 ? 1 - u : u, v);
      const k = positions.length / 3 - 1;
      if (i && j > -span) quad(k - 2 * span - 3, k - 2 * span - 2, k, k - 1);
      if (j === 0) vertex(p, 1 - u, v);
    }
    rows.push(row);
  }
  // Separate end faces preserve the hard edge at the transom.
  for (const i of [0, n]) {
    for (let j = 0; j <= span; j++) {
      for (const s of sides) {
        const p = pos(i, j * s);
        vertex(p, 0.5 + p[0] / 17.82, profile[j][2]);
      }
      const k = positions.length / 3 - 1;
      if (j > 0 && i === 0) quad(k - 3, k - 1, k, k - 2);
      if (j > 0 && i === n) quad(k - 3, k - 2, k, k - 1);
    }
  }
  const surface = new T.BufferGeometry();
  surface.setIndex(indices);
  surface.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  surface.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  surface.computeVertexNormals();
  const paint = hullPaint();
  const shell = new T.Mesh(
    surface,
    new T.MeshPhongMaterial({
      map: paint,
      color: paint ? 0xffffff : navy,
      fog: false,
      side: T.DoubleSide,
      shininess: 41,
      specular: 0x2e383c,
    }),
  );
  weatherEquipment(shell.material, "boat");
  shell.name = "Painted hull";
  shell.castShadow = shell.receiveShadow = true;
  boat.add(shell);
  const deck = new T.BufferGeometry();
  deck.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      rows.flatMap((row) => [...row[0], ...row.at(-1)]),
      3,
    ),
  );
  const deckFaces = [];
  for (let j = 0; j < n * 2; j += 2)
    deckFaces.push(j, j + 2, j + 1, j + 1, j + 2, j + 3);
  deck.setIndex(deckFaces);
  deck.computeVertexNormals();
  add(deck, 0x996841);
  line(
    0x612d24,
    0.091,
    rows.map((row) => row[span]),
    n,
  );
  for (const s of sides) {
    const gunwale = rows.map((row) => row[span + s * span]);
    line(navy, 0.065, gunwale, n);
    line(
      0x283139,
      0.037,
      rows.map((row) => row[span + s * (span - 2)]),
      n,
    );
    line(
      0x743022,
      0.043,
      rows.map((row) => row[span + s * 5]),
      n,
    );
    // Terminate the side rails at the boarding gate instead of continuing
    // through the port gangway. A separate rail returns around starboard.
    const railRun = gunwale.filter(([, , z]) => z <= 7.6);
    for (const h of [0.39, 0.82]) {
      line(
        h > 0.5 ? white : metal,
        0.026,
        railRun.map(([x, y, z]) => [x, y + h, z]),
        n,
      );
    }
    for (const [x, y, z] of railRun.filter((_, i) => i % 3 === 0)) {
      rod(metal, 0.023, [x, y, z], [x, y + 0.82, z]);
      rod(navy, 0.043, [x, y, z], [x, y + 0.081, z]);
    }
    for (const z of [-3, -0.2, 2.56, 5.7]) {
      const [x, h] = gunwale.reduce((a, b) =>
        Math.abs(a[2] - z) < Math.abs(b[2] - z) ? a : b,
      );
      const fx = x + s * 0.118;
      line(0xd9caa5, 0.014, [
        [x, h + 0.74, z - 0.04],
        [x, h + 0.853, z],
        [fx, h + 0.74, z],
        [fx, h - 0.12, z],
      ]);
      oval(0xe4e2d2, fx, h - 0.43, z, 0.137, 0.368, 0.137);
      for (const offset of [-0.3, 0.3])
        oval(navy, fx, h - 0.43 + offset, z, 0.102, 0.113, 0.102);
      ring(black, fx, h - 0.043, z, 0.044, 0.016, PI / 2);
    }
    // Follow actual hull sections for the rubbing strake and paired bilge
    // runners. Stop the runners clear of the shaft support aft.
    for (const [row, start, end, r, paint] of [
      [span - 1, 3, n, 0.03, 0x3d4954],
      [7, 14, 42, 0.029, 0x682d24],
      [4, 15, 36, 0.056, 0x73362c],
    ]) {
      const points = rows
        .slice(start, end + 1)
        .map((frame) => frame[span + s * row]);
      line(paint, r, points, points.length - 1);
      if (row === span - 1) {
        line(
          metal,
          0.009,
          points.map(([x, y, z]) => [x + 0.028 * s, y + 0.008, z]),
          points.length - 1,
        );
      }
    }
    // Oval scuppers and a flanged surround. Rotate them as the hull narrows.
    for (const i of [14, 17, 21, 25, 29, 33, 37, 41, 45, 49]) {
      const j = s * (span - 1);
      const [x, y, z] = pos(i, j);
      const [u, , v] = pos(i - 1, j),
        [a, , b] = pos(i + 1, j);
      const yaw = Math.atan2(a - u, b - v);
      const cx = x - 0.017 * s * cos(yaw),
        cz = z + 0.017 * s * sin(yaw);
      oval(0x787976, cx, y - 0.073, cz, 0.031, 0.056, 0.126, yaw);
      oval(
        0x151c22,
        cx + s * 0.014 * cos(yaw),
        y - 0.073,
        cz - s * 0.014 * sin(yaw),
        0.028,
        0.039,
        0.101,
        yaw,
      );
    }
  }
  // Floral garlands on the prow.
  rod(wood, 0.067, [0, 2.15, -8.88], [0, 3.29, -9]);
  for (const s of sides) {
    const stem = [12, 11, 10, 9, 8, 7, 6, 5, 4].map((j) => pos(0, j * s));
    line(0x653925, 0.038, stem, 16);
    rod(0xae8848, 0.017, [s * 0.42, 2.777, -8.63], [s * 0.419, 2.943, -8.613]);
    // The forward cleats sit on pads that follow the sloping foredeck.
    box(navy, s * 0.746, 1.806, -7.59, 0.27, 0.041, 0.464, 0.216);
    for (const k of sides)
      rod(
        metal,
        0.037,
        [s * 0.746, 1.776, -7.59 + k * 0.089],
        [s * 0.746, 1.94, -7.59 + k * 0.089],
      );
    rod(metal, 0.029, [s * 0.746, 1.94, -7.804], [s * 0.746, 1.94, -7.376]);
  }
  for (let i = 0; i < 26; i++) {
    const a = (i * PI) / 25;
    oval(
      i % 6 === 0 ? 0xe93462 : gold,
      0.42 * cos(a),
      2.78 - 0.74 * sin(a),
      -8.63 - 0.32 * sin(a),
      0.068,
      0.075,
      0.062,
    );
  }
  for (let i = 0; i < 3; i++)
    rod(
      [0xff3379, gold, teal][i],
      0.042,
      [0, 2.84 + i * 0.09, -8.95],
      [0.22 + i * 0.14, 2.52 + i * 0.14, -8.08],
    );
}

function propulsion(boat, { rod, box, oval, ring }) {
  const bronze = 0xb4934c;
  const screws = [];
  const material = new T.MeshPhongMaterial({
    color: bronze,
    fog: false,
    side: T.DoubleSide,
    specular: 0x998158,
    shininess: 67,
  });
  for (const s of sides) {
    const x = 1.05 * s;
    rod(0x6e6d5c, 0.052, [x, -0.74, 4.98], [x, -1.04, 7.86], 0.043, 14);
    for (const a of sides)
      rod(
        0x704938,
        0.058,
        [x + a * 0.31, -0.38, 7.23],
        [x, -1.003, 7.48],
        0.036,
      );
    rod(bronze, 0.092, [x, -0.983, 7.32], [x, -1.01, 7.59], 0.082, 14);
    rod(bronze, 0.101, [x, -1.027, 7.72], [x, -1.05, 8.012], 0.075, 16);
    oval(bronze, x, -1.05, 8.012, 0.075, 0.075, 0.063);
    // A foreshortened trailing edge and decreasing pitch give each blade
    // a cupped face that catches the sun when seen from under the stern.
    const p = [],
      faces = [];
    for (let b = 0; b < 4; b++) {
      for (let j = 0; j <= 12; j++) {
        const t = j / 12,
          r = 0.062 + t * 0.361;
        const a = (b * PI) / 2 + s * (0.6 * t * t - 0.24 * t);
        const width = 0.042 * (1 - t) + 0.107 * sin(PI * t ** 1.6) ** 0.55;
        for (let i = -3; i <= 3; i++) {
          const u = i / 3,
            c = width * u;
          const h = 0.048 * t * t + c * (1.16 - 0.78 * t) * s + 0.025 * u * u;
          p.push(r * cos(a) + c * sin(a), r * sin(a) - c * cos(a), h);
          const n = p.length / 3 - 1;
          if (j > 0 && i > -3) faces.push(n - 8, n - 1, n, n - 8, n, n - 7);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setIndex(faces);
    g.computeVertexNormals();
    const screw = new T.Mesh(g, material);
    screw.position.set(x, -1.04, 7.86);
    screw.rotation.x = 0.104;
    screw.name = s > 0 ? "Starboard propeller" : "Port propeller";
    screws.push(screw);
    boat.add(screw);
    rod(0x655247, 0.057, [x, -0.38, 8.41], [x, -1.34, 8.41]);
    box(0x793a2d, x, -1.015, 8.53, 0.081, 0.806, 0.53, -0.091);
    oval(0x909080, x, -1.17, 8.62, 0.053, 0.061, 0.062);
    for (const [dx, y] of [
      [0.12, 0.45],
      [0.69, 0.18],
    ]) {
      const ax = x + s * dx;
      rod(metal, 0.107, [ax, y, 8.79], [ax, y, 8.899]);
      ring(0x635954, ax, y, 8.901, 0.097, 0.014);
      oval(black, ax, y, 8.906, 0.09, 0.09, 0.008);
    }
  }
  let previous = 0;
  return (t, speed) => {
    const turn = Math.max(0, t - previous) * speed * 3.2;
    previous = t;
    screws[0].rotation.z -= turn;
    screws[1].rotation.z += turn;
  };
}

// Sealed overhead battens and a pair of recessed underwater lamps flanking
// the stride lane. Keep the entry and the stern nameplate clear.
function workLamps({ add, box, rod, ring }) {
  const enamel = 0xcad7d9;
  for (const z of [-5, 0, 5, 9.38]) {
    const aft = z > 9;
    const pitch = aft ? -0.28 : 0;
    for (const side of sides) {
      const x = 0.396 * side;
      if (aft) {
        // Triangulated outriggers put the lamp above the centre
        // of the platform and angle the lens aft towards the ten-metre light pool.
        const pivot = [x, 3.44, z];
        rod(metal, 0.028, [1.12 * side, 3.544, 7.21], pivot);
        rod(metal, 0.015, [0.56 * side, 4.58, 7.1], pivot);
      } else box(enamel, x, 3.49, z, 0.068, 0.14, 0.1);
      box(enamel, x, 3.394, z, 0.087, 0.117, 0.183, pitch);
      box(black, x * 0.886, 3.39, z, 0.015, 0.11, 0.157, pitch);
    }
    box(navy, 0, 3.435, z, 0.874, 0.068, 0.185, pitch);
    add(
      new RoundedBoxGeometry(0.7, 0.09, 0.143, 1, 0.039)
        .rotateX(pitch)
        .translate(0, 3.375, z),
      0xffda9b,
      2,
    );
  }
  for (const side of sides) {
    const x = 0.88 * side;
    rod(navy, 0.131, [x, -0.22, 8.636], [x, -0.22, 8.814], 0.127, 16);
    ring(metal, x, -0.22, 8.823, 0.105, 0.017);
    add(
      new T.SphereGeometry(1, 14, 6)
        .scale(0.095, 0.095, 0.024)
        .translate(x, -0.22, 8.82),
      0x24ffde,
      4,
    );
  }
}

// A steeper stair to the sun deck leaves a landing between its bottom
// step and the inboard ends of the starboard ladder grips.
const stairZ = (y) => 7.55 - (y - 1.05) * (0.5 / 3.55);

// All fittings remain in the static boat mesh. The centre of the platform
// stays open for a finned stride, with the port boarding gate just forward.
function sternDetails({ add, box, rod, line, ring }) {
  const steel = 0x77959f,
    rubber = 0x243a44,
    rope = 0xe5d6b2;
  function collar(x, z, y, r) {
    rod(rubber, r, [x, y, z], [x, y + 0.009, z], r, 14);
    rod(metal, r * 0.93, [x, y + 0.009, z], [x, y + 0.031, z], r * 0.77, 14);
    for (let i = 0; i < 4; i++) {
      const u = x + r * 0.62 * cos(i * PI * 0.5),
        v = z + r * 0.62 * sin(i * PI * 0.5);
      rod(steel, 0.009, [u, y + 0.03, v], [u, y + 0.039, v], 0.009, 6);
    }
  }
  for (const s of sides) {
    // Short end stops leave both recovery lanes clear.
    const end = s * 1.914;
    const outside = s * 2.1;
    line(
      metal,
      0.032,
      [
        [end, 1.176, 8.81],
        [end, 1.756, 8.81],
        [end + 0.028 * s, 1.91, 8.81],
        [end + 0.056 * s, 1.981, 8.81],
        [outside - 0.105 * s, 1.99, 8.81],
        [outside - 0.018 * s, 1.954, 8.81],
        [outside, 1.88, 8.81],
        [outside, 1.174, 8.81],
      ],
      32,
    );
    rod(metal, 0.022, [end, 1.55, 8.81], [outside, 1.55, 8.81]);
    for (const x of [end, outside]) {
      collar(x, 8.81, 1.175, 0.061);
      rod(steel, 0.038, [x, 1.211, 8.81], [x, 1.315, 8.81]);
      rod(steel, 0.036, [x, 1.517, 8.81], [x, 1.585, 8.81]);
    }
    // A fluted rubber grip and bright ferrules wrap the boarding ladder.
    for (const edge of sides) {
      const x = ladderOffset * s + edge * railSpread;
      collar(x, 8.36, 1.175, 0.087);
      const grip = new T.CatmullRomCurve3([
        V(x, 1.756, 8.98),
        V(x, 1.83, 8.74),
        V(x, 1.792, 8.48),
      ]);
      for (let i = 0; i <= 14; i++) {
        const p = grip.getPointAt(i / 14),
          q = grip.getTangentAt(i / 14);
        const cap = i === 0 || i === 14;
        rod(
          cap ? metal : rubber,
          cap ? 0.052 : 0.047,
          p.clone().addScaledVector(q, -0.005).toArray(),
          p.addScaledVector(q, cap ? 0.016 : 0.003).toArray(),
          0.048,
          10,
        );
      }
    }
    // Flush tread inserts. Leave end grain and the fasteners visible.
    for (let i = 4; i < 9; i++) {
      const z = 7.58 + 0.157 * i;
      const x = 0.327 * s;
      box(rubber, x, 1.177, z, 0.312, 0.007, 0.081);
      for (let j = -1; j <= 1; j++)
        box(0x354d59, x, 1.182, z + j * 0.022, 0.296, 0.004, 0.009);
      for (const u of [1.192, 1.982]) {
        rod(0x855636, 0.018, [s * u, 1.174, z], [s * u, 1.179, z]);
        rod(steel, 0.011, [s * u, 1.178, z], [s * u, 1.181, z], 0.011, 6);
      }
    }
    // Rub rail, recessed drain grilles and towing eyes on the transom.
    const x = 1.69 * s;
    box(navy, x, 0.638, 8.831, 0.432, 0.192, 0.033);
    box(black, x, 0.638, 8.852, 0.381, 0.148, 0.022);
    for (let j = -1; j <= 1; j++)
      box(steel, x, 0.638 + j * 0.044, 8.862, 0.36, 0.016, 0.03, 0.34);
    box(steel, 1.094 * s, 0.71, 8.84, 0.166, 0.178, 0.049);
    ring(metal, 1.094 * s, 0.71, 8.917, 0.063, 0.015, PI / 2);
    for (const u of sides)
      rod(
        black,
        0.011,
        [1.094 * s + 0.059 * u, 0.71, 8.864],
        [1.094 * s + 0.059 * u, 0.71, 8.875],
      );
    box(navy, s * 1.365, 1.139, 8.903, 1.49, 0.095, 0.038);
    box(teal, s * 1.365, 1.147, 8.925, 1.48, 0.03, 0.01);
    for (let i = 0; i < 7; i++)
      rod(
        metal,
        0.011,
        [s * (0.696 + 0.22 * i), 1.117, 8.92],
        [s * (0.696 + 0.22 * i), 1.117, 8.934],
        0.011,
        6,
      );
  }
  box(black, 0, 0.964, 8.913, 4.24, 0.079, 0.064);
  rod(steel, 0.013, [-2.114, 0.968, 8.947], [2.114, 0.968, 8.947]);
  // A removable port ring with four reflective wraps and a loose grab line.
  const x = -2.396,
    y = 2.345,
    z = 7.433,
    r = 0.304;
  // Hang the ring on its own bracket above the fin rack.
  for (const side of sides) {
    const u = x + side * 0.302;
    rod(metal, 0.023, [u, 1.839, 7.243], [u, 2.575, 7.547]);
  }
  rod(metal, 0.021, [x - 0.32, 2.575, 7.547], [x + 0.32, 2.575, 7.547]);
  ring(orange, x, y, z, r, 0.082);
  const cord = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i * PI) / 24 + PI * 0.25;
    const reach = 0.387 + 0.05 * sin(2 * (a - PI * 0.25)) ** 2;
    cord.push([x + reach * cos(a), y + reach * sin(a), z - 0.012]);
  }
  line(rope, 0.011, cord, 60);
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.25 + i * PI * 0.5;
    add(
      new T.TorusGeometry(r, 0.084, 10, 7, 0.323)
        .rotateZ(a - 0.1615)
        .translate(x, y, z),
      white,
    );
    const u = x + 0.365 * cos(a),
      v = y + 0.365 * sin(a);
    rod(
      navy,
      0.016,
      [u, v, z],
      [x + 0.398 * cos(a), y + 0.398 * sin(a), z - 0.012],
    );
  }
  for (const u of sides)
    line(navy, 0.018, [
      [x + u * 0.244, y + 0.216, z - 0.052],
      [x + u * 0.253, y + 0.236, z + 0.044],
      [x + u * 0.252, 2.601, 7.556],
      [x + u * 0.253, 2.548, 7.556],
    ]);
  // Foot plates and collars at each stair tread.
  for (const s of sides) {
    const u = 1.48 + s * 0.457;
    collar(u, stairZ(1.184), 1.184, 0.078);
    for (let i = 1; i <= 10; i++) {
      const h = 1.29 + i * 0.249;
      rod(
        steel,
        0.039,
        [u, h - 0.053, stairZ(h - 0.053)],
        [u, h + 0.012, stairZ(h + 0.012)],
      );
    }
  }
}

// Bowed stainless frames carry sewn blue canvas over the upper benches.
// Slight sag between the ribs breaks up the highlight across the roof.
function sunDeck({ add, rod, box, line, oval }) {
  const height = (x, z) =>
    5.858 +
    0.17 * (1 - (x / 2.33) ** 2) -
    0.045 * sin(((z + 0.42) * PI) / 1.465) ** 2;
  const canvas = new T.PlaneGeometry(4.66, 5.86, 16, 32)
    .rotateX(-PI / 2)
    .translate(0, 0, 2.51);
  const p = canvas.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, height(x, z));
  }
  canvas.computeVertexNormals();
  add(canvas, sea);
  for (let i = 0; i < 5; i++) {
    const z = -0.42 + 1.465 * i;
    const rib = Array.from({ length: 9 }, (_, j) => {
      const x = ((j - 4) * 2.33) / 4;
      return [x, height(x, z) - 0.017, z];
    });
    line(i === 0 || i === 4 ? white : metal, 0.031, rib, 16);
    if (i > 0 && i < 4) {
      for (const s of sides)
        rod(metal, 0.018, [s * 2.216, 5.548, z], [s * 1.783, 5.89, z]);
    }
  }
  for (const s of sides) {
    const x = s * 2.33;
    const hem = Array.from({ length: 17 }, (_, j) => {
      const z = -0.42 + (5.86 * j) / 16;
      return [x, height(x, z), z];
    });
    line(white, 0.023, hem, 32);
    rod(metal, 0.024, [s * 2.22, 5.8, -0.42], [s * 2.22, 5.8, 5.44]);
    // Shaped seat pads, piped leading edges and a louvred locker face.
    for (let j = 0; j < 6; j++) {
      const z = 0.09 + j * 0.915;
      add(
        new RoundedBoxGeometry(0.82, 0.129, 0.905, 1, 0.053).translate(
          s * 1.77,
          4.318,
          z,
        ),
        sea,
      );
      add(
        new RoundedBoxGeometry(0.154, 0.54, 0.905, 1, 0.059)
          .rotateZ(-s * 0.094)
          .translate(s * 2.124, 4.494, z),
        teal,
      );
      rod(
        0x91d7db,
        0.008,
        [1.36 * s, 4.318, z - 0.421],
        [1.36 * s, 4.318, z + 0.421],
      );
    }
    box(navy, 1.77 * s, 4.02, 5.15, 0.64, 0.336, 0.024);
    for (let j = 0; j < 5; j++)
      box(white, 1.77 * s, 3.899 + j * 0.061, 5.169, 0.614, 0.049, 0.041, 0.29);
  }
  // A rounded liferaft canister in a cradle outboard of the aft rail.
  const x = -1.46,
    z = 7.412;
  add(
    new RoundedBoxGeometry(1.38, 0.512, 0.563, 2, 0.217).translate(x, 4.132, z),
    white,
  );
  add(
    new RoundedBoxGeometry(1.401, 0.042, 0.586, 1, 0.02).translate(x, 4.128, z),
    metal,
  );
  for (const side of sides) {
    const u = x + 0.396 * side;
    rod(metal, 0.033, [u, 3.847, 7.1], [u, 3.847, 7.705]);
    rod(metal, 0.03, [u, 3.847, 7.685], [u, 4.12, 7.104]);
    line(
      navy,
      0.029,
      [
        [u, 3.837, 7.13],
        [u, 4.227, 7.126],
        [u, 4.385, 7.278],
        [u, 4.397, 7.545],
        [u, 4.236, 7.699],
        [u, 3.82, 7.693],
      ],
      24,
    );
    box(0x526773, u, 4.046, 7.71, 0.083, 0.063, 0.021);
    oval(metal, u, 4.049, 7.721, 0.022, 0.022, 0.013);
  }
  box(orange, x, 4.129, 7.714, 0.468, 0.118, 0.022);
  for (const s of sides)
    box(white, x + 0.147 * s, 4.13, 7.727, 0.043, 0.114, 0.007);
}

// Back-to-back tanks sit on a removable teak rack spanning the engine
// hatch. Face harnesses into each aisle so the valves remain accessible.
function centreStation({ add, rod, oval, box, line }) {
  const rubber = 0x1c2933,
    alloy = 0x8fa6b3;
  for (const x of [-0.37, 0.37]) {
    for (const z of [2.39, 4.84]) {
      const base = 1.4 - 0.021 * z;
      rod(metal, 0.042, [x, base, z], [x, 1.82, z]);
      rod(navy, 0.063, [x, base, z], [x, base + 0.034, z]);
    }
    rod(metal, 0.031, [x, 1.751, 2.34], [x, 1.751, 4.89]);
  }
  for (let j = 0; j < 8; j++)
    box(
      j % 2 === 0 ? 0xb47c48 : 0xc68b56,
      (j - 3.5) * 0.118,
      1.815,
      3.615,
      0.11,
      0.068,
      2.68,
    );
  for (const z of [2.34, 3.61, 4.89]) {
    rod(metal, 0.026, [0, 1.833, z], [0, 2.45, z]);
    box(navy, 0, 1.756, z, 0.918, 0.058, 0.086);
  }
  for (const h of [2.08, 2.4]) rod(metal, 0.025, [0, h, 2.29], [0, h, 4.94]);
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const x = 0.14 * s,
        z = 2.605 + 0.668 * i;
      const accent = [teal, orange, 0x60a2df, gold][(i + (s > 0 ? 2 : 0)) % 4];
      const paint = i === 1 && s < 0 ? 0xe8b332 : metal;
      rod(rubber, 0.114, [x, 1.849, z], [x, 1.917, z], 0.109, 16);
      rod(paint, 0.105, [x, 1.91, z], [x, 2.487, z], 0.105, 18);
      oval(paint, x, 2.484, z, 0.105, 0.071, 0.105);
      for (const h of [2.04, 2.32]) {
        rod(rubber, 0.108, [x, h, z], [x, h + 0.047, z], 0.108, 18);
        box(alloy, x, h + 0.02, z + 0.109, 0.044, 0.05, 0.023);
      }
      rod(white, 0.107, [x, 2.396, z], [x, 2.465, z], 0.107, 18);
      rod(accent, 0.108, [x, 2.412, z], [x, 2.44, z], 0.108, 18);
      rod(alloy, 0.033, [x, 2.541, z], [x, 2.61, z]);
      rod(metal, 0.027, [x, 2.591, z - 0.078], [x, 2.591, z + 0.078]);
      rod(black, 0.034, [x, 2.591, z - 0.115], [x, 2.591, z - 0.057]);
      if ((s === 1 && i === 0) || (s === -1 && i === 2)) continue;
      const out = s * 0.33;
      rod(alloy, 0.032, [x, 2.593, z], [out, 2.593, z]);
      oval(black, out, 2.134, z, 0.092, 0.262, 0.212);
      for (const k of sides) {
        const p = z + k * 0.125;
        oval(rubber, out, 2.285, p, 0.093, 0.231, 0.103);
        line(black, 0.034, [
          [out, 2.447, p],
          [s * 0.445, 2.44, p],
          [s * 0.48, 2.28, p],
          [s * 0.439, 2.092, p],
        ]);
        box(accent, s * 0.5, 2.283, p, 0.027, 0.077, 0.064);
        box(alloy, s * 0.505, 2.217, p, 0.04, 0.044, 0.078);
        line(
          k < 0 ? rubber : 0xffd32f,
          0.012,
          [
            [out, 2.594, z],
            [out, 2.55, z + k * 0.205],
            [s * 0.408, 2.243, z + k * 0.26],
            [s * 0.48, 1.975, z + k * 0.2],
            [s * 0.491, 2.106, p],
          ],
          13,
        );
        oval(black, s * 0.489, 2.113, p, 0.041, 0.055, 0.055);
        rod(
          k < 0 ? alloy : gold,
          0.038,
          [s * 0.508, 2.113, p],
          [s * 0.536, 2.113, p],
          0.042,
          12,
        );
      }
      box(rubber, s * 0.423, 2.036, z, 0.072, 0.11, 0.347);
      box(0x11181f, s * 0.472, 2.036, z, 0.046, 0.082, 0.092);
    }
    // Pairs of open-heel fins hanging from the forward and aft end bars.
    const z = 3.615 + s * 1.354;
    rod(metal, 0.022, [-0.429, 2.353, z], [0.429, 2.353, z]);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.208;
      const c = i < 2 ? (s < 0 ? teal : gold) : s < 0 ? orange : sea;
      const blade = new T.BoxGeometry(0.182, 0.498, 0.026, 4, 4, 1);
      const a = blade.attributes.position;
      for (let j = 0; j < a.count; j++) {
        const u = a.getX(j),
          v = a.getY(j);
        a.setXYZ(
          j,
          u * (0.84 - 0.6 * v),
          v + 0.043 * (1 - (u / 0.091) ** 2) * Math.max(0, -v * 4),
          a.getZ(j) + s * (v * v * 0.54 - 0.014 * (u / 0.091) ** 2),
        );
      }
      blade.computeVertexNormals();
      add(blade.translate(x, 1.806, z + 0.033 * s), c);
      oval(rubber, x, 2.139, z + 0.057 * s, 0.073, 0.159, 0.063);
      line(black, 0.013, [
        [x - 0.066, 2.162, z + 0.06 * s],
        [x - 0.06, 2.341, z + 0.028 * s],
        [x, 2.373, z],
        [x + 0.06, 2.341, z + 0.028 * s],
        [x + 0.066, 2.16, z + 0.06 * s],
      ]);
      for (const k of sides) {
        line(rubber, 0.011, [
          [x + k * 0.088, 1.566, z + 0.066 * s],
          [x + k * 0.073, 1.805, z + 0.036 * s],
          [x + k * 0.058, 2.039, z + 0.065 * s],
        ]);
        box(c, x + k * 0.061, 2.175, z + 0.093 * s, 0.023, 0.048, 0.038);
      }
    }
  }
}

function deckGear({ add, rod, oval, ring, box, rail, line }) {
  // Open swim platform with independent port and starboard ladders.
  box(navy, 0, 1.025, 8.2, 4.3, 0.17, 1.43);
  for (let i = 0; i < 9; i++)
    box(
      [0xa37546, wood, 0xad7241][i % 3],
      0,
      1.142,
      7.58 + i * 0.157,
      4.24,
      0.067,
      0.13,
    );
  for (const s of sides) {
    const center = s * ladderOffset;
    for (const edge of sides) {
      const x = center + edge * railSpread;
      const anchor = x + edge * 0.11;
      line(
        metal,
        0.041,
        [
          [x, -1.28, 9.32],
          [x, 0.51, 9.15],
          [x, 1.48, 9.064],
          [x, 1.762, 8.97],
          [x, 1.83, 8.74],
          [x, 1.79, 8.48],
          [x, 1.629, 8.36],
          [x, 1.09, 8.36],
        ],
        32,
      );
      line(black, 0.045, [
        [x, 1.756, 8.98],
        [x, 1.83, 8.74],
        [x, 1.792, 8.48],
      ]);
      rod(metal, 0.075, [x, 1.17, 8.36], [x, 1.219, 8.36]);
      for (const h of [0.08, 0.84]) {
        rod(metal, 0.028, [x, h, 9.2 - 0.095 * h], [anchor, h - 0.14, 8.808]);
        ring(metal, anchor, h - 0.14, 8.831, 0.048, 0.013);
      }
      for (const y of [-1.21, 0.99])
        rod(
          gold,
          0.046,
          [x, y, 9.205 - y * 0.102],
          [x, y + 0.087, 9.197 - y * 0.102],
        );
    }
    for (let i = 0; i < 8; i++) {
      const y = -1.17 + i * 0.304,
        z = 9.31 - i * 0.03;
      box(metal, center, y, z, 2 * railSpread + 0.045, 0.045, 0.145);
      box(
        i === 7 ? gold : black,
        center,
        y + 0.025,
        z,
        2 * railSpread - 0.095,
        0.021,
        0.119,
      );
      for (const edge of sides) {
        box(
          0x3d4649,
          center,
          y + 0.036,
          z + edge * 0.031,
          2 * railSpread - 0.14,
          0.008,
          0.009,
        );
        oval(
          0x516472,
          center + edge * (railSpread + 0.035),
          y,
          z,
          0.017,
          0.023,
          0.023,
        );
      }
    }
  }
  rail([2.98, 1.2, 7.6], [2.1, 1.18, 8.81]);
  // Painted edge, flush with the last board. No step in the stride lane.
  box(gold, 0, 1.178, 8.883, 1.64, 0.005, 0.037);
  // Wide side benches leave room on both sides of the centre station.
  centreStation({ add, rod, oval, box, line });
  for (const s of sides) {
    const x = 2.37 * s;
    box(navy, x, 1.53, 3.53, 0.84, 0.58, 7.48);
    box(wood, x, 1.86, 3.53, 0.82, 0.1, 7.46);
    for (let i = 0; i < 10; i++) {
      const z = 0.34 + i * 0.648,
        c = i % 3 === 2 ? 0xeec026 : metal;
      rod(c, 0.112, [x, 1.92, z], [x, 2.51, z], 0.112, 16);
      oval(c, x, 2.51, z, 0.111, 0.074, 0.111);
      rod(black, 0.117, [x, 1.93, z], [x, 1.99, z]);
      rod(white, 0.1135, [x, 2.392, z], [x, 2.467, z], 0.1135, 16);
      rod(
        i % 4 === 1 ? 0x067856 : navy,
        0.114,
        [x, 2.408, z],
        [x, 2.437, z],
        0.114,
        16,
      );
      rod(black, 0.119, [x, 2.193, z], [x, 2.255, z], 0.119, 16);
      box(metal, x + s * 0.13, 2.221, z, 0.092, 0.051, 0.061);
      box(navy, x + s * 0.255, 2.22, z, 0.135, 0.082, 0.1);
      rod(metal, 0.028, [x, 2.55, z], [x, 2.64, z]);
      rod(metal, 0.026, [x - 0.06, 2.625, z], [x + 0.06, 2.625, z]);
      rod(black, 0.034, [x + 0.055 * s, 2.625, z], [x + 0.114 * s, 2.625, z]);
      if (i % 3 !== 1) {
        const a = x - s * 0.155;
        oval(black, a, 2.23, z, 0.109, 0.275, 0.205);
        rod(0x8d9699, 0.038, [x, 2.62, z], [a, 2.62, z]);
        for (const side of sides) {
          const b = z + side * 0.127;
          oval(0x1d2632, a, 2.345, b, 0.111, 0.243, 0.077);
          line(black, 0.039, [
            [a, 2.53, b],
            [a - s * 0.139, 2.448, b],
            [a - s * 0.164, 2.126, b],
          ]);
          box(0x59616c, a - s * 0.165, 2.243, b, 0.043, 0.052, 0.082);
          line(side < 0 ? black : 0xeab720, 0.013, [
            [a, 2.632, z],
            [a - 0.059 * s, 2.595, b + side * 0.114],
            [a - 0.079 * s, 2.127, b + side * 0.135],
            [a - 0.176 * s, 2.038, b + 0.015 * side],
            [a - 0.202 * s, 2.182, b],
          ]);
          oval(black, a - 0.203 * s, 2.184, b, 0.034, 0.056, 0.056);
        }
        box(0x363e46, a - s * 0.153, 2.089, z, 0.067, 0.111, 0.362);
        box(black, a - s * 0.189, 2.089, z, 0.043, 0.075, 0.087);
      }
      box(sea, x - s * 0.45, 1.58, z, 0.095, 0.35, 0.56);
      // Recessed catches, reflective hose bands and drawer hinges.
      box(black, x - s * 0.503, 1.631, z, 0.018, 0.082, 0.174);
      box(metal, x - s * 0.518, 1.648, z, 0.034, 0.028, 0.14);
      for (const t of sides)
        box(metal, x - s * 0.508, 1.431, z + t * 0.19, 0.03, 0.039, 0.074);
      rod(metal, 0.023, [x, 2.568, z], [x, 2.592, z], 0.046);
      box(0x274558, x - s * 0.434, 1.81, z, 0.118, 0.041, 0.636);
      box(0xddac67, x - s * 0.432, 1.907, z, 0.061, 0.027, 0.641);
      if (i % 3 !== 1) {
        const a = x - s * 0.365;
        for (const k of [-1, 1]) {
          box(
            [gold, teal, 0xb4cbcb, orange][i % 4],
            a,
            2.398,
            z + k * 0.128,
            0.031,
            0.036,
            0.056,
          );
          box(0x354353, a, 2.335, z + k * 0.128, 0.034, 0.048, 0.061);
        }
      }
    }
    for (const z of [0.29, 2.52, 4.7, 6.89])
      rod(white, 0.056, [2.8 * s, 1.25, z], [2.8 * s, 3.62, z]);
    for (const h of [2.1, 2.49])
      rod(metal, 0.036, [s * 2.72, h, 0.1], [s * 2.72, h, 6.94]);
    for (const z of [1.47, 5.6]) {
      ring(orange, 2.85 * s, 2.59, z, 0.373, 0.095, PI / 2);
      const rope = Array.from({ length: 25 }, (_, i) => {
        const a = (i * PI) / 12,
          r = 0.475 + 0.068 * sin(a * 2) ** 2;
        return [2.88 * s, 2.59 + r * sin(a), z + r * cos(a)];
      });
      line(0xe2d6b9, 0.013, rope, 32);
      for (const side of sides) {
        box(white, 2.85 * s, 2.59 + side * 0.374, z, 0.202, 0.201, 0.126);
        box(white, 2.85 * s, 2.59, z + side * 0.374, 0.202, 0.126, 0.201);
      }
    }
  }
  box(white, 0, 3.66, 1.13, 5.91, 0.19, 12.28);
  box(teal, 0, 3.765, 1.13, 5.95, 0.058, 12.31);
  box(navy, 0, 3.565, 1.13, 5.96, 0.09, 12.4);
  for (let i = 0; i < 11; i++)
    box(0x446075, 0, 3.46, -4.55 + i * 1.13, 5.61, 0.11, 0.1);
  // Raised wheelhouse and its raked windscreens.

  box(white, 0, 4.41, -2.66, 4.05, 1.36, 4.06);
  box(navy, 0, 4.34, -2.66, 4.08, 0.17, 4.13);
  box(white, 0, 5.89, -2.69, 4.51, 0.21, 4.92);
  box(sea, 0, 6.034, -2.69, 4.55, 0.096, 4.96);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 1.01;
    box(navy, x, 5.43, -4.67, 0.993, 0.85, 0.135, -0.16);
    box(0x19495e, x, 5.44, -4.731, 0.838, 0.679, 0.08, -0.16);
    box(sky, x, 5.68, -4.7, 0.75, 0.044, 0.039, -0.16);
    box(navy, x, 5.42, -0.72, 0.98, 0.88, 0.132);
    box(0x19495e, x, 5.42, -0.645, 0.846, 0.691, 0.04);
    rod(black, 0.017, [x - 0.27, 5.03, -4.72], [x + 0.193, 5.49, -4.807]);
    rod(black, 0.022, [x + 0.19, 5.24, -4.77], [x + 0.19, 5.68, -4.841]);
  }
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const z = -4.12 + i * 0.94;
      box(navy, s * 1.97, 5.41, z, 0.13, 0.927, 0.893);
      box(0x19495e, s * 2.04, 5.42, z, 0.056, 0.74, 0.741);
      box(metal, s * 2.264, 3.205, z, 0.062, 0.035, 0.815);
    }
    box(sea, s * 2.191, 2.307, -2.7, 0.027, 0.059, 4.46);
    for (let j = 0; j < 5; j++)
      box(0x4a5d64, s * 2.201, 1.79 + j * 0.068, -1.15, 0.041, 0.042, 0.603);
    for (const z of [-4.564, -0.694])
      rod(white, 0.067, [s * 2.054, 4.83, z], [s * 2.054, 5.822, z]);
    // Tension stays, flag halyards and small navigation lights.
    line(0x494444, 0.012, [
      [0, 7.35, -2.56],
      [s * 1.16, 6.67, -3.72],
      [s * 2.09, 6.02, -4.85],
    ]);
    line(0xd1c8b2, 0.011, [
      [0, 7.35, -2.56],
      [s * 1.18, 6.49, 0.72],
      [s * 2.25, 5.92, 5.08],
    ]);
    rod(metal, 0.023, [s * 0.92, 7.17, -2.56], [s * 1.05, 7.58, -2.56]);
    oval(white, s * 1.05, 7.57, -2.56, 0.056, 0.068, 0.056);
    // Coils of mooring line lashed by the aft quarter.
    if (s > 0) {
      const rope = Array.from({ length: 91 }, (_, j) => {
        const a = (j * PI) / 9;
        return [
          s * (1.985 + 0.101 * cos(a)),
          1.206 + 0.0019 * j,
          8.024 + 0.247 * sin(a),
        ];
      });
      line(0xc5ac7e, 0.023, rope, 96);
      line(0xbca878, 0.021, [
        [2.086, 1.39, 8.024],
        [2.074, 1.366, 8.32],
        [2.04, 1.224, 8.487],
        [1.923, 1.261, 8.566],
        [2.041, 1.268, 8.625],
        [2.073, 1.235, 8.48],
      ]);
      rod(metal, 0.05, [1.99, 1.129, 8.541], [1.99, 1.311, 8.541]);
      rod(metal, 0.04, [1.99, 1.302, 8.38], [1.99, 1.302, 8.694]);
    }
    for (const z of [1.35, 5.925]) {
      rod(metal, 0.019, [s * 2.8, 2.925, z], [s * 2.8, 3.535, z + 0.692]);
      rod(metal, 0.019, [s * 2.8, 2.925, z], [s * 2.8, 3.535, z - 0.692]);
    }
    rail([s * 2.84, 3.78, -4.83], [s * 2.84, 3.78, 7.1]);
    box(white, s * 1.77, 4.02, 2.38, 0.78, 0.49, 5.52);
    for (const z of [0.28, 1.045, 2.51, 3.975, 5.24])
      rod(metal, 0.043, [s * 2.22, 3.77, z], [s * 2.22, 5.86, z]);
    rod(white, 0.029, [s * 1.47, 6.04, -3.42], [s * 1.5, 7.23, -3.39]);
    oval(
      s > 0 ? 0x13c563 : 0xff492a,
      s * 2.2,
      5.97,
      -4.11,
      0.098,
      0.136,
      0.106,
    );
  }
  // The opening lines up with the top of the stairs on the starboard quarter.
  rail([-2.84, 3.78, 7.1], [1.022, 3.78, 7.1]);
  rail([1.938, 3.78, 7.1], [2.84, 3.78, 7.1]);
  sunDeck({ add, rod, box, line, oval });
  for (const z of [1.02, 3.48]) {
    rod(white, 0.066, [0, 3.78, z], [0, 4.63, z]);
    box(wood, 0, 4.62, z, 1.04, 0.09, 1.78);
  }
  // Strapped kit bag and long fins stowed at the port lockers.
  oval(navy, -1.53, 1.427, 6.56, 0.336, 0.231, 0.481);
  for (const z of [6.36, 6.751])
    line(black, 0.027, [
      [-1.805, 1.41, z],
      [-1.693, 1.649, z],
      [-1.411, 1.647, z],
      [-1.245, 1.383, z],
    ]);
  for (let i = 0; i < 4; i++) {
    const x = -2.33 + 0.222 * i;
    const fin = i > 1 ? gold : teal;
    const blade = new T.BoxGeometry(0.185, 0.636, 0.037);
    const p = blade.attributes.position;
    for (let j = 0; j < p.count; j++)
      if (p.getY(j) > 0) p.setX(j, p.getX(j) * 0.71);
    add(blade.rotateX(-0.14).translate(x, 1.571, 7.363), fin);
    oval(black, x, 1.958, 7.312, 0.079, 0.156, 0.064);
    rod(navy, 0.013, [x - 0.09, 1.268, 7.422], [x - 0.063, 1.857, 7.341]);
    rod(navy, 0.013, [x + 0.09, 1.268, 7.422], [x + 0.063, 1.857, 7.341]);
  }
  for (const s of sides)
    rod(
      metal,
      0.031,
      [1.48 + s * 0.457, 1.05, stairZ(1.05)],
      [1.48 + s * 0.457, 4.6, stairZ(4.6)],
    );
  for (let i = 0; i < 11; i++) {
    const h = 1.29 + i * 0.249,
      z = stairZ(h);
    box(wood, 1.48, h, z, 0.91, 0.064, 0.15);
    box(0x354555, 1.48, h + 0.033, z, 0.863, 0.012, 0.081);
    for (const side of sides) {
      box(metal, 1.48 + side * 0.411, h - 0.036, z, 0.061, 0.03, 0.147);
      oval(black, 1.48 + side * 0.411, h, z + 0.074, 0.013, 0.013, 0.008);
    }
  }
  rod(metal, 0.057, [0, 5.98, -2.56], [0, 7.49, -2.56]);
  rod(white, 0.167, [0, 6.34, -2.56], [0, 6.66, -2.56]);
  rod(white, 0.344, [0, 6.61, -2.56], [0, 6.89, -2.56]);
  rod(white, 0.058, [-1.07, 7.17, -2.56], [1.07, 7.17, -2.56]);
  oval(white, 0, 7.49, -2.56, 0.11, 0.15, 0.11);
  rod(metal, 0.039, [0, 5.76, 4.94], [0, 7.19, 4.94]);
}

function crew({ add, rod, oval, line }, x, y, z, yaw, shirt) {
  const skin = shirt === teal ? 0xad6d45 : 0xb87951;
  const point = (a, h, b) => [
    x + a * cos(yaw) + b * sin(yaw),
    y + h,
    z + b * cos(yaw) - a * sin(yaw),
  ];
  const shape = (c, a, h, b, w, r, d) =>
    oval(c, ...point(a, h, b), w, r, d, yaw);
  const seam = (c, r, p) =>
    line(
      c,
      r,
      p.map((args) => point(...args)),
    );
  for (const s of sides) {
    const foot = point(0.16 * s, 0.086, 0.103 * s),
      knee = point(0.137 * s, 0.52, 0.11 * s + 0.06),
      hip = point(0.105 * s, 0.88, 0);
    rod(skin, 0.045, foot, knee, 0.067);
    shape(skin, 0.147 * s, 0.371, 0.103 * s + 0.018, 0.064, 0.131, 0.068);
    shape(skin, 0.137 * s, 0.52, 0.11 * s + 0.06, 0.071, 0.074, 0.082);
    rod(navy, 0.094, knee, hip, 0.119);
    rod(
      0x284762,
      0.098,
      knee,
      point(0.136 * s, 0.56, 0.103 * s + 0.054),
      0.097,
    );
    shape(black, 0.16 * s, 0.055, s * 0.103 + 0.06, 0.069, 0.052, 0.141);
    const shoulder = point(0.195 * s, 1.343, 0),
      elbow = point(0.279 * s, 1.112, 0.058);
    shape(shirt, 0.196 * s, 1.336, 0.005, 0.09, 0.103, 0.108);
    rod(shirt, 0.087, shoulder, point(0.248 * s, 1.204, 0.037), 0.073);
    rod(skin, 0.063, point(0.245 * s, 1.245, 0.03), elbow, 0.054);
    shape(skin, 0.279 * s, 1.112, 0.058, 0.054, 0.055, 0.055);
    const wrist = point(0.19 * s, 1.081, 0.243);
    rod(skin, 0.057, elbow, wrist, 0.032);
    shape(skin, 0.152 * s, 1.075, 0.265, 0.053, 0.044, 0.059);
    if (s === 1) rod(black, 0.041, point(0.202, 1.087, 0.215), wrist);
    shape(skin, 0.1 * s, 1.569, 0.032, 0.022, 0.038, 0.023);
  }
  shape(navy, 0, 0.86, 0, 0.22, 0.152, 0.141);
  // An asymmetric cloth hem, fitted waist and shoulder yoke.
  const jersey = new T.LatheGeometry(
    [
      [0.125, 0.893],
      [0.197, 0.9],
      [0.2, 0.963],
      [0.185, 0.989],
      [0.187, 1.046],
      [0.211, 1.181],
      [0.235, 1.321],
      [0.215, 1.39],
      [0.097, 1.45],
      [0.066, 1.449],
    ].map(([r, h]) => new T.Vector2(r, h)),
    24,
  );
  const pos = jersey.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i);
    const fold =
      sin(pos.getX(i) * 71 + h * 4) * 0.007 +
      sin(pos.getZ(i) * 81 - h * 9) * 0.003;
    pos.setY(i, h + fold * 0.56);
    pos.setZ(i, pos.getZ(i) * 0.648 + fold + 0.013 * (h - 1.06));
  }
  jersey.computeVertexNormals();
  add(jersey.rotateY(yaw).translate(x, y, z), shirt);
  rod(navy, 0.092, point(0, 1.431, 0), point(0, 1.448, 0.009), 0.079, 16);
  for (const t of sides) {
    seam(white, 0.006, [
      [0.059 * t, 1.44, 0.06],
      [0.171 * t, 1.394, 0.085],
      [0.23 * t, 1.365, 0.102],
    ]);
    rod(
      navy,
      0.076,
      point(0.24 * t, 1.23, 0.029),
      point(0.248 * t, 1.201, 0.037),
      0.073,
    );
    for (let i = 0; i < 4; i++) {
      const h = 1.049 + i * 0.016;
      seam(skin, 0.009, [
        [0.174 * t, h, 0.295],
        [0.14 * t, h, 0.316],
        [0.112 * t, h, 0.305],
      ]);
    }
    shape(skin, 0.133 * t, 1.113, 0.29, 0.028, 0.017, 0.024);
    shape(white, 0.16 * t, 0.019, 0.103 * t + 0.06, 0.071, 0.016, 0.137);
    seam(0x35271d, 0.005, [
      [0.081 * t, 1.626, 0.114],
      [0.051 * t, 1.632, 0.135],
      [0.022 * t, 1.626, 0.139],
    ]);
  }
  shape(white, 0.104, 1.304, 0.141, 0.039, 0.011, 0.007);
  seam(0x653b31, 0.004, [
    [-0.031, 1.524, 0.144],
    [0, 1.519, 0.149],
    [0.031, 1.524, 0.144],
  ]);
  seam(navy, 0.011, [
    [0, 0.94, 0.122],
    [0, 1.17, 0.148],
    [0, 1.377, 0.122],
  ]);
  rod(skin, 0.066, point(0, 1.411, 0), point(0, 1.545, 0.03));
  shape(skin, 0, 1.58, 0.032, 0.106, 0.141, 0.111);
  shape(skin, 0, 1.524, 0.079, 0.079, 0.071, 0.069);
  shape(skin, 0, 1.564, 0.147, 0.019, 0.028, 0.019);
  shape(black, 0, 1.634, -0.015, 0.114, 0.107, 0.106);
  for (const s of sides) {
    shape(black, 0.049 * s, 1.604, 0.131, 0.052, 0.032, 0.023);
    shape(0x28556a, 0.049 * s, 1.607, 0.144, 0.043, 0.023, 0.014);
    shape(0x66879c, 0.049 * s, 1.616, 0.154, 0.031, 0.006, 0.005);
    rod(
      black,
      0.006,
      point(0.088 * s, 1.61, 0.129),
      point(0.105 * s, 1.607, 0.013),
    );
  }
  rod(black, 0.006, point(-0.02, 1.61, 0.15), point(0.02, 1.61, 0.15));
  const hat = shirt === teal ? navy : 0xe4d7b5;
  shape(hat, 0, 1.695, 0.018, 0.123, 0.081, 0.132);
  shape(hat, 0, 1.661, 0.136, 0.118, 0.011, 0.117);
  shape(shirt, 0, 1.715, 0.139, 0.036, 0.018, 0.006);
  // A spare mask on the upper deck, clear of the swim platform.
  if (shirt === teal) {
    seam(black, 0.012, [
      [-0.157, 1.07, 0.273],
      [-0.136, 0.97, 0.236],
      [0.14, 0.97, 0.236],
      [0.157, 1.07, 0.273],
    ]);
    for (const s of sides) {
      shape(black, 0.066 * s, 1.066, 0.312, 0.082, 0.057, 0.042);
      shape(0x6499ab, 0.066 * s, 1.066, 0.336, 0.062, 0.043, 0.021);
    }
  }
}

function flag(boat) {
  const g = new T.PlaneGeometry(1.29, 0.86, 18, 6);
  // Distinct faces keep the five bands sharp even at a distance.
  const flat = g.toNonIndexed(),
    color = [],
    index = g.index.array;
  for (let i = 0; i < index.length; i++) {
    const band = Math.floor(i / (18 * 6));
    color.push(
      ...new T.Color(
        [0xd6243b, white, 0x1d2a5d, 0x1d2a5d, white, 0xd6243b][band],
      ).toArray(),
    );
  }
  flat.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  const cloth = new T.Mesh(
    flat,
    new T.MeshLambertMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      fog: false,
    }),
  );
  boat.add(cloth);
  return (t) => {
    const p = flat.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = (index[i] % 19) / 18,
        v = Math.floor(index[i] / 19) / 6;
      const a = u * 9.4 - t * 4.52 + v * 0.6;
      p.setXYZ(
        i,
        1.01 * u + 0.16 * u * sin(a),
        7.13 - v * 0.86 - 0.085 * u + 0.055 * u * cos(a),
        4.94 + 0.74 * u - 0.179 * u * sin(a),
      );
    }
    p.needsUpdate = true;
    flat.computeVertexNormals();
  };
}

export function createBoat(scene, site) {
  const boat = new T.Group(),
    [x, z] = site.boat;
  boat.name = "Dive boat";
  scene.add(boat);
  boat.position.set(x, 0, z);
  const builder = fittings(boat);
  hull(boat, builder);
  const spin = propulsion(boat, builder);
  deckGear(builder);
  workLamps(builder);
  sternDetails(builder);
  crew(builder, 1.58, 3.78, 5.89, 0.27, teal);
  crew(builder, -1.52, 3.78, 6.57, -0.88, orange);
  const controls = wheelhouse(boat, builder, fittings, site),
    wash = propWash(scene);
  const workLights = { value: 0 };
  builder.commit(workLights);
  scene.userData.boatLights = (night) => {
    workLights.value = night ? 1 : 0;
  };
  const wave = flag(boat);
  const random = generator(804);
  const loops = Array.from({ length: 104 }, (_, i) => ({
    z: random() * 14 - 5.8,
    phase: random() * PI * 2,
    side: i % 2 ? 1 : -1,
    size: 0.21 + random() * 0.59,
  }));
  const froth = new T.InstancedMesh(
    new T.CircleGeometry(1, 9).rotateX(-PI / 2),
    new T.MeshBasicMaterial({
      color: 0xdcffff,
      transparent: true,
      opacity: 0.47,
      depthWrite: false,
      fog: false,
    }),
    loops.length,
  );
  froth.renderOrder = 2;
  froth.name = "Surface ripples";
  boat.add(froth);
  const m = new T.Matrix4();
  let previous = 0;
  const update = (t, speed = 0, nav = {}, deck = {}) => {
    const { rudder = 0, rpm = 0 } = deck;
    const dt = Math.min(0.24, Math.max(0, t - previous));
    previous = t;
    controls(speed, rudder, rpm, nav, t, deck.driving && !deck.external);
    wash(dt, speed, ...site.boat, nav.yaw || 0);
    boat.position.y = 0.082 * sin(t * 1.34 + x) + 0.06 * sin(t * 0.8 + z);
    boat.rotation.set(
      0.012 * cos(t * 1.17 + z) +
        0.003 * speed +
        0.00024 * (rpm / 700) * sin(t * 42),
      0.009 * sin(t * 0.31),
      0.018 * sin(t * 1.24) - rudder * speed * 0.005,
      "YXZ",
    );
    wave(t);
    spin(t, speed);
    loops.forEach((p, i) => {
      const a = t * 1.46 + p.phase,
        r = 0.5 + 0.5 * cos(a);
      const offset =
        2.98 - Math.max(-p.z - 2, 0) * 0.31 - Math.max(p.z - 5, 0) * 0.13;
      const wake = Math.min(1, Math.abs(speed) / 7);
      const travel = wake * ((p.phase * 0.55 + t * 0.31) % 1) * 18;
      m.makeScale(
        (0.06 + 0.47 * wake) * r,
        0.1,
        r * p.size * (1 + 3 * wake),
      ).setPosition(
        p.side * (offset + 0.26 * sin(a) + 0.18 * travel),
        0.079 + 0.036 * sin(a),
        p.z + 0.32 * sin(a) + travel,
      );
      froth.setMatrixAt(i, m);
    });
    froth.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return update;
}
