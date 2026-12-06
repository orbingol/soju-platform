# Soju (소주) Platform

## Introduction

An **experimental** Korean language learning platform: vocabulary, grammar, and practice in one place.

![Education](/docs/_static/soju-education.png?raw=true "Soju Education")

## Features

- **Browse verbs** — dictionary forms, common conjugations, and example sentences
- **Browse words** — vocabulary by word type and by topic (common, family, time, place, and more)
- **Grammar** — particles, patterns, connectors, and question words with short explanations and example conversations
- **Flashcards** — flip cards to review vocabulary; mark what you know and what to revisit
- **Listen** — text-to-speech for Korean on supported browsers
- **Practice** — generated exercises from your vocabulary (when AI features are enabled locally)
- **Chat** — ask questions and practice with an AI tutor (when AI features are enabled locally)

## For Regular Users

macOS: Apple container + opossum; Linux/WSL/Windows: Docker.

1. Open a terminal in this project folder.
2. Start Soju:

   ```bash
   scripts/container.sh up
   ```

   (native Windows: `docker compose up -d`)

   The command starts the site in the background and returns.

3. In your browser, open [http://localhost:8080](http://localhost:8080).

To stop, run `scripts/container.sh down` (native Windows: `docker compose down`).

Browsing words, grammar, and flashcards works out of the box. Practice and Chat need a local AI model (optional):

1. Install [Ollama](https://ollama.com/download).
2. Pull the default models:

   ```bash
   ollama pull gemma4:e4b
   ollama pull nomic-embed-text
   ```

3. Start Soju with `scripts/container.sh up`. With Ollama running on the host, Practice and Chat work in the browser at [http://localhost:8080](http://localhost:8080).

## For Power Users and Developers

Requires [uv](https://docs.astral.sh/uv/) and a container runtime. From the repo root:

```bash
uv sync
uv run poe up          # detached; dev. Vite :14321 + API :14322 + docs :14323 (no nginx)
uv run poe up --prod   # detached; nginx :8080 only — UI /, API /api, docs /docs
uv run poe down        # stop dev; add --prod to stop the prod stack
uv run poe build       # rebuild container images and exit
```

`uv run poe up` returns after start. Watch logs with `uv run poe logs` (`--follow` streams). Stop with `uv run poe down` or `uv run poe down --prod`.

Browser and model settings are in `docker-compose.config.yml`.

Validation, tests, docs, and the rest of the tooling live in the Sphinx guide
(dev: [http://localhost:14323/](http://localhost:14323/); prod: [http://localhost:8080/docs/](http://localhost:8080/docs/)):

```bash
uv run poe docs-serve
```

## License

- **Code** (`src/`, `apps/`, tooling): [BSD 3-Clause](LICENSE)
- **Content & data** (`data/content/`): [CC BY 4.0](data/content/LICENSE)

### Third-party

Vendored assets distributed with this repository:

- [Pico CSS](https://picocss.com) (`apps/web/static/vendor/pico.min.css`): MIT
- [Simple Icons](https://github.com/simple-icons/simple-icons) (GitHub glyph in the site footer): [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

## Author(s)

- Onur R. Bingol, Ph.D. ([@orbingol](https://github.com/orbingol))

---

### A Note from the Author

Hi there! 👋

I built Soju Platform as a personal practice companion while taking Korean classes.
It helps me review vocabulary, grammar, and small exercises between lessons.
It is **not** a full e-learning course, and it is not trying to be one.

Things are still experimental: content and features come and go as my studies do.
Please keep expectations light and enjoy poking around if anything here is useful to you too.

Have fun! ✨🍶
