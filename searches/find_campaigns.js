'use strict';

const { callTool, unwrapList } = require('../lib/mcp');
const samples = require('../lib/samples');

// traxy_get_campaign_context (scope workspace:read). campaigns[] holds the
// launched campaigns with campaignId, title, and running.
const perform = async (z, bundle) => {
  const payload = await callTool(z, bundle, 'traxy_get_campaign_context', {});
  let campaigns = unwrapList(payload, ['campaigns']).map((c) => {
    const id = c.campaignId || c.id;
    return { ...c, id, campaignId: id, name: c.title || c.name || id, status: c.running === true ? 'ON' : c.running === false ? 'OFF' : null };
  });
  const query = String(bundle.inputData.query || '').trim().toLowerCase();
  if (query) campaigns = campaigns.filter((c) => String(c.name).toLowerCase().includes(query));
  const status = bundle.inputData.status;
  if (status) campaigns = campaigns.filter((c) => c.status === status);
  return campaigns.filter((c) => c.id);
};

module.exports = {
  key: 'find_campaigns',
  noun: 'Campaign',
  display: { label: 'Find Campaigns', description: 'Finds launched traxy campaigns and whether each one is on or off.' },
  operation: {
    perform,
    inputFields: [
      {
        key: 'query',
        label: 'Filter by Campaign Name',
        type: 'string',
        helpText: 'Optional. Only return campaigns whose name contains this text. Leave blank to return every launched campaign.',
      },
      {
        key: 'status',
        label: 'Filter by Status',
        type: 'string',
        choices: { ON: 'On', OFF: 'Off' },
        helpText: 'Optional. Only return campaigns that are on or off.',
      },
    ],
    sample: samples.campaign,
    outputFields: [
      { key: 'id', label: 'Campaign ID', type: 'string', primary: true },
      { key: 'name', label: 'Campaign Name', type: 'string' },
      { key: 'status', label: 'Status', type: 'string' },
      { key: 'running', label: 'Running', type: 'boolean' },
    ],
  },
};
