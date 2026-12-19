'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const meetingTrigger = require('../triggers/new_meeting');
const { meetingSearchFields } = require('../lib/fields');
const { PATHS, get, listData, pickParams } = require('../lib/api');

const inputFields = [...withDropdowns(meetingSearchFields), {
  key: 'limit',
  label: 'Limit',
  type: 'integer',
  helpText: 'Maximum number of results to return (1 to 100). Defaults to 50.',
}];
const KEYS = meetingSearchFields.filter((f) => f.type !== 'copy').map((f) => f.key);

// GET /customer/meetings (scope leads:read)
const perform = async (z, bundle) => {
  const params = pickParams(bundle.inputData, KEYS);
  const limit = Number(bundle.inputData.limit);
  params.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const body = await get(z, PATHS.meetings, params);
  return listData(body)
    .filter((meeting) => meeting && meeting.id)
    .map((meeting) => {
      const lead = meeting.lead || {};
      const company = meeting.company || {};
      const meetingWith = meeting.meetingWith || {};
      return {
        ...meeting,
        leadName: lead.name ?? null,
        leadId: lead.id ?? null,
        companyName: company.name ?? null,
        companyDomain: company.domain ?? null,
        meetingWithName: meetingWith.name ?? null,
        meetingWithEmail: meetingWith.email ?? null,
      };
    });
};

module.exports = {
  key: 'find_meetings',
  noun: 'Meeting',
  display: {
    label: 'Find Attributed Meetings',
    description: 'Finds meetings attributed to traxy leads, optionally filtered by time range, lead, or target type.',
  },
  operation: {
    perform,
    inputFields,
    sample: meetingTrigger.operation.sample,
    outputFields: meetingTrigger.operation.outputFields,
  },
};
