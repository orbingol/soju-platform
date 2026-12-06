---
name: app-translate-words
description: >-
  Turns a plain-text word list into soju import JSON with Ollama, then imports it.
  Use when the user wants translate-words, an Ollama translation of a word list, or generated hangul and romanization.
  When the agent should fill hangul, romanization, and English itself, use app-import-words or app-import-words-to instead.
---

# Translate words

From the repository root. `soju translate-words` writes JSON only. Import that JSON with `soju import words`. Leave registry and topic YAML unedited.

The line shape matches [app-import-words](../app-import-words/SKILL.md): one entry per line, optional example in parentheses. For hangul, romanization, and English filled by the agent, use `app-import-words` or `app-import-words-to`.

## Input

A word-list file is preferred. Write pasted lines to a temporary file first. The follow-up import topic defaults to `common` unless the user names another id.

## Translate

Ollama must be reachable unless the run is `--dry-run` only.

```bash
uv run soju translate-words --file words.txt --dry-run
uv run soju translate-words --file words.txt -o records.json
```

Stdout works too: `uv run soju translate-words --file words.txt > records.json`.

- `--skip-existing` omits entries already in the registry.
- `--level 1A` sets the course level for glosses (default `SOJU_LANGUAGE_LEVEL` or `1A`).
- `--model` and `--base-url` override Ollama.

`uv run poe soju-translate-words --file words.txt` runs only the translate step and prints JSON.

Do not commit `records.json`. Romanization in that JSON is required for new words on import.

## Import

```bash
cat records.json | uv run soju import words --topic <topic> --stdin-json --dry-run
cat records.json | uv run soju import words --topic <topic> --stdin-json
uv run poe soju-validate
```

Pass `--section <id>` when the topic has more than one section. After a large vocabulary change that Practice should retrieve, run `app-embed-index`.

## Report

Name the input file and topic id. Include the translate record count, the import report, and the validation result.
