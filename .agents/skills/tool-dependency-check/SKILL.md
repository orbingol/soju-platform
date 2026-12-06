---
name: tool-dependency-check
description: >-
  Checks that the host has git, the GitHub CLI, uv, and a container runtime (opossum or Docker Compose) for the skills in this repo.
  Use when checking host dependencies, before running skills, or when a skill fails because a command is missing.
  Does not install software. Suggests how to install what is missing.
---

# Check host dependencies

From the repository root. Do not install anything. Report each tool as present or missing, and give an install suggestion only for what is missing.

Node and npm stay off the host. The web app runs in a container. Do not suggest `npm install`. Python, poe, pytest, and pre-commit run through `uv`. Do not suggest installing Python or pre-commit separately.

## Check

```bash
command -v git
command -v gh
gh auth status
command -v uv
test -d .venv
uname -s
printf 'SOJU_COMPOSE_RUNTIME=%s\n' "${SOJU_COMPOSE_RUNTIME-}"
```

A missing `command -v` means that tool is absent. `gh auth status` fails when the CLI is installed but not logged in. A missing `.venv` means `uv sync` has not been run.

Then check the container runtime this host will use. `SOJU_COMPOSE_RUNTIME=docker` or `SOJU_COMPOSE_RUNTIME=opossum` overrides detection. When the variable is unset, macOS (`Darwin`) uses opossum and every other system uses Docker Compose.

On macOS, when `SOJU_COMPOSE_RUNTIME` is unset or `opossum`:

```bash
command -v opossum
command -v container
```

When `SOJU_COMPOSE_RUNTIME=docker` (including on macOS), and on Linux, WSL, and Windows when the variable is unset:

```bash
command -v docker && docker compose version
```

When `SOJU_COMPOSE_RUNTIME=opossum` on a non-macOS host:

```bash
command -v opossum
```

A failing `docker compose version` means Docker Compose is absent. Report that only when this host requires Docker Compose.

## Required

- `git` — `tool-commit-changes` and `tool-create-pull-request`. Ask the user to install it. [git-scm.com/downloads](https://git-scm.com/downloads) is one option. Do not install it yourself.
- `gh` — `tool-create-pull-request` and `tool-bump-versions`. Ask the user to install it. [cli.github.com](https://cli.github.com/) is one option. Then they can run `gh auth login`. Do not install it or run `gh auth login` yourself.
- `uv` — pre-commit, tests, and the import skills (`app-import-words`, `app-import-words-to`, `app-import-verbs`, `app-import-staging`, `app-promote-local`, `app-translate-words`, `app-embed-index`). Ask the user to install it. [docs.astral.sh/uv](https://docs.astral.sh/uv/) is one option. Do not install it yourself.
- Container runtime — the web app, `uv run poe container-cli`, and image checks in `tool-bump-versions`.
  - macOS, when `SOJU_COMPOSE_RUNTIME` is unset or `opossum`: `opossum` and `container`. Ask the user to install them. [suruseas.github.io/opossum](https://suruseas.github.io/opossum/) and [github.com/apple/container](https://github.com/apple/container) are options. Do not install them yourself.
  - `SOJU_COMPOSE_RUNTIME=docker`, or Linux, WSL, and Windows when the variable is unset: `docker compose`. Ask the user to install it. [docs.docker.com/get-docker](https://docs.docker.com/get-docker/) is one option. Do not install it yourself.
  - `SOJU_COMPOSE_RUNTIME=opossum` off macOS: `opossum` (same install link). On macOS, `container` is required together with `opossum`.

If `SOJU_COMPOSE_RUNTIME` is set and that runtime is missing, say so even when the other runtime is present.

`gh` without `gh auth status` succeeding cannot call `gh api` or open a pull request. Suggest `gh auth login`. Do not run it.

If `uv` is present and `.venv` is missing, say the next step is `uv sync`. Do not run it.

The import skills still run without a container runtime. Web tests and container commands need the runtime above.

## Report

List present tools, then missing tools with the suggestion above. Say which skills cannot run until the missing tool is installed.
