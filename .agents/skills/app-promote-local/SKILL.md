---
name: app-promote-local
description: >-
  Promotes local: true topic entries into the vocabulary registry with soju promote.
  Use when a topic still has inline local entries that should become registry refs.
  soju promote is the only write path. Do not hand-edit the topic or registry YAML.
---

# Promote local entries

From the repository root. `soju promote` moves `local: true` entries from a topic into `data/content/registry/vocabulary.yaml` and replaces each local entry with a registry ref.

The user provides a topic id (for example `family`). Inspect `data/content/topics/<topic>/topic.yaml` for `local: true` entries first.

## Promote

```bash
uv run soju promote --topic <topic> --dry-run
uv run soju promote --topic <topic>
uv run poe soju-validate
```

Each local entry is appended to the registry. When the same hangul and English meaning already exist, the topic ref points at that row and the entry counts as skipped. The topic entry becomes `{ ref: <uuid> }`. Local-only fields are not left on the topic. Examples on the local entry move to `data/content/registry/examples.yaml`.

## Report

Name the topic id. Give the promoted and skipped counts and the validation result.
