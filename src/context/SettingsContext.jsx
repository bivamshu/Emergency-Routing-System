// src/context/SettingsContext.jsx
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'margadarshan-settings';

export const DEFAULT_SETTINGS = {
  emailAlerts: true,
  smsDispatch: true,
  browserPush: false,
  soundAlerts: true,
  defaultMapCenter: true,
  autoZoom: true,
  showVehicleLabels: true,
  darkTerrainMode: true,
  gemmaAutoSuggestions: true,
  routeConfidenceThreshold: true,
  languageNepali: false,
  showWeatherBanner: true,
  showDisasterBanner: true,
  weatherLabel: 'Heavy Rain',
  weatherDetail: '32mm/hr',
  disasterLevel: 'HIGH',
  mapZoomDefault: 10,
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const toggleSetting = useCallback((key) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings({ ...DEFAULT_SETTINGS });
  }, []);

  const value = useMemo(
    () => ({ settings, toggleSetting, updateSettings, setSettings, resetSettings }),
    [settings, toggleSetting, updateSettings, resetSettings]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
