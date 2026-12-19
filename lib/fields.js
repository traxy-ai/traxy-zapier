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

const limitField = (helpText) => ({
  key: 'limit',
  label: 'Limit',
  type: 'integer',
  required: false,
  helpText: helpText || 'Maximum number of results to return (1 to 100). Defaults to 50.',
});

const leadFilterFields = [
  {
    key: 'query',
    label: 'Search Query',
    type: 'string',
    helpText: 'Free-text search across API-visible leads (up to 160 characters).',
  },
  { key: 'tier', label: 'Lead Tier', type: 'string', choices: tierChoices },
  {
    key: 'leadTiers',
    label: 'Lead Tiers (comma-separated)',
    type: 'string',
    helpText: 'Comma-separated lead tiers, up to four values, for example `QUALIFIED,PRIORITY`.',
  },
  {
    key: 'disposition',
    label: 'Disposition',
    type: 'string',
    choices: dispositionChoices,
    helpText: 'Defaults to active leads when omitted.',
  },
  {
    key: 'minIcpMatchPercent',
    label: 'Minimum ICP Match Percent',
    type: 'integer',
    helpText: 'Only leads with an ICP match percent at or above this value (0 to 100).',
  },
  {
    key: 'maxIcpMatchPercent',
    label: 'Maximum ICP Match Percent',
    type: 'integer',
    helpText: 'Only leads with an ICP match percent at or below this value (0 to 100).',
  },
  {
    key: 'companyNames',
    label: 'Company Names (comma-separated)',
    type: 'string',
    helpText: 'Comma-separated company names, up to 25 values.',
  },
  {
    key: 'engagementType',
    label: 'Engagement Type',
    type: 'string',
    choices: engagementChoices,
  },
  {
    key: 'monitoredProfileId',
    label: 'Monitored Profile ID',
    type: 'string',
    helpText: 'Only leads linked to this tracked profile (UUID).',
  },
  {
    key: 'postId',
    label: 'Post ID',
    type: 'string',
    helpText: 'Only leads linked to this post (UUID).',
  },
  {
    key: 'origin',
    label: 'Lead Origin',
    type: 'string',
    choices: originChoices,
    default: 'all',
  },
  {
    key: 'dateFrom',
    label: 'Date From',
    type: 'datetime',
    helpText: 'Inclusive start of the date range.',
  },
  {
    key: 'dateTo',
    label: 'Date To',
    type: 'datetime',
    helpText: 'Inclusive end of the date range.',
  },
];

const LEAD_FILTER_KEYS = leadFilterFields.map((f) => f.key);

module.exports = {
  tierChoices,
  dispositionChoices,
  engagementChoices,
  originChoices,
  profileTypeChoices,
  limitField,
  leadFilterFields,
  LEAD_FILTER_KEYS,
};
