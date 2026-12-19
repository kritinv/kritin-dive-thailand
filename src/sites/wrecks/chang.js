import { corrosion, paintFlakes } from "./corrosion.js";
import * as THREE from "three";

// An original, simplified rendering of the naval ensign photographed on the mast.
// https://divehappy.com/diving-htms-chang-and-alahambra-rock-march-2021/
// https://www.crwflags.net/FOTW/flags/th~w.html
function ensignTexture() {
  const width = 384,
    height = 256;
  const data = new Uint8Array(width * height * 4);
  const red = 0xe61b36,
    white = 0xfff9df,
    blue = 0x172276,
    gold = 0xf6ae23;
  function paint(x, y, ink) {
    const k = 4 * ((height - 1 - y) * width + x);
    const weave = 0.95 + 0.05 * ((x + y) % 2);
    data[k] = (ink >> 16) * weave;
    data[k + 1] = ((ink >> 8) & 255) * weave;
    data[k + 2] = (ink & 255) * weave;
    data[k + 3] = 255;
  }
  const stripe = [red, white, blue, blue, white, red];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      paint(x, y, stripe[Math.floor((y * 6) / height)]);

  function oval(x, y, w, h, c) {
    for (let i = Math.floor(x - w); i <= x + w; i++)
      for (let j = Math.floor(y - h); j <= y + h; j++)
        if (((i - x) / w) ** 2 + ((j - y) / h) ** 2 <= 1) paint(i, j, c);
  }
  function stroke(ink, r, path) {
    for (let i = 1; i < path.length; i++) {
      let [x, y] = path[i - 1];
      const dx = path[i][0] - x,
        dy = path[i][1] - y;
      const n = Math.ceil(Math.hypot(dx, dy));
      for (let j = 0; j <= n; j++)
        oval(x + (j * dx) / n, y + (j * dy) / n, r, r, ink);
    }
  }
  oval(192, 128, 85.3, 85.3, red);
  // Elephant facing the hoist, with a gold headpiece, howdah and anklets.
  stroke(white, 2, [
    [238, 115],
    [250, 122],
    [254, 141],
    [258, 149],
  ]);
  for (const x of [158, 177, 217, 236]) {
    stroke(white, 7, [
      [x, 134],
      [x + 2, 156],
      [x, 173],
    ]);
    oval(x - 2, 174, 9, 4, white);
    stroke(gold, 2, [
      [x - 6, 166],
      [x + 6, 166],
    ]);
  }
  oval(198, 124, 49, 33, white);
  oval(154, 117, 24, 24, white);
  stroke(white, 5, [
    [137, 119],
    [132, 134],
    [132, 150],
    [126, 154],
    [121, 149],
  ]);
  stroke(white, 2, [
    [150, 133],
    [137, 140],
    [122, 139],
  ]);
  stroke(gold, 2, [
    [154, 104],
    [166, 106],
    [167, 119],
    [157, 132],
    [152, 122],
  ]);
  oval(143, 115, 2.4, 2.4, blue);
  stroke(gold, 4, [
    [134, 104],
    [145, 97],
    [160, 97],
    [170, 103],
  ]);
  stroke(gold, 3, [
    [143, 96],
    [150, 82],
    [156, 97],
  ]);
  for (let i = 0; i < 3; i++)
    oval(202, 100 - i * 6, 31 - i * 5, 5, i === 1 ? red : gold);
  stroke(gold, 3, [
    [186, 89],
    [192, 78],
    [201, 70],
    [212, 80],
    [219, 87],
  ]);
  stroke(gold, 2, [
    [202, 70],
    [202, 60],
  ]);
  for (const [i, c] of [gold, red, blue].entries()) {
    const w = 21 - i * 3;
    stroke(c, 2, [
      [202 - w, 104],
      [202 - w, 121],
      [202, 121 + w * 0.51],
      [202 + w, 121],
      [202 + w, 104],
    ]);
  }
  oval(202, 115, 7, 7, gold);
  const map = new THREE.DataTexture(data, width, height);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

// Vertical seams stay attached to the mast. A travelling wave flexes the
// cloth, and increasing current raises the fly clear of its natural droop.
export function navalEnsign(scene) {
  const g = new THREE.PlaneGeometry(1, 1, 38, 21);
  const flag = new THREE.Mesh(
    g,
    new THREE.MeshLambertMaterial({
      map: ensignTexture(),
      side: THREE.DoubleSide,
      color: new THREE.Color(1.42, 1.19, 1.1),
      emissive: new THREE.Color(0.08, 0.042, 0.035),
    }),
  );
  flag.material.emissiveMap = flag.material.map;
  flag.name = "HTMS Chang · Naval ensign";
  flag.position.set(0.83, -7.67, -30.06);
  scene.add(flag);
  const { position, uv } = g.attributes;
  position.setUsage(THREE.DynamicDrawUsage);
  g.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  let phase = 0,
    last = 0;
  scene.userData.updateWreck = (time, current) => {
    const speed = Math.min(1, (current?.length() ?? 0.15) * 2.8);
    phase += (time - last) * (0.94 + speed * 1.8);
    last = time;
    const yaw = 0.08 + 0.18 * Math.sin(0.32 * phase) + (current?.z ?? 0) * 0.42;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i) - 0.5;
      const wave = u * 7.86 + v * 1.63 - phase;
      const fold =
        (0.145 * Math.sin(wave) + 0.052 * Math.sin(2.28 * wave - v * 4.2)) *
        Math.sqrt(u);
      const dx = u * 1.83 + 0.027 * u * Math.cos(wave * 2);
      const dy =
        v * 1.26 -
        (0.25 - 0.23 * speed) * u * u +
        u * (0.078 * Math.sin(wave - 0.31) + 0.024 * Math.sin(v * 21 + phase));
      position.setXYZ(
        i,
        dx * Math.cos(yaw) - fold * Math.sin(yaw),
        dy,
        dx * Math.sin(yaw) + fold * Math.cos(yaw),
      );
    }
    g.computeVertexNormals();
    position.needsUpdate = true;
  };
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(1, 0, 0), 2);
  scene.userData.updateWreck(0);
}

// Wreck-specific shading. Project plate pitting in metres so rivets and
// rust streaks stay the same size on a thin post and on a whole hull plate.
export function patina(material) {
  material.customProgramCacheKey = () => "chang-steel";
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 steelPos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nsteelPos = position;",
      );
    shader.fragmentShader =
      "varying vec3 steelPos;\n" +
      corrosion +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
      vec3 axis=abs(normalize(cross(dFdx(steelPos),dFdy(steelPos))));
      vec2 surface=vMapUv;
      vec3 coating=texture2D(map,surface).rgb;
      vec2 stainUV=axis.y>.58 ? steelPos.xz*.46 :
        vec2(axis.x>axis.z?steelPos.z:steelPos.x,steelPos.y*.28)*.57;
      vec3 stain=texture2D(map,stainUV).rgb;
      vec3 pits=texture2D(map,surface*6.6+stainUV).rgb;
      vec3 rust=mix(vec3(.56,.32,.17),vec3(.75,1.02,.92),smoothstep(.13,.42,stain.b));
      vec3 mottled=coating*rust*1.65;
      float crust=smoothstep(.46,.69,pits.b*.71+stain.b*.47);
      mottled=mix(mottled,vec3(.58,.65,.36),crust*.67);
      float hatch=max(1.-smoothstep(2.8,5.4,abs(steelPos.x)),0.)*
        max(1.-smoothstep(3.,6.,abs(steelPos.z+13.)),1.-smoothstep(5.,8.,abs(steelPos.z-27.5)));
      float inside=(1.-smoothstep(-23.8,-23.21,steelPos.y))*(1.-smoothstep(7.24,7.46,abs(steelPos.x)))*
          (1.-smoothstep(45.,49.,abs(steelPos.z)));
      hatch=max(hatch,(1.-smoothstep(.9,3.,abs(steelPos.z+40.6)))*(1.-smoothstep(1.2,2.5,abs(steelPos.x))));
      float lightWell=1.-inside*(.68-.59*hatch);
      // Stepped accommodation decks with paired portholes. Project a
      // soft pool of daylight inboard from each opening onto the bunks.
      float level=step(-20.,steelPos.y);
      float width=4.66-1.11*level;
      float x=abs(steelPos.x),z=steelPos.z;
      float cabin=step(-23.,steelPos.y)*(1.-smoothstep(-17.3,-17.,steelPos.y))
        *(1.-smoothstep(8.,8.48,abs(z+29.42)))*(1.-smoothstep(width-.26,width,x));
      float offset=max(-21.16+3.*level-steelPos.y,0.);
      float along=abs(mod(z+25.15+.27*offset,4.3)-2.15);
      float port=1.-smoothstep(.11,.45+.12*offset,length(vec2(x-width+.69*offset,along-.61)));
      float door=1.-smoothstep(.62,1.35,2.15-along);
      lightWell*=1.-cabin*(.51-.76*port-.33*door);
      diffuseColor.rgb*=mottled*(.68+.86*pits.g)*lightWell;
    `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
      ${paintFlakes}
      normal=normalize(normal+vec3(pits.g-.39,stain.g-.39,0.)*.38);
    `,
        );
  };
}
const steel = 0x868b79,
  oxide = 0x975936,
  pale = 0xbecab7,
  shade = 0x455252,
  both = [-1, 1];
const tau = Math.PI * 2;

// The visual references show upper cabins with paired portholes, framing,
// and floodlit exits. Passage widths leave clearance for the game diver.
// https://thai-scuba.com/wp/project/chang-3d-gallery/
// https://www.youtube.com/watch?v=geboPs9nc68
export function changCabins({ plate, pipe, rail, solid, decor, line, growth }) {
  const panel = new THREE.Shape();
  panel.moveTo(-1.28, 0);
  panel.lineTo(-1.28, 3);
  panel.lineTo(1.28, 3);
  panel.lineTo(1.28, 0);
  panel.closePath();
  for (const side of both) {
    const hole = new THREE.Path();
    hole.absarc(side * 0.61, 1.84, 0.273, 0, tau, false);
    panel.holes.push(hole);
  }
  const sheet = new THREE.ExtrudeGeometry(panel, {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 10,
  });
  sheet.translate(0, 0, -0.08).rotateY(Math.PI * 0.5);
  const rim = new THREE.TorusGeometry(0.287, 0.047, 5, 20).rotateY(
    Math.PI * 0.5,
  );
  for (let level = 0; level < 2; level++) {
    const y = -23 + 3 * level,
      w = level ? 3.55 : 4.66;
    plate(0, y + 3, -29.4, w * 2 + 1.2, 0.19, 17.9, pale);
    for (const s of both) {
      const x = w * s;
      // The athwartship passage meets the fore-and-aft passage at the middle
      // doorway. Nothing here is a painted-on portal, including the scuttles.
      for (let j = 0; j < 4; j++) {
        const z = -23 - j * 4.3;
        solid.add(sheet.clone().translate(x, y, z), pale, 0.27, 0.27);
        for (const t of both) {
          for (const a of both)
            decor.add(
              rim.clone().translate(x + a * 0.084, y + 1.84, z + t * 0.61),
              a === 1 ? steel : oxide,
            );
          line(
            [x + s * 0.1, y + 0.12, z + t * 1.27],
            [x + s * 0.1, y + 2.95, z + t * 1.27],
            0.066,
          );
        }
        plate(s * 1.21, y + 1.48, z, 0.13, 2.95, 2.53, steel);
        if (j < 3) {
          const door = z - 2.15;
          for (const xx of [x, s * 1.21]) {
            plate(xx, y + 2.78, door, 0.18, 0.42, 1.78, oxide);
            plate(xx, y + 0.145, door, 0.18, 0.29, 1.78, steel);
            for (const t of both)
              line(
                [xx, y + 0.22, door + t * 0.85],
                [xx, y + 2.63, door + t * 0.85],
                0.058,
                pale,
              );
          }
        }
        // Steel bunks below and a radio bench with equipment racks above.
        const offset = s * (w - 0.61);
        if (!level) {
          for (const h of [0.57, 1.33]) {
            plate(offset, y + h, z, 0.95, 0.09, 2.1, shade);
            line(
              [offset - s * 0.43, y + h + 0.16, z - 1],
              [offset - s * 0.43, y + h + 0.16, z + 1],
              0.028,
              pale,
            );
          }
          for (const t of both)
            pipe(
              [offset - s * 0.43, y, z + t],
              [offset - s * 0.43, y + 1.52, z + t],
              0.035,
              steel,
            );
        } else {
          plate(offset, y + 0.43, z, 0.75, 0.86, 1.84, shade);
          plate(offset, y + 0.92, z, 0.88, 0.11, 2.05, pale);
          plate(offset, y + 1.19, z, 0.48, 0.47, 1.2, oxide);
          for (let k = 0; k < 5; k++)
            line(
              [offset - s * 0.23, y + 1.19, z - 0.47 + k * 0.23],
              [offset - s * 0.29, y + 1.19, z - 0.47 + k * 0.23],
              0.076,
              shade,
            );
        }
        for (let i = 0; i < 3; i++) growth(x, y + 2.94, z - 1 + i, 0.38);
      }
      for (let i = 0; i < 4; i++) {
        const z = [-21.72, -26.45, -32.54, -37.18][i];
        plate(s * (w + 1.21) * 0.5, y + 1.5, z, w - 1.21, 3, 0.123, shade);
      }
      for (const z of [-20.99, -37.8]) {
        plate(s * (w + 0.99) * 0.5, y + 1.49, z, w - 0.99, 2.98, 0.16, pale);
        plate(x, y + 1.5, z < -30 ? -37.55 : -21.36, 0.14, 3, 0.81, steel);
        line([s * 0.97, y + 0.1, z], [s * 0.97, y + 2.61, z], 0.07);
      }
      // Leave a clear break in the promenade rails outside each doorway.
      const outer = x + s * 0.48;
      for (const [a, b] of [
        [-37.9, -30.44],
        [-28.46, -26.17],
        [-24.13, -21.05],
      ])
        rail(outer, y + 3, a, outer, b);
      // Keep the handrails against intact sections of bulkhead.
      // Running them continuously cut across the cabin doorways.
      line(
        [s * 0.99, y + 2.56, -37.65],
        [s * 0.99, y + 2.56, -21.02],
        0.048,
        pale,
      );
      for (let j = 0; j < 4; j++) {
        const z = -23 - j * 4.3;
        line(
          [s * 0.99, y + 0.82, z - 1.26],
          [s * 0.99, y + 0.82, z + 1.26],
          0.048,
          oxide,
        );
        for (const t of both) {
          const end = z + 1.22 * t;
          line(
            [s * 0.99, y + 0.82, end],
            [s * 1.17, y + 0.82, end],
            0.053,
            oxide,
          );
          line(
            [s * 1.13, y + 2.86, end],
            [s * 1.13, y + 0.1, end],
            0.055,
            steel,
          );
        }
      }
      for (let i = 0; i < 12; i++) {
        const z = -37.3 + 1.42 * i;
        line([s * 0.98, y + 2.62, z], [s * 0.21, y + 2.62, z], 0.044);
      }
    }
    for (const z of [-20.99, -37.8])
      plate(0, y + 2.79, z, 2, 0.39, 0.14, oxide);
    for (let i = 0; i < 12; i++)
      plate(0, y + 2.76, -37.4 + i * 1.44, 2.24, 0.19, 0.12, shade);
  }
}

// Deck and internal fittings. The center aisle remains continuous under the
// beams. The aft service hatch is a gameplay approximation of stern access.
export function changDeck({
  plate,
  pipe,
  cylinder,
  ladder,
  line,
  decor,
  growth,
  random,
}) {
  const deck = -23;
  function drum(x, y, z, width, r) {
    pipe([x - width * 0.5, y, z], [x + width * 0.5, y, z], r, shade);
    for (const s of both) {
      const xx = x + s * width * 0.5;
      pipe([xx - 0.073, y, z], [xx + 0.073, y, z], r + 0.14, steel);
      plate(xx, (y + deck) * 0.5, z, 0.19, y - deck + 0.19, 1.1, oxide);
    }
    for (let j = 0; j < 17; j++) {
      const ring = new THREE.TorusGeometry(r + 0.008, 0.039, 5, 14);
      decor.add(
        ring.rotateY(Math.PI / 2).translate(x + width * (j / 17 - 0.46), y, z),
        j % 2 ? oxide : steel,
      );
    }
  }
  // Ramp lifting winch, cable drums and fairleads. The ramp itself was
  // removed, leaving the forward hold open to divers.
  drum(0, -22.29, 20.78, 2.74, 0.47);
  for (const s of both) {
    cylinder(s * 2.23, -22.72, 20.78, 0.42, 0.52, steel);
    cylinder(s * 2.23, -22.39, 20.78, 0.53, 0.14, oxide);
    pipe([s * 1.41, -22.29, 20.78], [s * 2.47, -22.29, 20.78], 0.106, shade);
    for (const z of [22, 33]) {
      plate(s * 3.41, -22.69, z, 0.36, 0.65, 0.42, pale);
      for (let i = 0; i < 4; i++)
        growth(s * 3.4, -22.37, z + random() * 0.36, 0.65);
    }
    // Fine shell plating seams and short reinforcing straps.
    for (let z = -45; z <= 35; z += 3.63) {
      const x = s * 7.65;
      line([x, -28.68, z], [x, -23.18, z], 0.036, oxide);
      for (let i = 0; i < 12; i++) {
        const y = -28.56 + i * 0.46;
        line([x, y, z], [x + 0.082 * s, y, z], 0.049, i % 2 ? shade : steel);
      }
    }
    for (const y of [-25.31, -27.63])
      line([s * 7.64, y, -45.92], [s * 7.64, y, 35.96], 0.043, shade);
    for (let z = -41.5; z < 35; z += 3) {
      const x = s * 5.47;
      line([x, -23.59, z], [x, -24.6, z - 1.31], 0.1, steel);
      line([x, -23.59, z], [x, -24.6, z + 1.31], 0.1, steel);
      line([x, -24.89, z], [x, -24.89, z + 2.96], 0.055, shade);
      line([s * 4.04, -23.48, z], [s * 4.04, -23.48, z + 2.97], 0.066, pale);
      if (z > -16 && z < 33)
        for (const h of [-27.41, -26.71, -26.04]) {
          line([s * 6.55, h, z], [s * 7.32, h, z], 0.088, pale);
          line([s * 6.55, h, z], [s * 6.55, h, z + 2.91], 0.047, oxide);
        }
    }
    // Flanking access ports at the ends of the hold.
    for (const t of both) {
      const z = t === 1 ? 42.36 : -44.49;
      plate(s * 1.09, -26.06, z, 0.25, 5.49, 0.41, shade);
      ladder(s * 2.1, -28.71, z, -23.89);
      plate(s * 2.18, -24.05, z, 2.14, 1.64, 0.19, steel);
      plate(s * 3.52, -26.06, z, 0.65, 5.46, 0.23, oxide);
      plate(s * 2.26, -28.19, z, 2.16, 1.15, 0.19, shade);
    }
    // Exposed gun-tower bracing, towing bitts, aft anchor grid.
    for (const z of [-43.9, 14, 36]) {
      const x = (z < 0 ? 4.62 : z === 14 ? 5.68 : 4.93) * s;
      const r = z === 14 ? 0.77 : 0.93;
      for (const t of both) {
        line([x - r, -22.98, z + t * r], [x + r, -22.12, z + t * r], 0.064);
        line([x + r, -22.98, z + t * r], [x - r, -22.12, z + t * r], 0.064);
      }
    }
    for (const z of [-39, 17.5, 39.4]) {
      plate(5.87 * s, -22.91, z, 0.63, 0.15, 1.36, shade);
      for (const t of both) {
        cylinder(5.87 * s, -22.55, z + t * 0.36, 0.175, 0.69, steel);
        cylinder(5.87 * s, -22.18, z + t * 0.36, 0.245, 0.085, oxide);
      }
    }
    for (let i = 0; i < 11; i++) {
      const x = s * (1.52 + i * 0.363);
      line([x, -22.74, -48.74], [x, -22.74, -50.36], 0.048, pale);
    }
    for (let i = 0; i < 5; i++) {
      const z = -48.74 - i * 0.4;
      line([s * 1.52, -22.73, z], [s * 5.15, -22.73, z], 0.041, steel);
    }
    for (let z = -43; z < 34; z += 1.5) {
      if (
        (z >= -42 && z <= -39) ||
        (z >= -16 && z <= -10) ||
        (z >= 22 && z <= 33)
      )
        continue;
      plate(s * 2.72, -23.61, z, 5.44, 0.11, 0.31, steel);
    }
    // Faded runway guide strokes in front of the helicopter circle.
    for (let i = 0; i < 9; i++) {
      const mark = new THREE.BoxGeometry(0.14, 0.022, 0.92).translate(
        s * 4.81,
        -22.978,
        2 + i * 1.53,
      );
      decor.add(mark, 0xcdc4aa);
    }
  }
  ladder(-1.18, -28.8, -41.71, -22.49);
  for (const z of [-42, -39.2]) plate(0, -22.88, z, 2.91, 0.36, 0.14, oxide);
  for (let i = 0; i < 52; i++) {
    const x = (random() - 0.5) * 14.5,
      z = 17 + random() * 4.6;
    if (Math.abs(x) > 1.5) growth(x, -23, z, 0.28 + random() * 0.52);
  }
}

// The two side galleries and forward observation tubs give the uppermost
// conning station its broad, scalloped silhouette.
// https://thai-scuba.com/wp/wp-content/uploads/2015/07/19.jpg
// https://thai-scuba.com/wp/wp-content/uploads/2015/07/20.jpg
export function changMast({
  plate,
  pipe,
  cylinder,
  ladder,
  growth,
  line,
  solid,
  random,
}) {
  const circleRail = (x, y, z, r, start, end, n) => {
    for (let i = 0; i <= n; i++) {
      const a = start + ((end - start) * i) / n,
        b = start + ((end - start) * (i + 1)) / n;
      const p = (a, h) => [x + r * Math.sin(a), y + h, z + r * Math.cos(a)];
      if (i % 2 === 0) {
        pipe(p(a, 0), p(a, 1.07), 0.049, pale);
        growth(...p(a, 1), 0.44);
      }
      if (i < n)
        for (const h of [0.49, 1.04]) line(p(a, h), p(b, h), 0.047, pale);
    }
  };
  const deck = -14;
  plate(0, -11.73, -24.81, 5.91, 0.164, 4.66, pale);
  plate(0, -13.51, -22.97, 4.92, 0.97, 0.16, pale);
  plate(0, -13.51, -26.65, 4.92, 0.97, 0.16, steel);
  for (const s of both) {
    const x = 2.46 * s;
    for (const z of [-23.46, -26.18]) {
      plate(x, -13.53, z, 0.16, 0.94, 1.06, pale);
      pipe([x, -13.12, z], [x + s * 0.31, -11.76, z], 0.054, pale);
    }
    for (const t of both) {
      const z = -24.81 + t * 1.83;
      for (let i = 0; i < 4; i++) {
        const width = i * 0.82;
        pipe(
          [s * width, -13.11, z],
          [s * width * 1.113, -11.76, z + 0.28 * t],
          0.055,
          pale,
        );
      }
      line([x, -13.08, z], [0, -13.08, z], 0.06);
      line(
        [x + s * 0.31, -11.98, z + 0.23 * t],
        [0, -11.98, z + 0.23 * t],
        0.067,
        steel,
      );
    }
    // Cantilevered bridge wings with semicircular outboard ends.
    plate(s * 5.53, -14.09, -25.1, 2.35, 0.18, 2.26, pale);
    cylinder(s * 6.58, -14.09, -25.1, 1.13, 0.18, pale);
    circleRail(s * 6.58, deck, -25.1, 1.1, 0, s * Math.PI, 10);
    for (const t of both) {
      const z = -25.1 + t * 1.1;
      pipe([s * 4.39, -14, z], [s * 4.39, -12.92, z], 0.056);
      for (const h of [0.49, 1.04])
        line([s * 4.39, deck + h, z], [s * 6.58, deck + h, z], 0.043, pale);
      pipe([3.55 * s, -15.28, z], [6.12 * s, -14.18, z], 0.068, steel);
    }
    cylinder(s * 3.56, -14.09, -22.1, 1.43, 0.2, steel);
    circleRail(s * 3.56, deck, -22.1, 1.4, -1.46 * s, 1.43 * s, 12);
    cylinder(s * 3.56, -13.59, -22.1, 0.238, 0.86, steel);
    cylinder(s * 3.56, -13.13, -22.1, 0.39, 0.14, oxide);
    for (let i = 0; i < 19; i++)
      growth(
        s * (0.15 + 2.66 * random()),
        -11.68,
        -22.55 - 4.43 * random(),
        0.61,
      );
  }
  plate(0, -14.09, -21.59, 2.47, 0.18, 1.04, pale);
  plate(0, -13.55, -23.61, 2.26, 0.84, 0.61, shade);
  plate(0, -13.08, -23.61, 2.44, 0.107, 0.76, pale);
  cylinder(0, -12.93, -23.61, 0.232, 0.26, steel);

  // The after leg is vertical. The inclined braces and short transverse
  // struts converge just below the lookout platform.
  cylinder(0, -11.34, -31.07, 0.249, 11.55, steel);
  for (const s of both) {
    const p = (t) => [
      s * (2.81 - 2.39 * t),
      -16.98 + 10.94 * t,
      -29.03 - 1.56 * t,
    ];
    pipe(p(0), p(1), 0.174, steel, 0.127);
    const rear = (t) => [0.47 * s, -16.98 + 10.94 * t, -31.48];
    pipe(rear(0), rear(1), 0.101, pale);
    for (let j = 0; j < 5; j++) {
      const t = j / 5;
      pipe(p(t), rear(t), 0.073, steel);
      pipe(p(t), rear(t + 0.2), 0.064, oxide);
      if (j > 0) line(rear(t), p(t + 0.2), 0.043, pale);
    }
    for (const z of [-31.6, -30.77])
      line([s * 0.49, -16.93, z], [s * 0.49, -6.05, z], 0.046);
    pipe([3.85 * s, -13.99, -27.88], [0.26 * s, -7.79, -31.07], 0.044, shade);
    pipe([3.46 * s, -10.52, -31.31], [0.03 * s, -12.21, -31.07], 0.077);
    line([s * 3.46, -10.52, -31.31], [s * 0.44, -6.23, -31.51], 0.035);
    pipe([s * 3.42, -10.54, -31.31], [s * 3.42, -9.86, -31.31], 0.041, steel);
  }
  pipe([-3.57, -10.52, -31.31], [3.57, -10.52, -31.31], 0.125, steel);
  ladder(0, -16.97, -31.86, -5.33);
  // D-shaped platform with an open ladder well and an outward gangplank.
  const outline = new THREE.Shape();
  outline.moveTo(-1.54, -0.91);
  outline.lineTo(-1.19, -1.42);
  outline.lineTo(1.19, -1.42);
  outline.lineTo(1.54, -0.91);
  outline.lineTo(1.54, 0);
  outline.absarc(0, 0, 1.54, 0, Math.PI, false);
  outline.closePath();
  const hatch = new THREE.Path();
  hatch.moveTo(-0.53, -1.29);
  hatch.lineTo(-0.53, -0.31);
  hatch.lineTo(0.53, -0.31);
  hatch.lineTo(0.53, -1.29);
  hatch.closePath();
  outline.holes.push(hatch);
  const g = new THREE.ExtrudeGeometry(outline, {
    depth: 0.17,
    bevelEnabled: false,
    curveSegments: 17,
  });
  g.rotateX(Math.PI * 0.5).translate(0, -5.96, -31);
  solid.add(g, pale, 0.41, 0.41);
  for (const s of both) {
    circleRail(0, -5.97, -31, 1.53, s * 0.33, s * Math.PI * 0.5, 10);
    for (const x of [1.54, 1.14]) {
      const z = x === 1.54 ? -31.91 : -32.4;
      pipe([s * x, -5.97, z], [s * x, -4.91, z], 0.056);
    }
    for (const y of [-5.44, -4.93]) {
      pipe([s * 1.54, y, -31], [s * 1.54, y, -31.91], 0.048);
      pipe([s * 1.54, y, -31.91], [s * 1.14, y, -32.4], 0.048);
      pipe([s * 1.14, y, -32.4], [0, y, -32.4], 0.048);
      line([s * 0.49, y, -29.55], [s * 0.49, y, -28.46], 0.047);
    }
    pipe([s * 0.49, -5.96, -28.46], [s * 0.49, -4.88, -28.46], 0.049);
    pipe([s * 1.54, -6.12, -31], [s * 0.29, -7.59, -31.07], 0.087);
  }
  plate(0, -6.05, -29, 0.99, 0.14, 1.19, pale);
  pipe([-0.77, -6.01, -32.13], [-0.77, -3.76, -32.13], 0.059, pale, 0.034);
  // Ensign halyard and grommets. Keep the fabric clear of the ladder.
  line([0.83, -6.08, -30.06], [0.83, -8.31, -30.06], 0.031, pale);
  for (const y of [-7.06, -8.28])
    pipe([0.09, y, -31.07], [0.85, y, -30.06], 0.032);
  for (let i = 0; i < 140; i++) {
    const a = i * 2.39;
    const p =
      i < 97
        ? [
            0.222 * Math.sin(a),
            -6.24 - 10.55 * random(),
            -31.07 + 0.222 * Math.cos(a),
          ]
        : [3.46 - 6.92 * random(), -10.48, -31.31];
    growth(...p, 0.24 + random() * 0.35);
  }
}
