'use strict';

const { withDropdowns } = require('../lib/dropdowns');
const { callTool, unwrapObject } = require('../lib/mcp');
const { flattenLead } = require('../triggers/shape');
const samples = require('../lib/samples');
const leadOutputFields = require('../lib/output_fields').lead;

const isNotFound = (error) => /not.?found|no visible lead|404/i.test(String((error && (error.code || '')) + ' ' + (error && error.message)));

// traxy_get_lead (scope leads:read). A missing lead is an empty search result.
const perform = async (z, bundle) => {
  const leadId = String(bundle.inputData.leadId || '').trim();
  try {
    const payload = await callTool(z, bundle, 'traxy_get_lead', { leadId });
    const lead = unwrapObject(payload);
    return lead && lead.id ? [flattenLead(lead)] : [];
  } catch (error) {
    if (isNotFound(error)) return [];
    throw error;
  }
};

module.exports = {
  key: 'find_lead',
  noun: 'Lead',
  display: { label: 'Find Lead', description: 'Finds one traxy lead by its lead ID.' },
  operation: {
    perform,
    inputFields: withDropdowns([{ key: 'leadId', label: 'Lead', type: 'string', required: true, helpText: 'Pick a lead, or map a lead ID from an earlier step.' }]),
    sample: flattenLead(samples.lead),
    outputFields: leadOutputFields,
  },
};
