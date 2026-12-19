'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams, flattenLead } = require('../lib/api');
const { newLeadFilterFields, NEW_LEAD_FILTER_KEYS } = require('../lib/fields');
const samples = require('../lib/samples');

// GET /customer/leads (scope leads:read)
const perform = async (z, bundle) => {
  const params = { limit: 100, ...pickParams(bundle.inputData, NEW_LEAD_FILTER_KEYS) };
  const body = await get(z, PATHS.leads, params);
  return listData(body)
    .filter((lead) => lead && lead.id)
    .map(flattenLead);
};

module.exports = {
  key: 'new_lead',
  noun: 'Lead',
  display: {
    label: 'New Lead',
    description:
      'Triggers when a new API-visible lead appears in your traxy workspace. Optional filters can narrow it by lead tier, minimum ICP match, or keyword.',
  },
  operation: {
    type: 'polling',
    perform,
    inputFields: withDropdowns(newLeadFilterFields),
    sample: flattenLead(samples.lead),
    outputFields: [
  { key: 'id', label: 'Lead ID', type: 'string', primary: true },
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'headline', label: 'Headline', type: 'string' },
  { key: 'company', label: 'Current Company', type: 'string' },
  { key: 'location', label: 'Location', type: 'string' },
  { key: 'profileUrl', label: 'LinkedIn Profile URL', type: 'string' },
  { key: 'leadTier', label: 'Lead Tier', type: 'string' },
  { key: 'icpMatchPercent', label: 'ICP Match Percent', type: 'integer' },
  { key: 'intentScore', label: 'Intent Score', type: 'number' },
  { key: 'workEmail', label: 'Work Email', type: 'string' },
  { key: 'personalEmail', label: 'Personal Email', type: 'string' },
  { key: 'contactPhone', label: 'Contact Phone', type: 'string' },
  { key: 'signalSummary', label: 'Signal Summary', type: 'string' },
  { key: 'signalWhyRelevant', label: 'Signal Why Relevant', type: 'string' },
  { key: 'signalTopic', label: 'Signal Topic', type: 'string' },
  { key: 'signalOccurredAt', label: 'Signal Occurred At', type: 'datetime' },
  { key: 'profile__displayName', label: 'Profile Display Name', type: 'string' },
  { key: 'profile__currentCompany', label: 'Profile Current Company', type: 'string' },
  { key: 'contact__workEmail', label: 'Contact Work Email', type: 'string' },
  { key: 'signal__summary', label: 'Signal Summary (nested)', type: 'string' },
  { key: 'signal__type', label: 'Signal Type', type: 'string' },
  { key: 'signal__strength', label: 'Signal Strength', type: 'string' },
  { key: 'signal__sentiment', label: 'Signal Sentiment', type: 'string' },
],
  },
};
