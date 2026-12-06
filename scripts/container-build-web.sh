#!/usr/bin/env bash
# Build the static SvelteKit site via docker/Dockerfile.web (target: build).
# Same entry point for local use and GitHub Actions.
#
# Usage:
#   scripts/container-build-web.sh                 # build image only
#   scripts/container-build-web.sh ./site-app      # build + extract /app/build into ./site-app
#
# Controllable build-args (pass as env; unset → Dockerfile defaults):
#   PUBLIC_BASE_PATH PUBLIC_TTS_ENGINE PUBLIC_AI_ENABLED PUBLIC_AI_BASE_URL
# Model/tutor/prompt/voice: backend GET /v1/soju/config/client (config.ts fallbacks).
#
# Examples:
#   scripts/container-build-web.sh
#   PUBLIC_BASE_PATH=/soju-platform scripts/container-build-web.sh ./site-app
#   PUBLIC_TTS_ENGINE=browser scripts/container-build-web.sh ./site-app
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

IMAGE_TAG="${IMAGE_TAG:-soju-web:static}"
EXTRACT_DIR="${1:-}"

build_args=(
  -f docker/Dockerfile.web
  --target build
  -t "$IMAGE_TAG"
)

# Forward any of these if set in the environment (empty string is still "set").
for var in \
  PUBLIC_BASE_PATH \
  PUBLIC_TTS_ENGINE \
  PUBLIC_AI_ENABLED \
  PUBLIC_AI_BASE_URL
do
  if [ -n "${!var+x}" ]; then
    build_args+=(--build-arg "${var}=${!var}")
  fi
done

runtime="$("$ROOT/scripts/container.sh" runtime)"

case "$runtime" in
  docker)
    docker build "${build_args[@]}" .

    if [ -n "$EXTRACT_DIR" ]; then
      mkdir -p "$EXTRACT_DIR"
      cid="$(docker create "$IMAGE_TAG")"
      trap 'docker rm -f "$cid" >/dev/null 2>&1 || true' EXIT
      docker cp "$cid:/app/build/." "$EXTRACT_DIR/"
      docker rm -f "$cid" >/dev/null
      trap - EXIT
      echo "Extracted static site to $EXTRACT_DIR"
    fi
    ;;
  opossum)
    container build "${build_args[@]}" .

    if [ -n "$EXTRACT_DIR" ]; then
      mkdir -p "$EXTRACT_DIR"
      abs="$(cd "$EXTRACT_DIR" && pwd)"
      container run --rm -v "$abs:/out" "$IMAGE_TAG" sh -c 'cp -R /app/build/. /out/'
      echo "Extracted static site to $EXTRACT_DIR"
    fi
    ;;
  *)
    echo "Unknown runtime: $runtime" >&2
    exit 1
    ;;
esac
