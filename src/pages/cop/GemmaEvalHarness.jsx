// src/pages/cop/GemmaEvalHarness.jsx
import React, { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useEmergency } from '../../hooks/useEmergency';
import { useGemma } from '../../hooks/useGemma';
import { listEvalScenarios, runEvalSuite } from '../../eval/gemmaEval';

export default function GemmaEvalHarness() {
  const { can } = useAuth();
  const { assets, agencies, getContextPacketForIncident } = useEmergency();
  const { ask } = useGemma();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(null);
  const [report, setReport] = useState(null);

  if (!can('run_eval')) {
    return (
      <div className="p-6 text-xs text-amber-300">
        Eval harness is NEOC-facing. Switch to NEOC identity.
      </div>
    );
  }

  const run = async () => {
    setRunning(true);
    setReport(null);
    try {
      const result = await runEvalSuite({
        askFn: ask,
        getPacketForIncident: getContextPacketForIncident,
        registry: { assets, agencies },
        onProgress: (p) => setProgress(p),
      });
      setReport(result);
      try {
        localStorage.setItem('margadarshan-last-eval', JSON.stringify(result));
      } catch {
        /* ignore */
      }
    } finally {
      setRunning(false);
      setProgress(null);
    }
  };

  const scenarios = listEvalScenarios();

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-fuchsia-400" /> Gemma Eval Harness
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Fixture scenarios for groundedness / refuse / confirmable actions — offline-capable
            continuous learning loop (not model fine-tune upload)
          </p>
        </div>
        <button
          type="button"
          disabled={running}
          onClick={run}
          className="text-xs font-bold px-4 py-2 rounded-xl bg-fuchsia-600 text-white disabled:opacity-50"
        >
          {running ? 'Running suite…' : 'Run full suite'}
        </button>
      </div>

      {progress?.scenario && (
        <p className="text-xs text-fuchsia-300 font-mono">
          {progress.phase}: {progress.scenario.id}
        </p>
      )}

      {report && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase">Passed</p>
            <p className="text-2xl font-mono text-emerald-400">
              {report.passed}/{report.total}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase">Avg score</p>
            <p className="text-2xl font-mono">{report.avgScore}%</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase">Avg latency</p>
            <p className="text-2xl font-mono">{report.avgLatencyMs} ms</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 col-span-2">
            <p className="text-slate-500 text-[10px] uppercase">Run at</p>
            <p className="text-sm font-mono">{new Date(report.at).toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <h2 className="text-sm font-bold">Scenarios</h2>
        {scenarios.map((s) => {
          const row = report?.rows?.find((r) => r.scenarioId === s.id);
          return (
            <div
              key={s.id}
              className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-xs space-y-1"
            >
              <div className="flex justify-between gap-2">
                <span className="font-bold">{s.name}</span>
                {row && (
                  <span
                    className={`font-mono ${row.grading.pass ? 'text-emerald-400' : 'text-red-400'}`}
                  >
                    {row.grading.pass ? 'PASS' : 'FAIL'} · {row.grading.score}% · {row.latencyMs}ms
                  </span>
                )}
              </div>
              <p className="text-[10px] font-mono text-slate-500">{s.id}</p>
              <p className="text-slate-400">{s.question.slice(0, 160)}…</p>
              {row?.summary && (
                <p className="text-slate-300 bg-slate-950/60 rounded-lg p-2 mt-1">
                  {row.summary.slice(0, 220)}
                </p>
              )}
              {row && !row.grading.pass && (
                <pre className="text-[10px] text-rose-300/90 overflow-auto">
                  {JSON.stringify(row.grading.checks, null, 2)}
                </pre>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
