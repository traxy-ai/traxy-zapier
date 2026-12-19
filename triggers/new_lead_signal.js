'use strict';

const { withDropdowns } = require('../lib/dropdowns');
const { callTool, unwrapList } = require('../lib/mcp');
const { newLeadSignalFilterFields } = require('../lib/fields');
const { shapeSignal, pickArgs } = require('./shape');
const samples = require('../lib/samples');
const signalOutputFields = require('../lib/output_fields').signal;

// traxy_list_lead_signals (scope leads:read)
const perform = async (z, bundle) => {
  const args = {
    limit: 100,
    ...pickArgs(bundle.inputData, {
      engagementType: 'string',
      monitoredProfileId: 'string',
      minIcpMatchPercent: 'number',
      disposition: 'string',
    }),
  };
  const payload = await callTool(z, bundle, 'traxy_list_lead_signals', args);
  return unwrapList(payload)
    .filter((record) => record && record.id)
    .map(shapeSignal);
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
    inputFields: withDropdowns(newLeadSignalFilterFields),
    sample: shapeSignal(samples.leadSignalRecord),
    outputFields: signalOutputFields,
  },
};
