Getting started
===============

macOS: Apple container + opossum. Linux, WSL, and Windows: Docker.

1. Open a terminal in this project folder.

   - **macOS / Linux:** Terminal
   - **Windows:** PowerShell or Command Prompt

2. Start Soju:

   .. code-block:: bash

      scripts/container.sh up

   (native Windows: ``docker compose up -d``)

   The command starts the site in the background and returns.

3. In your browser, open http://localhost:8080.

To stop, run ``scripts/container.sh down`` (native Windows: ``docker compose down``).

Browsing words, grammar, and flashcards works right away. Practice and Chat are optional
and need a local AI model:

1. Install `Ollama <https://ollama.com/download>`_.
2. Download the default models (same command on every OS):

   .. code-block:: bash

      ollama pull gemma4:e4b
      ollama pull nomic-embed-text

3. Start Soju again with ``scripts/container.sh up``. With Ollama running on your computer,
   Practice and Chat work in the browser at http://localhost:8080.

The browser talks only to the Soju API (never to Ollama directly). Ollama stays on the
backend host; Practice embed/retrieve/generate run server-side.

Next steps: :doc:`adding-vocabulary` · :doc:`adding-verbs`
