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

## Getting started

You need [Docker](https://docs.docker.com/get-docker/) with Compose.

1. Open a terminal in this project folder.
2. Start Soju:

   ```bash
   docker compose up -d
   ```

   The site starts in the background. The first run can take a few minutes while the images build.

3. Open [http://localhost:8080](http://localhost:8080).

To stop:

```bash
docker compose down
```

Words, grammar, and flashcards work right away. Practice and Chat are optional. They use two models that you download into the running stack:

```bash
docker compose exec ollama ollama pull gemma4:e4b
docker compose exec ollama ollama pull nomic-embed-text
```

Then reload [http://localhost:8080](http://localhost:8080).

## License

- **Code** (`src/`, `apps/`, tooling): [BSD 3-Clause](LICENSE)
- **Content & data** (`data/content/`): [CC BY 4.0](data/content/LICENSE)

### Third-party

Vendored assets distributed with this repository:

- [Pico CSS](https://picocss.com) (`apps/web/static/vendor/pico.min.css`): MIT
- [Simple Icons](https://github.com/simple-icons/simple-icons): [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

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
