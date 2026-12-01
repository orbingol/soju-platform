import {
  PUBLIC_AI_API_MODE,
  PUBLIC_AI_BASE_URL,
  PUBLIC_AI_CHAT_KEEP_RECENT,
  PUBLIC_AI_CHAT_SUMMARY_TRIGGER,
  PUBLIC_AI_EMBED_MODEL,
  PUBLIC_AI_ENABLED,
  PUBLIC_AI_MODEL,
  PUBLIC_AI_SYSTEM_PROMPT,
  PUBLIC_AI_TUTOR_NAME,
  PUBLIC_OLLAMA_BASE_URL,
  PUBLIC_OLLAMA_EMBED_MODEL,
  PUBLIC_OLLAMA_ENABLED,
  PUBLIC_OLLAMA_MODEL,
  PUBLIC_OLLAMA_SYSTEM_PROMPT,
  PUBLIC_TTS_ENGINE,
  PUBLIC_TTS_PIPER_VOICE,
} from '$app/env/public';

export type AiApiMode = 'chat-completions' | 'conversations';
export type TtsEngine = 'local' | 'browser';

function firstDefined(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.length > 0) return value;
  }
  return undefined;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/** Clamp chat compaction thresholds so keepRecent >= 2 and trigger > keepRecent. */
export function resolveChatContextThresholds(triggerRaw?: string, keepRaw?: string): { trigger: number; keepRecent: number } {
  const keepRecent = Math.max(2, parsePositiveInt(keepRaw, 6));
  let trigger = parsePositiveInt(triggerRaw, 10);
  if (trigger <= keepRecent) {
    trigger = keepRecent + 1;
  }
  return { trigger, keepRecent };
}

/** Resolve TTS engine from config/env (``local`` or ``browser`` only). */
export function resolveTtsEngine(raw?: string): TtsEngine {
  return raw?.trim().toLowerCase() === 'browser' ? 'browser' : 'local';
}

/** When true, Practice and Chat are available (requires Soju backend + LLM at runtime). */
export const aiEnabled = firstDefined(PUBLIC_AI_ENABLED, PUBLIC_OLLAMA_ENABLED) === 'true';

/**
 * Browser-reachable Soju API root (nginx ``/api`` → FastAPI).
 * Never point this at Ollama — the backend is the only AI egress.
 * ``PUBLIC_OLLAMA_BASE_URL`` is a legacy alias for the same Soju base URL.
 */
export const sojuApiBaseUrl = (firstDefined(PUBLIC_AI_BASE_URL, PUBLIC_OLLAMA_BASE_URL) ?? 'http://localhost:14322').replace(/\/$/, '');

const envChatThresholds = resolveChatContextThresholds(PUBLIC_AI_CHAT_SUMMARY_TRIGGER, PUBLIC_AI_CHAT_KEEP_RECENT);

export const defaultChatTutorName = 'Hee-jae (희재)';

/** Minimal stub until ``GET /v1/soju/config/client`` supplies ``system_prompt`` from prompts.yaml. */
const envSystemPrompt = firstDefined(PUBLIC_AI_SYSTEM_PROMPT, PUBLIC_OLLAMA_SYSTEM_PROMPT) || 'You are {{tutor_name}}, a friendly Korean language teacher for beginners.';

/** Overridable at runtime via ``GET /v1/soju/config/client`` (see ``applyClientConfig``). */
export let aiModel = firstDefined(PUBLIC_AI_MODEL, PUBLIC_OLLAMA_MODEL) ?? 'gemma4:e4b';
export let aiEmbedModel = firstDefined(PUBLIC_AI_EMBED_MODEL, PUBLIC_OLLAMA_EMBED_MODEL) ?? 'nomic-embed-text';
export let aiApiMode: AiApiMode = firstDefined(PUBLIC_AI_API_MODE) === 'conversations' ? 'conversations' : 'chat-completions';
export let aiTutorName = firstDefined(PUBLIC_AI_TUTOR_NAME) ?? defaultChatTutorName;
export let defaultChatSystemPrompt = envSystemPrompt;
export let chatSummarizePrompt =
  'You compress a Korean tutoring chat into a short memory note for the teacher AI. Preserve: topics the student asked about, grammar forms, Korean+English examples, student goals/focus, open questions. Omit: greetings, encouragement fluff, repeated explanations. Max ~12 short bullet lines. Plain text only (use "-" bullets). No markdown headings.';
export let chatVocabSuffix = 'Known vocabulary includes: {{vocab_hint}}';
export let aiDisclaimer = 'AI can make mistakes. Please verify the output.';
export let chatSummaryTrigger = envChatThresholds.trigger;
export let chatKeepRecent = envChatThresholds.keepRecent;
export let localTtsVoice = firstDefined(PUBLIC_TTS_PIPER_VOICE) ?? 'ko-KR-SunHiNeural';

/** Default TTS engine from env (user can override in Settings). */
export const defaultTtsEngine = resolveTtsEngine(PUBLIC_TTS_ENGINE);

export type SojuClientConfigPayload = {
  ai_enabled?: boolean;
  api_mode?: string;
  chat_model?: string;
  embed_model?: string;
  tutor_name?: string;
  system_prompt?: string;
  chat_summarize_prompt?: string;
  chat_vocab_suffix?: string;
  ui_disclaimer?: string;
  chat_summary_trigger?: number;
  chat_keep_recent?: number;
  tts_default_voice?: string;
};

/** Apply non-secret bootstrap values from the Soju backend. */
export function applyClientConfig(payload: SojuClientConfigPayload): void {
  if (typeof payload.chat_model === 'string' && payload.chat_model.trim()) {
    aiModel = payload.chat_model.trim();
  }
  if (typeof payload.embed_model === 'string' && payload.embed_model.trim()) {
    aiEmbedModel = payload.embed_model.trim();
  }
  if (payload.api_mode === 'conversations' || payload.api_mode === 'chat-completions') {
    aiApiMode = payload.api_mode;
  }
  if (typeof payload.tutor_name === 'string' && payload.tutor_name.trim()) {
    aiTutorName = payload.tutor_name.trim();
  }
  if (typeof payload.system_prompt === 'string' && payload.system_prompt.trim()) {
    defaultChatSystemPrompt = payload.system_prompt;
  }
  if (typeof payload.chat_summarize_prompt === 'string' && payload.chat_summarize_prompt.trim()) {
    chatSummarizePrompt = payload.chat_summarize_prompt.trim();
  }
  if (typeof payload.chat_vocab_suffix === 'string' && payload.chat_vocab_suffix.trim()) {
    chatVocabSuffix = payload.chat_vocab_suffix.trim();
  }
  if (typeof payload.ui_disclaimer === 'string' && payload.ui_disclaimer.trim()) {
    aiDisclaimer = payload.ui_disclaimer.trim();
  }
  if (typeof payload.tts_default_voice === 'string' && payload.tts_default_voice.trim()) {
    localTtsVoice = payload.tts_default_voice.trim();
  }
  if (payload.chat_summary_trigger !== undefined || payload.chat_keep_recent !== undefined) {
    const nextThresholds = resolveChatContextThresholds(
      payload.chat_summary_trigger !== undefined ? String(payload.chat_summary_trigger) : undefined,
      payload.chat_keep_recent !== undefined ? String(payload.chat_keep_recent) : undefined,
    );
    chatSummaryTrigger = nextThresholds.trigger;
    chatKeepRecent = nextThresholds.keepRecent;
  }
}
