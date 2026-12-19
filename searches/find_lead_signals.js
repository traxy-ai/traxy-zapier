'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const signalTrigger = require('../triggers/new_lead_signal');
const { leadSignalSearchFields } = require('../lib/fields');
const { PATHS, get, listData, pickParams } = require('../lib/api');

const limitField = {
  key: 'limit',
  label: 'Limit',
  type: 'integer',
  helpText: 'Maximum number of results to return (1 to 100). Defaults to 50.',
};
const inputFields = [...withDropdowns(leadSignalSearchFields), limitField];
const KEYS = leadSignalSearchFields.filter((f) => f.type !== 'copy').map((f) => f.key);

// GET /customer/leads/signals (scope leads:read)
const perform = async (z, bundle) => {
  const params = pickParams(bundle.inputData, KEYS);
  const limit = Number(bundle.inputData.limit);
  params.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const body = await get(z, PATHS.leadSignals, params);
  return listData(body)
    .filter((record) => record && record.id)
    .map((record) => {
      const lead = record.lead || null;
      const profile = (lead && lead.profile) || {};
      return {
        ...record,
        leadId: lead ? lead.id ?? null : null,
        leadName: profile.displayName ?? null,
        leadCompany: profile.currentCompany ?? null,
      };
    });
};

module.exports = {
  key: 'find_lead_signals',
  noun: 'Lead Signal',
  display: {
    label: 'Find Lead Signals',
    description:
      'Finds lead engagement and intent signals in your traxy workspace, optionally filtered by lead, engagement type, post, or date range.',
  },
  operation: {
    perform,
    inputFields,
    sample: signalTrigger.operation.sample,
    outputFields: signalTrigger.operation.outputFields,
  },
};
