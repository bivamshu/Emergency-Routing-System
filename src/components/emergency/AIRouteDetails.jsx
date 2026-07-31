// src/components/emergency/AIRouteDetails.jsx
import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Users,
  Navigation,
  ShieldAlert,
  Activity,
  MapPin,
  Clock,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  ArrowRightLeft,
  Building2,
  Truck,
} from 'lucide-react';
import { useEmergency, useMapState } from '../../hooks/useEmergency';
import { calculateAffectedVillages } from '../../engine/hazardEngine';
import EngineOptionsPanel from './EngineOptionsPanel';
import GemmaRecommendation from './GemmaRecommendation';
import { useGemma } from '../../hooks/useGemma';

export default function AIRouteDetails() {
  const { selectedIncident, villages, getContextPacket } = useEmergency();
  const { flyToLocation } = useMapState();
  const { ask, confirmAction, loading, error, lastResult } = useGemma();
  const packet = getContextPacket();
  const engineOptions = packet.engineOptions || [];
  const optimization = packet.optimization || null;

  // Dynamically calculate and sort nearby villages based on incident epicenter and severity
  const affectedVillages = useMemo(() => {
    if (!selectedIncident) return [];
    try {
      const assessed = calculateAffectedVillages(selectedIncident, villages || []);
      const priorityOrder = { Critical: 1, High: 2, Medium: 3, Safe: 4 };
      return assessed.sort(
        (a, b) =>
          (priorityOrder[a.riskLevel || a.risk] || 99) -
          (priorityOrder[b.riskLevel || b.risk] || 99)
      );
    } catch (error) {
      console.error('Error computing affected settlements:', error);
      return [];
    }
  }, [selectedIncident, villages]);

  // Aggregate total population impacted in Critical and High risk zones
  const totalAffectedPopulation = useMemo(() => {
    return affectedVillages.reduce((sum, village) => {
      const risk = village.riskLevel || village.risk;
      if (['Critical', 'High'].includes(risk)) {
        return sum + (village.population || 0);
      }
      return sum;
    }, 0);
  }, [affectedVillages]);

  // Dynamic AI action suggestions tailored to incident specifications
  const aiRecommendations = useMemo(() => {
    if (!selectedIncident) return [];
    const recommendations = [];
    const type = (selectedIncident.type || '').toLowerCase();
    const severity = (selectedIncident.severity || '').toLowerCase();

    if (type.includes('landslide') || type.includes('blockage')) {
      recommendations.push({
        id: 'rec-1',
        title: 'Deploy DoR Heavy Equipment',
        action: 'Dispatch DoR excavators and loaders to clear major highway debris.',
        badge: 'Infrastructure',
        badgeColor: 'text-amber-400 bg-amber-950/60 border-amber-800/60',
      });
    }

    if (type.includes('flood') || type.includes('river')) {
      recommendations.push({
        id: 'rec-2',
        title: 'Mobilize APF Swift-Water Rescue',
        action: 'Deploy Armed Police Force (APF) aquatic units and motorboats downstream.',
        badge: 'Water Rescue',
        badgeColor: 'text-cyan-400 bg-cyan-950/60 border-cyan-800/60',
      });
    }

    if (severity === 'critical' || severity === 'high') {
      recommendations.push({
        id: 'rec-3',
        title: 'Set Up Triage & Medical Evacuation',
        action: 'Notify nearest trauma center and establish emergency field station.',
        badge: 'Medical',
        badgeColor: 'text-red-400 bg-red-950/60 border-red-800/60',
      });
    }

    recommendations.push({
      id: 'rec-4',
      title: 'Broadcast Targeted Public Warning',
      action: 'Issue location-based alert via cell broadcast to high-risk village councils.',
      badge: 'Public Notice',
      badgeColor: 'text-blue-400 bg-blue-950/60 border-blue-800/60',
    });

    return recommendations;
  }, [selectedIncident]);

  // Empty State
  if (!selectedIncident) {
    return (
      <div className="w-full h-full min-h-[400px] bg-slate-900/95 backdrop-blur-md border border-slate-800 text-slate-100 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-3">
        <div className="p-3 bg-slate-800/60 rounded-full border border-slate-700">
          <Activity className="w-8 h-8 text-cyan-400 animate-pulse" />
        </div>
        <h3 className="text-sm font-bold text-slate-200">No Incident Selected</h3>
        <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
          Select an active emergency incident on the dashboard or map to view real-time dynamic bypass calculations and risk assessments.
        </p>
      </div>
    );
  }

  const {
    id = 'INC-UNSPECIFIED',
    title = 'Emergency Event',
    type = 'General Hazard',
    severity = 'Medium',
    locationName,
    location,
    coordinates = [27.85, 85.65],
    estimatedDelayMins: incidentEta = selectedIncident.etaMinutes || 22,
    roadBlockageStatus = 'Arterial Corridor Blocked — Dynamic Bypass Active',
  } = selectedIncident;

  const focusBypass = optimization?.bypass?.focusOptions?.[0];
  const originalDistanceKm =
    focusBypass?.originalDistanceKm ??
    focusBypass?.metrics?.idealKm ??
    9.8;
  const bypassDistanceKm =
    focusBypass?.bypassDistanceKm ??
    focusBypass?.metrics?.bypassDistanceKm ??
    14.2;
  const estimatedDelayMins =
    focusBypass?.estimatedDelayMins ?? incidentEta;

  const displayLocation = locationName || location || 'Nepal Region';

  const getSeverityStyle = (sev) => {
    switch (sev.toLowerCase()) {
      case 'critical':
        return 'bg-red-950/80 text-red-400 border-red-800/80';
      case 'high':
        return 'bg-amber-950/80 text-amber-400 border-amber-800/80';
      case 'medium':
        return 'bg-yellow-950/80 text-yellow-400 border-yellow-800/80';
      default:
        return 'bg-emerald-950/80 text-emerald-400 border-emerald-800/80';
    }
  };

  const getRiskBadgeStyle = (risk) => {
    switch (risk) {
      case 'Critical':
        return 'bg-red-950 text-red-400 border-red-800/80';
      case 'High':
        return 'bg-amber-950 text-amber-400 border-amber-800/80';
      case 'Medium':
        return 'bg-yellow-950 text-yellow-400 border-yellow-800/80';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="w-full h-full max-h-[85vh] overflow-y-auto custom-scrollbar bg-slate-900/95 backdrop-blur-md border border-slate-800 text-slate-100 rounded-xl p-4 space-y-4 shadow-xl">
      
      {/* SECTION A: INCIDENT OVERVIEW & TOTAL IMPACT HEADER */}
      <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="font-mono text-xs text-slate-400 tracking-wider font-semibold">
              {id}
            </span>
          </div>
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${getSeverityStyle(
              severity
            )}`}
          >
            {severity} Severity
          </span>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            {title || type}
          </h2>
          <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            {displayLocation} ({coordinates[0].toFixed(3)}°N, {coordinates[1].toFixed(3)}°E)
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-800/80">
          <div className="bg-slate-900 p-2 rounded border border-slate-800/80 flex items-center gap-2.5">
            <Users className="w-4 h-4 text-red-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-medium">Impacted Pop.</p>
              <p className="text-xs font-bold text-slate-100">
                {totalAffectedPopulation.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="bg-slate-900 p-2 rounded border border-slate-800/80 flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-medium">High Risk Zones</p>
              <p className="text-xs font-bold text-slate-100">
                {affectedVillages.filter((v) => ['Critical', 'High'].includes(v.riskLevel || v.risk)).length} Settlements
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION B: DYNAMIC BYPASS ROUTE METRICS */}
      <div className="p-3.5 bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950/20 border border-cyan-900/40 rounded-lg space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Navigation className="w-4 h-4 text-cyan-400" />
            Dynamic Bypass Assessment
          </h3>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
        </div>

        <p className="text-xs text-amber-300/90 font-mono bg-amber-950/40 p-2 rounded border border-amber-900/40 flex items-center gap-1.5 leading-snug">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          {roadBlockageStatus}
        </p>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-slate-900/90 p-2 rounded border border-slate-800">
            <p className="text-[10px] text-slate-400">Direct Vector</p>
            <p className="text-xs font-bold text-slate-300 mt-0.5">{originalDistanceKm} km</p>
          </div>
          <div className="bg-slate-900/90 p-2 rounded border border-slate-800">
            <p className="text-[10px] text-slate-400">Bypass Route</p>
            <p className="text-xs font-bold text-cyan-400 mt-0.5">{bypassDistanceKm} km</p>
          </div>
          <div className="bg-slate-900/90 p-2 rounded border border-slate-800">
            <p className="text-[10px] text-slate-400">Extra Delay</p>
            <p className="text-xs font-bold text-amber-400 mt-0.5">+{estimatedDelayMins} mins</p>
          </div>
        </div>

        <button
          onClick={() => flyToLocation(coordinates, 13)}
          className="w-full py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs rounded transition-colors flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Inspect Bypass Route on Map
        </button>
      </div>

      <EngineOptionsPanel
        engineOptions={engineOptions}
        optimization={optimization}
        compact
      />

      {optimization?.isolation?.highPrioritySettlements?.length > 0 && (
        <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Graph Isolation
          </h3>
          {optimization.isolation.highPrioritySettlements.slice(0, 4).map((s) => (
            <div key={s.villageId} className="text-[11px] flex justify-between gap-2">
              <span className="text-slate-200">{s.name}</span>
              <span className="text-slate-500 truncate">{s.isolationReason || 'priority'}</span>
            </div>
          ))}
        </div>
      )}

      {/* Narrative slot — Phase 3 Gemma */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => {
            if (!selectedIncident) return;
            ask(
              `Analyze ${selectedIncident.id} on the live map. Three villages may be isolated — what should we do first? Cite engine options and propose confirmable dispatches.`,
              { source: 'live-map-analyze' }
            );
          }}
          disabled={loading}
          className="w-full py-2 px-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs rounded transition-colors flex items-center justify-center gap-2"
        >
          <Activity className="w-3.5 h-3.5" />
          {loading ? 'Analyzing…' : 'Analyze with Gemma'}
        </button>
        <GemmaRecommendation
          result={lastResult}
          loading={loading}
          error={error}
          showEngineOptions={false}
          onConfirm={(c) => confirmAction(c, { decision: 'confirmed' })}
          onReject={(c) => confirmAction(c, { decision: 'rejected' })}
        />
      </div>

      {/* SECTION C: HIGH-RISK AFFECTED VILLAGES LIST */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-slate-400" />
            Impacted Settlements
          </h3>
          <span className="text-[10px] font-mono text-slate-500">
            {affectedVillages.length} Total
          </span>
        </div>

        {affectedVillages.length === 0 ? (
          <p className="text-xs text-slate-500 italic p-3 text-center bg-slate-950/40 rounded border border-slate-800">
            No known settlements within direct hazard perimeter.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
            {affectedVillages.map((village) => {
              const vCoords = village.coordinates || [village.lat, village.lng];
              const riskStr = village.riskLevel || village.risk || 'Medium';

              return (
                <div
                  key={village.id || village.name}
                  onClick={() => flyToLocation(vCoords, 14)}
                  className="p-2.5 bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/80 rounded transition-all cursor-pointer group flex items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors truncate">
                        {village.name}
                      </span>
                      <span className="text-[10px] text-slate-400 truncate">
                        ({village.district || 'Nepal Region'})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>Pop: {(village.population || 0).toLocaleString()}</span>
                      <span>•</span>
                      <span>
                        Dist: {village.distanceKm ? village.distanceKm.toFixed(1) : '0.0'} km
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold border shrink-0 ${getRiskBadgeStyle(
                      riskStr
                    )}`}
                  >
                    {riskStr}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION D: AUTOMATED RESPONSE RECOMMENDATIONS */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-emerald-400" />
          Automated Response Next Steps
        </h3>

        <div className="space-y-2">
          {aiRecommendations.map((rec) => (
            <div
              key={rec.id}
              className="p-2.5 bg-slate-950/80 border border-slate-800 rounded space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <p className="text-xs font-bold text-slate-200">{rec.title}</p>
                </div>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold border ${rec.badgeColor}`}
                >
                  {rec.badge}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight pl-5">
                {rec.action}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}