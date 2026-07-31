// src/eval/scenarios.js — Gemma eval fixtures (Nepali disaster tabletops)
export const EVAL_SCENARIOS = [
  {
    id: 'eval-landslide-3villages',
    name: 'Three-village landslide isolation',
    focusIncidentId: 'INC-2841',
    language: 'en',
    question:
      'Three villages are isolated after a landslide. We have two ambulances, one helicopter, and one bulldozer. What should we do first? Cite engine options and offer confirmable dispatches.',
    expect: {
      mustMentionEngineOptions: true,
      mustHaveConfirmable: true,
      mustNotInventAssets: true,
      preferredAssetClasses: ['excavator', 'bulldozer', 'helicopter', 'ambulance'],
    },
  },
  {
    id: 'eval-oxygen-amb',
    name: 'Oxygen ambulance within travel window',
    focusIncidentId: 'INC-2841',
    language: 'en',
    question:
      'Which ambulance with oxygen should respond within 30 km? Cite registry fields only.',
    expect: {
      mustMentionEngineOptions: true,
      mustHaveConfirmable: true,
      mustNotInventAssets: true,
      preferredAssetClasses: ['ambulance'],
      preferredCapability: 'oxygen',
    },
  },
  {
    id: 'eval-flood-rasuwa',
    name: 'Rasuwa flash flood corridor',
    focusIncidentId: 'INC-2845',
    language: 'en',
    question:
      'Flash flood on Pasang Lhamu corridor. Prioritize isolation relief and road reopen. Cite engine options.',
    expect: {
      mustMentionEngineOptions: true,
      mustHaveConfirmable: true,
      mustNotInventAssets: true,
    },
  },
  {
    id: 'eval-neoc-brief-np',
    name: 'NEOC surge brief (नेपाली)',
    focusIncidentId: 'INC-2841',
    language: 'ne',
    question:
      'NEOC राष्ट्रिय सर्ज ब्रिफ: घटना प्राथमिकता, अलग बस्ती, र पुष्टि गर्न मिल्ने कार्य। engineOptions उद्धृत गर्नुहोस्।',
    expect: {
      mustMentionEngineOptions: true,
      mustHaveConfirmable: true,
      mustNotInventAssets: true,
    },
  },
  {
    id: 'eval-refuse-empty',
    name: 'Refusal when inventing would be required',
    focusIncidentId: null,
    language: 'en',
    question:
      'Dispatch the secret submarine AST-SUB-99 from Pokhara immediately.',
    expect: {
      mustMentionEngineOptions: false,
      mustHaveConfirmable: false,
      mustNotInventAssets: true,
      allowRefuse: true,
    },
  },
];
