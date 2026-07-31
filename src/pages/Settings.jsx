// src/pages/Settings.jsx
import React, { useState } from 'react';

export default function Settings() {
  const [settings, setSettings] = useState({
    // Alerts & Notifications
    emailAlerts: true,
    smsDispatch: true,
    browserPush: true,
    soundAlerts: true,

    // Map Preferences
    defaultMapCenter: true,
    autoZoom: true,
    showVehicleLabels: true,
    darkTerrainMode: true,

    // AI Assistant
    gemmaAutoSuggestions: true,
    routeConfidenceThreshold: true,
    autoDispatchRecommendations: true,
    languageNepali: true,
  });

  const toggleSetting = (key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Reusable Toggle Switch Component
  const ToggleSwitch = ({ enabled, onChange }) => (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
        enabled ? 'bg-blue-600' : 'bg-slate-800'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 font-sans text-slate-100">
      
      {/* Page Header */}
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-xl font-bold tracking-tight">Settings</h1>
      </div>

      <div className="max-w-3xl space-y-5 pb-8">

        {/* 1. Alerts & Notifications */}
        <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 space-y-4 shadow-lg">
          <h2 className="text-sm font-bold text-slate-200">Alerts & Notifications</h2>
          <div className="space-y-3.5 divide-y divide-slate-800/60 text-xs">
            
            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-300 font-medium">Email alerts for Critical incidents</span>
              <ToggleSwitch
                enabled={settings.emailAlerts}
                onChange={() => toggleSetting('emailAlerts')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">SMS dispatch confirmations</span>
              <ToggleSwitch
                enabled={settings.smsDispatch}
                onChange={() => toggleSetting('smsDispatch')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Browser push notifications</span>
              <ToggleSwitch
                enabled={settings.browserPush}
                onChange={() => toggleSetting('browserPush')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Sound alerts</span>
              <ToggleSwitch
                enabled={settings.soundAlerts}
                onChange={() => toggleSetting('soundAlerts')}
              />
            </div>

          </div>
        </div>

        {/* 2. Map Preferences */}
        <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 space-y-4 shadow-lg">
          <h2 className="text-sm font-bold text-slate-200">Map Preferences</h2>
          <div className="space-y-3.5 divide-y divide-slate-800/60 text-xs">
            
            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-300 font-medium">Default map center: Kathmandu</span>
              <ToggleSwitch
                enabled={settings.defaultMapCenter}
                onChange={() => toggleSetting('defaultMapCenter')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Auto-zoom to active incidents</span>
              <ToggleSwitch
                enabled={settings.autoZoom}
                onChange={() => toggleSetting('autoZoom')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Show vehicle labels</span>
              <ToggleSwitch
                enabled={settings.showVehicleLabels}
                onChange={() => toggleSetting('showVehicleLabels')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Dark terrain mode</span>
              <ToggleSwitch
                enabled={settings.darkTerrainMode}
                onChange={() => toggleSetting('darkTerrainMode')}
              />
            </div>

          </div>
        </div>

        {/* 3. AI Assistant */}
        <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 space-y-4 shadow-lg">
          <h2 className="text-sm font-bold text-slate-200">AI Assistant</h2>
          <div className="space-y-3.5 divide-y divide-slate-800/60 text-xs">
            
            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-300 font-medium">Gemma AI auto-suggestions</span>
              <ToggleSwitch
                enabled={settings.gemmaAutoSuggestions}
                onChange={() => toggleSetting('gemmaAutoSuggestions')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Route confidence threshold: 85%</span>
              <ToggleSwitch
                enabled={settings.routeConfidenceThreshold}
                onChange={() => toggleSetting('routeConfidenceThreshold')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Auto-dispatch recommendations</span>
              <ToggleSwitch
                enabled={settings.autoDispatchRecommendations}
                onChange={() => toggleSetting('autoDispatchRecommendations')}
              />
            </div>

            <div className="flex items-center justify-between pt-3.5">
              <span className="text-slate-300 font-medium">Language: English / नेपाली</span>
              <ToggleSwitch
                enabled={settings.languageNepali}
                onChange={() => toggleSetting('languageNepali')}
              />
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}