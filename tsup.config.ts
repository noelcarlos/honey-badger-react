import { defineConfig } from "tsup"

// A single bundled dist/index.{js,cjs} merges every source file into one module, and a directive
// prologue only means anything as literally the first statement of A module — so bundling can
// only keep ONE file's "use client" (or drop all of them, which is what plain `bundle: true` did).
// A blanket banner on the merged file "fixed" that but broke the opposite case: `buttonVariants`
// (button.tsx, a plain cva() string generator, no "use client" in source, meant to be callable
// from a Server Component's className=) got dragged into the SAME merged/banner-tagged module as
// `Button` (which wraps @base-ui/react's own client component) and every hook-based field. Next's
// RSC guard then refused to let a Server Component (itbank's app/page.tsx) CALL buttonVariants()
// at all, since the whole module now read as client-only.
//
// `bundle: false` compiles each source file on its own — dist/ mirrors src/, cross-file imports
// stay as real ES module references instead of being inlined, and each file's OWN top-level
// directive (or lack of one) survives untouched. dialog.tsx and slider-field.tsx keep their real
// "use client"; button.tsx keeps having none, so buttonVariants stays a plain server-callable
// function while Button (rendered as JSX, never called) still gets its client boundary from
// @base-ui/react's own primitive further down the chain.
export default defineConfig({
  entry: ["src/**/*.ts", "src/**/*.tsx"],
  format: ["esm", "cjs"],
  dts: true,
  bundle: false,
})
