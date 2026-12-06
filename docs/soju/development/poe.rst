Poe tasks (shortcuts)
=====================

`poethepoet <https://poethepoet.natn.io/>`_ tasks, defined in ``pyproject.toml``, wrap the
CLIs under :doc:`/cli/index` for common workflows. Run any of them with ``uv run poe <task>``.

Validate
--------

.. list-table::
   :header-rows: 1
   :widths: 35 65

   * - Task
     - Command
   * - Full validate
     - ``uv run poe soju-validate``
   * - Schema / align / registry only
     - ``uv run poe soju-validate-schemas`` · ``soju-validate-align`` · ``soju-validate-registry``
   * - Validate in a container
     - ``uv run poe cli validate-schemas`` (alias of ``container-cli``; any ``soju`` args) · full suite: ``scripts/container.sh run --rm -T --no-deps backend poe soju-validate``

Compose
-------

.. list-table::
   :header-rows: 1
   :widths: 35 65

   * - Task
     - Command
   * - Dev (Vite :14321, API :14322, docs :14323)
     - ``uv run poe up`` · detached; optional ``--build`` and ``--setup`` · ``container-up-dev`` is the same stack
   * - Prod (nginx :8080 only)
     - ``uv run poe up --prod`` · detached; optional ``--build`` and ``--setup`` · ``container-up-prod`` is the same stack
   * - Logs
     - ``uv run poe logs`` (alias of ``container-logs``) · optional service · ``--follow`` to stream
   * - Stop dev
     - ``uv run poe down`` · ``--volumes`` drops named volumes · ``container-down-dev`` is the same stack
   * - Stop prod
     - ``uv run poe down --prod`` · ``container-down-prod`` is the same stack
   * - Rebuild images (exit when done)
     - ``uv run poe container-build`` (alias: ``build``)
   * - Pull default Ollama models
     - ``uv run poe setup-ollama`` · ``--prod`` pulls into the running prod container

See :doc:`docker` for the full Compose layout.

Import, translate & embed
-------------------------

.. list-table::
   :header-rows: 1
   :widths: 35 65

   * - Task
     - Command
   * - Import words (file, merge-only)
     - ``uv run poe soju-import-words --file words.txt --topic common``
   * - Import verbs (stdin JSON)
     - ``uv run poe soju-import-verbs``
   * - Translate words → JSON
     - ``uv run poe soju-translate-words --file words.txt``
   * - Build Practice embedding cache
     - ``uv run poe soju-embed-index``

Test & docs
-----------

.. list-table::
   :header-rows: 1
   :widths: 35 65

   * - Task
     - Command
   * - Python tests (unit + offline system)
     - ``uv run poe test``
   * - System / LLM / all / coverage
     - ``uv run poe test-system`` · ``test-llm`` · ``test-all`` · ``test-coverage``
   * - Build docs
     - ``uv run poe docs``
   * - Serve docs (live reload, :14323)
     - ``uv run poe docs-serve`` · ``--port N``

Lint & pre-commit
-----------------

.. list-table::
   :header-rows: 1
   :widths: 35 65

   * - Task
     - Command
   * - Lint
     - ``uv run poe lint``
   * - Pre-commit (all hooks)
     - ``uv run poe pre-commit``
