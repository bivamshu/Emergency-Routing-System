/**
 * Phase 4 ingest adapters — stub CSV/JSON feeds for tabletop drills.
 * Simulate hospital capacity, fleet GPS, and road report pulls.
 */

const HOSPITAL_FEED = [
  { id: 'hosp-104', availBeds: 11, oxygen: 'Full', blood: 'O+, B+', capacity: 58, doctors: 13 },
  { id: 'hosp-105', availBeds: 28, oxygen: 'Full', blood: 'O+', capacity: 30, doctors: 5 },
  { id: 'hosp-102', availBeds: 4, oxygen: 'Low', blood: 'O+', capacity: 92, doctors: 26 },
];

const GPS_FEED = [
  { id: 'AST-AMB-01', coordinates: [27.72, 85.33], fuelPct: 84, status: 'available' },
  { id: 'AST-EXC-01', coordinates: [27.835, 85.705], fuelPct: 68, status: 'available' },
  { id: 'AST-APF-R01', coordinates: [28.048, 85.215], fuelPct: 75, status: 'available' },
  { id: 'AST-HELI-03', coordinates: [27.81, 85.88], fuelPct: 80, status: 'available' },
];

const ROAD_FEED = [
  {
    id: 'RD-BRIDGE-SUNKOSHI',
    status: 'blocked',
    blockReason: 'Ingest: bridge approach debris reported by ward radio',
  },
  {
    id: 'RD-BP-EAST',
    status: 'open',
    blockReason: null,
  },
];

/** Parse simple CSV text: header row + values */
export function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = line.split(',').map((c) => c.trim());
    const row = {};
    headers.forEach((h, i) => {
      row[h] = cols[i];
    });
    return row;
  });
}

export function hospitalFeedToCsv() {
  return [
    'id,availBeds,oxygen,blood,capacity,doctors',
    ...HOSPITAL_FEED.map(
      (h) => `${h.id},${h.availBeds},${h.oxygen},${h.blood},${h.capacity},${h.doctors}`
    ),
  ].join('\n');
}

export function gpsFeedToJson() {
  return GPS_FEED;
}

export function roadFeedToJson() {
  return ROAD_FEED;
}

/**
 * Apply hospital capacity ingest into hospital state array.
 */
export function applyHospitalIngest(hospitals, rows) {
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
  return hospitals.map((h) => {
    const row = byId[h.id];
    if (!row) return h;
    return {
      ...h,
      availBeds: Number(row.availBeds ?? h.availBeds),
      oxygen: row.oxygen || h.oxygen,
      blood: row.blood || h.blood,
      capacity: Number(row.capacity ?? h.capacity),
      doctors: Number(row.doctors ?? h.doctors),
      lastIngestAt: new Date().toISOString(),
    };
  });
}

export function applyGpsIngest(assets, points) {
  const byId = Object.fromEntries(points.map((p) => [p.id, p]));
  return assets.map((a) => {
    const p = byId[a.id];
    if (!p) return a;
    return {
      ...a,
      coordinates: p.coordinates || a.coordinates,
      fuelPct: p.fuelPct ?? a.fuelPct,
      status: p.status || a.status,
      lastGpsAt: new Date().toISOString(),
    };
  });
}

export function applyRoadIngest(roadSegments, rows) {
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
  return roadSegments.map((r) => {
    const row = byId[r.id];
    if (!row) return r;
    return {
      ...r,
      status: row.status || r.status,
      blockReason: row.blockReason ?? r.blockReason,
      lastIngestAt: new Date().toISOString(),
    };
  });
}

/** Simulate async fetch delay */
export async function fetchStubFeed(kind) {
  await new Promise((r) => setTimeout(r, 350));
  if (kind === 'hospitals') {
    return { format: 'csv', payload: hospitalFeedToCsv() };
  }
  if (kind === 'gps') {
    return { format: 'json', payload: gpsFeedToJson() };
  }
  if (kind === 'roads') {
    return { format: 'json', payload: roadFeedToJson() };
  }
  throw new Error(`Unknown feed: ${kind}`);
}
