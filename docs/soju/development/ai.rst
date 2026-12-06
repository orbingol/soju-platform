AI practice & chat
==================

Practice and Chat talk to the **Soju backend** (OpenAI-compatible API),
not directly to Ollama. ``uv run poe up`` publishes Vite ``:14321``, API ``:14322``,
and docs ``:14323``. Prod (``poe up-prod``) publishes only nginx on ``:8080`` —
UI at ``/``, API at ``/api/``, docs at ``/docs/`` — see :doc:`docker`.
Set ``PUBLIC_AI_ENABLED=true`` (default in Compose).

**Host Ollama (desktop app)** — usual setup:

.. code-block:: bash

   uv run poe up
   # or: uv run poe up-prod

Pull models on the host (defaults match backend YAML / ``ollama-pull``):

.. code-block:: bash

   uv run poe setup-ollama
   # or: ollama pull gemma4:e4b && ollama pull nomic-embed-text

The backend reads ``SOJU_LLM_BASE_URL``. Compose sets it to
``http://${OPOSSUM_HOST_GATEWAY:-host.docker.internal}:11434``.
opossum ignores ``extra_hosts``, so ``host.docker.internal`` does not exist;
opossum substitutes ``${OPOSSUM_HOST_GATEWAY}``. Docker Compose still reaches the
host at ``host.docker.internal`` (see ``docker/soju/backend.yaml``).
The host Ollama must listen on ``0.0.0.0``. On macOS:

.. code-block:: bash

   launchctl setenv OLLAMA_HOST 0.0.0.0

Then restart the Ollama app. This exposes Ollama on the LAN.

The **browser** calls ``PUBLIC_AI_BASE_URL``
(default ``http://localhost:14322`` in ``poe up``; ``/api`` in ``poe up-prod``).

**Ollama in Compose:**

.. code-block:: bash

   COMPOSE_PROFILES=ollama scripts/container.sh up ollama ollama-pull web

The ``ollama`` services mount your host Ollama cache (default ``~/.ollama``).
Override with ``OLLAMA_DATA_DIR`` if needed.

Browser env (Compose)
---------------------

.. list-table::
   :header-rows: 1
   :widths: 28 32 40

   * - Variable
     - Values
     - Purpose
   * - ``PUBLIC_AI_ENABLED``
     - ``true`` / ``false``
     - Show Practice & Chat
   * - ``PUBLIC_AI_BASE_URL``
     - e.g. ``http://localhost:14322`` or ``/api``
     - Soju API root (dev direct / prod via nginx)
   * - ``PUBLIC_TTS_ENGINE``
     - ``local`` (default) / ``browser``
     - Default speech engine (Settings can override)

Chat model, embed model, tutor name/prompt, and TTS voice are loaded at runtime from
``GET /v1/soju/config/client`` (backend YAML). Legacy ``PUBLIC_OLLAMA_*`` / older
``PUBLIC_AI_MODEL`` names remain as fallbacks when set.

Backend config (YAML)
---------------------

Edit packaged defaults or overrides:

- Packaged: ``src/soju/backend/config/files/default_config.yaml``
- User: ``~/.config/soju/backend.yaml``
- Compose: ``docker/soju/backend.yaml`` (prod) or ``docker/soju/backend.dev.yaml`` (dev)

Typical keys: ``llm.chat_model``, ``llm.embed_model``, ``llm.base_url``,
``client.system_prompt``, ``client.tutor_name``, ``tts.engine`` (``edge`` / ``piper``),
``tts.voice``.

Run the API on the host (optional):

.. code-block:: bash

   uv run soju backend --config docker/soju/backend.yaml

See :doc:`/cli/backend`.

Practice generation
-------------------

Practice builds a **level- and theme-grounded** session (one exercise type at a time)
instead of dumping the full registry into the prompt.

**Content**

- Levels come from ``data/content/levels.yaml`` (guidance + optional ``grammar_summary``
  and ``include_levels`` for parent bands).
- Vocabulary and grammar in the embedding cache carry optional ``level``. Tagged entries
  match the selected course band (including parents via ``include_levels``).
  **Unassigned** entries (missing/null ``level``) are excluded unless the Practice UI
  checkbox **Include supplemental content** is enabled (``includeUnassigned``).
- Themes come from ``data/content/practice/themes.yaml`` (café, directions, family, daily
  routine, shopping). The UI also accepts a custom free-text theme.

**Embedding index (offline CLI)**

Before Generate can retrieve vocabulary, build the cache once (and again after large
registry/grammar changes):

.. code-block:: bash

   uv run poe embed-index

This writes ``data/cache/embeddings/`` (gitignored). See :doc:`/cli/embed-index`.
Python uses ``OLLAMA_HOST`` + ``SOJU_EMBED_MODEL`` (default ``nomic-embed-text``).
Keep that model in sync with backend ``llm.embed_model`` / ``/v1/soju/config/client``.

**Retrieve (dev-only API)**

Flow on **Generate session**:

1. Browser embeds the theme via Soju ``/v1/embeddings``.
2. Browser ``POST``\ s ``{ level, queryVector, includeUnassigned? }`` to
   ``/api/practice/retrieve``.
3. The SvelteKit endpoint (dev server only) filters the cache by course band (and
   optionally unassigned vocab **and** grammar), ranks by cosine similarity, and returns
   hangul + grammar snippets.
4. Browser calls chat completions through the Soju API with that RAG payload.

``/api/practice/retrieve`` is **dev-only** (same gate as ``/api/staging``): it runs under
``vite dev`` / ``uv run poe up``, not in the static production build. Missing or
corrupt cache returns ``503`` with a hint to run ``poe embed-index``.

**UI controls**

Level → Theme (or Custom) → Exercise type (sentences / questions / fill-in-blank /
story / vocabulary candidates) → Count → optional **Include supplemental content** →
Generate. Results show the active type; any ``vocabulary_candidates`` are listed as
hangul — english (display only; no add-to-vocab).
