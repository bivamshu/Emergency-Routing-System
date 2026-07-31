// src/pages/Incidents.jsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, MapPin, Building2, Radio, Navigation, FileDown } from 'lucide-react';
import { useEmergency, useMapState } from '../hooks/useEmergency';
import { useGemma } from '../hooks/useGemma';
import GemmaRecommendation from '../components/emergency/GemmaRecommendation';
import { useAuth } from '../context/AuthContext';
import IncidentFormModal from '../components/emergency/IncidentFormModal';
import { useSettings } from '../context/SettingsContext';
import { notifyOperator } from '../utils/notify';
import {
  generateIncidentHierarchyPdfs,
  REPORT_LEVELS,
} from '../api/incidentReportPdf';

export default function Incidents() {
  const navigate = useNavigate();
  const {
    allIncidents,
    vehicles,
    hospitals,
    assets,
    roadSegments,
    casualtyReports,
    getContextPacketForIncident,
    selectedIncident,
    setSelectedIncident,
    dispatchVehicle,
    closeIncident,
  } = useEmergency();
  const { filterIncidents, can, user } = useAuth();
  const { settings } = useSettings();
  const { flyToLocation } = useMapState();
  const { ask, confirmAction, loading, error, lastResult } = useGemma();
  const [detailsIncident, setDetailsIncident] = useState(null);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [toast, setToast] = useState(null);
  const [editIncident, setEditIncident] = useState(null);
  const [dispatchPick, setDispatchPick] = useState(null);
  const [pickedVehicleId, setPickedVehicleId] = useState('');
  const [reportIncident, setReportIncident] = useState(null);
  const [reportBusy, setReportBusy] = useState(false);

  const incidents = useMemo(
    () => filterIncidents(allIncidents),
    [filterIncidents, allIncidents]
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const getSeverityBadge = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'high':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'medium':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'en route':
        return 'bg-blue-600/20 text-blue-400 border-blue-500/40';
      case 'dispatched':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'closed':
      case 'resolved':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'pending':
      case 'active':
        return 'bg-slate-700/40 text-slate-400 border-slate-600/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const handleDispatch = (inc) => {
    if (!can('dispatch')) {
      showToast('No dispatch permission');
      return;
    }
    if (inc.status === 'Closed') {
      showToast('Emergency is closed');
      return;
    }
    setSelectedIncident(inc);
    setDispatchPick(inc);
    setPickedVehicleId('');
  };

  const confirmManualDispatch = () => {
    if (!dispatchPick || !pickedVehicleId) {
      showToast('Choose a vehicle');
      return;
    }
    dispatchVehicle(pickedVehicleId, dispatchPick.id);
    flyToLocation(dispatchPick.coordinates, 12);
    notifyOperator(settings, {
      title: 'Dispatch confirmed',
      body: `${pickedVehicleId} → ${dispatchPick.id}`,
      tone: 'dispatch',
    });
    showToast(`Dispatched ${pickedVehicleId} → ${dispatchPick.id}`);
    setDispatchPick(null);
    navigate('/live-map');
  };

  const handleClose = (inc) => {
    if (!can('dispatch')) {
      showToast('No permission to close');
      return;
    }
    const note = window.prompt(
      'Close this emergency? Add a short resolution note (optional):',
      'Operations concluded'
    );
    if (note === null) return;
    closeIncident(inc.id, { actor: user?.name, resolutionNote: note });
    showToast(`Closed ${inc.id}`);
  };

  const handleAiRec = async (inc) => {
    if (!can('ask_gemma')) {
      showToast('No Gemma permission for this identity');
      return;
    }
    setSelectedIncident(inc);
    flyToLocation(inc.coordinates, 12);
    setShowAiPanel(true);
    const q = `Analyze ${inc.id} (${inc.type}) at ${inc.locationName}. Recommend confirmable next actions using engine options.`;
    try {
      await ask(q, { source: 'incidents-ai-rec', pagePath: '/incidents', mode: 'chat' });
    } catch {
      /* error surfaced via useGemma */
    }
  };

  const handleGenerateReports = (levels) => {
    if (!reportIncident) return;
    setReportBusy(true);
    try {
      const packet =
        typeof getContextPacketForIncident === 'function'
          ? getContextPacketForIncident(reportIncident.id)
          : null;
      const { files } = generateIncidentHierarchyPdfs(
        reportIncident,
        {
          hospitals,
          vehicles,
          assets,
          roads: roadSegments || packet?.roads || packet?.roadSegments || [],
          engineOptions: packet?.engineOptions || [],
          casualtyReports,
        },
        { levels }
      );
      notifyOperator(settings, {
        title: 'Hierarchy reports ready',
        body: `${reportIncident.id}: ${files.join(', ')}`,
        tone: 'info',
      });
      showToast(`Downloaded ${files.length} PDF(s)`);
      setReportIncident(null);
    } catch (err) {
      showToast(err.message || 'PDF generation failed');
    } finally {
      setReportBusy(false);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 relative">
      {toast && (
        <div className="fixed top-20 right-6 z-[70] bg-slate-900 border border-cyan-500/40 text-cyan-300 text-xs px-3 py-2 rounded-lg shadow-xl">
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" /> Active Incidents
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Hazard assessment & bypass navigation routing ({incidents.length} in scope)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
        {incidents.map((inc) => (
          <div
            key={inc.id}
            className={`bg-slate-900/50 border rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700/80 transition-all shadow-lg ${
              selectedIncident?.id === inc.id
                ? 'border-cyan-500/50'
                : 'border-slate-800/90'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-500 font-semibold">{inc.id}</span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getSeverityBadge(inc.severity)}`}
                >
                  {inc.severity}
                </span>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(inc.status)}`}
                >
                  {inc.status}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-500 uppercase font-mono font-bold block">
                  ETA
                </span>
                <span className="text-xl font-bold font-mono text-red-500 tracking-tight">
                  {inc.etaMinutes ? `${inc.etaMinutes} min` : '--'}
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-100">{inc.type}</h2>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                {inc.locationName}
              </p>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 line-clamp-2">
              {inc.description}
            </p>

            {inc.detourRoute && (
              <div className="flex items-center gap-2 bg-blue-950/20 border border-blue-500/20 p-2.5 rounded-xl text-xs text-blue-300">
                <Navigation className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="truncate">
                  <strong className="font-semibold">Bypass Track:</strong>{' '}
                  {inc.detourRoute.routeName}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-800/60">
              <div className="flex items-center gap-2 text-slate-400">
                <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">
                  {inc.nearbyHospitals?.length || 0} Medical Center(s)
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 justify-end">
                <Radio className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="truncate">
                  {inc.nearbyPoliceStations?.length || 0} Police Post(s)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-1">
              Affected (est.):{' '}
              <span className="font-mono text-slate-200">
                {inc.affectedPopulation ?? '—'}
              </span>
              {inc.casualtySummary &&
                (inc.casualtySummary.injured != null ||
                  inc.casualtySummary.missing != null) && (
                  <span className="text-rose-300/90 ml-2">
                    · cas/miss logged
                  </span>
                )}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDispatch(inc)}
                disabled={inc.status === 'Closed'}
                className="bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-semibold py-2 rounded-xl border border-blue-500/30 transition-colors disabled:opacity-40"
              >
                Dispatch…
              </button>
              <button
                type="button"
                onClick={() => setDetailsIncident(inc)}
                className="bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold py-2 rounded-xl border border-slate-700/60 transition-colors"
              >
                Details
              </button>
              <button
                type="button"
                onClick={() => setEditIncident(inc)}
                className="bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold py-2 rounded-xl border border-slate-700/60 transition-colors"
              >
                Update info
              </button>
              <button
                type="button"
                onClick={() => handleAiRec(inc)}
                className="bg-purple-900/30 hover:bg-purple-900/50 text-purple-300 text-xs font-semibold py-2 rounded-xl border border-purple-500/30 transition-colors"
              >
                AI Rec.
              </button>
              <button
                type="button"
                onClick={() => setReportIncident(inc)}
                className="col-span-2 flex items-center justify-center gap-1.5 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-300 text-xs font-semibold py-2 rounded-xl border border-cyan-700/40 transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                Generate report
              </button>
              {inc.status !== 'Closed' && (
                <button
                  type="button"
                  onClick={() => handleClose(inc)}
                  className="col-span-2 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 text-xs font-semibold py-2 rounded-xl border border-emerald-700/40 transition-colors"
                >
                  Close emergency
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {detailsIncident && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono text-blue-400 font-bold">
                  {detailsIncident.id}
                </span>
                <h3 className="text-lg font-bold text-slate-100">{detailsIncident.type}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailsIncident(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold bg-slate-800 px-2.5 py-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px]">
                  Location
                </span>
                <p className="text-slate-200 font-medium">{detailsIncident.locationName}</p>
              </div>
              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px]">
                  Coordinates
                </span>
                <p className="text-slate-200 font-mono">
                  {detailsIncident.coordinates?.join(', ')}
                </p>
              </div>
              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px]">
                  Full Incident Report
                </span>
                <p className="text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 leading-relaxed mt-1">
                  {detailsIncident.description}
                </p>
              </div>
              {detailsIncident.nearbyHospitals && (
                <div>
                  <span className="text-slate-500 font-semibold uppercase text-[10px]">
                    Nearby Hospitals
                  </span>
                  <div className="space-y-1.5 mt-1">
                    {detailsIncident.nearbyHospitals.map((hosp) => (
                      <div
                        key={hosp.id}
                        className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center"
                      >
                        <span className="text-slate-200 font-medium">{hosp.name}</span>
                        <span className="text-emerald-400 font-mono text-[11px]">
                          {hosp.distanceKm} km
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedIncident(detailsIncident);
                  flyToLocation(detailsIncident.coordinates, 12);
                  setDetailsIncident(null);
                  navigate('/live-map');
                }}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl font-medium transition"
              >
                View on Map
              </button>
              <button
                type="button"
                onClick={() => setDetailsIncident(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-xl font-medium transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showAiPanel && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto relative bg-slate-950 border border-slate-800 rounded-2xl p-4">
            <button
              type="button"
              onClick={() => setShowAiPanel(false)}
              className="absolute top-3 right-3 z-10 bg-slate-800 text-slate-200 w-8 h-8 rounded-full border border-slate-700 font-bold"
            >
              ✕
            </button>
            <h3 className="text-sm font-bold mb-3 pr-10">
              Gemma · {selectedIncident?.id || 'Incident'}
            </h3>
            <GemmaRecommendation
              result={lastResult}
              loading={loading}
              error={error}
              onConfirm={(c) => {
                confirmAction(c, { decision: 'confirmed' });
                showToast(`Dispatched ${c.assetId}`);
              }}
              onReject={(c) => {
                confirmAction(c, { decision: 'rejected' });
                showToast(`Rejected ${c.assetId}`);
              }}
            />
            <button
              type="button"
              onClick={() => {
                setShowAiPanel(false);
                navigate('/live-map');
              }}
              className="mt-3 w-full bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs py-2.5 rounded-xl"
            >
              Open Live Map
            </button>
          </div>
        </div>
      )}

      <IncidentFormModal
        open={!!editIncident}
        incident={editIncident}
        mode="edit"
        onClose={() => setEditIncident(null)}
      />

      {reportIncident && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-5 space-y-3 text-xs shadow-2xl">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <FileDown className="w-4 h-4 text-cyan-400" />
              Hierarchy PDFs · {reportIncident.id}
            </h3>
            <p className="text-slate-400 leading-relaxed">
              Gemma-assisted sitreps for NEOC, District CDO, HEOC, and field teams.
              Downloads use live COP session data for this incident.
            </p>
            <ul className="space-y-1 text-slate-300">
              {REPORT_LEVELS.map((l) => (
                <li key={l.id} className="flex justify-between gap-2 border-b border-slate-800/80 py-1.5">
                  <span className="font-medium">{l.title}</span>
                  <span className="text-slate-500 truncate">{l.audience}</span>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => handleGenerateReports(['neoc'])}
                className="py-2 rounded-xl border border-slate-700 hover:bg-slate-800 disabled:opacity-50"
              >
                NEOC only
              </button>
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => handleGenerateReports(['cdo'])}
                className="py-2 rounded-xl border border-slate-700 hover:bg-slate-800 disabled:opacity-50"
              >
                CDO only
              </button>
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => handleGenerateReports(['heoc'])}
                className="py-2 rounded-xl border border-slate-700 hover:bg-slate-800 disabled:opacity-50"
              >
                HEOC only
              </button>
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => handleGenerateReports(['field'])}
                className="py-2 rounded-xl border border-slate-700 hover:bg-slate-800 disabled:opacity-50"
              >
                Field only
              </button>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setReportIncident(null)}
                className="flex-1 py-2 rounded-xl border border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={reportBusy}
                onClick={() => handleGenerateReports()}
                className="flex-1 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold disabled:opacity-50"
              >
                {reportBusy ? 'Generating…' : 'Download all 4'}
              </button>
            </div>
          </div>
        </div>
      )}

      {dispatchPick && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-5 space-y-3 text-xs shadow-2xl">
            <h3 className="text-sm font-bold">
              Choose vehicle for {dispatchPick.id}
            </h3>
            <p className="text-slate-400">
              No automatic assignment — pick the unit you want to send.
            </p>
            <select
              value={pickedVehicleId}
              onChange={(e) => setPickedVehicleId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            >
              <option value="">Select…</option>
              {vehicles
                .filter((v) => v.status === 'Available' || v.status === 'available')
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id} · {v.type} · {v.status}
                  </option>
                ))}
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDispatchPick(null)}
                className="flex-1 py-2 rounded-xl border border-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmManualDispatch}
                className="flex-1 py-2 rounded-xl bg-blue-600 text-white font-bold"
              >
                Confirm dispatch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
