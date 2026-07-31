// src/context/EmergencyContext.jsx
import React, { createContext, useState, useCallback, useMemo } from 'react';

import { MOCK_INCIDENTS } from '../data/mockIncidents';
import { MOCK_VEHICLES } from '../data/mockVehicles';
import { MOCK_HOSPITALS } from '../data/mockHospitals';
import { MOCK_RESOURCES } from '../data/mockResources';
import { VILLAGES } from '../data/villages';
import {
  AGENCIES,
  REGISTRY_ASSETS,
  PERSONNEL,
  ROAD_SEGMENTS,
  SHELTERS,
  WAREHOUSES,
  MISSIONS,
} from '../data/registry';
import { buildContextPacket } from '../api/contextPacket';
import { runOptimizationSuite } from '../engine/optimizationOrchestrator';
import { queryAssets, findNearestAsset, parseRegistryQuery } from '../api/registryService';
import { DEFAULT_WEATHER } from '../data/roadGraph';

export const EmergencyContext = createContext(null);

export const EmergencyProvider = ({ children }) => {
  const [incidents, setIncidents] = useState(MOCK_INCIDENTS || []);
  const [selectedIncident, setSelectedIncident] = useState(
    MOCK_INCIDENTS?.length > 0 ? MOCK_INCIDENTS[0] : null
  );
  const [vehicles, setVehicles] = useState(MOCK_VEHICLES || []);
  const [hospitals, setHospitals] = useState(MOCK_HOSPITALS || []);
  const [resources, setResources] = useState(MOCK_RESOURCES || []);
  const [villages] = useState(VILLAGES || []);
  const [agencies] = useState(AGENCIES);
  const [assets, setAssets] = useState(REGISTRY_ASSETS);
  const [personnel, setPersonnel] = useState(PERSONNEL);
  const [roadSegments, setRoadSegments] = useState(ROAD_SEGMENTS);
  const [shelters, setShelters] = useState(SHELTERS);
  const [warehouses, setWarehouses] = useState(WAREHOUSES);
  const [missions, setMissions] = useState(MISSIONS);
  const [fieldReports, setFieldReports] = useState([]);
  const [timeline, setTimeline] = useState(() =>
    (MOCK_INCIDENTS || []).flatMap((inc, idx) => [
      {
        id: `TL-seed-${inc.id}`,
        at: new Date(Date.now() - (idx + 1) * 3600000).toISOString(),
        incidentId: inc.id,
        agencyId: 'agy-neoc',
        actor: 'System',
        type: 'incident_opened',
        message: `${inc.id} opened — ${inc.type} at ${inc.locationName}`,
      },
    ])
  );
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [activeRole, setActiveRole] = useState('NEOC');
  const [ingestLog, setIngestLog] = useState([]);

  const appendTimeline = useCallback((event) => {
    const entry = {
      id: `TL-${Date.now().toString().slice(-6)}`,
      at: new Date().toISOString(),
      ...event,
    };
    setTimeline((prev) => [entry, ...prev].slice(0, 200));
    return entry;
  }, []);

  const selectIncident = useCallback((incidentId) => {
    setIncidents((prevIncidents) => {
      const found = prevIncidents.find((inc) => inc.id === incidentId);
      if (found) setSelectedIncident(found);
      return prevIncidents;
    });
  }, []);

  const addIncident = useCallback((newIncidentData) => {
    const createdIncident = {
      id: newIncidentData.id || `INC-${Date.now().toString().slice(-4)}`,
      title: newIncidentData.title || newIncidentData.type || 'Emergency Incident',
      type: newIncidentData.type || 'General Emergency',
      severity: newIncidentData.severity || 'High',
      status: newIncidentData.status || 'Active',
      location: newIncidentData.location || newIncidentData.locationName || 'Nepal Region',
      locationName:
        newIncidentData.locationName || newIncidentData.location || 'Nepal Region',
      coordinates: newIncidentData.coordinates || [27.85, 85.65],
      reportedAt: newIncidentData.reportedAt || new Date().toISOString(),
      description: newIncidentData.description || '',
      affectedPopulation: newIncidentData.affectedPopulation || 0,
      impactRadiusKm: newIncidentData.impactRadiusKm || 5,
      etaMinutes: newIncidentData.etaMinutes || 30,
      assignedVehicles: newIncidentData.assignedVehicles || [],
      nearbyPoliceStations: newIncidentData.nearbyPoliceStations || [],
      nearbyHospitals: newIncidentData.nearbyHospitals || [],
      ...newIncidentData,
    };

    setIncidents((prev) => [createdIncident, ...prev]);
    setSelectedIncident(createdIncident);
    appendTimeline({
      incidentId: createdIncident.id,
      agencyId: newIncidentData.agencyId || 'agy-neoc',
      actor: newIncidentData.actor || 'Dispatcher',
      type: 'incident_opened',
      message: `${createdIncident.id} opened — ${createdIncident.type}`,
    });
    return createdIncident;
  }, [appendTimeline]);

  const updateIncidentStatus = useCallback((incidentId, status) => {
    setIncidents((prevIncidents) => {
      const updated = prevIncidents.map((inc) =>
        inc.id === incidentId ? { ...inc, status } : inc
      );
      setSelectedIncident((currentSelected) => {
        if (currentSelected && currentSelected.id === incidentId) {
          return { ...currentSelected, status };
        }
        return currentSelected;
      });
      return updated;
    });
    appendTimeline({
      incidentId,
      type: 'status_change',
      actor: 'EOC',
      message: `${incidentId} status → ${status}`,
    });
  }, [appendTimeline]);

  const dispatchVehicle = useCallback((vehicleId, incidentId) => {
    setVehicles((prevVehicles) =>
      prevVehicles.map((vehicle) =>
        vehicle.id === vehicleId
          ? { ...vehicle, status: 'Dispatched', assignedIncidentId: incidentId }
          : vehicle
      )
    );

    setIncidents((prevIncidents) => {
      const updated = prevIncidents.map((inc) => {
        if (inc.id !== incidentId) return inc;
        const currentVehicles = inc.assignedVehicles || [];
        const vehicleExists = currentVehicles.includes(vehicleId);
        return {
          ...inc,
          status: inc.status === 'Active' ? 'Dispatched' : inc.status,
          assignedVehicles: vehicleExists
            ? currentVehicles
            : [...currentVehicles, vehicleId],
        };
      });

      setSelectedIncident((currentSelected) => {
        if (currentSelected && currentSelected.id === incidentId) {
          const currentVehicles = currentSelected.assignedVehicles || [];
          const vehicleExists = currentVehicles.includes(vehicleId);
          return {
            ...currentSelected,
            status:
              currentSelected.status === 'Active'
                ? 'Dispatched'
                : currentSelected.status,
            assignedVehicles: vehicleExists
              ? currentVehicles
              : [...currentVehicles, vehicleId],
          };
        }
        return currentSelected;
      });

      return updated;
    });
  }, []);

  const dispatchAsset = useCallback((assetId, incidentId) => {
    setAssets((prev) =>
      prev.map((asset) =>
        asset.id === assetId
          ? {
              ...asset,
              status: 'committed',
              assignedIncidentId: incidentId,
            }
          : asset
      )
    );

    const missionId = `MIS-${Date.now().toString().slice(-5)}`;
    setMissions((prev) => [
      {
        id: missionId,
        incidentId,
        title: `Dispatch ${assetId}`,
        status: 'active',
        assetIds: [assetId],
        personnelIds: [],
        leadAgencyId: null,
      },
      ...prev,
    ]);

    appendTimeline({
      incidentId,
      type: 'dispatch',
      actor: 'Dispatcher',
      agencyId: null,
      message: `Asset ${assetId} dispatched → ${incidentId} (${missionId})`,
    });

    return missionId;
  }, [appendTimeline]);

  const addFieldReport = useCallback((report) => {
    const entry = {
      id: `RPT-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
      status: 'submitted',
      ...report,
    };
    setFieldReports((prev) => [entry, ...prev]);

    if (report.createIncident) {
      addIncident({
        type: report.hazardType || 'Field Report',
        severity: report.severity || 'Medium',
        status: 'Active',
        locationName: report.locationName || 'Field report location',
        description: report.description || '',
        coordinates: report.coordinates || [27.85, 85.65],
        impactRadiusKm: report.impactRadiusKm || 5,
      });
    }

    if (report.roadSegmentId && report.roadStatus) {
      setRoadSegments((prev) =>
        prev.map((r) =>
          r.id === report.roadSegmentId
            ? {
                ...r,
                status: report.roadStatus,
                blockReason: report.description || r.blockReason,
              }
            : r
        )
      );
    }

    return entry;
  }, [addIncident, appendTimeline]);

  const recordIngest = useCallback((kind, detail) => {
    const row = {
      id: `ING-${Date.now().toString().slice(-5)}`,
      at: new Date().toISOString(),
      kind,
      detail,
    };
    setIngestLog((prev) => [row, ...prev].slice(0, 50));
    appendTimeline({
      type: 'ingest',
      actor: 'IngestAdapter',
      message: `Ingest ${kind}: ${detail}`,
    });
    return row;
  }, [appendTimeline]);

  const updateShelterOccupancy = useCallback((shelterId, occupied) => {
    setShelters((prev) =>
      prev.map((s) =>
        s.id === shelterId
          ? {
              ...s,
              occupied: Math.max(0, Math.min(s.capacity, Number(occupied))),
              status:
                Number(occupied) >= s.capacity
                  ? 'full'
                  : Number(occupied) >= s.capacity * 0.85
                    ? 'near_capacity'
                    : 'open',
            }
          : s
      )
    );
  }, []);

  const adjustWarehouseStock = useCallback((warehouseId, item, delta) => {
    setWarehouses((prev) =>
      prev.map((w) => {
        if (w.id !== warehouseId) return w;
        const stock = { ...w.stock };
        stock[item] = Math.max(0, (stock[item] || 0) + delta);
        return { ...w, stock };
      })
    );
  }, []);

  const getContextPacket = useCallback(() => {
    return buildContextPacket({
      incidents,
      selectedIncident,
      assets,
      agencies,
      personnel,
      hospitals,
      villages,
      roadSegments,
      shelters,
      warehouses,
      missions,
      weather: DEFAULT_WEATHER,
    });
  }, [
    incidents,
    selectedIncident,
    assets,
    agencies,
    personnel,
    hospitals,
    villages,
    roadSegments,
    shelters,
    warehouses,
    missions,
  ]);

  const getContextPacketForIncident = useCallback(
    (incidentId) => {
      const focus =
        incidents.find((i) => i.id === incidentId) ||
        selectedIncident ||
        incidents[0] ||
        null;
      return buildContextPacket({
        incidents,
        selectedIncident: focus,
        assets,
        agencies,
        personnel,
        hospitals,
        villages,
        roadSegments,
        shelters,
        warehouses,
        missions,
        weather: DEFAULT_WEATHER,
      });
    },
    [
      incidents,
      selectedIncident,
      assets,
      agencies,
      personnel,
      hospitals,
      villages,
      roadSegments,
      shelters,
      warehouses,
      missions,
    ]
  );

  const upsertAsset = useCallback((asset) => {
    setAssets((prev) => {
      const idx = prev.findIndex((a) => a.id === asset.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], ...asset, updatedAt: new Date().toISOString() };
        return next;
      }
      return [
        {
          status: 'available',
          capabilities: [],
          coordinates: [27.7, 85.3],
          fuelPct: 80,
          ...asset,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
    appendTimeline({
      type: 'registry_upsert',
      actor: 'AgencyPortal',
      agencyId: asset.agencyId,
      message: `Registry asset upsert ${asset.id} (${asset.name || asset.class})`,
    });
  }, [appendTimeline]);

  const upsertPersonnel = useCallback((person) => {
    setPersonnel((prev) => {
      const idx = prev.findIndex((p) => p.id === person.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], ...person };
        return next;
      }
      return [{ availability: 'available', skills: [], ...person }, ...prev];
    });
  }, []);

  const retireAsset = useCallback((assetId) => {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === assetId ? { ...a, status: 'unavailable', retiredAt: new Date().toISOString() } : a
      )
    );
  }, []);

  const getOptimizationResult = useCallback(() => {
    return runOptimizationSuite({
      incidents,
      selectedIncident,
      assets,
      agencies,
      villages,
      hospitals,
      roadSegments,
      weather: DEFAULT_WEATHER,
    });
  }, [
    incidents,
    selectedIncident,
    assets,
    agencies,
    villages,
    hospitals,
    roadSegments,
  ]);

  const searchRegistry = useCallback(
    (queryTextOrOpts) => {
      const near = selectedIncident?.coordinates;
      const opts =
        typeof queryTextOrOpts === 'string'
          ? { ...parseRegistryQuery(queryTextOrOpts), near, assets, agencies }
          : { near, assets, agencies, ...queryTextOrOpts };
      return queryAssets(opts);
    },
    [assets, agencies, selectedIncident]
  );

  const filteredIncidents = useMemo(() => {
    if (filterSeverity === 'All') return incidents;
    return incidents.filter(
      (inc) => inc.severity?.toLowerCase() === filterSeverity.toLowerCase()
    );
  }, [incidents, filterSeverity]);

  const value = useMemo(
    () => ({
      incidents: filteredIncidents,
      allIncidents: incidents,
      selectedIncident,
      vehicles,
      hospitals,
      resources,
      villages,
      agencies,
      assets,
      personnel,
      roadSegments,
      shelters,
      warehouses,
      missions,
      fieldReports,
      timeline,
      ingestLog,
      filterSeverity,
      activeRole,
      selectIncident,
      addIncident,
      updateIncidentStatus,
      dispatchVehicle,
      dispatchAsset,
      addFieldReport,
      appendTimeline,
      recordIngest,
      updateShelterOccupancy,
      adjustWarehouseStock,
      upsertAsset,
      upsertPersonnel,
      retireAsset,
      getContextPacket,
      getContextPacketForIncident,
      getOptimizationResult,
      searchRegistry,
      findNearestAsset: (opts) =>
        findNearestAsset({
          assets,
          agencies,
          near: selectedIncident?.coordinates,
          ...opts,
        }),
      setFilterSeverity,
      setSelectedIncident,
      setVehicles,
      setHospitals,
      setResources,
      setAssets,
      setPersonnel,
      setRoadSegments,
      setShelters,
      setWarehouses,
      setActiveRole,
    }),
    [
      filteredIncidents,
      incidents,
      selectedIncident,
      vehicles,
      hospitals,
      resources,
      villages,
      agencies,
      assets,
      personnel,
      roadSegments,
      shelters,
      warehouses,
      missions,
      fieldReports,
      timeline,
      ingestLog,
      filterSeverity,
      activeRole,
      selectIncident,
      addIncident,
      updateIncidentStatus,
      dispatchVehicle,
      dispatchAsset,
      addFieldReport,
      appendTimeline,
      recordIngest,
      updateShelterOccupancy,
      adjustWarehouseStock,
      upsertAsset,
      upsertPersonnel,
      retireAsset,
      getContextPacket,
      getContextPacketForIncident,
      getOptimizationResult,
      searchRegistry,
    ]
  );

  return (
    <EmergencyContext.Provider value={value}>{children}</EmergencyContext.Provider>
  );
};
