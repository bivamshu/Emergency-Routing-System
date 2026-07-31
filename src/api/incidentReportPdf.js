/**
 * Hierarchy PDF sitrep packs for an incident (NEOC / CDO / HEOC / Field).
 */
import { jsPDF } from 'jspdf';

const LEVELS = [
  {
    id: 'neoc',
    title: 'NEOC National Sitrep',
    audience: 'MoHA / NEOC national desk',
  },
  {
    id: 'cdo',
    title: 'District CDO Tasking Brief',
    audience: 'District Administration / CDO',
  },
  {
    id: 'heoc',
    title: 'HEOC Medical Surge Brief',
    audience: 'HEOC / hospital coordinators',
  },
  {
    id: 'field',
    title: 'Field / Ward Operational Note',
    audience: 'On-scene / ward liaison',
  },
];

function wrap(doc, text, x, y, maxWidth, lineHeight = 5) {
  const lines = doc.splitTextToSize(String(text || ''), maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
}

function bodyForLevel(levelId, incident, ctx) {
  const {
    hospitals = [],
    vehicles = [],
    assets = [],
    roads = [],
    engineOptions = [],
    casualtyReports = [],
  } = ctx;

  const cas = incident.casualtySummary || {};
  const relatedCas = casualtyReports.filter((c) => c.incidentId === incident.id);

  if (levelId === 'neoc') {
    return [
      `NATIONAL SITREP — ${incident.id}`,
      `Hazard: ${incident.type} · Severity: ${incident.severity} · Status: ${incident.status}`,
      `Location: ${incident.locationName}`,
      `Coordinates: ${(incident.coordinates || []).join(', ')}`,
      `Affected (est.): ${incident.affectedPopulation ?? 'unknown'}`,
      `Impact radius: ${incident.impactRadiusKm || '—'} km`,
      '',
      '1. Strategic priorities',
      '- Maintain common operational picture across agencies.',
      '- Prioritize life safety, then corridor reopen, then relief logistics.',
      '- No autonomous dispatch — human confirmation required.',
      '',
      '2. National resource snapshot',
      `- Registry assets (session): ${assets.length}`,
      `- Fleet units (session): ${vehicles.length}`,
      `- Engine options attached: ${engineOptions.length}`,
      '',
      '3. Narrative',
      incident.description || 'No narrative filed yet.',
      '',
      '4. Casualty / missing (aggregated)',
      `Injured: ${cas.injured ?? '—'} · Dead: ${cas.dead ?? '—'} · Missing: ${cas.missing ?? '—'}`,
      cas.notes || relatedCas[0]?.narrative || 'No additional casualty narrative.',
      '',
      '5. Ranked engine options (cite only)',
      ...(engineOptions.slice(0, 5).map((o, i) => `${i + 1}. ${o.title} — ${o.rationale || ''}`) || [
        'None generated for this focus.',
      ]),
      '',
      'Prepared by UddharMarga COP (Gemma-assisted). Verify before release.',
    ];
  }

  if (levelId === 'cdo') {
    const blocked = roads.filter((r) => r.status === 'blocked' || r.status === 'restricted');
    return [
      `DISTRICT TASKING — ${incident.id}`,
      `Site: ${incident.locationName}`,
      `Type: ${incident.type} · ${incident.severity}`,
      '',
      'Immediate CDO actions',
      '1. Activate district EOC liaison on this incident ID.',
      '2. Confirm ward reports; update incident notes as information arrives.',
      '3. Task police for approach control; keep emergency lane clear.',
      '4. Nominate receiving hospital and staging point.',
      '',
      'Road state (session)',
      ...(blocked.length
        ? blocked.slice(0, 6).map((r) => `- ${r.name || r.id}: ${r.status} (${r.blockReason || '—'})`)
        : ['- No blocked/restricted segments flagged in session data.']),
      '',
      'Suggested local assets (available)',
      ...assets
        .filter((a) => a.status === 'available')
        .slice(0, 6)
        .map((a) => `- ${a.id} ${a.name} (${a.class})`),
      '',
      'Situation notes',
      incident.description || '—',
      '',
      'Dispatcher must confirm every vehicle assignment in the COP.',
    ];
  }

  if (levelId === 'heoc') {
    return [
      `HEOC MEDICAL SURGE — ${incident.id}`,
      `Linked site: ${incident.locationName} · ${incident.type}`,
      '',
      'Clinical priorities',
      '- Triage: life-threatening trauma / hypoxia first.',
      '- Confirm oxygen and bed state before ambulance launch.',
      '- Track unverified casualty narratives separately from confirmed counts.',
      '',
      'Facility snapshot',
      ...hospitals.slice(0, 8).map((h) => {
        return `- ${h.name}: beds ${h.availBeds ?? '—'}, O2 ${h.oxygen || '—'}, fill ${h.capacity ?? '—'}%`;
      }),
      '',
      'Casualty summary',
      `Injured ${cas.injured ?? '—'} · Dead ${cas.dead ?? '—'} · Missing ${cas.missing ?? '—'}`,
      ...relatedCas.slice(0, 3).map((c) => `Report ${c.id}: ${c.narrative || '(counts only)'}`),
      '',
      'Medevac note: Prefer oxygen-capable ground transport unless weather/heli envelope allows rotary wing.',
    ];
  }

  // field
  return [
    `FIELD NOTE — ${incident.id}`,
    `Place: ${incident.locationName}`,
    `Hazard: ${incident.type} (${incident.severity})`,
    '',
    'What to do on site',
    '1. Keep clear of unstable slopes / flood edge.',
    '2. Report road status and casualties via dispatcher (this COP).',
    '3. Guide arriving units to a safe staging point.',
    '4. Do not invent resource requests — use IDs from radio/COP.',
    '',
    'Known description',
    incident.description || 'Awaiting field update.',
    '',
    'Coords',
    (incident.coordinates || []).join(', ') || '—',
  ];
}

/**
 * Generate and download PDFs for one or all hierarchy levels.
 * @returns {{ files: string[] }}
 */
export function generateIncidentHierarchyPdfs(incident, ctx = {}, { levels } = {}) {
  if (!incident) throw new Error('Incident required');
  const selected = levels?.length
    ? LEVELS.filter((l) => levels.includes(l.id))
    : LEVELS;

  const files = [];
  selected.forEach((level) => {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const margin = 16;
    let y = 18;
    const maxW = 180;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('UddharMarga COP', margin, y);
    y += 7;
    doc.setFontSize(12);
    doc.text(level.title, margin, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80);
    y = wrap(doc, `Audience: ${level.audience}`, margin, y, maxW, 4.5);
    y = wrap(
      doc,
      `Generated: ${new Date().toLocaleString()} · Incident ${incident.id}`,
      margin,
      y + 1,
      maxW,
      4.5
    );
    doc.setTextColor(20);
    y += 4;
    doc.setDrawColor(180);
    doc.line(margin, y, 194, y);
    y += 8;

    doc.setFontSize(10);
    const paragraphs = bodyForLevel(level.id, incident, ctx);
    paragraphs.forEach((line) => {
      if (y > 280) {
        doc.addPage();
        y = 18;
      }
      if (!line) {
        y += 3;
        return;
      }
      const isHead =
        /^(NATIONAL|DISTRICT|HEOC|FIELD|Immediate|Clinical|Strategic|Road|Facility|Casualty|Suggested|Situation|What to|Dispatcher|Medevac|Prepared|1\.|2\.|3\.|4\.|5\.)/i.test(
          line
        ) || line === line.toUpperCase();
      if (isHead && line.length < 60 && !line.startsWith('-')) {
        doc.setFont('helvetica', 'bold');
      } else {
        doc.setFont('helvetica', 'normal');
      }
      y = wrap(doc, line, margin, y, maxW, 5);
      y += 1.5;
    });

    const name = `${incident.id}_${level.id}_sitrep.pdf`;
    doc.save(name);
    files.push(name);
  });

  return { files, levels: selected.map((l) => l.id) };
}

export { LEVELS as REPORT_LEVELS };
