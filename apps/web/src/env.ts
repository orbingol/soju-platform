import { defineEnvVars } from '@sveltejs/kit/env';

/** Optional string. Kit 3 requires a schema when a variable may be unset. */
const optional = (value: string | undefined) => value;

export const variables = defineEnvVars({
  PUBLIC_AI_ENABLED: { public: true, static: true, schema: optional },
  PUBLIC_AI_BASE_URL: { public: true, static: true, schema: optional },
  PUBLIC_OLLAMA_ENABLED: { public: true, schema: optional },
  PUBLIC_OLLAMA_BASE_URL: { public: true, schema: optional },
  PUBLIC_AI_CHAT_SUMMARY_TRIGGER: { public: true, schema: optional },
  PUBLIC_AI_CHAT_KEEP_RECENT: { public: true, schema: optional },
  PUBLIC_AI_SYSTEM_PROMPT: { public: true, schema: optional },
  PUBLIC_OLLAMA_SYSTEM_PROMPT: { public: true, schema: optional },
  PUBLIC_AI_MODEL: { public: true, schema: optional },
  PUBLIC_OLLAMA_MODEL: { public: true, schema: optional },
  PUBLIC_AI_EMBED_MODEL: { public: true, schema: optional },
  PUBLIC_OLLAMA_EMBED_MODEL: { public: true, schema: optional },
  PUBLIC_AI_API_MODE: { public: true, schema: optional },
  PUBLIC_AI_TUTOR_NAME: { public: true, schema: optional },
  PUBLIC_TTS_PIPER_VOICE: { public: true, schema: optional },
  PUBLIC_TTS_ENGINE: { public: true, schema: optional },
});
