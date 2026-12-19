'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams, flattenLead } = require('../lib/api');
const { engagementChoices, originChoices, dispositionChoices, profileTypeChoices } = require('../lib/fields');
const samples = require('../lib/samples');

const inputFields = [
  { key: 'leadId', label: 'Lead ID', type: 'string', helpText: 'Only signals for this lead (UUID).' },
  { key: 'engagementType', label: 'Engagement Type', type: 'string', choices: engagementChoices },
  {
    key: 'engagementTypes',
    label: 'Engagement Types (comma-separated)',
    type: 'string',
    helpText: 'Comma-separated engagement types, up to 4 values.',
  },
  { key: 'disposition', label: 'Lead Disposition', type: 'string', choices: dispositionChoices },
  { key: 'profileType', label: 'Watched Profile Type', type: 'string', choices: profileTypeChoices },
  { key: 'monitoredProfileId', label: 'Monitored Profile ID', type: 'string' },
  { key: 'postId', label: 'Post ID', type: 'string' },
  { key: 'query', label: 'Search Query', type: 'string' },
  { key: 'companyNames', label: 'Company Names (comma-separated)', type: 'string' },
  { key: 'minIcpMatchPercent', label: 'Minimum ICP Match Percent', type: 'integer' },
  { key: 'maxIcpMatchPercent', label: 'Maximum ICP Match Percent', type: 'integer' },
  { key: 'origin', label: 'Lead Origin', type: 'string', choices: originChoices, default: 'all' },
  { key: 'dateFrom', label: 'Date From', type: 'datetime', helpText: 'Inclusive start of the date range.' },
  { key: 'dateTo', label: 'Date To', type: 'datetime', helpText: 'Inclusive end of the date range.' },
];
const KEYS = inputFields.map((f) => f.key);

const shape = (record) => {
  const lead = flattenLead(record.lead);
  return {
    ...record,
    lead,
    leadId: lead ? lead.id ?? null : null,
    leadName: lead ? lead.name ?? null : null,
    leadCompany: lead ? lead.company ?? null : null,
  };
};

// GET /customer/leads/signals (scope leads:read)
const perform = async (z, bundle) => {
  const params = { limit: 100, ...pickParams(bundle.inputData, KEYS) };
  const body = await get(z, PATHS.leadSignals, params);
  return listData(body)
    .filter((record) => record && record.id)
    .map(shape);
};

module.exports = {
  key: 'new_lead_signal',
  noun: 'Lead Signal',
  display: {
    label: 'New Lead Signal',
    description:
      'Triggers when a lead engagement or intent signal (like, comment, repost, or post author activity) is recorded in your traxy workspace.',
  },
  operation: {
    type: 'polling',
    perform,
    inputFields: withDropdowns(inputFields),
    sample: shape(samples.leadSignalRecord),
    outputFields: [
      { key: 'id', label: 'Signal Record ID', type: 'string', primary: true },
      { key: 'engagementType', label: 'Engagement Type', type: 'string' },
      { key: 'reactionType', label: 'Reaction Type', type: 'string' },
      { key: 'commentText', label: 'Comment Text', type: 'string' },
      { key: 'engagedAt', label: 'Engaged At', type: 'datetime' },
      { key: 'capturedAt', label: 'Captured At', type: 'datetime' },
      { key: 'leadId', label: 'Lead ID', type: 'string' },
      { key: 'leadName', label: 'Lead Name', type: 'string' },
      { key: 'leadCompany', label: 'Lead Company', type: 'string' },
      { key: 'signal__summary', label: 'Signal Summary', type: 'string' },
      { key: 'signal__topic', label: 'Signal Topic', type: 'string' },
      { key: 'lead__workEmail', label: 'Lead Work Email', type: 'string' },
    ],
  },

};
