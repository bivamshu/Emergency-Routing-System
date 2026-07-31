// src/pages/AIAssistant.jsx
import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Settings, FileJson } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';
import { useSettings } from '../context/SettingsContext';
import { useGemma } from '../hooks/useGemma';
import { CONTEXT_PACKET_SCHEMA_VERSION } from '../api/contextPacket';
import GemmaRecommendation from '../components/emergency/GemmaRecommendation';
import { useAuth } from '../context/AuthContext';

const SUGGESTED_PROMPTS = [
  'Three villages are isolated after a landslide. We have two ambulances, one helicopter, and one bulldozer. What should we do first?',
  'Find the nearest excavator capable of clearing a Class III landslide within 90 minutes.',
  'Which ambulance with oxygen should respond?',
  'Draft a multi-incident dispatch plan.',
  "Summarize today's corridor and shelter status.",
];

export default function AIAssistant() {
  const { getContextPacket, allIncidents, assets, vehicles, selectedIncident } =
    useEmergency();
  const { settings } = useSettings();
  const { ask, confirmAction, loading, error, lastResult, status, refreshStatus } =
    useGemma();
  const { briefPrompt, can, user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [showPacket, setShowPacket] = useState(false);
  const [toast, setToast] = useState(null);
  const chatEndRef = useRef(null);
  const seeded = useRef(false);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    if (!can('ask_gemma')) return;
    const q = briefPrompt(settings.languageNepali) || SUGGESTED_PROMPTS[0];
    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setMessages([
      {
        id: 1,
        sender: 'system',
        text: `Gemma decision support ready (packet ${CONTEXT_PACKET_SCHEMA_VERSION}). Identity ${user?.role || '—'} · Focus ${selectedIncident?.id || 'none'} · ${allIncidents.length} incidents · ${assets.length} registry assets.`,
        time,
      },
    ]);
    ask(q, { source: 'ai-assistant-seed' })
      .then((result) => {
        setMessages((prev) => [
          ...prev,
          { id: 2, sender: 'user', text: q, time },
          { id: 3, sender: 'ai', time, result },
        ]);
      })
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const pushToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleSend = async (e, overrideText) => {
    e?.preventDefault();
    const text = (overrideText ?? inputValue).trim();
    if (!text || loading) return;

    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text, time }]);
    setInputValue('');

    try {
      const result = await ask(text, { source: 'ai-assistant' });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
          result,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'system',
          text: `Error: ${err.message}`,
          time,
        },
      ]);
    }
  };

  const latestPacket = getContextPacket();

  if (!can('ask_gemma')) {
    return (
      <div className="p-6 text-xs text-amber-300">
        This identity cannot ask Gemma. Switch to NEOC, CDO, or HEOC in the header.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-950 font-sans text-slate-100 overflow-hidden relative">
      {toast && (
        <div className="absolute top-3 right-4 z-20 bg-slate-900 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-2 rounded-lg">
          {toast}
        </div>
      )}

      <div className="px-6 py-3.5 border-b border-slate-800/80 bg-slate-900/30 flex items-center justify-between shrink-0 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20 text-purple-400">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm font-bold">
                {settings.languageNepali ? 'Gemma निर्णय सहयोग' : 'Gemma Decision Support'}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {status?.provider || lastResult?.provider || 'local'}
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                packet {CONTEXT_PACKET_SCHEMA_VERSION}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowPacket((v) => !v)}
            className="text-[10px] font-mono flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            <FileJson className="w-3.5 h-3.5" />
            {showPacket ? 'Hide' : 'Show'} packet
          </button>
          <span className="text-[11px] font-mono text-slate-500 hidden md:inline">
            {allIncidents.length} incidents · {assets.length} assets · {vehicles.length} fleet
          </span>
        </div>
      </div>

      {showPacket && (
        <div className="px-6 py-2 border-b border-slate-800 bg-slate-950 max-h-40 overflow-auto">
          <pre className="text-[10px] font-mono text-cyan-200/90 whitespace-pre-wrap">
            {JSON.stringify(
              {
                schemaVersion: latestPacket.schemaVersion,
                focusIncident: latestPacket.focusIncident,
                engineOptions: latestPacket.engineOptions,
                queryHints: latestPacket.queryHints,
              },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {settings.gemmaAutoSuggestions && (
        <div className="px-6 py-2.5 border-b border-slate-800/60 flex items-center gap-2 overflow-x-auto shrink-0">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSend(null, prompt)}
              className="px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 text-xs text-slate-300 font-medium whitespace-nowrap"
            >
              {prompt.length > 52 ? `${prompt.slice(0, 52)}…` : prompt}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => {
          if (msg.sender === 'system') {
            return (
              <div key={msg.id} className="flex gap-3 items-start max-w-3xl">
                <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400">
                  <Settings className="w-4 h-4" />
                </div>
                <div className="px-3.5 py-2 rounded-xl bg-slate-900/40 border border-slate-800/80 text-xs text-slate-300 font-mono">
                  {msg.text}
                </div>
              </div>
            );
          }
          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex flex-col items-end gap-1">
                <div className="max-w-2xl px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-medium">
                  {msg.text}
                </div>
              </div>
            );
          }
          if (msg.sender === 'ai' && msg.result) {
            return (
              <div key={msg.id} className="max-w-2xl">
                <GemmaRecommendation
                  result={msg.result}
                  onConfirm={(c) => {
                    confirmAction(c, { decision: 'confirmed' });
                    pushToast(`Dispatched ${c.assetId}`);
                  }}
                  onReject={(c) => {
                    confirmAction(c, { decision: 'rejected' });
                    pushToast(`Rejected ${c.assetId}`);
                  }}
                />
              </div>
            );
          }
          return null;
        })}
        {loading && <GemmaRecommendation loading />}
        {error && !loading && <GemmaRecommendation error={error} />}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 border-t border-slate-800/80 shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask Gemma — grounded on engineOptions + registry tools…"
            className="flex-1 bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-blue-500/80"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs px-6 py-3 rounded-xl flex items-center gap-2"
          >
            <Send className="w-3.5 h-3.5" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
