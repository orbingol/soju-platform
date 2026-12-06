Static build (GitHub Pages)
=============================

For hosting a public, read-only copy of the site (e.g. GitHub Pages) without exposing
any AI endpoints, build the ``Dockerfile.web`` ``build`` target. Prefer the shared
helper (used by CI as well):

.. code-block:: bash

   scripts/container-build-web.sh              # image only (soju-web:static)
   scripts/container-build-web.sh ./site-app   # build + extract /app/build

Docker equivalent:

.. code-block:: bash

   docker build -f docker/Dockerfile.web --target build -t soju-web:static .

Apple container on macOS (``container build``, same ``-f``, ``--target``, ``-t``, and
``--build-arg`` intent):

.. code-block:: bash

   container build -f docker/Dockerfile.web --target build -t soju-web:static .

Defaults bake a Pages-safe site: empty ``PUBLIC_BASE_PATH`` (site at ``/``),
``PUBLIC_AI_ENABLED=false``, ``PUBLIC_TTS_ENGINE=browser``. The root layout
(``src/routes/+layout.ts``) sets ``prerender = true`` (required when using a static
``fallback``, or pages without their own prerender flag are omitted from the build —
which made GitHub Pages serve ``404.html`` for ``/``) and ``trailingSlash = 'always'``
so project Pages URLs like ``/<repo>/`` resolve on first load. Override any knob with
``--build-arg`` or by exporting the same name before the script:

.. code-block:: bash

   PUBLIC_BASE_PATH=/soju-platform scripts/container-build-web.sh ./site-app
   PUBLIC_TTS_ENGINE=local scripts/container-build-web.sh ./site-app

Controllable build-args: ``PUBLIC_BASE_PATH``, ``PUBLIC_TTS_ENGINE``,
``PUBLIC_AI_ENABLED``, ``PUBLIC_AI_BASE_URL``. Model, embed model, tutor name/prompt,
API mode, and TTS voice come from ``GET /v1/soju/config/client`` when a backend is
reachable (see :doc:`ai`); otherwise ``apps/web/src/lib/config.ts`` fallbacks apply.

Practice and Chat **routes are included** in the static output but **hidden from
navigation** and show an inert gate if visited directly — no model calls are ever
made from a build produced this way. This is intentional so the same codebase can
serve both a local, AI-enabled deployment (see :doc:`ai`) and a public static one
from a single build pipeline.

Use :doc:`site` for the regular local dev server (``uv run poe up``), which keeps
Practice and Chat live when ``PUBLIC_AI_ENABLED=true``. Compose does **not** build
the static export; that is Dockerfile-only (see above).

GitHub Actions layout
---------------------

Four workflows under ``.github/workflows/``:

* **Lint** (``pre-commit.yml``) — ``uv run poe pre-commit`` on every branch push
* **Build docs** (``build-docs.yml``) — ``uv run poe docs`` on every branch push
* **Build app** (``build-app.yml``) — ``scripts/container-build-web.sh`` on every branch push
* **Publish to GitHub Pages** (``publish.yml``) — Docker web build + Sphinx + deploy on
  **published GitHub Releases** (and manual ``workflow_dispatch``)

Branch-push workflows use a ``branches`` filter (not ``tags-ignore`` alone) so they
run on every branch push and skip tag pushes. The Pages workflow sets
``PUBLIC_BASE_PATH`` to ``/<repository name>`` (e.g. ``/soju-platform``)
and publishes:

* **App** at ``/soju-platform/`` (SvelteKit static export; artifact root + ``paths.base``)
* **Docs** at ``/soju-platform/docs/`` (Sphinx HTML from ``uv run poe docs``)

Live URLs (custom domain aliases ``orbingol.github.io``):

* ``https://onurraufbingol.com/soju-platform/``
* ``https://onurraufbingol.com/soju-platform/docs/``

Enable Pages in the repo settings: **Source → GitHub Actions**. After the first
successful deploy, the site URL appears on the workflow run and under
**Settings → Pages**.
