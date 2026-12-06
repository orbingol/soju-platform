#!/usr/bin/env python3
"""Pull the chat and embed models named in docker-compose.config.yml.

Default: host Ollama (dev). --prod: the running prod Ollama container.
Windows prod pulls use ``docker compose``. Other systems use scripts/container.sh.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "docker-compose.config.yml"


def model_names() -> tuple[str, str]:
    """Return the chat and embed model names from the Compose config."""
    data = yaml.safe_load(CONFIG.read_text(encoding="utf-8"))
    environment = data["services"]["ollama"]["environment"]
    if isinstance(environment, dict):
        mapping = environment
    else:
        mapping = {}
        for item in environment:
            key, value = str(item).split("=", 1)
            mapping[key] = value
    try:
        return str(mapping["OLLAMA_MODEL"]), str(mapping["OLLAMA_EMBED_MODEL"])
    except KeyError as exc:
        print(
            "Could not read OLLAMA_MODEL and OLLAMA_EMBED_MODEL from docker-compose.config.yml.",
            file=sys.stderr,
        )
        raise SystemExit(1) from exc


def pull_host(model: str) -> int:
    """Pull one model with the host Ollama app."""
    if shutil.which("ollama") is None:
        print(
            "Ollama is not on the host. Install it, then run: uv run poe setup-ollama",
            file=sys.stderr,
        )
        return 1
    return subprocess.run(["ollama", "pull", model], cwd=ROOT, check=False).returncode


def pull_prod(model: str) -> int:
    """Pull one model inside the running prod Ollama container."""
    if sys.platform == "win32":
        command = [
            "docker",
            "compose",
            "-f",
            "docker-compose.yml",
            "exec",
            "ollama",
            "ollama",
            "pull",
            model,
        ]
        env = None
    else:
        command = [
            "bash",
            "scripts/container.sh",
            "exec",
            "ollama",
            "ollama",
            "pull",
            model,
        ]
        env = {"COMPOSE_FILE": "docker-compose.yml"}
    completed = subprocess.run(command, cwd=ROOT, env=_merged_env(env), check=False)
    return completed.returncode


def _merged_env(overrides: dict[str, str] | None) -> dict[str, str] | None:
    if overrides is None:
        return None
    merged = os.environ.copy()
    merged.update(overrides)
    return merged


def main() -> int:
    """Pull both configured models."""
    if len(sys.argv) == 1:
        prod = False
    elif sys.argv[1:] == ["--prod"]:
        prod = True
    else:
        print("Usage: scripts/ollama-setup.py [--prod]", file=sys.stderr)
        return 2

    chat, embed = model_names()
    status = 0
    for model in (chat, embed):
        result = pull_prod(model) if prod else pull_host(model)
        if result != 0:
            status = result
    if status != 0 and prod:
        print(
            "Prod pull failed. Start the prod stack first: uv run poe up --prod",
            file=sys.stderr,
        )
    return status


if __name__ == "__main__":
    raise SystemExit(main())
