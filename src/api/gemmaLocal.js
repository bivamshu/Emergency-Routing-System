/**
 * Local Gemma-equivalent provider — packet + tools + synthesizer.
 * Always available; used when no remote model is configured.
 */
import { synthesizeFromPacket, buildGemmaPromptTemplate } from './contextPacket';
import { runToolBundle, normalizeRecommendation } from './gemmaTools';

export async function runLocalGemma({ question, contextPacket, registry = {} }) {
  const started = Date.now();

  if (!contextPacket?.engineOptions?.length) {
    return {
      provider: 'local',
      model: 'packet-synthesizer',
      recommendation: normalizeRecommendation(
        {
          summary: 'Refusing: no engine options in context packet.',
          priorities: [],
          actions: [],
          insufficientData: ['engineOptions empty'],
          confidence: 0.15,
          refused: true,
          refusalReason: 'Missing optimization engineOptions',
        },
        contextPacket || {}
      ),
      toolResults: [],
      prompt: null,
      latencyMs: Date.now() - started,
    };
  }

  const toolResults = runToolBundle(question, contextPacket, registry);
  const synthesis = synthesizeFromPacket(contextPacket, question);
  const recommendation = normalizeRecommendation(synthesis, contextPacket);
  const prompt = buildGemmaPromptTemplate(
    {
      ...contextPacket,
      toolResults,
    },
    question
  );

  return {
    provider: 'local',
    model: 'packet-synthesizer',
    recommendation,
    toolResults,
    prompt,
    latencyMs: Date.now() - started,
  };
}
