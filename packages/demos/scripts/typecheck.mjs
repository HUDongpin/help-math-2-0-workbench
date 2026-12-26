// The complete source tree exceeds the default Node heap in a single tsc.
// Type-check each group of generated page programs, then check the registries,
// renderers and tests against their emitted declarations via project references.
import {execFileSync} from "node:child_process";
import {mkdtempSync, globSync, rmSync, writeFileSync} from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";

const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
const references = [];
const files = globSync("src/hfr-pages/**/*.ts").sort().map(file => "../" + file);
const temp = mkdtempSync(path.resolve(".typecheck-"));

function check(name, config) {
  const file = path.join(temp, name + ".json");
  writeFileSync(file, JSON.stringify({extends: "../tsconfig.json", ...config}));
  console.log("Type-checking", name);
  execFileSync(process.execPath, [tsc, "--project", file, "--pretty", "false", "--diagnostics"], {stdio: "inherit"});
  return {path: file};
}

try {
  const options = {composite: true, declaration: true, noEmit: false, emitDeclarationOnly: true,
    rootDir: "../src", outDir: "./types"};
  const types = check("page-types", {compilerOptions: options, include: ["../src/hfr/types.ts"]});
  references.push(types);
  console.log(`Checking ${files.length} generated page programs in groups of at most 400`);
  for (let i = 0; i < files.length; i += 400) {
    const include = files.slice(i, i + 400);
    references.push(check("pages-" + i, {compilerOptions: options, include, references: [types]}));
  }
  // Only the exact files successfully checked above are replaced by declarations.
  check("demos", {exclude: files, references});
} finally {
  rmSync(temp, {recursive: true, force: true});
}
