---
name: app-import-verbs
description: >-
  Parses a plain-text verb list into full conjugations and imports them with soju import verbs.
  Use when the user gives dictionary-form verbs, or English "to …" glosses, to add to the verb registry.
  soju import is the only write path for verb forms and the registry.
---

# Import verbs

From the repository root. `soju import verbs --stdin-json` writes the registry, `data/content/verbs/forms/`, and examples. Leave those files unedited. `--file` cannot add new verbs.

## Input

One dictionary-form verb per line. An example may sit in parentheses. Ignore blank lines and `#` comments.

```
<entry> [(<example>)]
```

| Line | Action |
|------|--------|
| Hangul dictionary form (`…다`) | Derive English, romanization, and every form |
| English (`to …`) | Derive the Hangul dictionary form and every form |
| Conjugated Hangul with no clear dictionary form | Skip and report |

Read `data/content/verbs/table.yaml`. `forms` must include every tense and variant there: `present`, `past`, and `future`, each with `casual_polite` and `formal_polite`.

## Records

```json
[
  {
    "hangul": "가다",
    "romanization": "ga-da",
    "english": "to go",
    "forms": {
      "present": {
        "casual_polite": "가요",
        "formal_polite": "갑니다"
      },
      "past": {
        "casual_polite": "갔어요",
        "formal_polite": "갔습니다"
      },
      "future": {
        "casual_polite": "갈 거예요",
        "formal_polite": "가겠습니다"
      }
    },
    "examples": {
      "present": {
        "casual_polite": [
          { "hangul": "저는 학교에 가요.", "english": "I go to school." }
        ]
      }
    }
  }
]
```

`examples` is optional. Nest it by tense, then variant, then an array of `{hangul, english}`. Put a parenthesized example on the tense and variant it shows. When that is unclear, use `present` / `casual_polite`.

Optional course `level` (`1A`, `1B`, …): per-record `"level"` or `--level`. Omit both and the verb stays unassigned.

Skip a line when that hangul and English meaning already exist. The same hangul with a different English gloss is a new homonym. Re-importing an existing sense returns an error.

## Import

Write the JSON to a temporary file. Do not commit it. Include only new verbs.

```bash
cat records.json | uv run soju import verbs --stdin-json --dry-run
cat records.json | uv run soju import verbs --stdin-json
uv run poe soju-validate
```

Add `--level 1A` for a batch level. Fix schema, alignment, or registry errors before finishing.

## Report

For each line, say added, duplicate, or skipped. Include the import report and the validation result.
