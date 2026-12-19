'use strict';

// v2.0.1 is the lean public launch: 1 trigger, 1 search, 2 actions.
// The full 17-item build lives on branch v2.1-full; every module file is kept
// here, so v2.1.0 only needs to re-register the items below.

const authentication = require('./authentication');
const { befores = [], afters = [] } = require('./middleware');

const newLead = require('./triggers/new_lead');
const dropdowns = require('./triggers/dropdowns');

const findLead = require('./searches/find_lead');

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
    // Hidden dropdown sources used by find_lead (Lead) and add_leads_to_campaign (Campaign).
    [dropdowns.leadList.key]: dropdowns.leadList,
    [dropdowns.campaignList.key]: dropdowns.campaignList,
  },

  searches: {
    [findLead.key]: findLead,
  },

  creates: {
    [actions.addLead.key]: actions.addLead,
    [actions.addLeadsToCampaign.key]: actions.addLeadsToCampaign,
  },

  resources: {},
};
