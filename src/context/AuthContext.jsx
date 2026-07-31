// src/context/AuthContext.jsx
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  DEMO_USERS,
  can as canPerm,
  incidentInScope,
  assetInScope,
  roleAwareBriefPrompt,
} from '../data/demoUsers';

const STORAGE_KEY = 'margadarshan-auth-user';

function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEMO_USERS[0];
    const id = JSON.parse(raw).id;
    return DEMO_USERS.find((u) => u.id === id) || DEMO_USERS[0];
  } catch {
    return DEMO_USERS[0];
  }
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadUser);

  const loginAs = useCallback((userId) => {
    const next = DEMO_USERS.find((u) => u.id === userId) || DEMO_USERS[0];
    setUser(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: next.id }));
    return next;
  }, []);

  const logout = useCallback(() => {
    const next = DEMO_USERS[0];
    setUser(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: next.id }));
  }, []);

  const can = useCallback((permission) => canPerm(user, permission), [user]);

  const filterIncidents = useCallback(
    (incidents = []) => incidents.filter((i) => incidentInScope(i, user)),
    [user]
  );

  const filterAssets = useCallback(
    (assets = [], agencies = []) => {
      const map = Object.fromEntries((agencies || []).map((a) => [a.id, a]));
      return assets.filter((a) => assetInScope(a, map, user));
    },
    [user]
  );

  const briefPrompt = useCallback(
    (languageNepali = false) => roleAwareBriefPrompt(user, languageNepali),
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      users: DEMO_USERS,
      loginAs,
      logout,
      can,
      filterIncidents,
      filterAssets,
      briefPrompt,
      isNational: user?.level === 'national',
      scopeDistrict: user?.district || null,
      scopeProvince: user?.province || 'Bagmati',
    }),
    [user, loginAs, logout, can, filterIncidents, filterAssets, briefPrompt]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
