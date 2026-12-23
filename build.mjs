// Bundles src/app.tsx into one file that Spicetify can load.
//   node build.mjs              writes to Spicetify's own Extensions folder
//   node build.mjs --out=dist   writes to ./dist
// Extra flags: --minify, --watch
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { parseArgs } from "node:util";
import * as esbuild from "esbuild";

const { values: flags } = parseArgs({
  options: {
    out: { type: "string" },
    minify: { type: "boolean", default: false },
    watch: { type: "boolean", default: false },
  },
});

function extensionsFolder() {
  const configFile = execSync("spicetify -c", { encoding: "utf8" }).trim();
  return join(dirname(configFile), "Extensions");
}

const { nameId } = JSON.parse(readFileSync("src/settings.json", "utf8"));

const options = {
  stdin: { contents: 'import main from "./src/app.tsx"; main();', resolveDir: "." },
  outfile: join(flags.out ?? extensionsFolder(), `${nameId}.js`),
  bundle: true,
  minify: flags.minify,
  platform: "browser",
  logLevel: "info",
  // Spicetify sets React and ReactDOM a moment after it loads extensions: wait for both.
  banner: {
    js: "(async()=>{while(!Spicetify.React||!Spicetify.ReactDOM)await new Promise(r=>setTimeout(r,10));",
  },
  footer: { js: "})();" },
};

if (flags.watch) {
  await (await esbuild.context(options)).watch();
} else {
  await esbuild.build(options);
}
