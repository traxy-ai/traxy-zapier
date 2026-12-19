'use strict';

const { callTool, unwrapList } = require('../lib/mcp');
const { flattenLead } = require('./shape');

// Hidden polling triggers that power dynamic dropdowns.
const hidden = (key, noun, label, perform) => ({
  key,
  noun,
  display: { label, description: 'Lists ' + noun.toLowerCase() + 's for dropdown menus.', hidden: true },
  operation: { type: 'polling', perform },
});

const leadList = async (z, bundle) => {
  const payload = await callTool(z, bundle, 'traxy_list_leads', { limit: 100 });
  return unwrapList(payload)
    .filter((lead) => lead && lead.id)
    .map((lead) => {
      const flat = flattenLead(lead);
      return { id: flat.id, name: flat.name || flat.company || flat.id };
    });
};

const profileList = async (z, bundle) => {
  const payload = await callTool(z, bundle, 'traxy_list_watchlist_profiles', { limit: 100 });
  return unwrapList(payload)
    .map((item) => {
      const id = item && (item.id || item.monitoredProfileId);
      if (!id) return null;
      return { id, name: item.displayName || item.name || id };
    })
    .filter(Boolean);
};

// Launched campaigns from traxy_get_campaign_context: campaigns[] with campaignId, title, running.
const campaignList = async (z, bundle) => {
  const payload = await callTool(z, bundle, 'traxy_get_campaign_context', {});
  const campaigns = unwrapList(payload, ['campaigns']);
  return campaigns
    .map((c) => {
      const id = c && (c.campaignId || c.id);
      if (!id) return null;
      const title = c.title || c.name || id;
      const state = c.running === true ? ' (on)' : c.running === false ? ' (off)' : '';
      return { id, name: title + state };
    })
    .filter(Boolean);
};

// Lead message drafts waiting for approval: { approvals, waiting, nextCursor }.
const approvalList = async (z, bundle) => {
  const payload = await callTool(z, bundle, 'traxy_list_campaign_approvals', { limit: 50 });
  return unwrapList(payload, ['approvals', 'data'])
    .filter((a) => a && a.approvalId)
    .map((a) => {
      const lead = a.lead || {};
      const campaign = a.campaignTitle || (a.campaign && (a.campaign.title || a.campaign.name)) || 'campaign';
      return {
        id: a.approvalId,
        name: (lead.name || 'Lead') + ' in ' + campaign,
        approvalId: a.approvalId,
        revision: a.revision,
      };
    });
};

module.exports = {
  leadList: hidden('lead_list', 'Lead', 'Lead List', leadList),
  profileList: hidden('profile_list', 'Tracked Profile', 'Tracked Profile List', profileList),
  campaignList: hidden('campaign_list', 'Campaign', 'Campaign List', campaignList),
  approvalList: hidden('approval_list', 'Approval', 'Approval List', approvalList),
};
