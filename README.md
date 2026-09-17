# @noelcarlos/honey-badger-react

Librería compartida de componentes React (primitives de `@base-ui/react` + Tailwind) usada por
las apps web de Noel Carlos. Extraída del monorepo `itbank` (`shared/frontend/honey-badger-react`)
como paquete independiente, siguiendo el mismo patrón que `nclab` para el backend: repo propio,
publicado en GitHub Packages bajo `@noelcarlos`.

## Desarrollo local

```bash
yarn install
yarn build   # dist/ (esm + cjs + .d.ts) via tsup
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
