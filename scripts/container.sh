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
On macOS, up also forwards the container bridge to Ollama on 127.0.0.1.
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

ollama_bridge_pid_file() {
  printf '%s\n' "${TMPDIR:-/tmp}/soju-ollama-bridge.pid"
}

ollama_bridge_log() {
  printf '%s\n' "${TMPDIR:-/tmp}/soju-ollama-bridge.log"
}

stop_ollama_bridge() {
  local pid_file pid
  pid_file="$(ollama_bridge_pid_file)"
  if [[ -f "$pid_file" ]]; then
    pid="$(cat "$pid_file")"
    if [[ -n "${pid:-}" ]]; then
      kill "$pid" 2>/dev/null || true
    fi
    rm -f "$pid_file"
  fi
}

backend_gateway() {
  opossum exec backend python -c 'lines=open("/proc/net/route").read().splitlines()
for line in lines[1:]:
    fields=line.split()
    if len(fields) >= 3 and fields[1] == "00000000" and fields[2] != "00000000":
        raw=int(fields[2], 16)
        print(".".join(str((raw >> shift) & 255) for shift in (0, 8, 16, 24)))
        break'
}

# Listen on the container bridge only and dial Ollama on 127.0.0.1.
start_ollama_bridge() {
  local gw pid_file pid
  if ! command -v python3 >/dev/null 2>&1; then
    echo "soju: python3 is required to reach host Ollama from containers" >&2
    return 0
  fi
  gw="$(backend_gateway 2>/dev/null | tr -d '[:space:]')" || true
  if [[ -z "${gw:-}" ]]; then
    echo "soju: backend has no IPv4 default route; host Ollama bridge not started" >&2
    return 0
  fi
  stop_ollama_bridge
  pid_file="$(ollama_bridge_pid_file)"
  # New session so the forwarder keeps running after this script exits.
  python3 -c 'import os, sys; os.setsid(); os.execvp("python3", ["python3", sys.argv[1], sys.argv[2], sys.argv[3]])' \
    "$root/scripts/ollama-bridge.py" "$gw" 11434 >>"$(ollama_bridge_log)" 2>&1 &
  pid=$!
  sleep 0.2
  if ! kill -0 "$pid" 2>/dev/null; then
    echo "soju: Ollama bridge failed to start; see $(ollama_bridge_log)" >&2
    return 0
  fi
  printf '%s\n' "$pid" >"$pid_file"
  echo "soju: forwarding ${gw}:11434 to 127.0.0.1:11434" >&2
}

dev_compose() {
  case ":${COMPOSE_FILE:-}:" in
    *:docker-compose.dev.yml:*) return 0 ;;
  esac
  return 1
}

# Dev + opossum only. Prod uses the ollama service. Docker keeps host.docker.internal.
prepare_llm_base_url() {
  local gw
  if [[ "$RUNTIME" != opossum ]] || ! dev_compose; then
    return 0
  fi
  if [[ -n "${SOJU_LLM_BASE_URL:-}" ]]; then
    return 0
  fi
  gw="$(backend_gateway 2>/dev/null | tr -d '[:space:]')" || true
  if [[ -n "${gw:-}" ]]; then
    export SOJU_LLM_BASE_URL="http://${gw}:11434"
  fi
}

# First dev up has no bridge address yet. After the network exists, point the backend at it.
align_dev_backend_url() {
  local gw current
  gw="$(backend_gateway 2>/dev/null | tr -d '[:space:]')" || true
  if [[ -z "${gw:-}" ]]; then
    return 0
  fi
  current="$(opossum exec backend printenv SOJU_LLM_BASE_URL 2>/dev/null | tr -d '[:space:]')" || true
  if [[ "$current" == "http://${gw}:11434" ]]; then
    return 0
  fi
  export SOJU_LLM_BASE_URL="http://${gw}:11434"
  opossum up --force-recreate --no-build backend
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
        if dev_compose; then
          start_ollama_bridge
          align_dev_backend_url
        fi
      fi
      ;;
  esac
}

cmd_pass() {
  local sub="$1"
  shift
  if [[ "$RUNTIME" == opossum && "$sub" == down ]]; then
    stop_ollama_bridge
  fi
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
  # Dev + opossum reaches host Ollama through the container bridge. Prod does not.
  prepare_llm_base_url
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
