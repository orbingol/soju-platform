#!/usr/bin/env bash
# Dispatch compose commands to Docker Compose or opossum.
# SOJU_COMPOSE_RUNTIME=docker|opossum overrides detection.
# When unset, Darwin uses opossum; anything else uses docker.
# Both runtimes discover docker-compose.yml (the prod set). Callers select dev with
# COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

usage() {
  cat <<'EOF'
Usage: scripts/container.sh <command> [args]

  up [--build] [--foreground] [service...]   start detached (opossum up / docker compose up -d)
  run [args...]                              one-off container (run --rm -T for non-interactive use)
  build [args...]
  logs [args...]                             follow with logs --follow (not -f)
  ps [args...]
  stop [args...]
  down [args...]
  exec [args...]
  config [args...]
  runtime                                    print the selected runtime (docker or opossum)

SOJU_COMPOSE_RUNTIME=docker|opossum selects the runtime.
When unset, Darwin uses opossum and other systems use docker.
Dev: COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml
Production discovers docker-compose.yml; leave COMPOSE_FILE unset.
EOF
}

docker_ok() {
  command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1
}

opossum_ok() {
  command -v opossum >/dev/null 2>&1
}

select_runtime() {
  local choice="${SOJU_COMPOSE_RUNTIME:-}"
  case "$choice" in
    "")
      case "$(uname -s)" in
        Darwin)
          if opossum_ok; then
            printf '%s\n' opossum
          else
            echo "install opossum (https://suruseas.github.io/opossum/) or set SOJU_COMPOSE_RUNTIME=docker" >&2
            exit 1
          fi
          ;;
        *)
          if docker_ok; then
            printf '%s\n' docker
          else
            echo "docker compose is not installed. Install Docker or set SOJU_COMPOSE_RUNTIME=opossum." >&2
            exit 1
          fi
          ;;
      esac
      ;;
    docker)
      if ! docker_ok; then
        echo "SOJU_COMPOSE_RUNTIME=docker but docker compose is not available." >&2
        exit 1
      fi
      printf '%s\n' docker
      ;;
    opossum)
      if ! opossum_ok; then
        echo "SOJU_COMPOSE_RUNTIME=opossum but opossum is not available." >&2
        exit 1
      fi
      printf '%s\n' opossum
      ;;
    *)
      echo "SOJU_COMPOSE_RUNTIME must be docker or opossum." >&2
      exit 1
      ;;
  esac
}

cmd_up() {
  local foreground=0
  local -a args=()
  local arg
  for arg in "$@"; do
    case "$arg" in
      --foreground) foreground=1 ;;
      -d | --detach) ;;
      *) args+=("$arg") ;;
    esac
  done
  # Bash 3.2 (macOS /usr/bin/env bash) errors on "${args[@]}" when the array is empty under set -u.
  case "$RUNTIME" in
    docker)
      if ((foreground)); then
        docker compose up ${args[@]+"${args[@]}"}
      else
        docker compose up -d ${args[@]+"${args[@]}"}
      fi
      ;;
    opossum)
      if ((foreground)); then
        opossum up --foreground ${args[@]+"${args[@]}"}
      else
        opossum up ${args[@]+"${args[@]}"}
      fi
      ;;
  esac
}

cmd_pass() {
  local sub="$1"
  shift
  case "$RUNTIME" in
    docker) docker compose "$sub" "$@" ;;
    opossum) opossum "$sub" "$@" ;;
  esac
}

main() {
  if [[ $# -lt 1 || "$1" == "-h" || "$1" == "--help" || "$1" == "help" ]]; then
    usage
    return 0
  fi
  local cmd="$1"
  shift
  RUNTIME="$(select_runtime)"
  case "$cmd" in
    up) cmd_up "$@" ;;
    run | build | logs | ps | stop | down | exec | config) cmd_pass "$cmd" "$@" ;;
    runtime) printf '%s\n' "$RUNTIME" ;;
    *)
      echo "Unknown command: $cmd" >&2
      usage >&2
      return 1
      ;;
  esac
}

main "$@"
