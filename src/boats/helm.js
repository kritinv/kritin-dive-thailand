import * as T from "three";
import { generator } from "../environment/terrain.js";

const navy = 0x142333,
  trim = 0xe9e7d7,
  steel = 0xa1acb1,
  teak = 0x855433;
// The labels are painted at full resolution once. Glass, brass bezels
// and the sweep hands sit at separate depths to retain parallax up close.
function display(parent, name, x, y, z, w, h, pixels, paint, circular = false) {
  if (typeof document === "undefined") return;
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = Math.round((pixels * h) / w);
  const ctx = canvas.getContext("2d");
  paint(ctx, canvas.width, canvas.height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const geometry = circular
    ? new T.CircleGeometry(w / 2, 48)
    : new T.PlaneGeometry(w, h);
  const screen = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ map, toneMapped: false }),
  );
  screen.position.set(x, y, z);
  screen.name = name;
  parent.add(screen);
  return { screen, ctx, map };
}

function scaleFace(c, w, h, compass) {
  c.translate(w / 2, h / 2);
  const face = c.createRadialGradient(-41, -104, 10, 0, 0, 260);
  face.addColorStop(0, "#394c55");
  face.addColorStop(0.7, "#142630");
  face.addColorStop(1, "#06101b");
  c.fillStyle = face;
  c.fillRect(-256, -256, 512, 512);
  c.textAlign = "center";
  c.textBaseline = "middle";
  const ticks = compass ? 72 : 32;
  for (let j = 0; j < (compass ? ticks : ticks + 1); j++) {
    const a = compass ? (j * 2 * Math.PI) / ticks : 4.7 * (j / ticks - 0.5);
    const big = j % (compass ? 9 : 4) === 0;
    c.save();
    c.rotate(a);
    c.fillStyle = (compass ? j === 0 : j >= 27) ? "#ff7852" : "#f3f3db";
    c.fillRect(big ? -5 : -2, -232, big ? 10 : 4, big ? 38 : 21);
    if (big) {
      c.font = compass ? "bold 60px sans-serif" : "bold 43px sans-serif";
      c.translate(0, -154);
      if (!compass) c.rotate(-a);
      c.fillText(
        compass
          ? ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][j / 9]
          : String(j),
        0,
        0,
      );
    }
    c.restore();
  }
  if (!compass) {
    c.font = "bold 30px sans-serif";
    c.fillStyle = "#e0e9d5";
    c.fillText("RPM", 0, 96);
    c.font = "27px sans-serif";
    c.fillText("× 100", 0, 130);
  }
}

function instruments(boat, builder, fittings, site) {
  const { box, rod, oval, line } = builder;
  const panel = new T.Group(),
    p = fittings(panel);
  panel.name = "Engine instruments";
  panel.position.set(0, 2.46, -3.988);
  panel.rotation.x = -0.29;
  boat.add(panel);
  p.box(navy, 0, 0, -0.107, 0.984, 0.386, 0.199);
  p.box(0x435463, 0, 0, 0.001, 0.951, 0.35, 0.022);
  const needles = [];
  let card;
  for (const side of [-1, 0, 1]) {
    const x = side * 0.304;
    p.ring(0x151e24, x, 0, 0.022, 0.132, 0.017);
    p.ring(side ? steel : 0xe4b058, x, 0, 0.034, 0.127, 0.009);
    const face = display(
      panel,
      side === 0
        ? "Compass card"
        : side < 0
          ? "Port tachometer"
          : "Starboard tachometer",
      x,
      0,
      0.04,
      0.242,
      0.242,
      512,
      (c, w, h) => scaleFace(c, w, h, side === 0),
      true,
    );
    if (side === 0) {
      card = face?.screen;
      p.box(0xfc6934, 0, 0.131, 0.059, 0.009, 0.048, 0.012);
    } else {
      const hand = new T.Mesh(
        new T.BoxGeometry(0.006, 0.116, 0.006).translate(0, 0.04, 0),
        new T.MeshBasicMaterial({ color: 0xff682d }),
      );
      hand.position.set(x, 0, 0.051);
      panel.add(hand);
      needles.push(hand);
      p.oval(0xd6d8cf, x, 0, 0.061, 0.012, 0.012, 0.006);
    }
    for (const s of [-1, 1]) {
      p.oval(steel, x - 0.136, s * 0.146, 0.016, 0.005, 0.005, 0.005);
      p.oval(steel, x + 0.136, s * 0.146, 0.016, 0.005, 0.005, 0.005);
    }
  }
  p.commit();
  // Marine plotter. North stays up and the triangular marker follows
  // the heading of the boat within the same coordinate frame as the chart.
  const gps = new T.Group(),
    g = fittings(gps);
  gps.position.set(-0.845, 2.465, -4.094);
  gps.rotation.x = -0.23;
  g.box(0x13212c, 0, 0, 0, 0.563, 0.34, 0.104);
  g.box(0x61777c, -0.034, 0, 0.056, 0.45, 0.288, 0.012);
  for (let i = 0; i < 4; i++)
    g.box(
      i === 3 ? 0xea6736 : 0x73888c,
      0.218,
      0.104 - i * 0.068,
      0.06,
      0.065,
      0.048,
      0.019,
    );
  for (const s of [-1, 1]) {
    g.box(navy, s * 0.293, -0.066, 0, 0.033, 0.23, 0.083);
    g.rod(steel, 0.034, [s * 0.271, 0, 0], [s * 0.326, 0, 0]);
  }
  const plot = display(
    gps,
    "Course and speed",
    -0.034,
    0,
    0.066,
    0.444,
    0.279,
    560,
    () => {},
  );
  g.commit();
  boat.add(gps);
  let updateAt = 0;
  function drawPlotter(t, yaw, speed, buoy) {
    if (!plot || t < updateAt) return;
    updateAt = t + 0.125;
    const { ctx: c, map } = plot;
    const [x, z] = site.boat;
    const pier = site.dock || [x - 6, z - 60];
    const range = Math.max(
      30,
      Math.hypot(x - pier[0], z - pier[1]),
      Math.hypot(x - buoy[0], z - buoy[1]),
    );
    c.fillStyle = "#123f53";
    c.fillRect(0, 0, 560, 354);
    c.lineWidth = 2;
    c.strokeStyle = "#326376";
    for (let i = 2; i < 352; i += 58) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i, 352);
      c.moveTo(0, i);
      c.lineTo(352, i);
      c.stroke();
    }
    c.textAlign = "center";
    c.font = "bold 29px sans-serif";
    c.fillStyle = "#e0f4f5";
    c.fillText("N", 26, 37);
    for (const [pt, color] of [
      [pier, "#ffbf71"],
      [buoy, "#61ecbc"],
    ]) {
      const u = 176 + ((pt[0] - x) * 140) / range,
        v = 176 + ((pt[1] - z) * 140) / range;
      c.beginPath();
      c.arc(u, v, 9, 0, Math.PI * 2);
      c.fillStyle = color;
      c.fill();
      if (Math.hypot(u - 176, v - 176) > 41) {
        c.font = "bold 24px sans-serif";
        c.textAlign = u > 180 ? "right" : "left";
        c.fillText(
          pt === pier ? "PIER" : "BUOY",
          u + (u > 180 ? -15 : 15),
          v + 8,
        );
      }
    }
    c.textAlign = "center";
    c.save();
    c.translate(176, 176);
    c.rotate(yaw);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -125);
    c.strokeStyle = "#87faf4";
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.moveTo(0, -28);
    c.lineTo(-19, 22);
    c.lineTo(0, 14);
    c.lineTo(19, 22);
    c.fill();
    c.restore();
    c.fillStyle = "#08202e";
    c.fillRect(352, 0, 208, 354);
    const deg = ((Math.round((yaw * 180) / Math.PI) % 360) + 360) % 360;
    for (const [label, value, top] of [
      ["HDG", String(deg).padStart(3, "0") + "°", 48],
      ["SOG  kt", (Math.abs(speed) * 1.944).toFixed(1), 219],
    ]) {
      c.font = "bold 34px sans-serif";
      c.fillStyle = "#8ccdcd";
      c.fillText(label, 456, top);
      c.font = "bold 72px monospace";
      c.fillStyle = "#ecf8eb";
      c.fillText(value, 456, top + 85);
    }
    map.needsUpdate = true;
  }
  // A radio mic on a spring cord and speaker grille on the starboard side.
  box(navy, 1.314, 2.387, -4.15, 0.569, 0.188, 0.286);
  box(0x365158, 1.315, 2.389, -4, 0.537, 0.159, 0.027);
  box(0x86cebb, 1.236, 2.409, -3.983, 0.167, 0.077, 0.017);
  for (let k = 0; k < 13; k++)
    box(0x121824, 1.394 + k * 0.013, 2.389, -3.981, 0.007, 0.102, 0.013);
  for (const x of [1.103, 1.354])
    rod(0x142233, 0.029, [x, 2.407, -3.98], [x, 2.407, -3.929]);
  box(navy, 1.735, 2.393, -4.03, 0.134, 0.218, 0.082);
  for (let j = 0; j < 6; j++)
    box(0x61717d, 1.735, 2.409 + j * 0.012, -3.985, 0.086, 0.006, 0.021);
  line(
    navy,
    0.009,
    Array.from({ length: 119 }, (_, i) => {
      const t = i / 118;
      return [
        1.73 - 0.433 * t + 0.013 * Math.sin(3 * t * 63),
        2.36 - 0.46 * Math.pow(Math.sin(t * Math.PI), 6),
        -3.99 + 0.53 * Math.sin(t * Math.PI) + 0.013 * Math.cos(t * 189),
      ];
    }),
    174,
  );
  for (let i = 0; i < 8; i++) {
    const x = -1.036 + i * 0.071;
    box(0x364755, x, 2.315, -3.862, 0.063, 0.056, 0.163);
    box(i < 2 ? 0xff8e36 : 0x34b7a1, x, 2.348, -3.9, 0.038, 0.009, 0.02);
    rod(
      steel,
      0.008,
      [x, 2.341, -3.84],
      [x, 2.39, -3.837 + (i % 3 === 0 ? 0.02 : -0.02)],
    );
    oval(
      navy,
      x,
      2.384,
      -3.837 + (i % 3 === 0 ? 0.02 : -0.02),
      0.011,
      0.016,
      0.013,
    );
  }
  return (t, speed, rpm, nav, showPlotter) => {
    if (card) card.rotation.z = nav.yaw || 0;
    needles.forEach(
      (needle, i) =>
        (needle.rotation.z = 2.35 - rpm * 0.00146875 * (1 + 0.004 * i)),
    );
    if (showPlotter || updateAt === 0)
      drawPlotter(t, nav.yaw || 0, speed, nav.buoy || site.boat);
  };
}

// Recess the service lockers and give the switchgear a dark backing so
// that the controls stay legible in the shade of the wheelhouse roof.
function cabinDetails(boat, { box, rod, oval, line, ring }) {
  const brass = 0xd9b377,
    black = 0x12212b,
    maple = 0xb18459;
  for (const s of [-1, 1]) {
    const x = 1.04 * s;
    box(0x462f20, x, 1.82, -3.614, 1.145, 0.594, 0.088);
    box(maple, x, 1.82, -3.564, 1.088, 0.549, 0.042);
    box(0x533626, x, 1.82, -3.533, 0.972, 0.429, 0.024);
    for (let k = 0; k < 7; k++)
      box(teak, x, 1.635 + k * 0.061, -3.51, 0.964, 0.053, 0.033, 0.258);
    for (const y of [1.626, 2.027]) {
      box(brass, x + 0.502 * s, y, -3.524, 0.046, 0.077, 0.038);
      oval(black, x + 0.502 * s, y, -3.501, 0.007, 0.007, 0.004);
    }
    ring(brass, x - 0.441 * s, 1.814, -3.476, 0.036, 0.007);
    oval(black, x - 0.441 * s, 1.814, -3.48, 0.029, 0.029, 0.013);
    // Window rails and enamelled grab handles alongside the sliding door.
    box(steel, s * 2.03, 2.326, -2.77, 0.101, 0.067, 4.14);
    box(teak, s * 2.036, 2.295, -2.77, 0.12, 0.049, 4.17);
    line(steel, 0.022, [
      [0.989 * s, 2.221, -0.432],
      [0.989 * s, 2.185, -0.332],
      [0.989 * s, 1.793, -0.332],
      [0.989 * s, 1.751, -0.432],
    ]);
    box(black, s * 1.49, 2.27, -0.438, 0.848, 0.051, 0.176);
    for (let j = 0; j < 7; j++)
      box(
        0x7b8c8d,
        1.519 * s,
        1.624 + 0.057 * j,
        -0.443,
        0.519,
        0.036,
        0.046,
        0.21,
      );
    for (let i = 0; i < 3; i++) {
      const z = 1.03 + i * 2.35;
      box(0x596568, 1.12 * s, 3.45, z, 0.182, 0.124, 0.988);
      box(0xfff1c9, 1.12 * s, 3.385, z, 0.147, 0.061, 0.883);
      for (const f of [-1, 1])
        box(steel, 1.12 * s, 3.39, z + f * 0.421, 0.159, 0.079, 0.037);
    }
  }
  // Backlit LCD on the fixed marine radio.
  display(
    boat,
    "Radio channel",
    1.236,
    2.41,
    -3.971,
    0.165,
    0.072,
    310,
    (c, w, h) => {
      c.fillStyle = "#95e3c8";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#154335";
      c.font = "bold 114px monospace";
      c.fillText("16", 19, 110);
      c.font = "bold 49px monospace";
      c.fillText("VHF", 185, 62);
      c.fillText("INT", 185, 111);
    },
  );
  // Paired shift gates.
  for (const s of [-1, 1]) {
    box(black, 0.73 + s * 0.065, 2.409, -3.89, 0.052, 0.012, 0.242);
    for (let k = 0; k < 5; k++)
      box(
        0xdce4ce,
        0.73 + s * 0.106,
        2.41,
        -3.974 + k * 0.042,
        0.018,
        0.014,
        0.006,
      );
  }
  // Protective edge strip and brushed hubs around the steering column.
  box(0x283a43, 0, 2.267, -3.647, 3.854, 0.032, 0.048);
  rod(steel, 0.07, [0, 2.055, -3.59], [0, 2.098, -3.414], 0.053, 18);
  ring(brass, 0, 2.067, -3.448, 0.084, 0.01);
}

function engineHatch({ box, rod, oval, line }) {
  const black = 0x111f2b,
    brass = 0xe8bb62;
  box(black, 0, 1.364, 3.63, 1.676, 0.047, 1.476, 0.021);
  for (const s of [-1, 1]) {
    // Heat exchanger, fuel rail and valve covers beneath removable grates.
    const x = s * 0.389;
    box(0x237d74, x, 1.396, 3.63, 0.361, 0.049, 1.224);
    rod(
      0x748b96,
      0.04,
      [s * 0.691, 1.399, 3.095],
      [s * 0.691, 1.399, 4.12],
      0.04,
      16,
    );
    rod(brass, 0.017, [s * 0.133, 1.408, 3.12], [s * 0.133, 1.408, 4.11]);
    for (let k = 0; k < 6; k++) {
      const z = 3.137 + k * 0.196;
      box(0x389787, x, 1.424, z, 0.291, 0.019, 0.142);
      for (const j of [-1, 1])
        oval(steel, x + j * 0.109, 1.433, z, 0.017, 0.007, 0.017);
      line(
        0xc0b793,
        0.022,
        [
          [x + s * 0.144, 1.409, z],
          [x + s * 0.22, 1.424, z + 0.044],
          [x + s * 0.291, 1.398, z + 0.05],
        ],
        5,
      );
    }
    rod(brass, 0.059, [x, 1.423, 3.136], [x, 1.443, 3.136]);
    box(steel, 0, 1.447, 3.63 + s * 0.716, 1.697, 0.048, 0.071);
    for (const z of [3.17, 4.071])
      box(0x9daba9, s * 0.817, 1.471, z, 0.104, 0.032, 0.133);
  }
  for (let i = 0; i < 23; i++) {
    const z = 2.975 + i * 0.0596;
    box(0x435361, 0, 1.453, z, 1.65, 0.024, 0.018);
    box(0x687b85, 0, 1.466, z, 1.65, 0.005, 0.007);
  }
  for (const x of [-0.817, -0.588, -0.204, 0, 0.204, 0.588, 0.817])
    box(
      x === 0 || Math.abs(x) > 0.7 ? steel : 0x435361,
      x,
      1.453,
      3.63,
      Math.abs(x) > 0.7 ? 0.062 : 0.028,
      0.041,
      1.404,
    );
  for (const x of [-0.82, 0, 0.82])
    for (const z of [2.91, 3.63, 4.35])
      oval(black, x, 1.474, z, 0.014, 0.006, 0.014);
}

export function wheelhouse(boat, builder, fittings, site) {
  const { box, rod, oval } = builder;
  if (typeof document !== "undefined") {
    // Enamel vessel name plates on the stern rail and wheelhouse.
    const plate = document.createElement("canvas");
    plate.width = 1536;
    plate.height = 188;
    const ctx = plate.getContext("2d");
    ctx.fillStyle = "#0d3445";
    ctx.fillRect(0, 0, 1536, 188);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#f5cc86";
    ctx.strokeRect(10, 10, 1516, 168);
    ctx.textAlign = "center";
    ctx.fillStyle = "#f9f2d8";
    ctx.font = "italic bold 124px Georgia, serif";
    ctx.fillText("Kritin’s Fin & Tonic", 768, 132, 1430);
    const paint = new T.CanvasTexture(plate);
    paint.colorSpace = T.SRGBColorSpace;
    paint.anisotropy = 4;
    const enamel = new T.MeshBasicMaterial({ map: paint });
    for (const [x, y, z, width] of [
      [0, 3.568, 7.384, 1.98],
      [0, 3.361, -4.826, 1.38],
      [0, 3.365, -0.418, 1.33],
    ]) {
      const sign = new T.Mesh(
        new T.PlaneGeometry(width, (width * 188) / 1536),
        enamel,
      );
      sign.position.set(x, y, z);
      sign.name = "Kritin’s Fin & Tonic";
      boat.add(sign);
    }
  }
  box(trim, 0, 1.83, -4.91, 4.37, 1.06, 0.14);
  box(trim, 0, 3.36, -4.91, 4.37, 0.22, 0.14);
  box(teak, 0, 2.32, -4.89, 4.35, 0.09, 0.2);
  for (const s of [-1, 1]) {
    box(trim, s * 2.11, 1.83, -2.7, 0.13, 1.06, 4.49);
    box(trim, s * 2.11, 3.36, -2.7, 0.13, 0.22, 4.49);
    box(trim, s * 1.535, 2.38, -0.53, 1.26, 2.16, 0.13);
    box(teak, s * 0.92, 2.38, -0.46, 0.065, 2.16, 0.16);
    box(navy, s * 1.48, 2.77, -0.45, 0.72, 0.8, 0.08);
    box(0x315260, s * 1.48, 2.77, -0.39, 0.64, 0.72, 0.04);
    for (let i = 0; i < 5; i++)
      box(trim, s * 2.12, 2.78, -4.85 + i * 1.08, 0.13, 1, 0.077);
    rod(navy, 0.011, [s * 1.9, 2.35, -4.98], [s * 1.37, 2.86, -5]);
    rod(navy, 0.012, [s * 1.7, 2.68, -5], [s * 1.08, 3, -5]);
  }
  for (const x of [-2, -1.03, 1.03, 2])
    box(navy, x, 2.8, -4.9, 0.075, 0.94, 0.12);
  box(teak, 0, 1.79, -4.13, 3.8, 0.93, 0.96);
  box(navy, 0, 2.17, -4.15, 3.91, 0.25, 0.97);
  box(steel, 0, 2.174, -3.665, 3.86, 0.037, 0.037);

  box(0x473e33, 0, 2.057, -3.6, 0.24, 0.19, 0.28);
  cabinDetails(boat, builder);
  const updateInstruments = instruments(boat, builder, fittings, site);
  const wheel = new T.Group(),
    w = fittings(wheel);
  w.ring(navy, 0, 0, 0, 0.29, 0.024);
  w.ring(steel, 0, 0, 0, 0.269, 0.007);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    w.rod(
      steel,
      0.012,
      [0, 0, -0.065],
      [0.27 * Math.cos(a), 0.27 * Math.sin(a), 0],
    );
  }
  w.oval(teak, 0, 0, -0.01, 0.081, 0.081, 0.067);
  w.ring(steel, 0, 0, 0.034, 0.058, 0.005);
  w.oval(navy, 0, 0.288, 0.04, 0.038, 0.038, 0.056);
  w.oval(0xc39e62, 0, 0, 0.052, 0.027, 0.027, 0.011);
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    w.oval(
      steel,
      0.05 * Math.cos(a),
      0.05 * Math.sin(a),
      0.043,
      0.004,
      0.004,
      0.005,
    );
    w.oval(
      0x303741,
      0.29 * Math.cos(a),
      0.29 * Math.sin(a),
      0.009,
      0.025,
      0.025,
      0.017,
    );
  }
  w.commit();
  wheel.position.set(0, 2.091, -3.4);
  wheel.rotation.x = -0.36;
  wheel.name = "Helm wheel";
  boat.add(wheel);
  box(steel, 0.73, 2.33, -3.89, 0.27, 0.15, 0.31);
  const levers = new T.Group(),
    l = fittings(levers);
  for (const s of [-1, 1]) {
    l.rod(steel, 0.016, [s * 0.065, 0, 0], [s * 0.065, 0.21, 0]);
    l.oval(s < 0 ? 0xbf4024 : navy, s * 0.065, 0.21, 0, 0.049, 0.039, 0.044);
  }
  l.commit();
  levers.position.set(0.73, 2.38, -3.89);
  boat.add(levers);

  // Weathered boards in the cylinder aisle and a louvred engine hatch.
  for (let i = 0; i < 24; i++) {
    const x = (i - 11.5) * 0.164;
    box(
      [0xa98059, 0xb0845e, 0xc0976b, 0xa5784d][i % 4],
      x,
      1.34,
      1.84,
      0.16,
      0.046,
      11.45,
      0.021,
    );
    for (const z of [-2, 1, 4, 7])
      oval(0x826045, x, 1.367 - 0.021 * (z - 1.84), z, 0.009, 0.004, 0.009);
  }
  engineHatch(builder);
  // Staggered butt joints and dark caulking in the teak walkway.
  for (let j = 0; j < 25; j++) {
    const x = (j - 12) * 0.164;
    box(0x433527, x, 1.361, 1.84, 0.006, 0.006, 11.45, 0.021);
    if (j === 24) continue;
    for (let i = 0; i < 3; i++) {
      const z = -3.1 + 3.49 * i + ((j * 1.28) % 3.49);
      if (z > 7.48 || (Math.abs(z - 3.63) < 0.79 && Math.abs(x) < 0.94))
        continue;
      const y = 1.364 - 0.021 * (z - 1.84);
      box(0x413228, x + 0.082, y, z, 0.16, 0.006, 0.009, 0.021);
      for (const t of [-1, 1])
        oval(
          0x5a4837,
          x + 0.082 + 0.051 * t,
          y + 0.002,
          z + 0.029,
          0.008,
          0.004,
          0.008,
        );
    }
  }
  const gangway = new T.Group(),
    g = fittings(gangway);
  for (let i = 0; i < 15; i++)
    g.box(
      i % 2 ? teak : 0xc29463,
      -1.94 - i * 0.122,
      1.18 - i * 0.034,
      8.1,
      0.119,
      0.057,
      1.23,
    );
  for (const z of [7.52, 8.68]) {
    g.rod(steel, 0.028, [-2, 1.18, z], [-2, 2, z]);
    g.rod(steel, 0.028, [-3.62, 0.72, z], [-3.62, 1.54, z]);
    g.rod(trim, 0.026, [-2, 2, z], [-3.62, 1.54, z]);
  }
  g.commit();
  gangway.name = "Boarding gangway";
  boat.add(gangway);
  return (speed, rudder, rpm, nav, t, showPlotter) => {
    wheel.rotation.z = -rudder * 2.7;
    levers.rotation.x = -speed * 0.058;
    updateInstruments(t, speed, rpm, nav, showPlotter);
    gangway.visible = !!nav.docked;
  };
}

// Keep the foam in world coordinates so a turn leaves a curved trail.
export function propWash(scene) {
  const random = generator(390),
    n = 980;
  const points = new Float32Array(n * 3),
    size = new Float32Array(n);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(points, 3));
  geo.setAttribute("diameter", new T.BufferAttribute(size, 1));
  const foam = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float diameter; varying float alpha;void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
    gl_PointSize=clamp(diameter*460./max(1.,-p.z),1.,52.);alpha=min(1.,diameter*4.);}`,
      fragmentShader: `varying float alpha;void main(){vec2 q=gl_PointCoord*2.-1.;
    gl_FragColor=vec4(.82,.98,1.,.52*alpha*(1.-smoothstep(.12,1.,dot(q,q))));}`,
    }),
  );
  foam.renderOrder = 3;
  foam.name = "Propeller wash and entry spray";
  foam.frustumCulled = false;
  scene.add(foam);
  const drops = Array.from({ length: n }, () => ({ life: 0 }));
  let index = 0,
    credit = 0;
  function drop(x, z, vx, vz, up, life, r) {
    Object.assign(drops[index], { x, z, vx, vz, up, life, r, age: 0 });
    index = (index + 1) % n;
  }
  scene.userData.splash = (x, z) => {
    for (let i = 0; i < 210; i++) {
      const a = random() * 6.283,
        r = 0.5 + random() * 1.8;
      drop(
        x,
        z,
        Math.cos(a) * r,
        Math.sin(a) * r,
        random() * 4,
        0.6 + random() * 0.7,
        0.04 + 0.12 * random(),
      );
    }
  };
  return (dt, speed, x, z, yaw) => {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    credit += Math.min(340, Math.abs(speed) * 41) * dt;
    while (credit >= 1) {
      credit--;
      const sign = random() < 0.5 ? -1 : 1;
      const side = sign * (0.44 + random() * 1.52),
        push = sign * random() * 1.64;
      const aft = 8.8 + random(),
        v = Math.sign(speed) * random() * 2;
      drop(
        x + side * c - aft * s,
        z + side * s + aft * c,
        push * c - v * s,
        push * s + v * c,
        random() * 1.6,
        1.2 + random() * 2.2,
        0.15 + 0.61 * random(),
      );
    }
    let count = 0;
    for (const d of drops) {
      if (d.age === undefined || d.age >= d.life) continue;
      const a = (d.age += dt);
      points[3 * count] = d.x + d.vx * a;
      points[3 * count + 1] =
        0.108 +
        Math.max(0, a * (d.up - 4.9 * a)) +
        0.04 * Math.cos(a * 3 + d.x);
      points[3 * count + 2] = d.z + d.vz * a;
      size[count++] = d.r * Math.max(0, 1 - a / d.life);
    }
    geo.setDrawRange(0, count);
    geo.attributes.position.needsUpdate =
      geo.attributes.diameter.needsUpdate = true;
    foam.visible = count > 0;
  };
}
