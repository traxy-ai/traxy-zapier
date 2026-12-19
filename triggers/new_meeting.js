'use strict';

const { withDropdowns } = require('../lib/dropdowns');
const { callTool, unwrapList } = require('../lib/mcp');
const { newMeetingFilterFields } = require('../lib/fields');
const { shapeMeeting, pickArgs } = require('./shape');
const samples = require('../lib/samples');
const meetingOutputFields = require('../lib/output_fields').meeting;

// traxy_list_meetings (scope leads:read)
const perform = async (z, bundle) => {
  const args = { limit: 100, ...pickArgs(bundle.inputData, { range: 'string', targetType: 'string', leadId: 'string' }) };
  const payload = await callTool(z, bundle, 'traxy_list_meetings', args);
  return unwrapList(payload)
    .filter((meeting) => meeting && meeting.id)
    .map(shapeMeeting);
};

module.exports = {
  key: 'new_meeting',
  noun: 'Meeting',
  display: {
    label: 'New Attributed Meeting',
    description:
      'Triggers when a meeting attributed to a traxy lead is recorded in your workspace. Optional filters can narrow it by time window, meeting target, or lead.',
  },
  operation: {
    type: 'polling',
    perform,
    inputFields: withDropdowns(newMeetingFilterFields),
    sample: shapeMeeting(samples.meeting),
    outputFields: meetingOutputFields,
  },
};
