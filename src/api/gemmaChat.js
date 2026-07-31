/**
 * Conversational Gemma replies — ChatGPT-style narrative grounded in COP data.
 * Used by the omnipresent chatbot and freeform prompts.
 */
import { calculateDistanceKm } from '../engine/hazardEngine';
import { queryAssets } from './registryService';

function matchIncidents(question, incidents = []) {
  const q = question.toLowerCase();
  return incidents.filter((inc) => {
    const blob = `${inc.id} ${inc.type} ${inc.locationName} ${inc.location} ${inc.description}`.toLowerCase();
    if (q.includes(inc.id.toLowerCase())) return true;
    if (q.includes('melamchi') && blob.includes('melamchi')) return true;
    if (q.includes('rasuwa') && blob.includes('rasuwa')) return true;
    if (q.includes('sindhu') && blob.includes('sindhu')) return true;
    if (q.includes('landslide') && blob.includes('landslide')) return true;
    if (q.includes('flood') && (blob.includes('flood') || blob.includes('flash'))) return true;
    return false;
  });
}

function availableFleet(vehicles = [], assets = []) {
  const v = vehicles.filter((x) => String(x.status).toLowerCase() === 'available');
  const a = assets.filter((x) => x.status === 'available');
  return { vehicles: v, assets: a };
}

function formatPlanSteps(steps) {
  return steps.map((s, i) => `${i + 1}. **${s.title}**\n   ${s.detail}`).join('\n\n');
}

/**
 * Build a ChatGPT-style reply from packet + live registry/fleet.
 */
export function buildConversationalReply({
  question,
  contextPacket,
  registry = {},
  vehicles = [],
  pagePath = '/',
} = {}) {
  const q = (question || '').trim();
  const qLower = q.toLowerCase();
  const packet = contextPacket || {};
  const incidents = packet.incidents || [];
  const assets = registry.assets || packet.assets || [];
  const agencies = registry.agencies || packet.agencies || [];
  const hospitals = packet.hospitals || [];
  const roads = packet.roads || packet.roadSegments || [];
  const options = packet.engineOptions || [];
  const focus = packet.focusIncident;
  const { vehicles: availVeh, assets: availAssets } = availableFleet(vehicles, assets);

  const matched = matchIncidents(q, incidents);
  const focusInc = matched[0] || focus || incidents.find((i) => i.status !== 'Closed') || null;
  const near = focusInc?.coordinates || null;

  const nearbyAssets = near
    ? queryAssets({
        assets,
        agencies,
        near,
        availableOnly: true,
        limit: 6,
      })
    : availAssets.slice(0, 6).map((a) => ({ ...a, distanceKm: null, etaMins: null }));

  const blocked = (roads || []).filter((r) => r.status === 'blocked' || r.status === 'restricted');
  const iso = packet.optimization?.isolation?.highPrioritySettlements || [];

  // --- Vehicle / fleet recommendation intents ---
  if (
    pagePath.includes('vehicle') ||
    qLower.includes('where can') ||
    qLower.includes('send this') ||
    qLower.includes('available vehicle') ||
    (qLower.includes('ambulance') && qLower.includes('send'))
  ) {
    const openInc = incidents.filter((i) => !['Closed', 'Resolved'].includes(i.status));
    const lines = [];
    lines.push(
      `You're on the fleet picture. Right now **${availVeh.length}** vehicle(s) and **${availAssets.length}** registry asset(s) show as available.`
    );
    if (!openInc.length) {
      lines.push('There are no open incidents to task against — open or select an emergency first.');
    } else {
      lines.push('Here is where I would send free capacity first (human confirm required):\n');
      openInc.slice(0, 4).forEach((inc, idx) => {
        const d =
          availVeh[0]?.coordinates && inc.coordinates
            ? calculateDistanceKm(availVeh[0].coordinates, inc.coordinates).toFixed(1)
            : '—';
        lines.push(
          `**${idx + 1}. ${inc.id} — ${inc.type}** at ${inc.locationName}\n` +
            `   Severity ${inc.severity}. Approx. distance from a free unit: ~${d} km.\n` +
            `   Suggested: stage nearest available ambulance / rescue toward this site; keep one unit in reserve.`
        );
      });
    }
    if (availVeh[0]) {
      lines.push(
        `\nExample: **${availVeh[0].id}** (${availVeh[0].type}) is Available — I recommend assigning it only after you pick the destination incident on the Incidents page (no auto-dispatch).`
      );
    }
    return finalize(lines.join('\n\n'), focusInc, nearbyAssets, options, 0.82);
  }

  // --- Response plan / landslide / disaster planning ---
  if (
    qLower.includes('response plan') ||
    qLower.includes('generate a plan') ||
    qLower.includes('what should we do') ||
    qLower.includes('landslide') ||
    qLower.includes('action plan') ||
    qLower.includes('how should we respond')
  ) {
    const place =
      matched[0]?.locationName ||
      (qLower.includes('melamchi') ? 'Melamchi area' : focusInc?.locationName) ||
      'the reported site';

    const steps = [
      {
        title: 'Confirm the picture',
        detail: `Treat **${place}** as the working epicenter${
          focusInc ? ` (linked to ${focusInc.id} — ${focusInc.type}, ${focusInc.severity})` : ''
        }. Verify casualties/missing via the Casualties form; do not invent headcounts.`,
      },
      {
        title: 'Life safety & access',
        detail:
          iso.length > 0
            ? `Isolation engine flags **${iso.length}** priority settlement(s) (e.g. ${iso
                .slice(0, 2)
                .map((s) => s.name)
                .join(', ')}). Prioritize contact and medevac corridors.`
            : 'Identify cut-off wards by radio; mark blocked approaches on the Live Map.',
      },
      {
        title: 'Road / heavy clear',
        detail:
          options.find((o) => o.type === 'heavy_equipment' || /excavator|clear/i.test(o.title || ''))
            ?.rationale ||
          nearbyAssets.find((a) => a.class === 'excavator' || a.class === 'bulldozer')
            ? `Stage heavy equipment: ${
                nearbyAssets.find((a) => a.class === 'excavator' || a.class === 'bulldozer')?.name ||
                options.find((o) => /excavator|clear|heavy/i.test(o.title || ''))?.title
              }. Clear the primary corridor before committing more ground ambulances.`
            : 'Request Class III clearance plant from registry / Army engineering if debris blocks the highway.',
      },
      {
        title: 'Medical transport',
        detail: (() => {
          const oxy = nearbyAssets.find((a) => (a.capabilities || []).includes('oxygen'));
          const hosp = hospitals[0];
          if (oxy) {
            return `Nearest oxygen-capable asset in registry view: **${oxy.id}** (${oxy.name})${
              oxy.etaMins != null ? `, ETA ~${oxy.etaMins} min` : ''
            }.${hosp ? ` Receiving facility candidate: ${hosp.name}.` : ''}`;
          }
          return 'Identify an oxygen ambulance or heli medevac; confirm bed/oxygen at the receiving hospital before launch.';
        })(),
      },
      {
        title: 'Traffic & security',
        detail:
          blocked.length > 0
            ? `Known constrained corridors: ${blocked
                .slice(0, 3)
                .map((r) => r.name || r.id)
                .join('; ')}. Use bypass options on the map; post police at choke points.`
            : 'Post police at approaches; keep one lane for emergency only.',
      },
      {
        title: 'Command & reporting',
        detail:
          'NEOC holds national surge picture; District CDO owns local tasking; HEOC owns hospital surge. Generate hierarchy PDFs from the Incidents page when you need a sitrep pack. **Humans confirm every dispatch.**',
      },
    ];

    const lines = [
      `Here's a practical **response plan** for a landslide / access emergency around **${place}** — grounded in what UddharMarga currently knows (mock or live data in this session):`,
      '',
      formatPlanSteps(steps),
      '',
      nearbyAssets.length
        ? `**Assets I can see nearby/available:**\n${nearbyAssets
            .slice(0, 5)
            .map(
              (a) =>
                `• ${a.id} — ${a.name || a.class} (${a.status || 'available'})${
                  a.etaMins != null ? ` · ~${a.etaMins} min` : ''
                }`
            )
            .join('\n')}`
        : '**Assets:** No ranked nearby matches yet — check Capability Search or Data Entry.',
      '',
      options.length
        ? `**Engine options to cite (do not invent beyond these):** ${options
            .slice(0, 4)
            .map((o) => o.title)
            .join(' · ')}`
        : '_Note: optimization options are thin right now; I still gave an operational plan from incidents, fleet, and registry._',
      '',
      'Tell me if you want this rewritten as a **NEOC brief**, **CDO tasking list**, or **HEOC medical surge** — or open **Generate report** on the incident card for a PDF.',
    ];

    return finalize(lines.join('\n'), focusInc, nearbyAssets, options, 0.88);
  }

  // --- Hospital / health ---
  if (qLower.includes('hospital') || qLower.includes('bed') || qLower.includes('oxygen')) {
    const lines = [
      `Health picture from the current packet: **${hospitals.length}** facilities listed.`,
      ...hospitals.slice(0, 5).map((h) => {
        const beds = h.availBeds ?? h.availableBeds ?? '—';
        return `• **${h.name}** — beds ${beds}, oxygen ${h.oxygen || '—'}, capacity ${h.capacity ?? '—'}%`;
      }),
      focusInc
        ? `For focus **${focusInc.id}**, prefer the closest facility with oxygen/beds and confirm before medevac.`
        : 'Select an incident to rank hospitals by travel distance.',
    ];
    return finalize(lines.join('\n\n'), focusInc, nearbyAssets, options, 0.8);
  }

  // --- Default conversational answer ---
  const lines = [
    `Understood: “${q}”`,
    '',
    focusInc
      ? `I'm treating **${focusInc.id}** (${focusInc.type} at ${focusInc.locationName}, ${focusInc.severity}) as the working focus.`
      : `No single incident matched your wording. Open incidents in scope: **${
          incidents.filter((i) => i.status !== 'Closed').length
        }**.`,
    '',
    `**What I can see right now**\n` +
      `• Available fleet units: ${availVeh.length}\n` +
      `• Available registry assets: ${availAssets.length}\n` +
      `• Engine options: ${options.length}\n` +
      `• Blocked/restricted roads: ${blocked.length}`,
    '',
    options.length
      ? `**Top engine-backed moves**\n${options
          .slice(0, 3)
          .map((o, i) => `${i + 1}. ${o.title} — ${o.rationale || ''}`)
          .join('\n')}`
      : 'Ask me for a **response plan**, or name a place (e.g. Melamchi landslide) and I will draft steps from the COP data.',
    '',
    'I will not invent assets that are not in the registry. Confirm any dispatch yourself.',
  ];

  return finalize(lines.join('\n'), focusInc, nearbyAssets, options, 0.78);
}

function finalize(chatText, focusInc, nearbyAssets, options, confidence) {
  const actions = (options || []).slice(0, 4).map((o, idx) => ({
    step: idx + 1,
    action: o.title,
    assetId: o.assetId || null,
    engineOptionId: o.id,
    rationale: o.rationale,
    citeMetrics: o.metrics || {},
  }));

  // If no engine options, still offer soft recommendations from nearby assets
  if (!actions.length && nearbyAssets?.length && focusInc) {
    nearbyAssets.slice(0, 3).forEach((a, idx) => {
      actions.push({
        step: idx + 1,
        action: `Consider staging ${a.id} (${a.name || a.class}) toward ${focusInc.id}`,
        assetId: a.id,
        engineOptionId: null,
        rationale: 'Available asset near focus — human must confirm',
        citeMetrics: { etaMins: a.etaMins, distanceKm: a.distanceKm },
      });
    });
  }

  return {
    chatText,
    summary: chatText.split('\n').find((l) => l.trim()) || 'Gemma reply',
    priorities: (options || []).slice(0, 3).map((o) => o.title),
    actions,
    confirmableActions: actions
      .filter((a) => a.assetId && focusInc)
      .map((a) => ({
        label: a.action,
        assetId: a.assetId,
        incidentId: focusInc.id,
        engineOptionId: a.engineOptionId,
      })),
    engineOptionIdsCited: actions.map((a) => a.engineOptionId).filter(Boolean),
    insufficientData: [],
    confidence,
    groundedInPacket: true,
    refused: false,
    engineOptionsAttached: options || [],
  };
}

/** Short page-aware tip shown when chat opens on a route */
export function pageAwareSuggestion(pagePath, { vehicles = [], incidents = [], assets = [] } = {}) {
  const open = incidents.filter((i) => !['Closed', 'Resolved'].includes(i.status));
  const avail = vehicles.filter((v) => String(v.status).toLowerCase() === 'available');

  if (pagePath.startsWith('/vehicles')) {
    return {
      title: 'Fleet tip',
      prompt: 'Where should available vehicles be sent right now?',
      blurb: `${avail.length} unit(s) available · ${open.length} open incident(s). Ask me to recommend assignments.`,
    };
  }
  if (pagePath.startsWith('/hospitals') || pagePath.includes('health')) {
    return {
      title: 'Health tip',
      prompt: 'Which hospital should take medevac from the focus incident?',
      blurb: 'I can rank beds, oxygen, and distance from the COP packet.',
    };
  }
  if (pagePath.startsWith('/incidents')) {
    return {
      title: 'Incident tip',
      prompt: 'Generate a response plan for the selected incident',
      blurb: 'Or use Generate report on a card for NEOC / CDO / HEOC PDFs.',
    };
  }
  if (pagePath.startsWith('/live-map')) {
    return {
      title: 'Map tip',
      prompt: 'Summarize bypass and blocked roads for the focus incident',
      blurb: 'I will cite corridor state and engine options from the map focus.',
    };
  }
  if (pagePath.startsWith('/casualties')) {
    return {
      title: 'Casualty tip',
      prompt: 'How should we prioritize missing-person search given current incidents?',
      blurb: 'Keep reports narrative-first; I will not invent counts.',
    };
  }
  if (pagePath === '/' || pagePath.startsWith('/neoc') || pagePath.startsWith('/district')) {
    return {
      title: 'COP tip',
      prompt: 'Give me a surge brief for open emergencies',
      blurb: `${open.length} open · ask for NEOC or district framing.`,
    };
  }
  return {
    title: 'Ask Gemma',
    prompt: 'There is a landslide at Melamchi — generate a response plan',
    blurb: 'Chat like ChatGPT — grounded in this COP session.',
  };
}
