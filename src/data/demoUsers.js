/**
 * Demo users for multi-agency AuthN/AuthZ (Phase 4–5 tabletop).
 * Not real credentials — switch identity to exercise dual-agency / partner workflows.
 */
export const DEMO_USERS = [
  {
    id: 'user-neoc',
    name: 'Rajendra Bista',
    title: 'NEOC Senior Dispatcher',
    role: 'NEOC',
    agencyId: 'agy-neoc',
    agencyType: 'MOHA_NEOC',
    level: 'national',
    district: null,
    province: 'Bagmati',
    permissions: [
      'view_national',
      'view_district',
      'dispatch',
      'manage_ingest',
      'ask_gemma',
      'view_audit',
      'manage_roads',
      'view_health',
      'view_logistics',
      'manage_registry',
      'manage_registry_national',
      'view_after_action',
      'run_eval',
      'run_drill',
      'field_report',
    ],
  },
  {
    id: 'user-cdo-sindhu',
    name: 'Sita Sharma',
    title: 'CDO — Sindhupalchok',
    role: 'CDO',
    agencyId: 'agy-sindhu-muni',
    agencyType: 'MUNICIPALITY',
    level: 'district',
    district: 'Sindhupalchok',
    province: 'Bagmati',
    permissions: [
      'view_district',
      'dispatch',
      'ask_gemma',
      'view_health',
      'view_logistics',
      'field_report',
      'manage_registry',
    ],
  },
  {
    id: 'user-cdo-rasuwa',
    name: 'Hari Poudel',
    title: 'CDO — Rasuwa',
    role: 'CDO',
    agencyId: 'agy-rasuwa-muni',
    agencyType: 'MUNICIPALITY',
    level: 'district',
    district: 'Rasuwa',
    province: 'Bagmati',
    permissions: [
      'view_district',
      'dispatch',
      'ask_gemma',
      'view_health',
      'view_logistics',
      'field_report',
      'manage_registry',
    ],
  },
  {
    id: 'user-heoc',
    name: 'Dr. Anita KC',
    title: 'HEOC Liaison',
    role: 'HEOC',
    agencyId: 'agy-hosp-sindhu',
    agencyType: 'HOSPITAL',
    level: 'national',
    district: null,
    province: 'Bagmati',
    permissions: [
      'view_health',
      'view_national',
      'ask_gemma',
      'manage_ingest',
      'view_logistics',
      'manage_registry',
      'view_after_action',
    ],
  },
  {
    id: 'user-redcross',
    name: 'Mina Gurung',
    title: 'NRCS Logistics Officer',
    role: 'PARTNER',
    agencyId: 'agy-redcross',
    agencyType: 'RED_CROSS',
    level: 'national',
    district: null,
    province: 'Bagmati',
    permissions: [
      'manage_registry',
      'ask_gemma',
      'dispatch',
      'view_logistics',
      'run_drill',
      'view_district',
    ],
  },
  {
    id: 'user-unicef',
    name: 'Alex Rivera',
    title: 'UNICEF Emergency Partner',
    role: 'PARTNER',
    agencyId: 'agy-unicef',
    agencyType: 'NGO',
    level: 'national',
    district: null,
    province: 'Bagmati',
    permissions: ['ask_gemma', 'run_drill', 'view_national', 'view_after_action', 'manage_registry'],
  },
  {
    id: 'user-volunteer',
    name: 'Kamala Tamang',
    title: 'Helambu FCHV',
    role: 'VOLUNTEER',
    agencyId: 'agy-volunteer-helambu',
    agencyType: 'VOLUNTEER_GROUP',
    level: 'local',
    district: 'Sindhupalchok',
    province: 'Bagmati',
    permissions: ['field_report', 'view_district'],
  },
];

export function can(user, permission) {
  if (!user) return false;
  if (user.role === 'NEOC') return true;
  return (user.permissions || []).includes(permission);
}

export function incidentInScope(incident, user) {
  if (!user || user.level === 'national' || !user.district) return true;
  const loc = `${incident.locationName || ''} ${incident.location || ''}`.toLowerCase();
  const d = user.district.toLowerCase();
  if (d.includes('sindhu')) {
    return loc.includes('sindhu') || loc.includes('melamchi') || loc.includes('araniko');
  }
  if (d.includes('rasuwa')) {
    return loc.includes('rasuwa') || loc.includes('mailung') || loc.includes('dhunche');
  }
  return loc.includes(d.slice(0, 5));
}

export function assetInScope(asset, agencyMap, user) {
  if (!user || user.level === 'national') return true;
  const agency = agencyMap[asset.agencyId];
  if (!agency) return true;
  if (agency.level === 'national') return true;
  if (user.district && agency.district === user.district) return true;
  if (user.agencyId && asset.agencyId === user.agencyId) return true;
  return false;
}

/** Role-aware Gemma brief prompts (Phase 4) */
export function roleAwareBriefPrompt(user, languageNepali = false) {
  const role = user?.role || 'NEOC';
  if (languageNepali) {
    if (role === 'CDO') {
      return `जिल्ला CDO सारांश तयार गर्नुहोस् (${user.district || 'जिल्ला'}): खुला घटना, अलग गाउँ, र पुष्टि गर्न मिल्ने डिस्प्याच। engineOptions उद्धृत गर्नुहोस्।`;
    }
    if (role === 'HEOC') {
      return 'स्वास्थ्य (HEOC) सारांश: अस्पताल क्षमता, अक्सिजन एम्बुलेन्स, र मेडेभ्याक प्राथमिकता। engineOptions उद्धृत गर्नुहोस्।';
    }
    if (role === 'VOLUNTEER') {
      return 'स्थानीय स्वयंसेवकका लागि सरल सुरक्षा सल्लाह: कुन सडक बन्द छन् र कहाँ रिपोर्ट गर्ने।';
    }
    if (role === 'PARTNER') {
      return 'बाह्य साझेदार ड्रिल सारांश: क्षमता खोज र पुष्टि गर्न मिल्ने कार्य। engineOptions उद्धृत गर्नुहोस्।';
    }
    return 'NEOC राष्ट्रिय सर्ज ब्रिफ: घटना प्राथमिकता, अलग बस्ती, र पुष्टि गर्न मिल्ने कार्य। engineOptions उद्धृत गर्नुहोस्।';
  }

  if (role === 'CDO') {
    return `Produce a District CDO summary for ${user.district || 'the district'}: open incidents in scope, isolated settlements, and confirmable dispatches. Cite engine options.`;
  }
  if (role === 'HEOC') {
    return 'Produce a HEOC health surge brief: hospital capacity, oxygen ambulances, and medevac priorities. Cite engine options.';
  }
  if (role === 'VOLUNTEER') {
    return 'Give a short field-safe briefing: which roads are blocked and where to file reports.';
  }
  if (role === 'PARTNER') {
    return 'Produce an external partner drill brief: capability search hits and confirmable actions only. Cite engine options.';
  }
  return 'Produce a NEOC national surge brief: prioritize open incidents, isolated settlements, and confirmable dispatches. Cite engine options.';
}
