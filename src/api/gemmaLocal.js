/**
 * Local Gemma-equivalent provider — packet + tools + conversational synthesizer.
 */
import { synthesizeFromPacket, buildGemmaPromptTemplate } from './contextPacket';
import { runToolBundle, normalizeRecommendation } from './gemmaTools';
import { buildConversationalReply } from './gemmaChat';

export async function runLocalGemma({
  question,
  contextPacket,
  registry = {},
  vehicles = [],
  pagePath = '/',
  mode = 'chat', // 'chat' | 'structured'
} = {}) {
  const started = Date.now();
  const packet = contextPacket || {};

  // Always produce a ChatGPT-style reply for the omnipresent chatbot
  if (mode === 'chat') {
    const conversation = buildConversationalReply({
      question,
      contextPacket: packet,
      registry,
      vehicles,
      pagePath,
    });
    const toolResults = runToolBundle(question, packet, registry);
    return {
      provider: 'local',
      model: 'gemma-chat-synthesizer',
      recommendation: normalizeRecommendation(conversation, packet, {
        conversational: true,
      }),
      toolResults,
      prompt: null,
      latencyMs: Date.now() - started,
      chatText: conversation.chatText,
    };
  }

  if (!packet.engineOptions?.length) {
    const conversation = buildConversationalReply({
      question,
      contextPacket: packet,
      registry,
      vehicles,
      pagePath,
    });
    return {
      provider: 'local',
      model: 'gemma-chat-synthesizer',
      recommendation: normalizeRecommendation(conversation, packet, {
        conversational: true,
      }),
      toolResults: [],
      prompt: null,
      latencyMs: Date.now() - started,
      chatText: conversation.chatText,
    };
  }

  const toolResults = runToolBundle(question, packet, registry);
  const synthesis = synthesizeFromPacket(packet, question);
  const conversation = buildConversationalReply({
    question,
    contextPacket: packet,
    registry,
    vehicles,
    pagePath,
  });
  // Merge: prefer conversational chatText, keep structured actions from synthesis when richer
  const merged = {
    ...synthesis,
    chatText: conversation.chatText,
    summary: conversation.chatText.split('\n').find((l) => l.trim()) || synthesis.summary,
    confirmableActions:
      (synthesis.actions || []).length >= (conversation.actions || []).length
        ? undefined
        : conversation.confirmableActions,
  };
  const recommendation = normalizeRecommendation(merged, packet, {
    conversational: true,
  });
  const prompt = buildGemmaPromptTemplate(
    {
      ...packet,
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
    chatText: conversation.chatText,
  };
}
