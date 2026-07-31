// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { EmergencyProvider } from './context/EmergencyContext.jsx';
import { MapProvider } from './context/MapContext.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { AuditProvider } from './context/AuditContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <EmergencyProvider>
            <MapProvider>
              <AuditProvider>
                <App />
              </AuditProvider>
            </MapProvider>
          </EmergencyProvider>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  </React.StrictMode>
);
