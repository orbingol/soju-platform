import { AI_FETCH_TIMEOUT_MS, apiUrl, fetchWithTimeout } from '#lib/ai/http.ts';
import { applyClientConfig, type SojuClientConfigPayload } from '#lib/config.ts';

let loadPromise: Promise<boolean> | null = null;

/**
 * Fetch ``GET /v1/soju/config/client`` once and apply model/tutor/TTS defaults.
 * Returns false when the backend is unreachable (env defaults remain in effect).
 */
export function ensureClientConfig(): Promise<boolean> {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        const response = await fetchWithTimeout(apiUrl('/v1/soju/config/client'), { method: 'GET' }, AI_FETCH_TIMEOUT_MS);
        if (!response.ok) return false;
        const payload = (await response.json()) as SojuClientConfigPayload;
        applyClientConfig(payload);
        return true;
      } catch {
        return false;
      }
    })();
  }
  return loadPromise;
}
