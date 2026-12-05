---
name: tool-dependency-check
description: >-
  Checks that the host has git, the GitHub CLI, uv, and docker compose for the skills in this repo.
  Use when checking host dependencies, before running skills, or when a skill fails because a command is missing.
  Does not install software. Suggests how to install what is missing.
---

# Check host dependencies

From the repository root. Do not install anything. Report each tool as present or missing, and give an install suggestion only for what is missing.

Node and npm stay off the host. The web app runs in Docker. Do not suggest `npm install`. Python, poe, pytest, and pre-commit run through `uv`. Do not suggest installing Python or pre-commit separately.

## Check

```bash
command -v git
command -v gh
gh auth status
command -v uv
command -v docker && docker compose version
test -d .venv
```

A missing `command -v` or a failing `docker compose version` means that tool is absent. `gh auth status` fails when the CLI is installed but not logged in. A missing `.venv` means `uv sync` has not been run.

## Required

- `git` — `tool-commit-changes` and `tool-create-pull-request`. Install from [git-scm.com/downloads](https://git-scm.com/downloads). On macOS, Xcode Command Line Tools (`xcode-select --install`).
- `gh` — `tool-create-pull-request` and `tool-bump-versions`. Install from [cli.github.com](https://cli.github.com/). On macOS, `brew install gh`, then `gh auth login`.
- `uv` — pre-commit, tests, and the import skills (`app-import-words`, `app-import-words-to`, `app-import-verbs`, `app-import-staging`, `app-promote-local`, `app-translate-words`, `app-embed-index`). Install from [docs.astral.sh/uv](https://docs.astral.sh/uv/). Do not install it yourself.
- `docker compose` — the web app, `uv run poe container-cli`, and image checks in `tool-bump-versions`. Install from [docs.docker.com/get-docker](https://docs.docker.com/get-docker/).

`gh` without `gh auth status` succeeding cannot call `gh api` or open a pull request. Suggest `gh auth login`. Do not run it.

If `uv` is present and `.venv` is missing, say the next step is `uv sync`. Do not run it.

The import skills still run without Docker. Web tests and Compose commands do not.

## Report

List present tools, then missing tools with the suggestion above. Say which skills cannot run until the missing tool is installed.
