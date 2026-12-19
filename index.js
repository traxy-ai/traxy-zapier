'use strict';

const authentication = require('./authentication');
const { befores = [], afters = [] } = require('./middleware');

const newLead = require('./triggers/new_lead');
const newLeadSignal = require('./triggers/new_lead_signal');
const newMeeting = require('./triggers/new_meeting');
const dropdowns = require('./triggers/dropdowns');

const findLead = require('./searches/find_lead');
const findLeads = require('./searches/find_leads');
const findLeadSignals = require('./searches/find_lead_signals');
const findLeadEngagements = require('./searches/find_lead_engagements');
const findMeetings = require('./searches/find_meetings');
const findPostQualifiedLeads = require('./searches/find_post_qualified_leads');
const findWatchlistProfiles = require('./searches/find_watchlist_profiles');
const findAccounts = require('./searches/find_accounts');

// The public traxy Customer REST API is read-only, so this integration has no creates.
module.exports = {
  version: require('./package.json').version,
  platformVersion: require('zapier-platform-core').version,

  authentication,

  flags: { cleanInputData: false },

  beforeRequest: [...befores],
  afterResponse: [...afters],

  triggers: {
    [newLead.key]: newLead,
    [newLeadSignal.key]: newLeadSignal,
    [newMeeting.key]: newMeeting,
    [dropdowns.leadList.key]: dropdowns.leadList,
    [dropdowns.profileList.key]: dropdowns.profileList,
    [dropdowns.postList.key]: dropdowns.postList,
  },

  searches: {
    [findLead.key]: findLead,
    [findLeads.key]: findLeads,
    [findLeadSignals.key]: findLeadSignals,
    [findLeadEngagements.key]: findLeadEngagements,
    [findMeetings.key]: findMeetings,
    [findPostQualifiedLeads.key]: findPostQualifiedLeads,
    [findWatchlistProfiles.key]: findWatchlistProfiles,
    [findAccounts.key]: findAccounts,
  },

  creates: {},
  resources: {},
};
