// src/pages/AIAssistant.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Settings, Sparkles, User } from 'lucide-react';

const SUGGESTED_PROMPTS = [
  "Which ambulance should respond?",
  "Which villages are isolated?",
  "Recommend safest route.",
  "Generate emergency response plan.",
  "Summarize today's incidents."
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: 'system',
    text: 'Gemma AI Decision Support initialized. 3 active critical incidents. Monitoring 8 vehicles across 5 districts.',
    time: '14:32'
  },
  {
    id: 2,
    sender: 'user',
    text: 'Which ambulance should respond to INC-2047 in Sindhupalchok?',
    time: '14:33'
  },
  {
    id: 3,
    sender: 'ai',
    time: '14:33',
    recommendation: 'AMB-07 (currently closest at 18 min ETA)',
    routeAnalysis: [
      'Primary: Araniko Highway → B.P. Koirala Road — 34.2 km',
      'Alternative via Jiri Road — 41.8 km (safer, avoids landslide zone)'
    ],
    confidence: '94%',
    note: 'Road closure reported at Sunkoshi Bridge. AMB-07 should use Alternative Route.',
    tableData: [
      { vehicle: 'AMB-07', eta: '18 min', fuel: '45%', status: 'En Route' },
      { vehicle: 'AMB-03', eta: '32 min', fuel: '62%', status: 'Available' },
      { vehicle: 'HLC-01', eta: '55 min', fuel: '91%', status: 'Available' }
    ]
  }
];

export default function AIAssistant() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const newMessage = {
      id: Date.now(),
      sender: 'user',
      text: inputValue,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue('');
    
    // Future API Hookup Point
  };

  const handlePromptClick = (promptText) => {
    setInputValue(promptText);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 font-sans text-slate-100 overflow-hidden">
      
      {/* 1. Header Banner */}
      <div className="px-6 py-3.5 border-b border-slate-800/80 bg-slate-900/30 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20 text-purple-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-100">Gemma AI Decision Support</h1>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Online
              </span>
              <span className="text-[11px] font-mono text-slate-500">· Model: gemma-3-27b-it</span>
            </div>
          </div>
        </div>
        <div className="text-[11px] font-mono text-slate-500">
          Context: 14 active incidents · 8 vehicles
        </div>
      </div>

      {/* 2. Quick Suggestion Pills */}
      <div className="px-6 py-2.5 border-b border-slate-800/60 bg-slate-950 flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none">
        {SUGGESTED_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handlePromptClick(prompt)}
            className="px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800/80 hover:border-slate-700 text-xs text-slate-300 font-medium whitespace-nowrap transition-all"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* 3. Messages Chat Flow */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg) => {
          
          // System Notice Message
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

          // User Message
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

          // AI Response Card
          if (msg.sender === 'ai') {
            return (
              <div key={msg.id} className="flex gap-3 items-start max-w-2xl">
                <div className="p-1.5 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 mt-0.5 shrink-0">
                  <Bot className="w-4 h-4" />
                </div>

                <div className="space-y-1 w-full">
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-4 text-xs">
                    
                    {/* Recommendation Title */}
                    <div>
                      <p className="text-slate-200 font-medium">
                        Recommendation: <span className="font-bold text-white">**{msg.recommendation}**</span>
                      </p>
                    </div>

                    {/* Route Analysis */}
                    <div className="space-y-1">
                      <p className="font-bold text-slate-200">**Route Analysis:**</p>
                      <ul className="space-y-1 pl-2 text-slate-300 font-sans">
                        {msg.routeAnalysis.map((item, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="text-slate-500">–</span> {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Confidence Score */}
                    <p className="text-slate-200 font-medium">
                      <span className="font-bold">**Confidence:**</span> {msg.confidence}
                    </p>

                    {/* Dynamic Callout Note */}
                    <div className="p-3 bg-slate-950/80 border-l-2 border-slate-600 rounded-r-lg text-slate-300 italic">
                      <span className="font-bold not-italic text-slate-200">&gt; Note: </span>
                      {msg.note}
                    </div>

                    {/* Mini Data Table */}
                    <div className="overflow-x-auto pt-1">
                      <table className="w-full text-left font-mono text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[9px]">
                            <th className="pb-1.5 font-semibold">Vehicle</th>
                            <th className="pb-1.5 font-semibold">ETA</th>
                            <th className="pb-1.5 font-semibold">Fuel</th>
                            <th className="pb-1.5 font-semibold">Status</th>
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

                  </div>
                  <span className="text-[10px] font-mono text-slate-600 block pl-1">{msg.time}</span>
                </div>
              </div>
            );
          }

          return null;
        })}
        <div ref={chatEndRef} />
      </div>

      {/* 4. Input Footer Area */}
      <div className="p-4 bg-slate-950 border-t border-slate-800/80 shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2 max-w-full">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask Gemma AI — route analysis, vehicle dispatch, incident summary..."
            className="flex-1 bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/80 transition-colors"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-6 py-3 rounded-xl transition-all shadow-lg flex items-center gap-2 shrink-0"
          >
            Send
          </button>
        </form>
      </div>

    </div>
  );
}