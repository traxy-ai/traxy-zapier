'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, BASE_URL, flattenLead } = require('../lib/api');
const samples = require('../lib/samples');

// GET /customer/leads/{leadId} (scope leads:read). A 404 means no visible lead, which
// Zapier searches report as an empty result rather than an error.
const perform = async (z, bundle) => {
  const leadId = String(bundle.inputData.leadId || '').trim();
  const response = await z.request({
    url: `${BASE_URL}${PATHS.lead(leadId)}`,
    method: 'GET',
    skipThrowForStatus: true,
    throwForThrottlingEarly: false,
  });
  if (response.status === 404) return [];
  if (response.status === 401) {
    throw new z.errors.Error(
      'Invalid API key. Check that the traxy API key is correct and has not been revoked.',
      'AuthenticationError',
      401,
    );
  }
  if (response.status >= 400) {
    const err = (response.data && response.data.error) || {};
    throw new z.errors.Error(err.message || `traxy API request failed with status ${response.status}.`, err.code || 'api_error', response.status);
  }
  const lead = response.data && response.data.data ? response.data.data : response.data;
  return lead && lead.id ? [flattenLead(lead)] : [];
};

module.exports = {
  key: 'find_lead',
  noun: 'Lead',
  display: { label: 'Find Lead', description: 'Finds one API-visible traxy lead by its lead ID.' },
  operation: {
    perform,
    inputFields: withDropdowns([{ key: 'leadId', label: 'Lead ID', type: 'string', required: true, helpText: 'The traxy lead UUID.' }]),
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
