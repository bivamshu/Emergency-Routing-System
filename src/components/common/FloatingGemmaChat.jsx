// src/components/common/FloatingGemmaChat.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bot, MessageCircle, Minimize2, Send, Sparkles, X } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';
import { useGemma } from '../../hooks/useGemma';
import { useAuth } from '../../context/AuthContext';
import { pageAwareSuggestion } from '../../api/gemmaChat';

/** Lightweight markdown-ish: **bold** + newlines */
function ChatMarkdown({ text }) {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return (
    <div className="whitespace-pre-wrap leading-relaxed">
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={i} className="font-semibold text-slate-50">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </div>
  );
}

function extractReply(result) {
  return (
    result?.chatText ||
    result?.recommendation?.chatText ||
    result?.recommendation?.summary ||
    'No reply.'
  );
}

export default function FloatingGemmaChat() {
  const location = useLocation();
  const { can, user } = useAuth();
  const {
    vehicles,
    allIncidents,
    assets,
    selectedIncident,
  } = useEmergency();
  const { ask, confirmAction, loading } = useGemma();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [toast, setToast] = useState(null);
  const endRef = useRef(null);
  const lastPath = useRef('');

  const tip = useMemo(
    () =>
      pageAwareSuggestion(location.pathname, {
        vehicles,
        incidents: allIncidents,
        assets,
      }),
    [location.pathname, vehicles, allIncidents, assets]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  // When opening on a new page, seed a page-aware tip once
  useEffect(() => {
    if (!open) return;
    if (lastPath.current === location.pathname) return;
    lastPath.current = location.pathname;
    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setMessages((prev) => {
      const already = prev.some(
        (m) => m.kind === 'page-tip' && m.path === location.pathname
      );
      if (already) return prev;
      return [
        ...prev,
        {
          id: `tip-${location.pathname}-${Date.now()}`,
          sender: 'system',
          kind: 'page-tip',
          path: location.pathname,
          time,
          text: `${tip.title}: ${tip.blurb}`,
          suggestedPrompt: tip.prompt,
        },
      ];
    });
  }, [open, location.pathname, tip]);

  const pushToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const send = async (override) => {
    const text = (override ?? input).trim();
    if (!text || loading) return;
    if (!can('ask_gemma')) {
      pushToast('No Gemma permission for this identity');
      return;
    }

    const time = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text, time },
    ]);
    setInput('');

    try {
      const result = await ask(text, {
        source: 'floating-chat',
        pagePath: location.pathname,
        mode: 'chat',
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'ai',
          time: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
          text: extractReply(result),
          result,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'system',
          time,
          text: `Error: ${err.message}`,
        },
      ]);
    }
  };

  // Hide on dedicated AI Assistant page — full page is enough
  if (location.pathname.startsWith('/ai-assistant')) {
    return null;
  }

  return (
    <>
      {toast && (
        <div className="fixed bottom-24 right-6 z-[90] bg-slate-900 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-2 rounded-lg shadow-xl">
          {toast}
        </div>
      )}

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-[85] flex items-center gap-2 pl-3 pr-4 py-3 rounded-2xl bg-violet-600 hover:bg-violet-500 text-white shadow-xl shadow-violet-950/40 border border-violet-400/30 transition"
          title="Open Gemma chat"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-xs font-bold tracking-wide">Gemma</span>
          {selectedIncident && (
            <span className="text-[10px] font-mono bg-black/25 px-1.5 py-0.5 rounded">
              {selectedIncident.id}
            </span>
          )}
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-5 z-[85] w-[min(100vw-1.5rem,26rem)] h-[min(72vh,34rem)] flex flex-col rounded-2xl border border-slate-700/80 bg-slate-950 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-slate-800 bg-slate-900/80 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-violet-500/15 text-violet-300 border border-violet-500/25">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-100 truncate">Gemma · COP chat</p>
                <p className="text-[10px] text-slate-500 font-mono truncate">
                  {user?.role || '—'} · {location.pathname}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Link
                to="/ai-assistant"
                className="text-[10px] px-2 py-1 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                onClick={() => setOpen(false)}
              >
                Full page
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                title="Minimize"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  lastPath.current = '';
                  setOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 border-b border-slate-800/80 bg-slate-900/40 shrink-0">
            <button
              type="button"
              onClick={() => send(tip.prompt)}
              disabled={loading || !can('ask_gemma')}
              className="w-full flex items-start gap-2 text-left px-2.5 py-2 rounded-xl bg-violet-950/40 border border-violet-700/40 hover:border-violet-500/50 disabled:opacity-50 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-300 mt-0.5 shrink-0" />
              <span className="min-w-0">
                <span className="block text-[10px] font-bold text-violet-300 uppercase tracking-wide">
                  {tip.title}
                </span>
                <span className="block text-[11px] text-slate-300 mt-0.5">{tip.prompt}</span>
              </span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {messages.length === 0 && (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Ask anything — response plans, where to send available vehicles, hospital surge.
                Answers stay grounded in this session&apos;s COP data. Humans confirm dispatch.
              </p>
            )}
            {messages.map((msg) => {
              if (msg.sender === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[90%] px-3 py-2 rounded-2xl rounded-br-md bg-blue-600 text-white text-[12px]">
                      {msg.text}
                    </div>
                  </div>
                );
              }
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="space-y-1.5">
                    <div className="px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-800 text-[11px] text-slate-400 font-mono">
                      {msg.text}
                    </div>
                    {msg.suggestedPrompt && (
                      <button
                        type="button"
                        onClick={() => send(msg.suggestedPrompt)}
                        className="text-[10px] text-violet-300 hover:underline px-1"
                      >
                        Use suggested prompt →
                      </button>
                    )}
                  </div>
                );
              }
              return (
                <div key={msg.id} className="space-y-2">
                  <div className="max-w-[95%] px-3 py-2.5 rounded-2xl rounded-bl-md bg-slate-900 border border-slate-800 text-[12px] text-slate-200">
                    <ChatMarkdown text={msg.text} />
                  </div>
                  {msg.result?.recommendation?.confirmableActions?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-1">
                      {msg.result.recommendation.confirmableActions
                        .slice(0, 3)
                        .map((c) => (
                          <button
                            key={c.id || c.assetId}
                            type="button"
                            onClick={() => {
                              confirmAction(c, { decision: 'confirmed' });
                              pushToast(`Dispatched ${c.assetId}`);
                            }}
                            className="text-[10px] px-2 py-1 rounded-lg bg-emerald-950/50 border border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/40"
                          >
                            Confirm {c.assetId}
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="text-[11px] text-violet-300 font-mono animate-pulse">
                Gemma is thinking…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="p-2.5 border-t border-slate-800 flex gap-2 shrink-0 bg-slate-950"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                can('ask_gemma')
                  ? 'Message Gemma…'
                  : 'Switch to NEOC / CDO / HEOC to chat'
              }
              disabled={!can('ask_gemma') || loading}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-violet-500/60 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!can('ask_gemma') || loading || !input.trim()}
              className="px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
