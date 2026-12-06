Run the site
============

**Containers only for Node** — do not run ``npm install`` on the host.

.. code-block:: bash

   uv run poe up
   # or: COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml scripts/container.sh up

``uv run poe up`` starts detached and returns. Watch logs with ``uv run poe logs --follow``.
Stop with ``uv run poe container-down``.

Open http://localhost:14321 (dev / ``poe up``) or http://localhost:8080 (prod / ``poe up-prod``).
See :doc:`docker`.

- **Education** — Word types, Grammar, Topics, Flashcards, Practice, Chat (AI features when enabled)
- Data is bind-mounted from ``./data`` at ``/data`` in the container

**Web unit tests** (Vitest) — run inside the web container; do not ``npm install`` on the host.
``run --rm -T --no-deps`` starts a one-off container, so the web service does not need to be up:

.. code-block:: bash

   scripts/container.sh run --rm -T --no-deps web npm test

**Python tests** (host via uv):

.. code-block:: bash

   uv run poe test
   uv run poe test-system
   uv run poe test-all
   uv run poe coverage

``poe test`` runs unit and offline system tests (skips ``@pytest.mark.llm``).
``poe test-all`` also runs LLM tests (needs a reachable Ollama).
Optional LLM-only suite: ``uv run poe test-llm``.

Rebuild after Dockerfile changes:

.. code-block:: bash

   scripts/container.sh up --build web

``up --build`` rebuilds the image and starts detached.
Compose project name: ``soju`` (containers use the ``soju-`` prefix).
