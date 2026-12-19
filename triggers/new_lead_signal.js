'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams, flattenLead } = require('../lib/api');
const { newLeadSignalFilterFields } = require('../lib/fields');
const samples = require('../lib/samples');

const inputFields = newLeadSignalFilterFields;
const KEYS = inputFields.filter((f) => f.type !== 'copy').map((f) => f.key);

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
      'Triggers when a lead engagement or intent signal (like, comment, repost, or post author activity) is recorded in your traxy workspace. Optional filters can narrow it by engagement type, tracked profile, minimum ICP match, or lead disposition.',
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
