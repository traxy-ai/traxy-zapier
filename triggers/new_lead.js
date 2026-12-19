'use strict';

const { callTool, unwrapList } = require('../lib/mcp');
const { newLeadFilterFields } = require('../lib/fields');
const { flattenLead, pickArgs } = require('./shape');
const samples = require('../lib/samples');
const leadOutputFields = require('../lib/output_fields').lead;

// traxy_list_leads (scope leads:read)
const perform = async (z, bundle) => {
  const args = { limit: 100, ...pickArgs(bundle.inputData, { tier: 'string', minIcpMatchPercent: 'number', query: 'string' }) };
  const payload = await callTool(z, bundle, 'traxy_list_leads', args);
  return unwrapList(payload)
    .filter((lead) => lead && lead.id)
    .map(flattenLead);
};

module.exports = {
  key: 'new_lead',
  noun: 'Lead',
  display: {
    label: 'New Lead',
    description:
      'Triggers when a new lead appears in your traxy workspace. Optional filters can narrow it by lead tier, minimum ICP match, or keyword.',
  },
  operation: {
    type: 'polling',
    perform,
    inputFields: newLeadFilterFields,
    sample: flattenLead(samples.lead),
    outputFields: leadOutputFields,
  },
};
