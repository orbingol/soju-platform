---
name: app-embed-index
description: >-
  Rebuilds the Ollama embedding cache used by Practice retrieval.
  Use after vocabulary, grammar, or level changes that Practice should retrieve, or when the embedding cache is missing or stale.
  Does not import vocabulary. Use app-import-words or app-translate-words for that.
---

# Embed index

From the repository root. `soju embed-index` writes `data/cache/embeddings/`. Leave that directory unedited. This does not replace `uv run poe validate` after registry or grammar edits.

## When

- Registry words or grammar patterns changed and Practice should retrieve them.
- `data/cache/embeddings/meta.json`, `vocab.jsonl`, or `grammar.jsonl` is missing.
- The embed model changed. It must match `PUBLIC_AI_EMBED_MODEL` / `SOJU_EMBED_MODEL`.

## Build

Ollama must be reachable, on the host or with `COMPOSE_PROFILES=ollama scripts/container.sh up ollama ollama-pull`. The default model is `nomic-embed-text`.

```bash
uv run soju embed-index --dry-run
uv run soju embed-index
```

`uv run poe embed-index` builds the cache and has no dry run. Overrides:

```bash
uv run soju embed-index --embed-model nomic-embed-text --base-url http://localhost:11434
```

Confirm `meta.json`, `vocab.jsonl`, and `grammar.jsonl` exist under `data/cache/embeddings/`. The web app must use the same embed model (`PUBLIC_AI_EMBED_MODEL` in Compose or `.env`).

The cache is gitignored. Each machine and container needs its own build. This skill does not import vocabulary. Use `app-import-words` or `app-translate-words` for that.

## Report

Give the dry-run counts when a dry run was used. Include the vocab count, grammar count, dimension, model name, and whether the cache files were written.
