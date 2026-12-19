'use strict';

// Attaches dynamic dropdowns to ID input fields so users can pick a lead,
// tracked profile, or post instead of pasting a UUID.
const DROPDOWNS = {
  leadId: 'lead_list.id.name',
  monitoredProfileId: 'profile_list.id.name',
  postId: 'post_list.id.name',
};

const withDropdowns = (fields) =>
  fields.map((field) => (DROPDOWNS[field.key] ? { ...field, dynamic: DROPDOWNS[field.key] } : field));

module.exports = { withDropdowns };
