'use strict';

const { callTool, unwrapList } = require('../lib/mcp');
const { optionalSearchFiltersCopy, profileTypeChoices } = require('../lib/fields');
const { pickArgs } = require('../triggers/shape');
const samples = require('../lib/samples');
const profileOutputFields = require('../lib/output_fields').profile;

// traxy_list_watchlist_profiles (scope watchlist:read)
const perform = async (z, bundle) => {
  const args = pickArgs(bundle.inputData, { query: 'string', entityType: 'string', profileType: 'string', state: 'string' });
  const limit = Number(bundle.inputData.limit);
  args.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const payload = await callTool(z, bundle, 'traxy_list_watchlist_profiles', args);
  return unwrapList(payload).map((item, index) => ({
    ...item,
    id: item && (item.id || item.monitoredProfileId) ? item.id || item.monitoredProfileId : 'profile_' + index,
  }));
};

module.exports = {
  key: 'find_tracked_profiles',
  noun: 'Tracked Profile',
  display: { label: 'Find Tracked Profiles', description: 'Finds LinkedIn people and companies tracked in your traxy workspace.' },
  operation: {
    perform,
    inputFields: [
      optionalSearchFiltersCopy('find_tracked_profiles_filters_note', 'tracked profiles'),
      { key: 'query', label: 'Filter by Keyword', type: 'string', helpText: 'Optional. Matches a tracked profile name, headline, or LinkedIn username.' },
      { key: 'entityType', label: 'Filter by Entity Type', type: 'string', choices: { PERSON: 'Person', COMPANY: 'Company' }, helpText: 'Optional. Tracked people or tracked companies. Both when left blank.' },
      { key: 'profileType', label: 'Filter by Profile Type', type: 'string', choices: profileTypeChoices, helpText: 'Optional. Only return tracked profiles of this type.' },
      { key: 'state', label: 'Filter by State', type: 'string', choices: { ACTIVE: 'Active', PAUSED: 'Paused' }, helpText: 'Optional. Only return active or paused tracked profiles.' },
      { key: 'limit', label: 'Limit', type: 'integer', helpText: 'Maximum number of profiles to return (1 to 100). Defaults to 50.' },
    ],
    sample: samples.watchlistProfile,
    outputFields: profileOutputFields,
  },
};
