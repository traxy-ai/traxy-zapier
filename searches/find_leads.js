'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams, flattenLead } = require('../lib/api');
const { leadFilterFields, limitField } = require('../lib/fields');
const samples = require('../lib/samples');

const KEYS = leadFilterFields.filter((f) => f.type !== 'copy').map((f) => f.key);

// GET /customer/leads (scope leads:read)
const perform = async (z, bundle) => {
  const params = { ...pickParams(bundle.inputData, KEYS) };
  const limit = Number(bundle.inputData.limit);
  params.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const body = await get(z, PATHS.leads, params);
  return listData(body)
    .filter((lead) => lead && lead.id)
    .map(flattenLead);
};

module.exports = {
  key: 'find_leads',
  noun: 'Lead',
  display: {
    label: 'Find Leads',
    description:
      'Finds API-visible traxy leads matching a search query, tier, ICP match range, company, engagement, or date range.',
  },
  operation: {
    perform,
    inputFields: withDropdowns([...leadFilterFields, limitField()]),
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
