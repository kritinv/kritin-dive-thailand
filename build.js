import { createHash } from "node:crypto";
import { packPhotos } from "./scripts/photo-pack.js";
import { fieldPhotos } from "./src/ui/field-photos.js";
import { sites } from "./src/sites/sites.js";
import { build } from "esbuild";
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));

// Offline play keeps one HTML file. Hosted builds use content-addressed
// assets so the browser can skip unchanged photos, previews and JS.
const web = process.argv.includes("--web");
const out = web ? "web" : "dist";
mkdirSync(out, { recursive: true });
if (web) mkdirSync(out + "/assets", { recursive: true });
function asset(name, bytes) {
  const key = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  const path = "assets/" + key + "-" + name;
  writeFileSync(out + "/" + path, bytes);
  return "./" + path;
}
const previews = Object.fromEntries(
  readdirSync("assets/previews")
    .filter((p) => /^\d+-[a-z0-9-]+\.jpg$/.test(p))
    .map((p) => [
      parseInt(p, 10),
      web
        ? asset(p, readFileSync("assets/previews/" + p))
        : "data:image/jpeg;base64," +
          readFileSync("assets/previews/" + p).toString("base64"),
    ]),
);
for (const site of sites) {
  if (!previews[site.index])
    throw new Error("Missing preview for " + site.name);
}
const inlinePhotos = [];
const photoIndex = packPhotos(
  fieldPhotos,
  web
    ? asset
    : (_, bytes) => {
        const id = "photo-pack-" + inlinePhotos.length;
        inlinePhotos.push(
          '<script type="application/octet-stream" id="' +
            id +
            '">' +
            bytes.toString("base64") +
            "</script>",
        );
        return "#" + id;
      },
);
const bundle = await build({
  define: { __PHOTO_INDEX__: JSON.stringify(photoIndex) },
  entryPoints: ["src/game.js"],
  bundle: true,
  loader: { ".jpg": web ? "file" : "dataurl", ".txt": "text" },
  outdir: out,
  assetNames: "assets/[name]-[hash]",
  entryNames: "[name]-[hash]",
  plugins: [
    {
      name: "previews",
      setup(b) {
        b.onResolve({ filter: /^dive-previews$/ }, () => ({
          path: "thumbnails",
          namespace: "atlas",
        }));
        b.onLoad({ filter: /.*/, namespace: "atlas" }, () => ({
          contents: JSON.stringify(previews),
          loader: "json",
        }));
      },
    },
  ],
  minify: true,
  write: false,
  metafile: web,
  target: "es2020",
});
const main = bundle.outputFiles.find((f) => f.path.endsWith(".js"));
const photos = bundle.outputFiles.filter((f) => f.path.endsWith(".jpg"));
if (web) for (const file of photos) writeFileSync(file.path, file.contents);
const read = (file) => readFileSync(file, "utf8");
const font = (path) =>
  readFileSync("node_modules/" + path + ".woff2").toString("base64");
const licenses = [
  "@vercel/analytics",
  "three",
  "@fontsource-variable/manrope",
  "@fontsource/barlow-condensed",
  "@fontsource/barlow",
]
  .map((name) => read("node_modules/" + name + "/LICENSE"))
  .join("\n");
let result = read("index.html")
  .replace("/* STYLE */", () => read("src/ui/game.css"))
  .replace(
    "ATLAS_FONT",
    font("@fontsource-variable/manrope/files/manrope-latin-wght-normal"),
  );
if (web) {
  const code = asset("game.js", main.contents);
  const preload = photos
    .filter((f) =>
      /\/(rock|rock-normal|sand|coralline)-[A-Z0-9]+\.jpg$/.test(f.path),
    )
    .map(
      (f) =>
        '<link rel="preload" as="image" href="./assets/' +
        f.path.split("/").at(-1) +
        '">',
    )
    .join("\n");
  result = result
    .replace("</head>", preload + "\n</head>")
    .replace(
      /<script>\s*\/\* CODE \*\/\s*<\/script>/,
      '<script src="' + code + '"></script>',
    );
  if (result.includes("/* CODE */") || !result.includes(code))
    throw new Error("Hosted game script missing");
  for (const file of readdirSync("assets/textures").filter((name) =>
    name.endsWith(".jpg"),
  )) {
    const input = "assets/textures/" + file;
    if (
      !photos.some((photo) => {
        const output =
          bundle.metafile.outputs["web/assets/" + photo.path.split("/").at(-1)];
        return output && Object.hasOwn(output.inputs, input);
      })
    )
      throw new Error("Missing hosted texture: " + input);
  }
} else {
  result = result.replace("<body>", () => "<body>" + inlinePhotos.join(""));
  result = result.replace("/* CODE */", () =>
    main.text.replace(/<\/script/gi, "<\\/script"),
  );
}
writeFileSync(out + "/index.html", result + "\n<!--\n" + licenses + "\n-->");
