'use strict';

const { callTool, unwrapList } = require('../lib/mcp');
const { optionalSearchFiltersCopy, tierChoices, dispositionChoices } = require('../lib/fields');
const { flattenLead, pickArgs } = require('../triggers/shape');
const samples = require('../lib/samples');
const leadOutputFields = require('../lib/output_fields').lead;

// traxy_list_leads (scope leads:read)
const perform = async (z, bundle) => {
  const args = {
    ...pickArgs(bundle.inputData, { query: 'string', tier: 'string', disposition: 'string', minIcpMatchPercent: 'number' }),
  };
  const limit = Number(bundle.inputData.limit);
  args.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const payload = await callTool(z, bundle, 'traxy_list_leads', args);
  return unwrapList(payload)
    .filter((lead) => lead && lead.id)
    .map(flattenLead);
};

module.exports = {
  key: 'find_leads',
  noun: 'Lead',
  display: { label: 'Find Leads', description: 'Finds traxy leads, optionally filtered by keyword, lead tier, disposition, or minimum ICP match.' },
  operation: {
    perform,
    inputFields: [
      optionalSearchFiltersCopy('find_leads_filters_note', 'leads'),
      { key: 'query', label: 'Filter by Keyword', type: 'string', helpText: 'Optional. Matches a lead name, company, or LinkedIn profile URL.' },
      { key: 'tier', label: 'Filter by Lead Tier', type: 'string', choices: tierChoices, helpText: 'Optional. Only return leads in this tier.' },
      { key: 'disposition', label: 'Filter by Lead Disposition', type: 'string', choices: dispositionChoices, helpText: 'Optional. Defaults to active leads when left blank.' },
      { key: 'minIcpMatchPercent', label: 'Filter by Minimum ICP Match (%)', type: 'integer', helpText: 'Optional. Only return leads with an ICP match at or above this percent (0 to 100).' },
      { key: 'limit', label: 'Limit', type: 'integer', helpText: 'Maximum number of leads to return (1 to 100). Defaults to 50.' },
    ],
    sample: flattenLead(samples.lead),
    outputFields: leadOutputFields,
  },
};
