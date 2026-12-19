'use strict';

const authentication = require('./authentication');
const { befores = [], afters = [] } = require('./middleware');

const newLead = require('./triggers/new_lead');
const newLeadSignal = require('./triggers/new_lead_signal');
const newMeeting = require('./triggers/new_meeting');
const newInboxConversation = require('./triggers/new_inbox_conversation');
const dropdowns = require('./triggers/dropdowns');

const findLead = require('./searches/find_lead');
const findLeads = require('./searches/find_leads');
const findTrackedProfiles = require('./searches/find_tracked_profiles');
const findCampaigns = require('./searches/find_campaigns');

const actions = require('./creates/actions');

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
    [newInboxConversation.key]: newInboxConversation,
    [dropdowns.leadList.key]: dropdowns.leadList,
    [dropdowns.profileList.key]: dropdowns.profileList,
    [dropdowns.campaignList.key]: dropdowns.campaignList,
    [dropdowns.approvalList.key]: dropdowns.approvalList,
  },

  searches: {
    [findLead.key]: findLead,
    [findLeads.key]: findLeads,
    [findTrackedProfiles.key]: findTrackedProfiles,
    [findCampaigns.key]: findCampaigns,
  },

  creates: Object.fromEntries(Object.values(actions).map((a) => [a.key, a])),

  resources: {},
};
