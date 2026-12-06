Containers
==========

Compose services run the web app, FastAPI backend, Sphinx docs, and (in prod) nginx.
The Compose **project name** is ``soju``: containers use the ``soju-`` prefix,
named volumes use ``soju_``. Services share the internal ``soju`` bridge network.
``scripts/container.sh`` sends each subcommand to the runtime selected below.

Runtimes
--------

macOS uses Apple container with opossum. Linux and WSL use Docker Compose.
Native Windows runs ``docker compose`` directly (``docker compose up -d``).

``SOJU_COMPOSE_RUNTIME=docker`` or ``SOJU_COMPOSE_RUNTIME=opossum`` overrides
detection. When that variable is unset, macOS uses opossum and every other system
uses Docker Compose.

One-time macOS setup:

.. code-block:: bash

   container system start
   sudo container system dns create opossum

**Host Ollama.** opossum ignores ``extra_hosts``, so ``host.docker.internal`` does
not exist. Containers reach the Mac through ``${OPOSSUM_HOST_GATEWAY}``, which
opossum substitutes. The backend reads ``SOJU_LLM_BASE_URL``. Compose sets it to
``http://${OPOSSUM_HOST_GATEWAY:-host.docker.internal}:11434``.
The host Ollama must listen on ``0.0.0.0``. On macOS:

.. code-block:: bash

   launchctl setenv OLLAMA_HOST 0.0.0.0

Then restart the Ollama app. This exposes Ollama on the LAN.
Docker Compose reaches the host at ``host.docker.internal`` (see
``docker/soju/backend.yaml``).

Prod vs dev
-----------

**Dev (default via poe)** — Vite, FastAPI, and docs published on the host; nginx is not
started. Live-reload Sphinx via ``sphinx-autobuild``. ``up`` is detached and accepts
``--build``. The command returns when the containers are running.

.. code-block:: bash

   uv run poe up
   # or
   COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml scripts/container.sh up

Watch logs with ``uv run poe logs --follow`` (or
``COMPOSE_FILE=docker-compose.yml:docker-compose.dev.yml scripts/container.sh logs --follow``).
The follow switch is ``--follow``, not ``-f``.
Stop the dev stack with ``uv run poe container-down``.

**Prod** — only nginx is published (``:8080``). Backend, Vite, and docs stay on the
Compose network. ``up-prod`` is detached and accepts ``--build``.

.. code-block:: bash

   uv run poe up-prod
   # or
   scripts/container.sh up

(native Windows: ``docker compose up -d``)

Stop prod with ``scripts/container.sh down`` or ``uv run poe container-down``
(native Windows: ``docker compose down``).

.. list-table::
   :header-rows: 1
   :widths: 18 28 54

   * - Mode
     - Host ports
     - Notes
   * - Dev
     - ``14321`` (UI), ``14322`` (API), ``14323`` (docs)
     - ``PUBLIC_AI_BASE_URL=http://localhost:14322``; config ``docker/soju/backend.dev.yaml``
   * - Prod
     - ``8080`` (nginx only)
     - ``/`` UI · ``/api/`` FastAPI · ``/docs/`` Sphinx; ``PUBLIC_AI_BASE_URL=/api``;
       config ``docker/soju/backend.yaml`` (``root_path: /api``)
   * - Internal
     - (listen ports)
     - ``web:14321`` · ``backend:14322`` · ``docs:14323`` on network ``soju``

Do not revive the old ``docker/piper`` TTS image — speech is served by the Soju backend.

Other commands
--------------

One-off commands use ``run --rm -T`` (``-T`` allocates no TTY).
Log streaming uses ``logs --follow`` (not ``-f``).

.. list-table::
   :header-rows: 1
   :widths: 35 65

   * - Goal
     - Command
   * - Web unit tests
     - ``scripts/container.sh run --rm -T --no-deps web npm test``
   * - Validate / soju CLI (backend image)
     - ``uv run poe container-cli …`` · full suite: ``scripts/container.sh run --rm -T --no-deps backend poe validate``
   * - Logs
     - ``uv run poe logs`` · optional service · ``--follow`` to stream
   * - Static web build
     - ``scripts/docker-build-web.sh`` (see :doc:`static-build`)

Optional profiles
------------------

.. list-table::
   :header-rows: 1
   :widths: 35 65

   * - Goal
     - Command
   * - Ollama (AI features, containerized)
     - ``COMPOSE_PROFILES=ollama scripts/container.sh up ollama ollama-pull``

See :doc:`ai` for Practice/Chat setup and :doc:`tts` for local speech.

Python CLIs in containers
-------------------------

Python CLIs (``soju import``, etc.) normally run on the host via ``uv run`` with
``./data`` bind-mounted paths — see :doc:`/cli/index`. They also work inside any
container with the repo mounted at ``/workspace`` and ``uv sync`` run once.

**Node / npm:** never run ``npm install`` on the host — use the ``web_node_modules``
Compose volume. If ``apps/web/node_modules/`` exists locally, delete it.
