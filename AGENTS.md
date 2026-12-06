# Agent instructions

## Context

Soju (소주) is a Korean language learning platform.
These notes are for contributors and coding agents (Cursor, Copilot, Claude Code, OpenCode, and similar).

## Local instructions (optional)

If an `AGENTS.local.md` file exists at the repository root, agents **should also read** it as supplementary guidance.

- `AGENTS.local.md` is **additive only**. It must not override, weaken, or contradict the rules in `AGENTS.md`. If a conflict appears, `AGENTS.md` wins.
- Treat it as personal or machine-local notes (shortcuts, environment quirks, in-flight context).
- If the file is absent, ignore it silently—do not ask the user to create one.
- A starter template is committed at [`AGENTS.local.md-example`](AGENTS.local.md-example); copy it to `AGENTS.local.md` and edit as needed (`cp AGENTS.local.md-example AGENTS.local.md`).

## Guardrails

- Do not assume. Ask when a choice is open. If these instructions conflict with the user prompt, say so and offer options.
- Keep diffs focused. Change only what the task requires, and match existing patterns in the touched area.
- If a request is ambiguous or would require broad refactors, stop and ask rather than guessing.
- Commit and open pull requests only when the user asks. Open a draft and leave the merge to the user. Never merge a pull request.
- Always work on a branch. Never work on the default branch. If the checkout is the default branch, ask.
- Do not install packages or other software on the user's computer, and do not run host setup (`container system start`, `sudo`, package managers, installers). Ask the user to run those commands, and leave the method to them. `uv` is the host tool for project commands. Node and npm stay in the container.
- When something fails, report it and suggest how to fix it.
- Keep the final report brief, and include the important details.

## Stack

- Backend: Python 3.12, FastAPI, uv, poe.
- Web: SvelteKit 3 (Svelte 5), TypeScript 6.x (hold until `svelte-check` accepts 7), Vite 8, Vitest 5, vendored Pico CSS 2.1.1 (`apps/web/static/vendor/`).
- Images: `node:24-alpine` (web), `python:3.12-slim` (backend and docs), `nginx:alpine`.
- Do not add `svelte.config.js`. The config lives in `apps/web/vite.config.ts`. `#lib` is the `src/lib` alias.

## Requirements

Use **uv** for Python and **poe-the-poet** for repo tasks (`uv run poe <task>`).

- Install deps: `uv sync`
- If `.venv` is missing or imports fail, ask the user to run that first.
- If **`uv` is not installed** (command not found), ask the user to install it. Do **not** install it yourself, and do not choose the method. [uv](https://docs.astral.sh/uv/) is one option.

On macOS the container runtime is Apple `container` with [opossum](https://suruseas.github.io/opossum/). On Linux and WSL it is Docker Compose. Native Windows users run `docker compose` directly.

Do **not** run `npm install` on the host. Use the `web_node_modules` compose volume. If `apps/web/node_modules/` exists locally, delete it.

## Execution

Container commands go through [`scripts/container.sh`](scripts/container.sh). `SOJU_COMPOSE_RUNTIME=docker` or `SOJU_COMPOSE_RUNTIME=opossum` overrides the choice. When unset, macOS uses opossum and Linux and WSL use Docker Compose.

Use `uv run poe up` for dev and `uv run poe up --prod` for prod. Both take optional `--build` and `--setup` (pull models after start). `uv run poe logs` watches the stack. `uv run poe down` stops dev; `uv run poe down --prod` stops prod. Poe calls `scripts/container.sh`. The script takes the subcommand first, so do not pass `-f` to it. Browser and model settings live in `docker-compose.config.yml`, which `docker-compose.yml` includes. Dev still selects `COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml` when a command has no poe task.

`up` is detached. Watch logs with `uv run poe logs [service] --follow`. Stop with `uv run poe down` or `uv run poe down --prod`.

One-time macOS setup is for the user to run if the runtime is not ready. Ask them to run `container system start`, then `sudo container system dns create opossum`. Do not run those commands. Prod (`uv run poe up --prod`) runs Ollama in the stack at `http://ollama:11434`. Dev (`uv run poe up`) does not start that service. On Docker, dev uses `host.docker.internal`. On opossum, dev forwards the container bridge to Ollama on `127.0.0.1` and does not publish it on the LAN.

Native Windows runs Compose directly: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d`, and the same `-f` pair for `down` and `build`.

Set `COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml` for dev one-off `web` commands (`npm run format`, `npm test`, `npm run check`) when the script does not get it from poe.

## Quick commands

Assume Python commands run as `uv run …` or `uv run poe …` unless the venv is already active.

| Goal | Command |
|------|---------|
| Validate all data | `uv run poe soju-validate` |
| Lint / pre-commit | `uv run poe lint` / `uv run poe pre-commit` |
| Web format | `COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml scripts/container.sh run --rm -T --no-deps web npm run format` |
| Validate in a container | `uv run poe cli` (alias of `container-cli`) e.g. `validate-schemas` · full suite: `scripts/container.sh run --rm -T --no-deps backend poe soju-validate` |
| Web (dev) | `uv run poe container-up-dev` (alias `up`) → UI :14321, API :14322, docs :14323 (no nginx). Detached. |
| Web (prod) | `uv run poe up --prod` → http://localhost:8080/ (API `/api`, docs `/docs`). Detached. Native Windows: `docker compose up -d`. |
| Logs | `uv run poe logs` (alias of `container-logs`; optional service; `--follow` to stream) |
| Web (stop) | `uv run poe down` · `--prod` for the prod stack · `--volumes` to drop named volumes |
| Rebuild images | `uv run poe container-build` (alias `build`; web + backend + docs + nginx; exits when done) |
| Pull Ollama models | `uv run poe setup-ollama` · `--prod` into the running prod container |
| Import words (JSON) | `cat records.json \| uv run soju import words --topic <id> --stdin-json` |
| Import verbs (JSON) | `cat verbs.json \| uv run soju import verbs --stdin-json` |
| Assign course levels | `uv run soju levels set --level 1A --all-unassigned` · `--kind grammar` |
| Promote local words | `uv run soju promote --topic <id>` |
| Backend API (host) | `uv run soju backend --config docker/soju/backend.dev.yaml` |
| CLI help | `uv run soju --help` · `uv run soju <subcommand> --help` |
| Python tests | `uv run poe test` (unit + offline system; skips LLM) |
| System / LLM / coverage | `uv run poe test-system` · `uv run poe test-llm` · `uv run poe test-all` · `uv run poe test-coverage` |
| Build embedding cache | `uv run poe soju-embed-index` (requires Ollama + embed model) |
| Build / serve docs | `uv run poe docs` · `uv run poe docs-serve` (host live :14323; Compose prod: http://localhost:8080/docs/) |

Docker Compose **project name:** `soju` (`name: soju` in `docker-compose.yml`). Containers use the `soju-` prefix; named volumes use `soju_`.

## Preview

- Dev UI: <http://localhost:14321>
- Dev API: <http://localhost:14322> (`/health`)
- Dev docs: <http://localhost:14323>
- Prod: <http://localhost:8080> (`/`, `/api/`, `/docs/`)

## Surfaces

- `apps/web/` — web app
- `src/soju/cli/` — CLI
- `src/soju/services/` — services
- `src/soju/backend/` — FastAPI API (do not revive `docker/piper`)
- `data/content/registry/` — vocabulary registry and examples
- `data/content/topics/` — `manifest.yaml` and `<id>/topic.yaml` entry lists
- `data/content/grammar/` — manifest and `patterns/`
- `data/content/verbs/forms/` — verb forms
- `docker/` — images, Compose files, and backend config
- `scripts/` — `container.sh`
- `docs/soju/` — Sphinx user guide (`development/`, `cli/`)

## Python CLI

One console entry is installed by `uv sync`: **`soju`**. Invoke as `uv run soju <subcommand> …`. Details: `docs/soju/cli/` (Sphinx: `uv run poe docs-serve`).

| Subcommand | Role |
|------------|------|
| **`import words` / `import verbs`** | **Only write path** for registry words/verbs (examples, topic refs, verb forms) |
| **`levels`** | List/assign course `level` on vocabulary or grammar (`--kind`); omit = unassigned |
| **`promote`** | Promote `local: true` topic entries into the registry |
| **`validate-schemas`** | JSON Schema check over data files (in `poe soju-validate`) |
| **`align`** | Verb forms ↔ registry alignment (in `poe soju-validate`) |
| **`registry`** | UUID / refs / **sense uniqueness** / unknown vocab or grammar `level` ids (in `poe soju-validate`) |
| **`translate-words`** | Plain-text list → import JSON via Ollama (`poe soju-translate-words`) |
| **`fill-examples`** | Generate missing noun/verb examples (Ollama or `--local`) |
| **`fill-verbs`** | Fill missing verb conjugation forms |
| **`embed-index`** | Build Ollama embedding cache for Practice retrieval (`data/cache/embeddings/`) |
| **`backend`** | Run FastAPI Soju API (LLM proxy + TTS) |

**Poe shortcuts:** `soju-validate`, `soju-validate-schemas`, `soju-validate-align`, `soju-validate-registry`, `soju-import-words`, `soju-import-verbs`, `soju-translate-words`, `soju-embed-index`, `up` (`--prod`), `down` (`--prod`), `build`, `logs`, `cli`, `container-up-dev`, `container-down-dev`, `container-up-prod`, `container-down-prod`, `container-cli`, `test`, `test-coverage`, `pre-commit`, `lint`, `docs`, `docs-serve`, `setup-ollama`.

## Documentation

- [README.md](README.md) — project overview (non-technical)
- `docs/soju/` — Sphinx user guide (Furo, `.rst`): `development/` + `cli/`; `uv run poe docs` / `docs-serve`

## Default workflow

### Boundaries

- Keep diffs focused: change only what the task requires; match existing patterns in the touched area.
- **Never hand-edit** canonical vocabulary under `data/content/registry/`, `data/content/topics/*/topic.yaml` (entry lists), `data/content/verbs/forms/`, or examples. Use **`soju import`** (and **`soju promote`** when promoting locals) instead.
- **Course levels:** stamp/retag vocabulary and grammar via **`soju levels`** (`--kind vocabulary|grammar`). Do not mass-edit `level` fields by hand. Import may set optional `--level` / per-record `level` for new vocab (omit = unassigned).
- Topics: `data/content/topics/manifest.yaml` (files at `topics/<id>/topic.yaml`). Grammar: `data/content/grammar/` (manifest + `patterns/`). Web app: `apps/web/`. Backend API: `src/soju/backend/` (do **not** revive `docker/piper`).
- Registry uniqueness is **hangul + English meaning** (homonyms allowed). Optional `visibility: hidden` + `type: phrase` hides practice sentences from Word types/Flashcards; Practice/chat still see them.
- If a request is ambiguous or would require broad refactors, **stop and ask** rather than guessing.
- **Python imports / exports:** A module (or package `__init__.py`) may export names it **defines** (classes, functions, constants, factories owned by that file). That is normal and convenient. Do **not** passthrough-re-export: module A must not `from B import X` and then expose `X` as part of A's public API (`__all__`, or an implied package surface) solely so callers can write `from A import X` instead of `from B import X`. Callers import from the module that owns the symbol. Passthrough barrels hide dependency edges and invite cyclic imports.

### Steps

1. **Environment:** `uv sync` before running Python CLIs or validation.
2. **Vocabulary changes:** follow [Vocabulary writes](#vocabulary-writes)—always end with `uv run poe soju-validate` (or `uv run poe container-cli …`).
3. **Web UI:** place app code under `apps/web/`; data from `DATA_DIR` (`./data` on host, `/data` in Docker).
4. **Python tooling:** place CLI code under `src/soju/cli/`; services under `src/soju/services/`.
5. **Before finishing:** `uv run poe soju-validate` after any `data/` change; run web tests in a container (`scripts/container.sh`) when touching `apps/web/src/lib/`.

## Vocabulary writes

**`soju import` is the only supported write path** for canonical vocabulary. It updates the registry, examples store, and topic/verb files atomically.

### What agents must not do

- Edit `data/content/registry/vocabulary.yaml`, `data/content/registry/examples.yaml`, topic entry lists under `data/content/topics/`, or `data/content/verbs/forms/` by hand.
- Mass-edit vocabulary or grammar `level` fields by hand — use `soju levels` (or import `--level` for new vocab).
- Change `data/content/topics/manifest.yaml` or `data/content/grammar/manifest.yaml` unless the user asks (or the task clearly requires a new topic/pattern).
- Skip validation after an import.

### Words (`soju import words`)

| Mode | When to use | Command |
|------|-------------|---------|
| **New words** | Full records with hangul, romanization, english | `cat records.json \| uv run soju import words --topic <id> --stdin-json` |
| **Preview** | Before writing | add `--dry-run` |
| **Merge examples only** | Plain-text file; word **must already exist** | `uv run soju import words --topic <id> --file scratch/words.txt` |
| **From staging** | Reviewed staging YAML | `uv run soju import words --from-staging data/staging/vocabulary-candidates.yaml --topic <id>` |

- **`--topic`** — id from `data/content/topics/manifest.yaml` (e.g. `common`, `family`).
- **`--section`** — required when the topic has multiple sections.
- **`--stdin-json`** — JSON array or `{"records": [...]}`. Required for **new** words.
- **`--level`** — optional course id from `data/content/levels.yaml`; per-record `level` wins. Omit = **unassigned**.
- Optional record fields: `type`, `examples`, `visibility` (`hidden`), `grammar_pattern`, `level`.

**Record shape:** `hangul`, `romanization`, `english`; optional `examples` as `[{ "hangul", "english" }]`. Romanization: Revised Romanization, lowercase, hyphenated (`hak-gyo`).

### Course levels (`soju levels`)

```bash
uv run soju levels list-unassigned
uv run soju levels set --level 1A --all-unassigned
uv run soju levels set --kind grammar --level 1A --all-unassigned
uv run soju levels set --level 1B --id <uuid>
```

Selection: `--all-unassigned` **or** `--id` / `--ids-file` (not mixed). Use `--force` to overwrite an existing tag.

### Verbs (`soju import verbs`)

```bash
cat verbs.json | uv run soju import verbs --stdin-json
```

Each record needs `hangul`, `romanization`, `english`, `forms` (present/past/future × casual_polite/formal_polite); optional nested `examples`. Always use **`--stdin-json`**. Optional `--level` / per-record `level` same as words.

### Promote local entries (`soju promote`)

```bash
uv run soju promote --topic <id>
uv run soju promote --topic <id> --dry-run
```

### Required follow-up

```bash
uv run poe soju-validate
```

Or: `scripts/container.sh run --rm -T --no-deps backend poe soju-validate`

## Tasks common to all workflows

- Run `uv run poe soju-validate` after any change under `data/`.
- Web unit tests: `apps/web/src/lib/` (`*.test.ts`); run in a container: `scripts/container.sh run --rm -T --no-deps web npm test`.
- Python unit tests: `uv run poe test`.
- Prefer the catalog above; expand flags/options from `docs/soju/cli/` or `uv run soju <subcommand> --help`.

## Verification

- After any change under `data/`, run `uv run poe soju-validate`.
- Run `uv run poe test` and `uv run poe pre-commit`.
- Web tests: `COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml scripts/container.sh run --rm -T --no-deps web npm test`
- Web check, the same way: `COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml scripts/container.sh run --rm -T --no-deps web npm run check`

## Skills

- `app-import-words` — parse a word list and import it into the common topic
- `app-import-words-to` — same import into a named topic
- `app-import-verbs` — parse a verb list and import full conjugations
- `app-import-staging` — import reviewed staging vocabulary into a topic
- `app-promote-local` — promote `local: true` topic entries into the registry
- `app-translate-words` — turn a word list into import JSON with Ollama, then import
- `app-embed-index` — rebuild the Practice embedding cache
- `tool-commit-changes` — split work into ordered commits on a branch
- `tool-create-pull-request` — open a draft pull request after pre-commit passes, push follow-up commits when one exists, and leave the merge to the user
- `tool-bump-versions` — action SHAs, pre-commit hook revisions, and image tags
- `tool-dependency-check` — host git, GitHub CLI, uv, and a container runtime (opossum or Docker Compose)
