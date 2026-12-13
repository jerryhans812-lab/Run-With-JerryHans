import { cp, mkdir, rm, access } from "node:fs/promises";
import { build } from "esbuild";

await rm("www", { recursive: true, force: true });
await mkdir("www", { recursive: true });

const files = [
  "index.html",
  "style.css",
  "app.js",
  "gps.js",
  "manifest.webmanifest",
  "sw.js"
];

for (const file of files) {
  await cp(file, `www/${file}`);
}

try {
  await access("assets");
  await cp("assets", "www/assets", { recursive: true });
} catch {}

await build({
  entryPoints: ["geo-bridge.js"],
  bundle: true,
  format: "iife",
  outfile: "www/geo-bridge.js",
  platform: "browser"
});

console.log("Run With Jerry: build selesai!");
