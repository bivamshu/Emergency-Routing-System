// src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Layout Components
import Sidebar from './components/common/Sidebar';
import Header from './components/common/Header';

// Pages
import Dashboard from './pages/Dashboard';
import LiveMap from './pages/LiveMap';
import Incidents from './pages/Incidents';
import Vehicles from './pages/Vehicles';
import Hospitals from './pages/Hospitals';
import Resources from './pages/Resources';
import Analytics from './pages/Analytics';
import AIAssistant from './pages/AIAssistant';
import Settings from './pages/Settings'; // Import Settings page

export default function App() {
  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden select-none">
      
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header */}
        <Header />

        {/* Dynamic Page Views */}
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/live-map" element={<LiveMap />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/hospitals" element={<Hospitals />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />
            <Route path="/settings" element={<Settings />} /> {/* Updated route */}
          </Routes>
        </main>

      </div>
    </div>
  );
}