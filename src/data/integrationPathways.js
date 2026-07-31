// src/data/integrationPathways.js — NEOC / HEOC process alignment (not IT replace)
export const INTEGRATION_PATHWAYS = [
  {
    id: 'path-neoc-sitrep',
    org: 'NEOC / MoHA',
    process: 'National SITREP cycle',
    cadence: 'Every 6 hours during Level-III+',
    margadarshanRole:
      'Export context packet + engine options as annex to SITREP; humans retain command authority',
    status: 'aligned_demo',
    touchpoints: ['Dashboard Gemma brief', '/timeline', '/audit'],
  },
  {
    id: 'path-heoc-surge',
    org: 'HEOC / MoHP',
    process: 'Hospital surge & medevac prioritization',
    cadence: 'Continuous during mass-casualty',
    margadarshanRole:
      'HEOC board + oxygen/ICU capability search; confirmable ambulance/heli actions only',
    status: 'aligned_demo',
    touchpoints: ['/health-board', '/capability-search', '/logistics'],
  },
  {
    id: 'path-district-cdo',
    org: 'District Administration (CDO)',
    process: 'District EOC tasking & road corridor status',
    cadence: 'Per incident / shift handover',
    margadarshanRole:
      'Scoped provincial queue; field reports update road segments; CDO confirms dispatch',
    status: 'aligned_demo',
    touchpoints: ['/provincial', '/volunteer-report', '/district'],
  },
  {
    id: 'path-ndrrma-aar',
    org: 'NDRRMA',
    process: 'After-action & preparedness learning',
    cadence: 'Post-event / quarterly drill',
    margadarshanRole:
      'After-action analytics: groundedness, conversion, agency coverage → preparedness gaps',
    status: 'aligned_demo',
    touchpoints: ['/after-action', '/eval', '/audit'],
  },
  {
    id: 'path-partner-unicef',
    org: 'UNICEF Nepal (external partner)',
    process: 'Scheduled multi-agency tabletop drill',
    cadence: 'Quarterly (demo)',
    margadarshanRole:
      'Partner identity runs registry query → Gemma plan → human confirm; logged in audit',
    status: 'drill_ready',
    touchpoints: ['/partner-drill', '/agency-portal', '/capability-search'],
  },
];

export const PARTNER_ORGS = [
  {
    id: 'partner-unicef',
    name: 'UNICEF Nepal — Emergency',
    agencyId: 'agy-unicef',
    type: 'NGO',
    drillRole: 'External logistics & child protection surge observer',
  },
  {
    id: 'partner-redcross',
    name: 'Nepal Red Cross Society',
    agencyId: 'agy-redcross',
    type: 'RED_CROSS',
    drillRole: 'Ambulance & shelter partner',
  },
];

export const DRILL_CHECKLIST = [
  {
    id: 'd1',
    title: 'Partner identity online',
    detail: 'Switch to Red Cross or UNICEF demo user',
  },
  {
    id: 'd2',
    title: 'Registry capability query',
    detail: 'Run “oxygen ambulances within 30 km” from Capability Search',
  },
  {
    id: 'd3',
    title: 'Gemma plan',
    detail: 'Ask Gemma for a confirmable plan citing engine options',
  },
  {
    id: 'd4',
    title: 'Human confirm',
    detail: 'Confirm at least one dispatch action',
  },
  {
    id: 'd5',
    title: 'After-action capture',
    detail: 'Open After-Action board — conversion & groundedness updated',
  },
];
