import { defineConfig } from "tsup"

// tsup bundles every source file into ONE dist/index.{js,cjs} — that merge silently drops each
// file's own top-level "use client" pragma (dialog.tsx, slider-field.tsx, ... all have one; the
// bundled output has zero). A Server Component importing anything from this barrel then has no
// client boundary at all, so Next resolves peer deps like react-hook-form through the
// "react-server" export condition instead of "import" — which is missing hooks (useController)
// on purpose, since hooks cannot run server-side. Real failure, itbank's app/page.tsx: "Export
// useController doesn't exist in target module ... react-server.esm.mjs". Every export here is
// interactive UI (buttons, dialogs, form fields) — none of it is meant to run server-side anyway,
// so one banner for the whole bundle is correct, not a workaround.
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  banner: {
    js: '"use client";',
  },
})
