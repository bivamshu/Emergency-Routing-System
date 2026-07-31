// src/context/AuditContext.jsx
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'margadarshan-gemma-audit';

function loadAudit() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const AuditContext = createContext(null);

export function AuditProvider({ children }) {
  const [entries, setEntries] = useState(loadAudit);

  const persist = useCallback((next) => {
    setEntries(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, 200)));
  }, []);

  const logRecommendation = useCallback(
    (payload) => {
      const entry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        at: new Date().toISOString(),
        type: 'recommendation',
        ...payload,
      };
      persist([entry, ...entries].slice(0, 200));
      return entry;
    },
    [entries, persist]
  );

  const logDecision = useCallback(
    (payload) => {
      const entry = {
        id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        at: new Date().toISOString(),
        type: 'human_decision',
        ...payload,
      };
      persist([entry, ...entries].slice(0, 200));

      // Best-effort sync to BFF
      fetch('/api/gemma/audit/decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {});

      return entry;
    },
    [entries, persist]
  );

  const clearAudit = useCallback(() => {
    persist([]);
  }, [persist]);

  const value = useMemo(
    () => ({ entries, logRecommendation, logDecision, clearAudit }),
    [entries, logRecommendation, logDecision, clearAudit]
  );

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

export function useAudit() {
  const ctx = useContext(AuditContext);
  if (!ctx) throw new Error('useAudit must be used within AuditProvider');
  return ctx;
}
