// src/pages/Settings.jsx
import React, { useEffect, useState } from 'react';
import { useSettings, DEFAULT_SETTINGS } from '../context/SettingsContext';
import { useMapState } from '../hooks/useEmergency';
import {
  ensureNotificationPermission,
  notifyOperator,
  readNotifyLog,
  clearNotifyLog,
} from '../utils/notify';

export default function Settings() {
  const { settings, toggleSetting, updateSettings, resetSettings } = useSettings();
  const { setMapCenter, setZoomLevel } = useMapState();
  const [perm, setPerm] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [log, setLog] = useState(readNotifyLog);
  const [savedFlash, setSavedFlash] = useState(null);

  useEffect(() => {
    const onLog = () => setLog(readNotifyLog());
    window.addEventListener('margadarshan-notify', onLog);
    return () => window.removeEventListener('margadarshan-notify', onLog);
  }, []);

  const flash = (msg) => {
    setSavedFlash(msg);
    setTimeout(() => setSavedFlash(null), 2200);
  };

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

  const Section = ({ title, hint, children }) => (
    <div className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 space-y-4 shadow-lg">
      <div>
        <h2 className="text-sm font-bold text-slate-200">{title}</h2>
        {hint && <p className="text-[11px] text-slate-500 mt-0.5">{hint}</p>}
      </div>
      {children}
    </div>
  );

  const Row = ({ label, detail, children }) => (
    <div className="flex items-start justify-between gap-4 pt-3.5 first:pt-1 border-t border-slate-800/60 first:border-0">
      <div className="min-w-0">
        <p className="text-xs text-slate-300 font-medium">{label}</p>
        {detail && <p className="text-[10px] text-slate-500 mt-0.5">{detail}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 font-sans text-slate-100">
      <div className="flex items-center justify-between shrink-0 gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Settings</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Preferences apply immediately and persist in this browser
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetSettings();
            flash('Restored defaults');
          }}
          className="text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300"
        >
          Reset all
        </button>
      </div>

      {savedFlash && (
        <div className="text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-800/40 rounded-xl px-3 py-2">
          {savedFlash}
        </div>
      )}

      <div className="max-w-3xl space-y-5 pb-8">
        <Section
          title="Alerts & Notifications"
          hint="Control sound, browser push, and demo email/SMS logging when incidents change."
        >
          <div className="space-y-0 text-xs divide-y divide-slate-800/60">
            <Row
              label="Sound alerts"
              detail="Short beep on create / update / dispatch actions"
            >
              <ToggleSwitch
                enabled={settings.soundAlerts}
                onChange={() => toggleSetting('soundAlerts')}
              />
            </Row>
            <Row
              label="Browser push notifications"
              detail={`Permission: ${perm}`}
            >
              <ToggleSwitch
                enabled={settings.browserPush}
                onChange={async () => {
                  if (!settings.browserPush) {
                    const p = await ensureNotificationPermission();
                    setPerm(p);
                    if (p !== 'granted') {
                      flash('Allow notifications in the browser to enable push');
                      return;
                    }
                  }
                  toggleSetting('browserPush');
                }}
              />
            </Row>
            <Row
              label="Email alert log (demo)"
              detail="Records Critical / create events as if email were sent"
            >
              <ToggleSwitch
                enabled={settings.emailAlerts}
                onChange={() => toggleSetting('emailAlerts')}
              />
            </Row>
            <Row
              label="SMS dispatch log (demo)"
              detail="Records dispatch confirmations as if SMS were sent"
            >
              <ToggleSwitch
                enabled={settings.smsDispatch}
                onChange={() => toggleSetting('smsDispatch')}
              />
            </Row>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                notifyOperator(settings, {
                  title: 'Test alert',
                  body: 'Settings test — sound / push / channel log',
                  tone: 'info',
                });
                setLog(readNotifyLog());
                flash('Test notification fired');
              }}
              className="text-[11px] font-bold px-3 py-1.5 rounded-lg bg-blue-600 text-white"
            >
              Send test alert
            </button>
            <button
              type="button"
              onClick={() => {
                clearNotifyLog();
                setLog([]);
                flash('Notification log cleared');
              }}
              className="text-[11px] font-bold px-3 py-1.5 rounded-lg border border-slate-700"
            >
              Clear channel log
            </button>
          </div>
          {log.length > 0 && (
            <div className="space-y-1 max-h-36 overflow-y-auto">
              <p className="text-[10px] uppercase text-slate-500 font-bold">Recent channel log</p>
              {log.slice(0, 6).map((row, i) => (
                <div
                  key={`${row.at}-${i}`}
                  className="text-[10px] font-mono text-slate-400 bg-slate-950/60 border border-slate-800 rounded-lg px-2 py-1"
                >
                  {new Date(row.at).toLocaleTimeString()} · {row.channels?.join('+')} · {row.title}
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Map Preferences"
          hint="Live Map and Dashboard map respect these immediately."
        >
          <div className="space-y-0 text-xs">
            <Row
              label="Dark terrain tiles"
              detail="CARTO dark vs light basemap"
            >
              <ToggleSwitch
                enabled={settings.darkTerrainMode}
                onChange={() => toggleSetting('darkTerrainMode')}
              />
            </Row>
            <Row
              label="Auto-zoom / fly-to"
              detail="When selecting an incident, fly to it (off = pan only)"
            >
              <ToggleSwitch
                enabled={settings.autoZoom}
                onChange={() => toggleSetting('autoZoom')}
              />
            </Row>
            <Row
              label="Show vehicle labels"
              detail="Permanent labels on Live Map fleet markers"
            >
              <ToggleSwitch
                enabled={settings.showVehicleLabels}
                onChange={() => toggleSetting('showVehicleLabels')}
              />
            </Row>
            <Row
              label="Default map center: Kathmandu corridor"
              detail="On = Bagmati corridor focus; Off = wider Nepal center"
            >
              <ToggleSwitch
                enabled={settings.defaultMapCenter}
                onChange={() => {
                  const next = !settings.defaultMapCenter;
                  updateSettings({ defaultMapCenter: next });
                  setMapCenter(next ? [27.85, 85.55] : [28.2, 84.0]);
                  setZoomLevel(next ? 9 : 7);
                  flash(next ? 'Centered on Kathmandu corridor' : 'Wider Nepal view');
                }}
              />
            </Row>
            <Row label="Default zoom level" detail="Used when resetting map view">
              <input
                type="range"
                min={6}
                max={14}
                value={settings.mapZoomDefault}
                onChange={(e) =>
                  updateSettings({ mapZoomDefault: Number(e.target.value) })
                }
                className="w-28"
              />
              <span className="font-mono text-[11px] ml-2">{settings.mapZoomDefault}</span>
            </Row>
          </div>
          <button
            type="button"
            onClick={() => {
              const center = settings.defaultMapCenter ? [27.85, 85.55] : [28.2, 84.0];
              setMapCenter(center);
              setZoomLevel(settings.mapZoomDefault || 10);
              flash('Map view reset from settings');
            }}
            className="text-[11px] font-bold px-3 py-1.5 rounded-lg border border-slate-700"
          >
            Apply map defaults now
          </button>
        </Section>

        <Section title="Header banners" hint="What operators see in the top bar.">
          <div className="space-y-3 text-xs">
            <Row label="Show weather banner">
              <ToggleSwitch
                enabled={settings.showWeatherBanner}
                onChange={() => toggleSetting('showWeatherBanner')}
              />
            </Row>
            <label className="block space-y-1">
              <span className="text-slate-400">Weather label</span>
              <input
                value={settings.weatherLabel}
                onChange={(e) => updateSettings({ weatherLabel: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-slate-400">Weather detail</span>
              <input
                value={settings.weatherDetail}
                onChange={(e) => updateSettings({ weatherDetail: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              />
            </label>
            <Row label="Show disaster level banner">
              <ToggleSwitch
                enabled={settings.showDisasterBanner}
                onChange={() => toggleSetting('showDisasterBanner')}
              />
            </Row>
            <label className="block space-y-1">
              <span className="text-slate-400">Disaster level text</span>
              <select
                value={settings.disasterLevel}
                onChange={(e) => updateSettings({ disasterLevel: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              >
                {['LOW', 'MODERATE', 'HIGH', 'CRITICAL'].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Section>

        <Section title="AI Assistant" hint="Gemma UI language and suggestion chips.">
          <div className="space-y-0 text-xs">
            <Row
              label="Suggested question chips"
              detail="Show quick prompts under the chat input"
            >
              <ToggleSwitch
                enabled={settings.gemmaAutoSuggestions}
                onChange={() => toggleSetting('gemmaAutoSuggestions')}
              />
            </Row>
            <Row
              label="Prefer high-confidence routes"
              detail="When on, route tools prefer stronger matches in recommendations"
            >
              <ToggleSwitch
                enabled={settings.routeConfidenceThreshold}
                onChange={() => toggleSetting('routeConfidenceThreshold')}
              />
            </Row>
            <Row
              label="Language: नेपाली labels / briefs"
              detail="Role-aware Gemma briefs use Nepali prompts"
            >
              <ToggleSwitch
                enabled={settings.languageNepali}
                onChange={() => toggleSetting('languageNepali')}
              />
            </Row>
          </div>
        </Section>

        <p className="text-[10px] text-slate-600 font-mono">
          Defaults reference: dark={String(DEFAULT_SETTINGS.darkTerrainMode)} · autoZoom=
          {String(DEFAULT_SETTINGS.autoZoom)}
        </p>
      </div>
    </div>
  );
}
