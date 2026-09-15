// tsup's `bundle: false` mode (see tsup.config.ts for why) emits relative specifiers with no file
// extension ("./utils"), which is valid for TypeScript's own resolver and for bundlers (webpack,
// Turbopack) but NOT for Node's native ESM loader — Vitest hits it running against the published
// package's own dist/ directly: "Cannot find module '.../dist/utils' imported from
// .../dist/index.js". esbuild (what tsup shells out to) has no flag for this in non-bundle mode,
// so this is a small deterministic postbuild pass: for every relative specifier with no
// extension, if the sibling file exists with this format's own extension, append it.
import { readFileSync, writeFileSync, existsSync, globSync } from "fs"
import path from "path"

function fixFile(file, ext) {
  const dir = path.dirname(file)
  let src = readFileSync(file, "utf-8")
  const pattern = ext === ".cjs"
    ? /require\((["'])(\.\.?\/[^"')]+)\1\)/g
    : /(from\s+|import\s+)(["'])(\.\.?\/[^"')]+)\2/g
  src = src.replace(pattern, (match, ...args) => {
    const spec = ext === ".cjs" ? args[1] : args[2]
    if (/\.(js|cjs|json|node)$/.test(spec)) return match
    const resolved = path.join(dir, spec + ext)
    if (!existsSync(resolved)) return match
    return match.replace(spec, spec + ext)
  })
  writeFileSync(file, src)
}

for (const file of globSync("dist/**/*.js")) fixFile(file, ".js")
for (const file of globSync("dist/**/*.cjs")) fixFile(file, ".cjs")
