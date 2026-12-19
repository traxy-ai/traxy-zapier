'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams } = require('../lib/api');
const { engagementChoices } = require('../lib/fields');
const samples = require('../lib/samples');

const inputFields = [
  { key: 'leadId', label: 'Lead ID', type: 'string', required: true, helpText: 'The traxy lead UUID.' },
  { key: 'engagementType', label: 'Filter by Engagement Type', type: 'string', choices: engagementChoices, helpText: 'Optional. Only return engagements of this type.' },
  { key: 'monitoredProfileId', label: 'Filter by Tracked Profile', type: 'string', helpText: 'Optional. Only return engagements on this tracked LinkedIn profile.' },
  { key: 'postId', label: 'Filter by Post', type: 'string', helpText: 'Optional. Only return engagements on this post.' },
  { key: 'dateFrom', label: 'Filter by Date From', type: 'datetime', helpText: 'Optional. Inclusive start of the date range.' },
  { key: 'dateTo', label: 'Filter by Date To', type: 'datetime', helpText: 'Optional. Inclusive end of the date range.' },
  { key: 'limit', label: 'Limit', type: 'integer', helpText: 'Maximum number of results to return (1 to 100). Defaults to 50.' },
];
const KEYS = ['engagementType', 'monitoredProfileId', 'postId', 'dateFrom', 'dateTo'];

// GET /customer/leads/{leadId}/engagements (scope leads:read)
const perform = async (z, bundle) => {
  const leadId = String(bundle.inputData.leadId || '').trim();
  const params = pickParams(bundle.inputData, KEYS);
  const limit = Number(bundle.inputData.limit);
  params.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const body = await get(z, PATHS.leadEngagements(leadId), params);
  return listData(body).map((item, index) => ({
    leadId,
    ...item,
    id: item && item.id ? item.id : `${leadId}_${index}`,
  }));
};

module.exports = {
  key: 'find_lead_engagements',
  noun: 'Engagement',
  display: {
    label: 'Find Lead Engagements',
    description: 'Lists engagement summaries (likes, comments, reposts) for one traxy lead.',
  },
  operation: {
    perform,
    inputFields: withDropdowns(inputFields),
    sample: { leadId: samples.lead.id, ...samples.leadEngagement },
    outputFields: [
      { key: 'id', label: 'Engagement ID', type: 'string', primary: true },
      { key: 'leadId', label: 'Lead ID', type: 'string' },
      { key: 'engagementType', label: 'Engagement Type', type: 'string' },
      { key: 'engagedAt', label: 'Engaged At', type: 'datetime' },
    ],
  },
};
