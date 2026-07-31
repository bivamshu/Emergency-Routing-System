// src/pages/cop/PartnerDrill.jsx
import React, { useMemo, useState } from 'react';
import { Handshake, CheckCircle2, Circle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEmergency } from '../../hooks/useEmergency';
import { useGemma } from '../../hooks/useGemma';
import { useAudit } from '../../context/AuditContext';
import GemmaRecommendation from '../../components/emergency/GemmaRecommendation';
import {
  INTEGRATION_PATHWAYS,
  PARTNER_ORGS,
  DRILL_CHECKLIST,
} from '../../data/integrationPathways';
import { queryAssets } from '../../api/registryService';

const DRILL_STORAGE = 'margadarshan-partner-drill';

function loadDone() {
  try {
    return JSON.parse(localStorage.getItem(DRILL_STORAGE) || '{}');
  } catch {
    return {};
  }
}

export default function PartnerDrill() {
  const navigate = useNavigate();
  const { user, can, loginAs, users } = useAuth();
  const { assets, agencies, selectedIncident, setActiveRole, dispatchAsset } = useEmergency();
  const { ask, confirmAction, loading, error, lastResult } = useGemma();
  const { entries } = useAudit();
  const [done, setDone] = useState(loadDone);
  const [searchHits, setSearchHits] = useState([]);

  const canRun = can('run_drill') || can('view_national') || user?.agencyType === 'NGO' || user?.agencyType === 'RED_CROSS';

  const toggle = (id) => {
    const next = { ...done, [id]: !done[id] };
    setDone(next);
    localStorage.setItem(DRILL_STORAGE, JSON.stringify(next));
  };

  const completed = DRILL_CHECKLIST.filter((d) => done[d.id]).length;

  const partnerUsers = useMemo(
    () => users.filter((u) => ['RED_CROSS', 'NGO'].includes(u.agencyType) || u.role === 'PARTNER'),
    [users]
  );

  const runCapabilityQuery = () => {
    const near = selectedIncident?.coordinates || [27.81, 85.72];
    const hits = queryAssets({
      assets,
      agencies,
      near,
      class: 'ambulance',
      capability: 'oxygen',
      maxDistanceKm: 30,
      availableOnly: true,
      limit: 10,
    });
    setSearchHits(hits);
    toggle('d2');
    if (!done.d1) toggle('d1');
  };

  const runGemma = async () => {
    await ask(
      'External partner drill: recommend confirmable oxygen ambulance or medevac actions for the focus incident. Cite engine options only.',
      { source: 'partner-drill' }
    );
    if (!done.d3) toggle('d3');
  };

  if (!canRun) {
    return (
      <div className="p-6 text-xs text-amber-300">
        Partner drill requires NEOC or partner org identity (Red Cross / UNICEF).
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Handshake className="w-5 h-5 text-teal-400" /> Partner Drill & Integration
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Scheduled multi-agency tabletop — registry query → Gemma plan → human confirm (exit
          criteria for Phase 5)
        </p>
      </div>

      <div className="flex flex-wrap gap-2 items-center text-xs">
        <span className="text-slate-400">Switch partner identity:</span>
        {partnerUsers.map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => {
              loginAs(u.id);
              setActiveRole(u.role);
              if (!done.d1) toggle('d1');
            }}
            className={`px-2.5 py-1 rounded-lg border ${
              user?.id === u.id
                ? 'bg-teal-600/30 border-teal-500/50 text-teal-100'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            {u.role} · {u.name}
          </button>
        ))}
        <span className="font-mono text-teal-300 ml-auto">
          Checklist {completed}/{DRILL_CHECKLIST.length}
        </span>
      </div>

      <div className="space-y-2">
        {DRILL_CHECKLIST.map((step) => (
          <button
            key={step.id}
            type="button"
            onClick={() => toggle(step.id)}
            className="w-full text-left flex items-start gap-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-teal-700/40"
          >
            {done[step.id] ? (
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
            ) : (
              <Circle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-xs font-bold">{step.title}</p>
              <p className="text-[11px] text-slate-400">{step.detail}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={runCapabilityQuery}
          className="text-xs font-bold px-3 py-2 rounded-xl bg-cyan-600 text-white"
        >
          1. Run oxygen ≤30 km search
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={runGemma}
          className="text-xs font-bold px-3 py-2 rounded-xl bg-purple-600 text-white disabled:opacity-50"
        >
          2. Ask Gemma plan
        </button>
        <button
          type="button"
          onClick={() => navigate('/after-action')}
          className="text-xs font-bold px-3 py-2 rounded-xl bg-violet-700 text-white"
        >
          3. Open after-action
        </button>
      </div>

      {searchHits.length > 0 && (
        <div className="space-y-1">
          <h2 className="text-sm font-bold">Capability hits</h2>
          {searchHits.map((a) => (
            <div
              key={a.id}
              className="flex justify-between text-xs p-2 rounded-lg bg-slate-900 border border-slate-800"
            >
              <span>
                {a.name}{' '}
                <span className="font-mono text-slate-500">
                  {a.id} · {a.distanceKm} km
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  if (selectedIncident) {
                    dispatchAsset(a.id, selectedIncident.id);
                    if (!done.d4) toggle('d4');
                  }
                }}
                className="text-teal-300 font-bold"
              >
                Confirm dispatch
              </button>
            </div>
          ))}
        </div>
      )}

      {(lastResult || loading || error) && (
        <GemmaRecommendation
          result={lastResult}
          loading={loading}
          error={error}
          onConfirm={(c) => {
            confirmAction(c, { decision: 'confirmed' });
            if (!done.d4) toggle('d4');
          }}
          onReject={(c) => confirmAction(c, { decision: 'rejected' })}
        />
      )}

      <div className="space-y-2">
        <h2 className="text-sm font-bold">External partners</h2>
        {PARTNER_ORGS.map((p) => (
          <div
            key={p.id}
            className="text-xs p-3 rounded-xl bg-slate-900/50 border border-slate-800"
          >
            <p className="font-bold">{p.name}</p>
            <p className="text-slate-400">{p.drillRole}</p>
            <p className="font-mono text-[10px] text-slate-500 mt-1">{p.agencyId}</p>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold">NEOC / HEOC process pathways</h2>
        <p className="text-[11px] text-slate-500">
          Process alignment — Margadarshan informs; agencies retain command authority.
        </p>
        {INTEGRATION_PATHWAYS.map((path) => (
          <div
            key={path.id}
            className="text-xs p-3 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1"
          >
            <div className="flex justify-between gap-2">
              <span className="font-bold">{path.org}</span>
              <span className="font-mono text-[10px] text-teal-400">{path.status}</span>
            </div>
            <p className="text-slate-300">{path.process}</p>
            <p className="text-slate-500">{path.margadarshanRole}</p>
            <p className="text-[10px] font-mono text-slate-600">
              {path.cadence} · {path.touchpoints.join(' · ')}
            </p>
          </div>
        ))}
      </div>

      <p className="text-[10px] text-slate-600">
        Audit entries this session: {entries.length} (used by after-action board)
      </p>
    </div>
  );
}
