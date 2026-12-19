'use strict';

// Input fields map 1:1 to documented query parameters of the Customer REST API.

const tierChoices = {
  UNQUALIFIED: 'Unqualified',
  NURTURE: 'Nurture',
  QUALIFIED: 'Qualified',
  PRIORITY: 'Priority',
};

const dispositionChoices = {
  ACTIVE: 'Active',
  CLIENT: 'Client',
  BAD_LEAD: 'Bad lead',
};

const engagementChoices = {
  LIKE: 'Like',
  COMMENT: 'Comment',
  REPOST: 'Repost',
  POST_AUTHOR: 'Post author',
};

const originChoices = {
  all: 'All origins',
  agent: 'Agent discovery',
  watchlist: 'Watchlist and manual workflows',
};

const profileTypeChoices = {
  TEAMMATE: 'Teammate',
  COMPETITOR: 'Competitor',
  INFLUENCER: 'Influencer',
  INVESTOR: 'Investor',
  CUSTOM: 'Custom',
  TARGET_ACCOUNT: 'Target account',
  CUSTOMER: 'Customer',
  PARTNER: 'Partner',
};

// Copy blocks shown at the top of Configure so users see that every field below is an optional filter.
const optionalFiltersCopy = (key, noun, plural) => ({
  key,
  type: 'copy',
  helpText: `**Optional filters:** Leave all fields blank to trigger on every new ${noun} in traxy, or fill in any filter below to narrow which ${plural} start this Zap.`,
});

const optionalSearchFiltersCopy = (key, plural) => ({
  key,
  type: 'copy',
  helpText: `**Optional filters:** Leave all fields blank to return the latest ${plural} in traxy, or fill in any filter below to narrow the results.`,
});

// Trigger filters are intentionally short: only the clean, high-value options.
const newLeadFilterFields = [
  optionalFiltersCopy('new_lead_filters_note', 'lead', 'leads'),
  {
    key: 'tier',
    label: 'Filter by Lead Tier',
    type: 'string',
    choices: tierChoices,
    helpText: 'Optional. Only trigger on new leads in this tier.',
  },
  {
    key: 'minIcpMatchPercent',
    label: 'Filter by Minimum ICP Match (%)',
    type: 'integer',
    helpText: 'Optional. Only trigger on new leads with an ICP match at or above this percent (0 to 100).',
  },
  {
    key: 'query',
    label: 'Filter by Keyword',
    type: 'string',
    helpText: 'Optional. Only trigger on new leads matching this name, headline, or company keyword.',
  },
];
const NEW_LEAD_FILTER_KEYS = newLeadFilterFields.filter((f) => f.type !== 'copy').map((f) => f.key);

const newLeadSignalFilterFields = [
  optionalFiltersCopy('new_lead_signal_filters_note', 'lead signal', 'signals'),
  {
    key: 'engagementType',
    label: 'Filter by Engagement Type',
    type: 'string',
    choices: engagementChoices,
    helpText: 'Optional. Only trigger on signals of this engagement type (like, comment, repost, or post author).',
  },
  {
    key: 'monitoredProfileId',
    label: 'Filter by Tracked Profile',
    type: 'string',
    helpText: 'Optional. Only trigger on signals from this tracked LinkedIn profile.',
  },
  {
    key: 'minIcpMatchPercent',
    label: 'Filter by Minimum ICP Match (%)',
    type: 'integer',
    helpText: 'Optional. Only trigger on signals from leads with an ICP match at or above this percent (0 to 100).',
  },
  {
    key: 'disposition',
    label: 'Filter by Lead Disposition',
    type: 'string',
    choices: dispositionChoices,
    helpText: 'Optional. Only trigger on signals from leads with this disposition. Leave blank for active leads.',
  },
];

const newMeetingFilterFields = [
  optionalFiltersCopy('new_meeting_filters_note', 'attributed meeting', 'meetings'),
  {
    key: 'range',
    label: 'Filter by Time Window',
    type: 'string',
    choices: { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', all: 'All time' },
    helpText: 'Optional. How far back to look for attributed meetings. Defaults to the last 30 days.',
  },
  {
    key: 'targetType',
    label: 'Filter by Meeting Target',
    type: 'string',
    choices: { PERSON: 'Person', COMPANY: 'Company' },
    helpText: 'Optional. Only trigger on meetings attributed to a person or to a company.',
  },
  {
    key: 'leadId',
    label: 'Filter by Lead',
    type: 'string',
    helpText: 'Optional. Only trigger on meetings attributed to this lead.',
  },
];

const limitField = (helpText) => ({
  key: 'limit',
  label: 'Limit',
  type: 'integer',
  required: false,
  helpText: helpText || 'Maximum number of results to return (1 to 100). Defaults to 50.',
});

const leadFilterFields = [
  optionalSearchFiltersCopy('find_leads_filters_note', 'leads'),
  {
    key: 'query',
    label: 'Filter by Keyword',
    type: 'string',
    helpText: 'Optional. Free-text search across lead name, headline, or company (up to 160 characters).',
  },
  {
    key: 'tier',
    label: 'Filter by Lead Tier',
    type: 'string',
    choices: tierChoices,
    helpText: 'Optional. Only return leads in this tier.',
  },
  {
    key: 'disposition',
    label: 'Filter by Lead Disposition',
    type: 'string',
    choices: dispositionChoices,
    helpText: 'Optional. Defaults to active leads when left blank.',
  },
  {
    key: 'minIcpMatchPercent',
    label: 'Filter by Minimum ICP Match (%)',
    type: 'integer',
    helpText: 'Optional. Only return leads with an ICP match at or above this percent (0 to 100).',
  },
  {
    key: 'maxIcpMatchPercent',
    label: 'Filter by Maximum ICP Match (%)',
    type: 'integer',
    helpText: 'Optional. Only return leads with an ICP match at or below this percent (0 to 100).',
  },
  {
    key: 'companyNames',
    label: 'Filter by Company Names (comma-separated)',
    type: 'string',
    helpText: 'Optional. Comma-separated company names, up to 25 values.',
  },
  {
    key: 'engagementType',
    label: 'Filter by Engagement Type',
    type: 'string',
    choices: engagementChoices,
    helpText: 'Optional. Only return leads with this engagement type.',
  },
  {
    key: 'monitoredProfileId',
    label: 'Filter by Tracked Profile',
    type: 'string',
    helpText: 'Optional. Only return leads linked to this tracked profile.',
  },
  {
    key: 'postId',
    label: 'Filter by Post',
    type: 'string',
    helpText: 'Optional. Only return leads linked to this post.',
  },
  {
    key: 'origin',
    label: 'Filter by Lead Origin',
    type: 'string',
    choices: originChoices,
    helpText: 'Optional. Defaults to all origins.',
  },
  {
    key: 'dateFrom',
    label: 'Filter by Date From',
    type: 'datetime',
    helpText: 'Optional. Inclusive start of the date range.',
  },
  {
    key: 'dateTo',
    label: 'Filter by Date To',
    type: 'datetime',
    helpText: 'Optional. Inclusive end of the date range.',
  },
];

const leadSignalSearchFields = [
  optionalSearchFiltersCopy('find_lead_signals_filters_note', 'lead signals'),
  {
    key: 'leadId',
    label: 'Filter by Lead',
    type: 'string',
    helpText: 'Optional. Only return signals for this lead.',
  },
  {
    key: 'engagementType',
    label: 'Filter by Engagement Type',
    type: 'string',
    choices: engagementChoices,
    helpText: 'Optional. Only return signals of this engagement type.',
  },
  {
    key: 'monitoredProfileId',
    label: 'Filter by Tracked Profile',
    type: 'string',
    helpText: 'Optional. Only return signals from this tracked LinkedIn profile.',
  },
  {
    key: 'minIcpMatchPercent',
    label: 'Filter by Minimum ICP Match (%)',
    type: 'integer',
    helpText: 'Optional. Only return signals from leads with an ICP match at or above this percent (0 to 100).',
  },
  {
    key: 'disposition',
    label: 'Filter by Lead Disposition',
    type: 'string',
    choices: dispositionChoices,
    helpText: 'Optional. Only return signals from leads with this disposition.',
  },
  {
    key: 'query',
    label: 'Filter by Keyword',
    type: 'string',
    helpText: 'Optional. Free-text search across signals and their leads.',
  },
];

const meetingSearchFields = [
  optionalSearchFiltersCopy('find_meetings_filters_note', 'attributed meetings'),
  {
    key: 'range',
    label: 'Filter by Time Window',
    type: 'string',
    choices: { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', all: 'All time' },
    helpText: 'Optional. How far back to look for attributed meetings. Defaults to the last 30 days.',
  },
  {
    key: 'targetType',
    label: 'Filter by Meeting Target',
    type: 'string',
    choices: { PERSON: 'Person', COMPANY: 'Company' },
    helpText: 'Optional. Only return meetings attributed to a person or to a company.',
  },
  {
    key: 'leadId',
    label: 'Filter by Lead',
    type: 'string',
    helpText: 'Optional. Only return meetings attributed to this lead.',
  },
];

const LEAD_FILTER_KEYS = leadFilterFields.filter((f) => f.type !== 'copy').map((f) => f.key);


module.exports = {
  tierChoices,
  dispositionChoices,
  engagementChoices,
  originChoices,
  profileTypeChoices,
  limitField,
  leadFilterFields,
  LEAD_FILTER_KEYS,
  optionalFiltersCopy,
  optionalSearchFiltersCopy,
  newLeadFilterFields,
  NEW_LEAD_FILTER_KEYS,
  newLeadSignalFilterFields,
  newMeetingFilterFields,
  leadSignalSearchFields,
  meetingSearchFields,
};
