/**
 * Browser Gemma client — talks to BFF when available, else local provider.
 * Single entry point for Incidents, Live Map, AI Assistant, Dashboard.
 */
import { runLocalGemma } from './gemmaLocal';
import { normalizeRecommendation } from './gemmaTools';

const BFF_BASE = import.meta.env.VITE_GEMMA_BFF_URL || '';

/**
 * @param {Object} params
 * @param {string} params.question
 * @param {Object} params.contextPacket
 * @param {Object} [params.registry] - { assets, agencies }
 * @param {string} [params.source] - ui surface id for audit
 */
export async function askGemma({
  question,
  contextPacket,
  registry = {},
  source = 'unknown',
} = {}) {
  if (!question?.trim()) {
    throw new Error('Question is required');
  }
  if (!contextPacket) {
    throw new Error('contextPacket is required');
  }

  // Try BFF first when proxy/base is configured (same-origin /api also works)
  const endpoints = [
    BFF_BASE ? `${BFF_BASE.replace(/\/$/, '')}/api/gemma/recommend` : null,
    '/api/gemma/recommend',
  ].filter(Boolean);

  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          contextPacket,
          registry: {
            assets: registry.assets || [],
            agencies: registry.agencies || [],
          },
          source,
        }),
      });

      if (!res.ok) {
        // 404 = no BFF mounted — fall through to local
        if (res.status === 404) continue;
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `Gemma BFF error ${res.status}`);
      }

      const data = await res.json();
      return {
        ...data,
        recommendation: normalizeRecommendation(
          data.recommendation,
          contextPacket
        ),
        source,
        via: 'bff',
      };
    } catch (err) {
      // Network failure on /api → try local
      if (url.startsWith('/api')) {
        console.info('[gemmaClient] BFF unavailable, using local provider:', err.message);
        break;
      }
      console.warn('[gemmaClient] BFF attempt failed:', err.message);
    }
  }

  const local = await runLocalGemma({ question, contextPacket, registry });
  return { ...local, source, via: 'local' };
}

export async function fetchGemmaStatus() {
  try {
    const res = await fetch('/api/gemma/status');
    if (!res.ok) return { available: false, provider: 'local' };
    return await res.json();
  } catch {
    return { available: false, provider: 'local', mode: 'client-fallback' };
  }
}
