---
name: tool-bump-versions
description: >-
  Bumps pinned versions in GitHub Actions workflows, .pre-commit-config.yaml, and image tags.
  Use when updating action SHAs, pre-commit hook revisions, or Dockerfile and Compose image tags.
  Python and npm dependency bumps are out of scope.
---

# Bump tool versions

Update only the surfaces the user named. When they ask to bump versions and do not name one, update the GitHub workflows and `.pre-commit-config.yaml`. Do not commit unless they ask.

Leave `runs-on` labels unchanged unless the request names them. Do not add image digests.

Bumps of `pyproject.toml`, `uv.lock`, and `apps/web/package.json` are out of scope.

## GitHub workflows

Files:

- [`.github/workflows/pre-commit.yml`](../../../.github/workflows/pre-commit.yml)
- [`.github/workflows/build-app.yml`](../../../.github/workflows/build-app.yml)
- [`.github/workflows/build-docs.yml`](../../../.github/workflows/build-docs.yml)
- [`.github/workflows/publish.yml`](../../../.github/workflows/publish.yml)

Each action is pinned as `uses: owner/repo@<40-hex-sha> # vX.Y.Z`. Update the SHA and the version comment together. Keep the SHA pin.

For each `uses` line:

1. Read the latest release tag: `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name`
2. Resolve that tag to a commit: `gh api repos/<owner>/<repo>/git/ref/tags/<tag> --jq .object.sha`
3. If the object type is `tag` (annotated), follow it once: `gh api repos/<owner>/<repo>/git/tags/<sha> --jq .object.sha`
4. Replace the SHA and set the comment to that tag.

## Pre-commit

File: [`.pre-commit-config.yaml`](../../../.pre-commit-config.yaml).

```bash
uv run pre-commit autoupdate
```

Autoupdate moves the remote hook `rev` values. It does not change the local `prettier-web` hook.

Leave that hook's `additional_dependencies` (`prettier`, `prettier-plugin-svelte`, `svelte`) unchanged unless the user names the hook. Those pins stay on the versions the web app uses.

Ruff is pinned only by the `astral-sh/ruff-pre-commit` `rev`. There is no project `ruff` dependency to match.

After the revs move, run `uv run poe pre-commit`. If the hooks change files, leave the changes uncommitted unless the user asks to commit them.

## Images

Bump image tags only when the user asks. Confirm the tag exists before writing it.

On macOS:

```bash
container image pull <image>:<tag>
```

On Linux, WSL, and Windows:

```bash
docker manifest inspect <image>:<tag>
```

Pulled image in [docker-compose.yml](../../../docker-compose.yml): `ollama/ollama` (no tag). Do not add a tag unless the request names one.

Base images stay on their current tags unless the request names them:

- [docker/Dockerfile.web](../../../docker/Dockerfile.web) — `node:24-alpine`
- [docker/Dockerfile.backend](../../../docker/Dockerfile.backend) — `python:3.12-slim`, `ghcr.io/astral-sh/uv:latest`
- [docker/Dockerfile.docs](../../../docker/Dockerfile.docs) — `python:3.12-slim`, `ghcr.io/astral-sh/uv:latest`, `nginx:alpine`
- [docker/Dockerfile.nginx](../../../docker/Dockerfile.nginx) — `nginx:alpine`

Leave `ghcr.io/astral-sh/uv:latest` floating unless the user asks to pin it.
