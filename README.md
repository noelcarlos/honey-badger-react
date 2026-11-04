# @noelcarlos/honey-badger-react

Librería compartida de componentes React (primitives de `@base-ui/react` + Tailwind) usada por
las apps web de Noel Carlos. Extraída del monorepo `itbank` (`shared/frontend/honey-badger-react`)
como paquete independiente, siguiendo el mismo patrón que `nclab` para el backend: repo propio,
publicado en GitHub Packages bajo `@noelcarlos`.

## Desarrollo local

```bash
yarn install
yarn build   # dist/ (esm + cjs + .d.ts) via tsup
yarn test    # vitest + testing-library (jsdom)
```

## Consumo local sin publicar (equivalente a `mvn install` de nclab)

Mientras no haga falta publicar de verdad, cualquier repo consumidor puede usar la build local
directamente:

```bash
# en honey-badger-react
yarn build && yarn pack

# en el repo consumidor
yarn add /ruta/a/honey-badger-react/noelcarlos-honey-badger-react-v0.1.0.tgz
```

## DateInput / DateField and TimeInput / TimeField

Date and time controls with a typed entry plus a popup (calendar / list of times), built on Base UI
Popover. English only, keyboard operable, tokens only (`bg-popover`, `border-border`, `ring-ring`...).
They work standalone (no `FormProvider` needed); `DateField` / `TimeField` are the react-hook-form
wrappers (label, description and error, with `aria-invalid` / `aria-describedby` on the control).

**Fixed formats (locale independent, never the browser's):**

- Date value: ISO `yyyy-mm-dd` or `null`. Display and typed format: `dd MMM yyyy` with English month
  names, e.g. `10 Oct 2026`. Typing the ISO form (`2026-10-10`) or `10 october 2026` is accepted and
  reformatted on commit. No time zone is involved: the value is a calendar day, never a `Date`.
- Time value: `HH:mm`, 24 h, or `null`. Typing `H:mm` or `HHmm` is accepted and normalized.

The typed text is committed on blur and on Enter. Invalid text (or a date outside `min`/`max`, or a
time off the `minuteStep` grid) emits `null` and sets `aria-invalid`. The calendar starts on Monday;
keys: arrows move by day/week, Home/End go to the week start/end, PageUp/PageDown change month
(Shift: year), Enter selects, Escape closes. ArrowDown in the text input opens the popup.

```tsx
import { DateInput, DateField, TimeInput, TimeField } from "@noelcarlos/honey-badger-react"

// Standalone (controlled): an ISO date, e.g. a list filter
<DateInput
  aria-label="Started from"
  value={from}                 // string | null, "2026-10-10"
  onChange={setFrom}           // (value: string | null) => void
  min="2026-01-01"
  max="2026-12-31"
  variant="bordered"           // "underline" (default) | "bordered"
/>

<TimeInput aria-label="At" value={at} onChange={setAt} minuteStep={15} />  // "09:45"

// Inside a react-hook-form <FormProvider>
<DateField name="runOn" label="Run on" required min="2026-01-01" />
<TimeField name="runAt" label="Run at" minuteStep={5} />
```

Props (`DateInput`): `value`, `defaultValue`, `onChange`, `min`, `max`, `variant`, `disabled`,
`placeholder` (default `dd Mon yyyy`), `className`, plus any `<input>` prop (`id`, `name`, `aria-*`,
`data-*`, `onBlur`, `ref`...). `TimeInput`: the same, with `minuteStep` (1-1440, default 1) instead of
`min`/`max`; placeholder `HH:mm`. The `*Field` wrappers take `name`, `label`, `description`,
`required`, `showErrorOn`, `wrapperClassName`, `data-testid`, `onChange` and the props above.

## Publicar en GitHub Packages

Se publica solo con `git push` a `main` -- no hay ningún paso manual, ni token personal, ni
`npm publish` a mano:

1. Mergear la rama del fix/feature a `main`.
2. Subir la versión en `package.json` (semver, un commit propio tipo `chore(release): x.y.z - ...`).
3. `git push origin main`.

Eso dispara `.github/workflows/npm-publish.yml` (mismo patrón que `nclab`/`maven-publish.yml`),
que hace `yarn install && yarn publish` usando el `GITHUB_TOKEN` que Actions inyecta solo (con
`permissions: packages: write` en el workflow) -- nunca un PAT personal. Confirmar que salió bien
con `gh run list --limit 3` (o mirando la pestaña Actions en GitHub): debe verse `success` para el
commit que se acaba de subir.

## Consumir el paquete (instalar como dependencia en otro repo)

Instalar (no publicar) SÍ necesita un token en local, porque `npm`/`yarn` tienen que autenticarse
contra `npm.pkg.github.com` para descargar el paquete. El `.npmrc` de cada repo consumidor debe
tener:

```
@noelcarlos:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

(`NODE_AUTH_TOKEN`, no `GITHUB_TOKEN` -- mismo nombre que usa `actions/setup-node` y que ya usa el
`.npmrc` de este mismo repo, para no tener dos convenciones distintas.) En local, la forma más
simple de rellenar esa variable es reusar el token de la CLI de `gh` (ya autenticada, con scope
`packages`), sin escribir el token en ningún fichero:

```bash
NODE_AUTH_TOKEN=$(gh auth token) yarn install
```

Si `gh auth status` no muestra los scopes `read:packages`/`write:packages`, hace falta
`gh auth refresh -s read:packages` una vez (o un PAT clásico con `read:packages`, puesto en la
misma variable) antes de que este comando funcione.

## Embeber el código fuente en un proyecto (alternativa a instalar el paquete)

Si un consumidor necesita llevar el **código fuente** de la librería dentro de su repo en vez de
instalar el paquete, `scripts/embed.sh` lo hace de forma reproducible: clona este repo en una carpeta
temporal, resuelve una release, copia **solo `src/`** al destino (sin tocar su `node_modules`) y deja
anotado de qué versión y commit viene en `<destino>/.embedded-from`.

**`package.json` y `tsconfig.json` son del consumidor.** Un workspace que consume el código fuente
(p. ej. pnpm) necesita `"private": true` y un `exports` que apunte a `./src/index.ts`, no al `./dist/`
del paquete publicado, además de sus propias dependencias; si el script se los pisara, ningún import
de la librería resolvería. Por eso nunca los sobreescribe: de un `package.json` existente solo
actualiza el campo `version` (el resto queda byte a byte igual), y únicamente si el destino no tiene
ninguno crea uno mínimo en modo código fuente (y copia el `tsconfig.json`).

```bash
# la ultima release publicada (por defecto)
scripts/embed.sh ../zen-assure/shared/frontend/honey-badger-react
# una version concreta, o la punta de main, o un sha
scripts/embed.sh ../zen-assure/shared/frontend/honey-badger-react 0.8.1
# ver que cambiaria sin escribir nada
scripts/embed.sh ../zen-assure/shared/frontend/honey-badger-react --dry-run
# ¿esta desfasada la copia? (sale con 1 si hay una release mas nueva)
scripts/embed.sh --check ../zen-assure/shared/frontend/honey-badger-react
```

La copia embebida **no se edita a mano**: si hace falta un cambio, se hace aquí, se publica y se
vuelve a ejecutar el script. Si alguien la edita, el script lo detecta y se niega a pisarla sin
`--force`; una carpeta que no tenga `.embedded-from` también exige `--force` la primera vez.
