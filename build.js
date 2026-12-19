import { sites } from "./src/sites/sites.js";
import { build } from "esbuild";
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));

const previews = Object.fromEntries(
  readdirSync("assets/previews")
    .filter((p) => /^\d+-[a-z0-9-]+\.jpg$/.test(p))
    .map((p) => [
      parseInt(p, 10),
      "data:image/jpeg;base64," +
        readFileSync("assets/previews/" + p).toString("base64"),
    ]),
);
for (const site of sites) {
  if (!previews[site.index])
    throw new Error("Missing preview for " + site.name);
}
const bundle = await build({
  entryPoints: ["src/game.js"],
  bundle: true,
  loader: { ".jpg": "dataurl", ".txt": "text" },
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
  target: "es2020",
});
const read = (file) => readFileSync(file, "utf8");
const font = (path) =>
  readFileSync("node_modules/" + path + ".woff2").toString("base64");
const licenses = [
  "three",
  "@fontsource-variable/manrope",
  "@fontsource/barlow-condensed",
  "@fontsource/barlow",
]
  .map((name) => read("node_modules/" + name + "/LICENSE"))
  .join("\n");
const result = read("index.html")
  .replace("/* STYLE */", () => read("src/ui/game.css"))
  .replace(
    "CONDENSED_FONT",
    font(
      "@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal",
    ),
  )
  .replace(
    "ATLAS_FONT",
    font("@fontsource-variable/manrope/files/manrope-latin-wght-normal"),
  )
  .replace(
    "BODY_FONT",
    font("@fontsource/barlow/files/barlow-latin-500-normal"),
  )
  .replace("/* CODE */", () =>
    bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  );
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", result + "\n<!--\n" + licenses + "\n-->");
