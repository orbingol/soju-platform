# Local development

## Requirements

Install [Docker](https://docs.docker.com/get-docker/). On a Mac, [Apple Container](https://github.com/apple/container) with [opossum](https://github.com/suruseas/opossum) is an alternative to Docker.

Use [uv](https://docs.astral.sh/uv/) from the repo root. Dev does not start nginx. The UI, API, and docs are published on their own ports.

## Run

[Poe the Poet](https://poethepoet.natn.io/) defines the tasks. Run them with `uv run poe`.

Dev does not start Ollama. Practice and Chat use Ollama already running on the host at `127.0.0.1:11434`. Docker reaches that app at `host.docker.internal`. On macOS, opossum forwards the container bridge to `127.0.0.1:11434` and does not open Ollama on the LAN.

Browser and model settings are in `docker-compose.config.yml`.

```bash
uv sync
uv run poe up
uv run poe logs --follow
uv run poe down
```

- UI: <http://localhost:14321>
- API: <http://localhost:14322>
- Docs: <http://localhost:14323>

`uv run poe up` returns after the containers start. `--build` rebuilds images first. `--setup` pulls the host models after start. Without `--setup`, `up` prints the pull command.

```bash
uv run poe setup-ollama
```

## Commands

| Command | What it does |
|---|---|
| `uv run poe up` | Start dev (detached). Optional `--build` and `--setup` |
| `uv run poe logs` | Service logs. Optional service name. `--follow` streams |
| `uv run poe down` | Stop dev. `--volumes` drops named volumes |
| `uv run poe build` | Rebuild images and exit |
| `uv run poe setup-ollama` | Pull the chat and embed models on the host |
| `uv run poe test` | Python unit and offline system tests |
| `uv run poe pre-commit` | Lint hooks |
| `uv run poe docs-serve` | Sphinx with live reload on the host (`:14323`) |

## Production

`uv run poe up --prod` is a different stack. nginx is the only published port (`:8080`). The UI, API, and docs stay on the Compose network. Ollama runs in the stack, and the backend calls `http://ollama:11434`. That port is not published on the host.

```bash
uv run poe up --prod
uv run poe setup-ollama --prod
uv run poe down --prod
```

- Site: <http://localhost:8080/>
- API: <http://localhost:8080/api>
- Docs: <http://localhost:8080/docs>

`--build` and `--setup` work here too. `--setup` pulls models into the prod Ollama volume. `uv run poe down --prod` stops this stack. `uv run poe down` does not.
