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

Se publica automáticamente al hacer push a `main` (ver `.github/workflows/npm-publish.yml`),
igual que `nclab`/`maven-publish.yml`. Los consumidores necesitan un `.npmrc` con:

```
@noelcarlos:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```
