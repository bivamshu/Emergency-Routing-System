// src/components/demo/DemoWalkthrough.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, X, Play } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';

const SCRIPTS = {
  NEOC: {
    title: 'NEOC National Walkthrough',
    steps: [
      {
        label: 'Open National COP',
        path: '/neoc',
        note: 'See national KPIs, blocked corridors, and agency asset totals.',
      },
      {
        label: 'Inspect Live Map',
        path: '/live-map',
        note: 'Toggle layers; select INC-2841 landslide epicenter.',
        selectIncidentId: 'INC-2841',
      },
      {
        label: 'Query Resource Registry',
        path: '/registry',
        note: 'Search: “excavator Class III within 90 minutes”.',
      },
      {
        label: 'Capability Search',
        path: '/capability-search',
        note: 'Search oxygen ambulances within 30 km; human confirms dispatch.',
        selectIncidentId: 'INC-2841',
      },
      {
        label: 'Ask Gemma',
        path: '/ai-assistant',
        note: 'Ask a question yourself — confirm a dispatch; then check Audit Log.',
      },
      {
        label: 'Casualties report',
        path: '/casualties',
        note: 'File flexible injured / missing narrative for a dispatcher.',
      },
      {
        label: 'Audit trail',
        path: '/audit',
        note: 'Verify recommendation + human_decision entries.',
      },
    ],
  },
  CDO: {
    title: 'District CDO Walkthrough',
    steps: [
      {
        label: 'Open District Board',
        path: '/district',
        note: 'Filter to Sindhupalchok / Rasuwa operational picture.',
      },
      {
        label: 'Active Incidents',
        path: '/incidents',
        note: 'Choose a vehicle to dispatch; open AI Rec. for INC-2841; close when done.',
        selectIncidentId: 'INC-2841',
      },
      {
        label: 'Field Report',
        path: '/volunteer-report',
        note: 'Submit a ward road-block report (simulates local input).',
      },
      {
        label: 'Confirm on Map',
        path: '/live-map',
        note: 'Verify hazard radius, bypass, and committed assets.',
      },
    ],
  },
};

export default function DemoWalkthrough() {
  const [open, setOpen] = useState(false);
  const [scriptKey, setScriptKey] = useState('NEOC');
  const [stepIdx, setStepIdx] = useState(0);
  const navigate = useNavigate();
  const { selectIncident, setActiveRole } = useEmergency();

  const script = SCRIPTS[scriptKey];
  const step = script.steps[stepIdx];

  const runStep = (idx) => {
    const s = script.steps[idx];
    if (!s) return;
    setStepIdx(idx);
    setActiveRole(scriptKey === 'NEOC' ? 'NEOC' : 'CDO');
    if (s.selectIncidentId) selectIncident(s.selectIncidentId);
    navigate(s.path);
  };

  const next = () => {
    if (stepIdx < script.steps.length - 1) runStep(stepIdx + 1);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-[17rem] z-[80] flex items-center gap-2 bg-slate-900/95 border border-cyan-500/40 text-cyan-300 text-xs font-semibold px-3 py-2 rounded-xl shadow-xl hover:bg-slate-800"
      >
        <Play className="w-3.5 h-3.5" /> Demo Scripts
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-[17rem] z-[80] w-80 bg-slate-900/95 border border-slate-700 rounded-2xl shadow-2xl p-4 text-slate-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs font-bold">
          <BookOpen className="w-4 h-4 text-cyan-400" /> Demo Walkthrough
        </div>
        <button type="button" onClick={() => setOpen(false)} className="text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex gap-1 mb-3">
        {Object.keys(SCRIPTS).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setScriptKey(key);
              setStepIdx(0);
            }}
            className={`flex-1 text-[10px] font-bold py-1.5 rounded-lg border ${
              scriptKey === key
                ? 'bg-cyan-600/30 border-cyan-500 text-cyan-200'
                : 'border-slate-700 text-slate-400'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <p className="text-[11px] font-semibold text-slate-300 mb-2">{script.title}</p>
      <ol className="space-y-1.5 mb-3 max-h-48 overflow-y-auto">
        {script.steps.map((s, i) => (
          <li key={s.label}>
            <button
              type="button"
              onClick={() => runStep(i)}
              className={`w-full text-left text-[11px] px-2 py-1.5 rounded-lg border ${
                i === stepIdx
                  ? 'border-cyan-500/50 bg-cyan-950/40 text-cyan-100'
                  : 'border-transparent text-slate-400 hover:bg-slate-800'
              }`}
            >
              <span className="font-mono text-[10px] text-slate-500 mr-1">{i + 1}.</span>
              {s.label}
            </button>
          </li>
        ))}
      </ol>

      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 mb-3">
        <p className="text-[11px] text-slate-300 leading-relaxed">{step.note}</p>
      </div>

      <button
        type="button"
        onClick={next}
        disabled={stepIdx >= script.steps.length - 1}
        className="w-full flex items-center justify-center gap-1 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 text-xs font-bold py-2 rounded-xl"
      >
        Next step <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
