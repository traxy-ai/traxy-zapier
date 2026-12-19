'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, flattenLead } = require('../lib/api');
const findLeads = require('./find_leads');
const samples = require('../lib/samples');

const inputFields = [
  { key: 'postId', label: 'Post ID', type: 'string', required: true, helpText: 'The traxy post UUID.' },
  { key: 'limit', label: 'Limit', type: 'integer', helpText: 'Maximum number of results to return (1 to 100). Defaults to 50.' },
];

// GET /customer/analytics/posts/{postId}/qualified-leads (scope analytics:read)
const perform = async (z, bundle) => {
  const postId = String(bundle.inputData.postId || '').trim();
  const params = {};
  const limit = Number(bundle.inputData.limit);
  params.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const body = await get(z, PATHS.postQualifiedLeads(postId), params);
  return listData(body)
    .filter((lead) => lead && lead.id)
    .map(flattenLead);
};

module.exports = {
  key: 'find_post_qualified_leads',
  noun: 'Lead',
  display: {
    label: 'Find Qualified Leads for Post',
    description: 'Lists qualified traxy leads attributed to one LinkedIn post.',
  },
  operation: {
    perform,
    inputFields: withDropdowns(inputFields),
    sample: flattenLead(samples.lead),
    outputFields: findLeads.operation.outputFields,
  },
};
