// src/pages/AIAssistant.jsx
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Bot, Send, Settings, FileJson } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';
import { useSettings } from '../context/SettingsContext';
import {
  buildGemmaPromptTemplate,
  synthesizeFromPacket,
  CONTEXT_PACKET_SCHEMA_VERSION,
} from '../api/contextPacket';
import { parseRegistryQuery, queryAssets } from '../api/registryService';
import EngineOptionsPanel from '../components/emergency/EngineOptionsPanel';

const SUGGESTED_PROMPTS = [
  'Find the nearest excavator capable of clearing a Class III landslide within 90 minutes.',
  'Which ambulance with oxygen should respond?',
  'Three villages are isolated — what should we do first?',
  'Summarize corridor and shelter status.',
  "List available APF swift-water assets.",
];

function formatSynthesisAsAiMessage(synthesis, packet) {
  const tableData = (synthesis.actions || [])
    .filter((a) => a.assetId || a.citeMetrics)
    .map((a) => ({
      vehicle: a.assetId || `step-${a.step}`,
      eta: a.citeMetrics?.etaMins != null ? `${a.citeMetrics.etaMins} min` : '—',
      fuel:
        a.citeMetrics?.distanceKm != null ? `${a.citeMetrics.distanceKm} km` : '—',
      status: a.action?.slice(0, 40) || '—',
    }));

  return {
    recommendation: synthesis.summary,
    routeAnalysis: [
      ...(synthesis.priorities || []).map((p) => `Priority: ${p}`),
      ...(synthesis.actions || []).map(
        (a) => `${a.step}. ${a.action}${a.rationale ? ` — ${a.rationale}` : ''}`
      ),
    ],
    confidence: `${Math.round((synthesis.confidence || 0) * 100)}%`,
    note:
      synthesis.insufficientData?.length > 0
        ? `Insufficient data: ${synthesis.insufficientData.join('; ')}`
        : `Grounded in context packet v${packet.schemaVersion}. Engine options: ${packet.engineOptions?.length || 0}.`,
    tableData:
      tableData.length > 0
        ? tableData
        : (packet.assets || []).slice(0, 3).map((a) => ({
            vehicle: a.id,
            eta: a.etaMins != null ? `${a.etaMins} min` : '—',
            fuel: a.distanceKm != null ? `${a.distanceKm} km` : '—',
            status: a.status,
          })),
    synthesis,
    engineOptions: synthesis.engineOptionsAttached || packet.engineOptions || [],
    optimization: packet.optimization || null,
  };
}

export default function AIAssistant() {
  const {
    getContextPacket,
    assets,
    agencies,
    selectedIncident,
    allIncidents,
    vehicles,
  } = useEmergency();
  const { settings } = useSettings();
  const [showPacket, setShowPacket] = useState(false);

  const seed = useMemo(() => {
    const packet = getContextPacket();
    const q =
      'Find the nearest excavator capable of clearing a Class III landslide within 90 minutes.';
    const synthesis = synthesizeFromPacket(packet, q);
    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return [
      {
        id: 1,
        sender: 'system',
        text: `Decision support ready (packet schema ${CONTEXT_PACKET_SCHEMA_VERSION}). ${allIncidents.length} incidents · ${assets.length} registry assets · focus ${selectedIncident?.id || 'none'}. Gemma not connected — answers are packet-grounded synthesizer.`,
        time,
      },
      { id: 2, sender: 'user', text: q, time },
      {
        id: 3,
        sender: 'ai',
        time,
        ...formatSynthesisAsAiMessage(synthesis, packet),
      },
    ];
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [messages, setMessages] = useState(seed);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const handleSend = (e, overrideText) => {
    e?.preventDefault();
    const text = (overrideText ?? inputValue).trim();
    if (!text || isThinking) return;

    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text, time }]);
    setInputValue('');
    setIsThinking(true);

    setTimeout(() => {
      const packet = getContextPacket();
      // Enrich packet-facing registry hits for NL capability queries
      const parsed = parseRegistryQuery(text);
      const registryHits = queryAssets({
        assets,
        agencies,
        near: selectedIncident?.coordinates,
        ...parsed,
        limit: 5,
      });
      const enriched = {
        ...packet,
        queryHints: {
          ...packet.queryHints,
          lastRegistryHits: registryHits.map((a) => ({
            id: a.id,
            name: a.name,
            class: a.class,
            distanceKm: a.distanceKm,
            etaMins: a.etaMins,
          })),
          nearestExcavator:
            registryHits.find((a) =>
              (a.capabilities || []).includes('landslide_clear_class_iii')
            ) || packet.queryHints?.nearestExcavator,
          nearestOxygenAmbulance:
            registryHits.find(
              (a) => a.class === 'ambulance' && (a.capabilities || []).includes('oxygen')
            ) || packet.queryHints?.nearestOxygenAmbulance,
        },
      };

      const synthesis = synthesizeFromPacket(enriched, text);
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
          ...formatSynthesisAsAiMessage(synthesis, enriched),
          promptPreview: buildGemmaPromptTemplate(enriched, text),
        },
      ]);
      setIsThinking(false);
    }, 400);
  };

  const latestPacket = getContextPacket();

  return (
    <div className="flex flex-col h-full bg-slate-950 font-sans text-slate-100 overflow-hidden">
      <div className="px-6 py-3.5 border-b border-slate-800/80 bg-slate-900/30 flex items-center justify-between shrink-0 gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20 text-purple-400">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-sm font-bold text-slate-100">
                {settings.languageNepali ? 'निर्णय सहयोग' : 'Decision Support'}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Packet v{CONTEXT_PACKET_SCHEMA_VERSION} · Gemma pending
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
            {showPacket ? 'Hide' : 'Show'} context packet
          </button>
          <span className="text-[11px] font-mono text-slate-500 hidden md:inline">
            {allIncidents.length} incidents · {assets.length} assets · {vehicles.length} fleet
          </span>
        </div>
      </div>

      {showPacket && (
        <div className="px-6 py-2 border-b border-slate-800 bg-slate-950 max-h-48 overflow-auto">
          <pre className="text-[10px] font-mono text-cyan-200/90 whitespace-pre-wrap">
            {JSON.stringify(
              {
                schemaVersion: latestPacket.schemaVersion,
                focusIncident: latestPacket.focusIncident,
                queryHints: latestPacket.queryHints,
                engineOptions: latestPacket.engineOptions,
                assetCount: latestPacket.assets?.length,
                roadSegments: latestPacket.roadSegments,
              },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {settings.gemmaAutoSuggestions && (
        <div className="px-6 py-2.5 border-b border-slate-800/60 bg-slate-950 flex items-center gap-2 overflow-x-auto shrink-0">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSend(null, prompt)}
              className="px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 text-xs text-slate-300 font-medium whitespace-nowrap"
            >
              {prompt.length > 48 ? `${prompt.slice(0, 48)}…` : prompt}
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => {
          if (msg.sender === 'system') {
            return (
              <div key={msg.id} className="flex gap-3 items-start max-w-3xl">
                <div className="p-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-400 mt-0.5">
                  <Settings className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="px-3.5 py-2 rounded-xl bg-slate-900/40 border border-slate-800/80 text-xs text-slate-300 font-mono">
                    {msg.text}
                  </div>
                  <span className="text-[10px] font-mono text-slate-600 block pl-1">{msg.time}</span>
                </div>
              </div>
            );
          }

          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex flex-col items-end gap-1">
                <div className="max-w-2xl px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-medium shadow-md">
                  {msg.text}
                </div>
                <span className="text-[10px] font-mono text-slate-600 pr-1">{msg.time}</span>
              </div>
            );
          }

          if (msg.sender === 'ai') {
            return (
              <div key={msg.id} className="flex gap-3 items-start max-w-2xl">
                <div className="p-1.5 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 mt-0.5 shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="space-y-1 w-full">
                  <EngineOptionsPanel
                    engineOptions={msg.engineOptions}
                    optimization={msg.optimization}
                    compact
                    title="Engine Options (required)"
                  />
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4 text-xs">
                    <p className="text-[10px] font-mono text-purple-300 uppercase tracking-wider">
                      Narrative slot (Gemma pending)
                    </p>
                    <p className="text-slate-200 font-medium">
                      Recommendation:{' '}
                      <span className="font-bold text-white">{msg.recommendation}</span>
                    </p>
                    <div className="space-y-1">
                      <p className="font-bold text-slate-200">Plan:</p>
                      <ul className="space-y-1 pl-2 text-slate-300">
                        {(msg.routeAnalysis || []).map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-slate-500">–</span> {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p className="text-slate-200 font-medium">
                      <span className="font-bold">Confidence:</span> {msg.confidence}
                    </p>
                    <div className="p-3 bg-slate-950/80 border-l-2 border-slate-600 rounded-r-lg text-slate-300 italic">
                      <span className="font-bold not-italic text-slate-200">Note: </span>
                      {msg.note}
                    </div>
                    {msg.tableData?.length > 0 && (
                      <div className="overflow-x-auto pt-1">
                        <table className="w-full text-left font-mono text-[11px]">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[9px]">
                              <th className="pb-1.5">Asset / Step</th>
                              <th className="pb-1.5">ETA</th>
                              <th className="pb-1.5">Dist</th>
                              <th className="pb-1.5">Detail</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/50">
                            {msg.tableData.map((row, i) => (
                              <tr key={i} className="text-slate-300">
                                <td className="py-1.5 font-bold text-slate-200">{row.vehicle}</td>
                                <td className="py-1.5">{row.eta}</td>
                                <td className="py-1.5">{row.fuel}</td>
                                <td className="py-1.5">{row.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-600 block pl-1">{msg.time}</span>
                </div>
              </div>
            );
          }

          return null;
        })}
        {isThinking && (
          <div className="text-xs text-slate-500 font-mono pl-10">
            Building context packet & synthesizing…
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 bg-slate-950 border-t border-slate-800/80 shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2 max-w-full">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask using registry + packet only — excavators, oxygen ambulances, isolation priorities…"
            className="flex-1 bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/80"
          />
          <button
            type="submit"
            disabled={isThinking}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-xs px-6 py-3 rounded-xl flex items-center gap-2 shrink-0"
          >
            <Send className="w-3.5 h-3.5" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
