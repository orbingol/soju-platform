---
name: app-import-words
description: >-
  Parses a plain-text word list and imports it into the common topic with soju import words.
  Use when the user gives a word list, notes, or pasted lines to add to common vocabulary.
  soju import is the only write path for registry and topic YAML.
---

# Import words

From the repository root. The topic is `common`. `soju import` writes the registry, examples, and topic files. Leave `data/content/registry/` and `data/content/topics/` unedited.

## Input

One entry per line. An example may sit in parentheses. Ignore blank lines and `#` comments.

```
<entry> [(<example>)]
```

The user may pass a file path, an @-mentioned file, or pasted lines.

## Records

Each record needs `hangul`, `romanization`, and `english`. Add `examples` only when the line has one.

| Line | Action |
|------|--------|
| Hangul entry | Derive romanization and English |
| English entry | Derive Hangul and romanization |
| Example in `(...)` | Fill both `hangul` and `english` on the example |
| Ambiguous or romanization-only | Skip and report |

Romanization is Revised Romanization, lowercase, hyphenated (`hak-gyo`). Vocabulary `english` is lowercase except proper names. Example sentences keep normal sentence capitalization.

```json
[
  {
    "hangul": "학교",
    "romanization": "hak-gyo",
    "english": "school",
    "examples": [
      { "hangul": "학교에 가요.", "english": "I go to school." }
    ]
  }
]
```

Optional course `level` (`1A`, `1B`, … from `data/content/levels.yaml`): set `"level"` on the record or pass `--level`. Per-record wins. Omit both and the word stays unassigned.

Skip a line when that hangul and English meaning already exist. The same hangul with a different English gloss is a new homonym. Check `data/content/registry/vocabulary.yaml`, or rely on the dry run.

Pass `--section <id>` when the topic has more than one section.

## Import

Write the JSON to a temporary file. Do not commit it.

```bash
cat records.json | uv run soju import words --topic common --stdin-json --dry-run
cat records.json | uv run soju import words --topic common --stdin-json
uv run poe soju-validate
```

Add `--level 1A` for a batch level. In a container: `scripts/container.sh run --rm -T --no-deps backend poe soju-validate`.

`soju import words --topic common --file words.txt` only merges examples for words already in the registry. New words need `--stdin-json`.

Fix schema or registry errors before finishing. Leave `data/content/topics/manifest.yaml` unchanged unless the user asks for a new topic.

## Report

Name the input source and the topic `common`. For each line, say added, merged examples, duplicate, or skipped. Include the import report and the validation result.
