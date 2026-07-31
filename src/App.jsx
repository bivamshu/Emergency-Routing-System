// src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';

import Sidebar from './components/common/Sidebar';
import Header from './components/common/Header';
import DemoWalkthrough from './components/demo/DemoWalkthrough';

import Dashboard from './pages/Dashboard';
import LiveMap from './pages/LiveMap';
import Incidents from './pages/Incidents';
import Vehicles from './pages/Vehicles';
import Hospitals from './pages/Hospitals';
import Resources from './pages/Resources';
import Analytics from './pages/Analytics';
import AIAssistant from './pages/AIAssistant';
import Settings from './pages/Settings';
import NeocDashboard from './pages/cop/NeocDashboard';
import DistrictBoard from './pages/cop/DistrictBoard';
import HealthBoard from './pages/cop/HealthBoard';
import VolunteerReport from './pages/cop/VolunteerReport';
import ResourceRegistry from './pages/cop/ResourceRegistry';
import OptimizationBoard from './pages/cop/OptimizationBoard';
import AuditLog from './pages/cop/AuditLog';
import IngestConsole from './pages/cop/IngestConsole';
import LogisticsBoard from './pages/cop/LogisticsBoard';
import ProvincialBoard from './pages/cop/ProvincialBoard';
import EocTimeline from './pages/cop/EocTimeline';
import AgencyPortal from './pages/cop/AgencyPortal';
import CapabilitySearch from './pages/cop/CapabilitySearch';
import AfterActionBoard from './pages/cop/AfterActionBoard';
import GemmaEvalHarness from './pages/cop/GemmaEvalHarness';
import PartnerDrill from './pages/cop/PartnerDrill';

export default function App() {
  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden select-none">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />

        <main className="flex-1 overflow-hidden relative">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/live-map" element={<LiveMap />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/hospitals" element={<Hospitals />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/neoc" element={<NeocDashboard />} />
            <Route path="/district" element={<DistrictBoard />} />
            <Route path="/provincial" element={<ProvincialBoard />} />
            <Route path="/health-board" element={<HealthBoard />} />
            <Route path="/volunteer-report" element={<VolunteerReport />} />
            <Route path="/registry" element={<ResourceRegistry />} />
            <Route path="/capability-search" element={<CapabilitySearch />} />
            <Route path="/agency-portal" element={<AgencyPortal />} />
            <Route path="/optimization" element={<OptimizationBoard />} />
            <Route path="/logistics" element={<LogisticsBoard />} />
            <Route path="/ingest" element={<IngestConsole />} />
            <Route path="/timeline" element={<EocTimeline />} />
            <Route path="/after-action" element={<AfterActionBoard />} />
            <Route path="/eval" element={<GemmaEvalHarness />} />
            <Route path="/partner-drill" element={<PartnerDrill />} />
            <Route path="/audit" element={<AuditLog />} />
          </Routes>
          <DemoWalkthrough />
        </main>
      </div>
    </div>
  );
}
