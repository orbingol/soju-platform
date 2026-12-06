---
name: app-import-words-to
description: >-
  Parses a plain-text word list and imports it into a named topic with soju import words.
  Use when the user names a topic other than common, or asks to import words into a specific topic.
  The user must provide the topic id. Follow the record rules in app-import-words.
---

# Import words to a topic

From the repository root. Use the line format, language detection, and JSON record shape in [app-import-words](../app-import-words/SKILL.md). `soju import` writes the registry, examples, and topic files.

The user must provide the word list and a topic id from `data/content/topics/manifest.yaml` (for example `travel`, `family`). Topic files are `data/content/topics/<id>/topic.yaml`. Do not default to `common`.

Pass `--section <id>` when the topic has more than one section.

## New topic

When the user asks for a topic that is not in the manifest:

1. Add a manifest entry (`label`, optional `description`).
2. Create `data/content/topics/<id>/topic.yaml` with `sections: []` and the words-topic schema comment.
3. Import, then validate.

Leave the manifest unchanged unless the user asks for a new topic.

## Import

Write the JSON to a temporary file. Do not commit it.

```bash
cat records.json | uv run soju import words --topic <topic> --stdin-json --dry-run
cat records.json | uv run soju import words --topic <topic> --stdin-json
uv run poe soju-validate
```

Add `--level 1A` for a batch level. Per-record `"level"` wins. Omit both and the word stays unassigned. In a container: `scripts/container.sh run --rm -T --no-deps backend poe soju-validate`.

## Report

Name the topic id and the topic file path. Include the import report and the validation result.
