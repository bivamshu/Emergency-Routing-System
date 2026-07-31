// src/pages/Settings.jsx
import React from 'react';
import { useSettings } from '../context/SettingsContext';

export default function Settings() {
  const { settings, toggleSetting } = useSettings();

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

  const Section = ({ title, items }) => (
    <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 space-y-4 shadow-lg">
      <h2 className="text-sm font-bold text-slate-200">{title}</h2>
      <div className="space-y-3.5 divide-y divide-slate-800/60 text-xs">
        {items.map((item, idx) => (
          <div
            key={item.key}
            className={`flex items-center justify-between ${idx === 0 ? 'pt-1' : 'pt-3.5'}`}
          >
            <span className="text-slate-300 font-medium">{item.label}</span>
            <ToggleSwitch
              enabled={!!settings[item.key]}
              onChange={() => toggleSetting(item.key)}
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 font-sans text-slate-100">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Preferences are saved in this browser
          </p>
        </div>
      </div>

      <div className="max-w-3xl space-y-5 pb-8">
        <Section
          title="Alerts & Notifications"
          items={[
            { key: 'emailAlerts', label: 'Email alerts for Critical incidents' },
            { key: 'smsDispatch', label: 'SMS dispatch confirmations' },
            { key: 'browserPush', label: 'Browser push notifications' },
            { key: 'soundAlerts', label: 'Sound alerts' },
          ]}
        />
        <Section
          title="Map Preferences"
          items={[
            { key: 'defaultMapCenter', label: 'Default map center: Kathmandu corridor' },
            { key: 'autoZoom', label: 'Auto-zoom / fly-to on selection' },
            { key: 'showVehicleLabels', label: 'Show vehicle labels on Live Map' },
            { key: 'darkTerrainMode', label: 'Dark terrain mode' },
          ]}
        />
        <Section
          title="AI Assistant"
          items={[
            { key: 'gemmaAutoSuggestions', label: 'Decision-support auto-suggestions' },
            { key: 'routeConfidenceThreshold', label: 'Prefer high-confidence routes' },
            { key: 'autoDispatchRecommendations', label: 'Auto-dispatch recommendations' },
            { key: 'languageNepali', label: 'Language: नेपाली labels' },
          ]}
        />
      </div>
    </div>
  );
}
