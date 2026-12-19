'use strict';

// Attaches dynamic dropdowns to ID input fields so users can pick a lead,
// tracked profile, campaign, or approval instead of pasting an ID.
const DROPDOWNS = {
  leadId: 'lead_list.id.name',
  monitoredProfileId: 'profile_list.id.name',
  campaignId: 'campaign_list.id.name',
  approvalId: 'approval_list.id.name',
};

const withDropdowns = (fields) =>
  fields.map((field) => (DROPDOWNS[field.key] && !field.dynamic ? { ...field, dynamic: DROPDOWNS[field.key] } : field));

module.exports = { withDropdowns };
