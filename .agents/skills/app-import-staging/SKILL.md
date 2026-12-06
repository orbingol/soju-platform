---
name: app-import-staging
description: >-
  Imports reviewed staging vocabulary into a topic with soju import words --from-staging.
  Use when the user has a staging YAML file under data/staging/ to merge into the registry.
  Exercise and story staging files are out of scope.
---

# Import from staging

From the repository root. `soju import` merges reviewed vocabulary from `data/staging/` into the registry and the topic. Leave registry and topic YAML unedited.

The user provides a staging file (for example `data/staging/vocabulary-candidates.yaml`) and a topic id from `data/content/topics/manifest.yaml`.

The file must match `data/schemas/staging_vocabulary.schema.json`:

```yaml
staging: true
entries:
  - id: <uuid>
    hangul: ...
    english: ...
    examples: [...]  # optional
    # romanization: optional — generated from hangul on import when omitted
```

## Import

Read the file and confirm `staging: true` and the entries. Pass `--section <id>` when the topic has more than one section.

```bash
uv run soju import words --from-staging data/staging/vocabulary-candidates.yaml --topic <topic> --dry-run
uv run soju import words --from-staging data/staging/vocabulary-candidates.yaml --topic <topic>
uv run poe soju-validate
```

Staging entries keep their UUIDs in `data/content/registry/vocabulary.yaml` and the topic references them. Missing romanization is filled from the hangul (Revised Romanization). A duplicate hangul and English meaning merges examples or adds a topic ref.

`data/staging/exercises/` and `data/staging/stories/` are not imported here. After review, the user may clear or archive the staging file. Do not delete it unless they ask.

## Report

Name the staging path and topic id. Say what was added, merged, or skipped. Include the import report and the validation result.
