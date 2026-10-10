#!/usr/bin/env bash
# Embebe el CODIGO FUENTE de honey-badger-react en un proyecto consumidor.
#
# Clona la libreria en una carpeta temporal, resuelve la release pedida, copia SOLO src/ al destino
# y deja anotado de que commit y version viene en <destino>/.embedded-from. No toca el node_modules
# del destino.
#
# package.json y tsconfig.json son del CONSUMIDOR: un workspace que consume el codigo fuente (p. ej.
# pnpm) necesita "private": true y un "exports" que apunte a ./src/index.ts, no al ./dist/ del paquete
# publicado. Por eso el script NUNCA los sobreescribe: de un package.json existente solo actualiza el
# campo "version" (el resto queda byte a byte igual), y solo crea un package.json minimo (modo codigo
# fuente) o copia el tsconfig.json si el destino no tiene ninguno.
#
# Uso:
#   scripts/embed.sh <destino> [version|latest|main|<sha>] [--dry-run] [--force]
#   scripts/embed.sh --check <destino>
#
#   <destino>   carpeta donde vive la copia (p. ej. ../zen-assure/shared/frontend/honey-badger-react)
#   version     X.Y.Z -> el commit "chore(release): X.Y.Z" ; latest (por defecto) -> la ultima
#               release de main ; main -> la punta de main (puede no estar publicada) ; o un sha
#   --dry-run   no escribe nada, solo muestra lo que cambiaria
#   --force     sobreescribe aunque la copia tenga cambios locales o no tenga marca de origen
#   --check     compara la version embebida con la ultima release y sale con 1 si esta desfasada
#
# Variables: HB_REPO_URL (por defecto, el remoto "origin" de este repo).
#
# La copia embebida NO debe editarse a mano: si hace falta un cambio, se hace en la libreria, se
# publica y se vuelve a ejecutar este script. Si alguien edita la copia, el script lo detecta y se
# niega a pisarla sin --force.
set -euo pipefail

SELF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_URL="${HB_REPO_URL:-$(git -C "$SELF_DIR/.." remote get-url origin 2>/dev/null || true)}"
MARK=".embedded-from"

die() { echo "error: $*" >&2; exit 2; }
# En --dry-run los bloqueos de seguridad solo avisan, para poder ver que cambiaria.
guard() { if [ "$DRY" -eq 1 ]; then echo "AVISO (bloquearia sin --dry-run): $*" >&2; else die "$*"; fi; }

DEST=""; REF="latest"; DRY=0; FORCE=0; CHECK=0
positional=()
while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --force) FORCE=1 ;;
    --check) CHECK=1 ;;
    -h|--help) sed -n '2,25p' "${BASH_SOURCE[0]}"; exit 0 ;;
    -*) die "opcion desconocida: $1" ;;
    *) positional+=("$1") ;;
  esac
  shift
done
[ "${#positional[@]}" -ge 1 ] || die "falta <destino> (usa --help)"
DEST="${positional[0]}"
[ "${#positional[@]}" -ge 2 ] && REF="${positional[1]}"
[ -n "$REPO_URL" ] || die "no se pudo determinar la URL del repo (define HB_REPO_URL)"

TMP="$(mktemp -d "${TMPDIR:-/tmp}/hb-embed.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
SRC="$TMP/repo"

echo "Clonando $REPO_URL en una carpeta temporal..."
# Clon completo (una sola conexion; el repo es pequeno) con reintentos por si la red falla.
for attempt in 1 2 3 4; do
  rm -rf "$SRC"
  git clone --quiet --no-checkout "$REPO_URL" "$SRC" && break
  [ "$attempt" -lt 4 ] || die "no se pudo clonar $REPO_URL tras $attempt intentos"
  echo "  clon fallido (intento $attempt), reintentando..." >&2; sleep $((attempt * 2))
done

version_at() { git -C "$SRC" show "$1:package.json" | sed -n 's/^[[:space:]]*"version":[[:space:]]*"\([^"]*\)".*/\1/p' | head -1; }

# Ultima release de main: el commit mas reciente "chore(release): X.Y.Z" cuya package.json diga X.Y.Z.
latest_release_sha() {
  local sha v
  for sha in $(git -C "$SRC" log origin/HEAD --format=%H --grep='^chore(release): [0-9]'); do
    v="$(version_at "$sha")"
    [ -n "$v" ] && { echo "$sha"; return; }
  done
}

resolve_ref() {
  case "$1" in
    latest) latest_release_sha ;;
    main) git -C "$SRC" rev-parse origin/HEAD ;;
    [0-9]*.[0-9]*.[0-9]*)
      local sha
      for sha in $(git -C "$SRC" log origin/HEAD --format=%H --grep="^chore(release): $1 "); do
        [ "$(version_at "$sha")" = "$1" ] && { echo "$sha"; return; }
      done ;;
    *) git -C "$SRC" rev-parse --verify --quiet "$1^{commit}" ;;
  esac
}

SHA="$(resolve_ref "$REF" || true)"
[ -n "$SHA" ] || die "no se encontro la referencia '$REF' en el repo"
VERSION="$(version_at "$SHA")"
SHORT="$(git -C "$SRC" rev-parse --short "$SHA")"

# Version embebida actualmente (si hay marca).
CUR_VERSION=""; CUR_SHA=""
if [ -f "$DEST/$MARK" ]; then
  CUR_VERSION="$(sed -n 's/^version=//p' "$DEST/$MARK")"
  CUR_SHA="$(sed -n 's/^commit=//p' "$DEST/$MARK")"
fi

if [ "$CHECK" -eq 1 ]; then
  LATEST_SHA="$(latest_release_sha)"; LATEST_V="$(version_at "$LATEST_SHA")"
  echo "Embebida : ${CUR_VERSION:-(sin marca $MARK)}${CUR_SHA:+ (${CUR_SHA:0:7})}"
  echo "Ultima   : $LATEST_V (${LATEST_SHA:0:7})"
  if [ "$CUR_VERSION" = "$LATEST_V" ]; then echo "Al dia."; exit 0; fi
  echo "DESFASADA: ejecuta scripts/embed.sh $DEST"; exit 1
fi

git -C "$SRC" checkout --quiet "$SHA"

# Proteccion contra ediciones locales: la copia debe ser identica al commit del que dice venir.
if [ -d "$DEST/src" ] && [ "$FORCE" -eq 0 ]; then
  if [ -z "$CUR_SHA" ]; then
    guard "$DEST/src existe pero no tiene marca $MARK (origen desconocido). Revisa con --dry-run y usa --force para adoptarla."
  fi
  if git -C "$SRC" cat-file -e "$CUR_SHA^{commit}" 2>/dev/null; then
    mkdir -p "$TMP/prev"; git -C "$SRC" archive "$CUR_SHA" src | tar -x -C "$TMP/prev"
    if ! diff -rq "$TMP/prev/src" "$DEST/src" >/dev/null 2>&1; then
      echo "La copia en $DEST/src tiene cambios locales respecto a ${CUR_SHA:0:7}:" >&2
      diff -rq "$TMP/prev/src" "$DEST/src" >&2 || true
      guard "no se sobreescribe sin --force (los cambios deben ir a la libreria, no a la copia)"
    fi
  fi
fi

# --checksum: solo se tocan los ficheros cuyo CONTENIDO cambia (no por fecha), asi un consumidor
# con servidor de desarrollo no recompila lo que no ha cambiado.
RSYNC=(rsync -a --checksum --delete --exclude node_modules --exclude dist --exclude .git)
[ "$DRY" -eq 1 ] && RSYNC+=(--dry-run --itemize-changes)

echo "Embebiendo ${VERSION} (${SHORT}) en $DEST"
[ -n "$CUR_VERSION" ] && echo "  antes: $CUR_VERSION (${CUR_SHA:0:7})"
mkdir -p "$DEST"
"${RSYNC[@]}" "$SRC/src/" "$DEST/src/"

# --- package.json: del consumidor. Solo se actualiza "version"; si no existe, se crea uno minimo.
if [ -f "$DEST/package.json" ]; then
  OLD_PKG_V="$(sed -n 's/^[[:space:]]*"version":[[:space:]]*"\([^"]*\)".*/\1/p' "$DEST/package.json" | head -1)"
  if [ -z "$OLD_PKG_V" ]; then
    echo "  AVISO: $DEST/package.json no tiene campo \"version\"; no se toca" >&2
  elif [ "$OLD_PKG_V" != "$VERSION" ]; then
    if [ "$DRY" -eq 1 ]; then
      echo "  cambiaria: package.json solo el campo version ($OLD_PKG_V -> $VERSION)"
    else
      # Se sustituye solo el primer "version" (conserva sangria, coma y el resto del fichero).
      awk -v v="$VERSION" '!d && /^[[:space:]]*"version":[[:space:]]*"[^"]*"/ { sub(/"version":[[:space:]]*"[^"]*"/, "\"version\": \"" v "\""); d=1 } { print }' \
        "$DEST/package.json" > "$TMP/pkg.json"
      cat "$TMP/pkg.json" > "$DEST/package.json"
    fi
  fi
else
  if [ "$DRY" -eq 1 ]; then
    echo "  crearia: package.json minimo en modo codigo fuente (el destino no tiene)"
  else
    node -e '
      const fs = require("fs");
      const lib = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const pkg = {
        name: lib.name,
        version: lib.version,
        private: true,
        description: "Codigo fuente embebido de honey-badger-react (scripts/embed.sh); no editar src/ a mano.",
        exports: { ".": { import: "./src/index.ts", types: "./src/index.ts" } },
        peerDependencies: lib.peerDependencies,
      };
      fs.writeFileSync(process.argv[2], JSON.stringify(pkg, null, 2) + "\n");
    ' "$SRC/package.json" "$DEST/package.json"
    echo "  creado package.json minimo en modo codigo fuente (revisalo: ahora es tuyo)"
  fi
fi

# --- tsconfig.json: del consumidor. Solo se copia si no existe.
if [ ! -f "$DEST/tsconfig.json" ]; then
  if [ "$DRY" -eq 1 ]; then echo "  copiaria: tsconfig.json (el destino no tiene)"; else cp "$SRC/tsconfig.json" "$DEST/tsconfig.json"; fi
fi

if [ "$DRY" -eq 1 ]; then echo "(dry-run: no se escribio nada)"; exit 0; fi

cat > "$DEST/$MARK" <<EOF
# Generado por scripts/embed.sh de honey-badger-react. NO editar a mano la copia.
repo=$REPO_URL
version=$VERSION
commit=$SHA
date=$(date -u +%Y-%m-%dT%H:%M:%SZ)
EOF
echo "Hecho: version $VERSION, commit $SHORT. Marca en $DEST/$MARK"
