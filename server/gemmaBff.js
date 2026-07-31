/**
 * Gemma BFF — Express server.
 * Providers: local (default) | ollama | google
 *
 * Env:
 *   GEMMA_PROVIDER=local|ollama|google
 *   GEMMA_MODEL=gemma2:9b | gemma-3-27b-it
 *   GEMMA_API_KEY=...          (Google AI Studio)
 *   OLLAMA_BASE_URL=http://127.0.0.1:11434
 *   PORT=8787
 */
import express from 'express';
import cors from 'cors';
import { randomUUID } from 'crypto';
import { runToolBundle, normalizeRecommendation, GEMMA_TOOLS } from '../src/api/gemmaTools.js';
import { synthesizeFromPacket, buildGemmaPromptTemplate } from '../src/api/contextPacket.js';

const app = express();
const PORT = Number(process.env.PORT || 8787);
const PROVIDER = (process.env.GEMMA_PROVIDER || 'local').toLowerCase();
const MODEL =
  process.env.GEMMA_MODEL ||
  (PROVIDER === 'google' ? 'gemma-3-27b-it' : 'gemma2:9b');

app.use(cors());
app.use(express.json({ limit: '2mb' }));

/** In-memory audit log (Phase 3) */
const auditLog = [];

function appendAudit(entry) {
  const row = {
    id: randomUUID(),
    at: new Date().toISOString(),
    ...entry,
  };
  auditLog.unshift(row);
  if (auditLog.length > 200) auditLog.length = 200;
  return row;
}

function extractJsonObject(text) {
  if (!text) return null;
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fence ? fence[1] : text;
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end < 0) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function callOllama(promptPayload) {
  const base = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      stream: false,
      format: 'json',
      messages: [
        { role: 'system', content: promptPayload.system },
        {
          role: 'user',
          content: JSON.stringify({
            question: promptPayload.user.question,
            contextPacket: promptPayload.user.contextPacket,
            responseSchema: promptPayload.responseSchema,
            instruction:
              'Respond with ONLY valid JSON matching responseSchema. Cite engineOption ids. Never invent assets.',
          }),
        },
      ],
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Ollama error ${res.status}: ${t}`);
  }
  const data = await res.json();
  const content = data.message?.content || '';
  return extractJsonObject(content) || { summary: content, priorities: [], actions: [], confidence: 0.5 };
}

async function callGoogle(promptPayload) {
  const key = process.env.GEMMA_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) throw new Error('GEMMA_API_KEY / GOOGLE_API_KEY not set');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${key}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `${promptPayload.system}\n\nUSER:\n${JSON.stringify(
                {
                  question: promptPayload.user.question,
                  contextPacket: promptPayload.user.contextPacket,
                  responseSchema: promptPayload.responseSchema,
                },
                null,
                2
              )}\n\nRespond with ONLY valid JSON.`,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Google AI error ${res.status}: ${t}`);
  }
  const data = await res.json();
  const content = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n') || '';
  return extractJsonObject(content) || { summary: content, priorities: [], actions: [], confidence: 0.5 };
}

async function runLocal(question, contextPacket, registry) {
  const toolResults = runToolBundle(question, contextPacket, registry);
  const synthesis = synthesizeFromPacket(contextPacket, question);
  return {
    raw: synthesis,
    toolResults,
    provider: 'local',
  };
}

app.get('/api/gemma/status', (_req, res) => {
  res.json({
    available: true,
    provider: PROVIDER,
    model: MODEL,
    tools: GEMMA_TOOLS.map((t) => t.name),
    auditCount: auditLog.length,
  });
});

app.get('/api/gemma/audit', (_req, res) => {
  res.json({ entries: auditLog.slice(0, 50) });
});

app.post('/api/gemma/audit/decision', (req, res) => {
  const { recommendationId, action, decision, assetId, incidentId, outcome } = req.body || {};
  const row = appendAudit({
    type: 'human_decision',
    recommendationId,
    action,
    decision, // confirmed | rejected
    assetId,
    incidentId,
    outcome: outcome || null,
  });
  res.json({ ok: true, entry: row });
});

app.post('/api/gemma/recommend', async (req, res) => {
  const started = Date.now();
  try {
    const { question, contextPacket, registry = {}, source = 'bff' } = req.body || {};
    if (!question || !contextPacket) {
      return res.status(400).json({ error: 'question and contextPacket are required' });
    }

    const toolResults = runToolBundle(question, contextPacket, registry);
    const enrichedPacket = { ...contextPacket, toolResults };
    const prompt = buildGemmaPromptTemplate(enrichedPacket, question);

    let raw;
    let providerUsed = PROVIDER;

    if (!contextPacket.engineOptions?.length) {
      raw = {
        summary: 'Refusing: context packet has no engineOptions.',
        priorities: [],
        actions: [],
        insufficientData: ['engineOptions empty'],
        confidence: 0.15,
        refused: true,
        refusalReason: 'Missing optimization engineOptions',
      };
      providerUsed = 'local-refuse';
    } else if (PROVIDER === 'ollama') {
      try {
        raw = await callOllama(prompt);
      } catch (err) {
        console.warn('[gemmaBff] Ollama failed, falling back to local:', err.message);
        const local = await runLocal(question, contextPacket, registry);
        raw = local.raw;
        providerUsed = 'local-fallback';
      }
    } else if (PROVIDER === 'google') {
      try {
        raw = await callGoogle(prompt);
      } catch (err) {
        console.warn('[gemmaBff] Google failed, falling back to local:', err.message);
        const local = await runLocal(question, contextPacket, registry);
        raw = local.raw;
        providerUsed = 'local-fallback';
      }
    } else {
      const local = await runLocal(question, contextPacket, registry);
      raw = local.raw;
      providerUsed = 'local';
    }

    const recommendation = normalizeRecommendation(raw, contextPacket);
    const latencyMs = Date.now() - started;

    const audit = appendAudit({
      type: 'recommendation',
      source,
      provider: providerUsed,
      model: MODEL,
      question,
      focusIncidentId: contextPacket.focusIncident?.id || null,
      engineOptionIdsCited: recommendation.engineOptionIdsCited,
      confidence: recommendation.confidence,
      refused: recommendation.refused,
      latencyMs,
      packetSchemaVersion: contextPacket.schemaVersion,
      packetHash: simpleHash(JSON.stringify(contextPacket.engineOptions || [])),
    });

    res.json({
      provider: providerUsed,
      model: MODEL,
      recommendation: { ...recommendation, auditId: audit.id },
      toolResults,
      prompt: PROVIDER === 'local' ? prompt : { system: prompt.system, responseSchema: prompt.responseSchema },
      latencyMs,
      auditId: audit.id,
    });
  } catch (err) {
    console.error('[gemmaBff]', err);
    res.status(500).json({ error: err.message || 'Gemma recommend failed' });
  }
});

function simpleHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return `h${Math.abs(h)}`;
}

app.listen(PORT, () => {
  console.log(`[gemmaBff] listening on http://127.0.0.1:${PORT} provider=${PROVIDER} model=${MODEL}`);
});
