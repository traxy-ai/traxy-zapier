'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams } = require('../lib/api');
const { profileTypeChoices, optionalSearchFiltersCopy } = require('../lib/fields');
const samples = require('../lib/samples');

const inputFields = [
  optionalSearchFiltersCopy('find_watchlist_profiles_filters_note', 'tracked profiles'),
  { key: 'query', label: 'Filter by Keyword', type: 'string', helpText: 'Optional. Free-text search across tracked profile names.' },
  { key: 'entityType', label: 'Filter by Entity Type', type: 'string', choices: { PERSON: 'Person', COMPANY: 'Company' }, helpText: 'Optional. Tracked people or tracked companies. Both when left blank.' },
  { key: 'profileType', label: 'Filter by Profile Type', type: 'string', choices: profileTypeChoices, helpText: 'Optional. Only return tracked profiles of this type.' },
  { key: 'state', label: 'Filter by State', type: 'string', choices: { ACTIVE: 'Active', PAUSED: 'Paused' }, helpText: 'Optional. Only return active or paused tracked profiles.' },
  {
    key: 'sort',
    label: 'Sort By',
    type: 'string',
    choices: {
      createdAt: 'Created at',
      followers: 'Followers',
      lastEngagementSyncAt: 'Last engagement sync',
      displayName: 'Display name',
      qualifiedLeads: 'Qualified leads',
    },
    default: 'createdAt',
  },
  { key: 'sortDirection', label: 'Sort Direction', type: 'string', choices: { asc: 'Ascending', desc: 'Descending' }, default: 'desc' },
  { key: 'limit', label: 'Limit', type: 'integer', helpText: 'Maximum number of results to return (1 to 100). Defaults to 50.' },
];
const KEYS = ['query', 'entityType', 'profileType', 'state', 'sort', 'sortDirection'];

// GET /customer/watchlist/profiles (scope watchlist:read)
const perform = async (z, bundle) => {
  const params = pickParams(bundle.inputData, KEYS);
  const limit = Number(bundle.inputData.limit);
  params.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const body = await get(z, PATHS.watchlistProfiles, params);
  return listData(body).map((item, index) => ({
    ...item,
    id: item && (item.id || item.monitoredProfileId) ? item.id || item.monitoredProfileId : `profile_${index}`,
  }));
};

module.exports = {
  key: 'find_watchlist_profiles',
  noun: 'Tracked Profile',
  display: {
    label: 'Find Tracked Profiles',
    description: 'Finds LinkedIn people and companies tracked in your traxy watchlist.',
  },
  operation: {
    perform,
    inputFields,
    sample: samples.watchlistProfile,
    outputFields: [
      { key: 'id', label: 'Profile ID', type: 'string', primary: true },
      { key: 'displayName', label: 'Display Name', type: 'string' },
      { key: 'entityType', label: 'Entity Type', type: 'string' },
      { key: 'profileType', label: 'Profile Type', type: 'string' },
    ],
  },
};
