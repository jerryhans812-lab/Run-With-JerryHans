import { cp, mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";
await rm("www", { recursive: true, force: true });
await mkdir("www", { recursive: true });
await cp("web", "www", { recursive: true });
await build({
  entryPoints: ["geo-bridge.js"],
  bundle: true,
  format: "iife",
  outfile: "www/geo-bridge.js",
  platform: "browser"
});
console.log("Run With Jerry 2.0 web assets prepared in www/");
