'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams } = require('../lib/api');
const samples = require('../lib/samples');

const inputFields = [
  {
    key: 'range',
    label: 'Range',
    type: 'string',
    choices: { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', all: 'All time' },
    default: '30d',
    helpText: 'Time window of attributed meetings to check. Defaults to the last 30 days.',
  },
  {
    key: 'targetType',
    label: 'Target Type',
    type: 'string',
    choices: { PERSON: 'Person', COMPANY: 'Company' },
  },
  { key: 'leadId', label: 'Lead ID', type: 'string', helpText: 'Only meetings attributed to this lead (UUID).' },
];
const KEYS = inputFields.map((f) => f.key);

const shape = (meeting) => {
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
};

// GET /customer/meetings (scope leads:read)
const perform = async (z, bundle) => {
  const params = { limit: 100, ...pickParams(bundle.inputData, KEYS) };
  const body = await get(z, PATHS.meetings, params);
  return listData(body)
    .filter((meeting) => meeting && meeting.id)
    .map(shape);
};

module.exports = {
  key: 'new_meeting',
  noun: 'Meeting',
  display: {
    label: 'New Attributed Meeting',
    description: 'Triggers when a meeting attributed to a traxy lead is recorded in your workspace.',
  },
  operation: {
    type: 'polling',
    perform,
    inputFields: withDropdowns(inputFields),
    sample: shape(samples.meeting),
    outputFields: [
      { key: 'id', label: 'Meeting ID', type: 'string', primary: true },
      { key: 'meetingStartAt', label: 'Meeting Start', type: 'datetime' },
      { key: 'bookedAt', label: 'Booked At', type: 'datetime' },
      { key: 'attributedAt', label: 'Attributed At', type: 'datetime' },
      { key: 'lifecycleStatus', label: 'Lifecycle Status', type: 'string' },
      { key: 'direction', label: 'Direction', type: 'string' },
      { key: 'targetType', label: 'Target Type', type: 'string' },
      { key: 'meetingCount', label: 'Meeting Count', type: 'integer' },
      { key: 'meetingOutcome', label: 'Meeting Outcome', type: 'string' },
      { key: 'leadRelationship', label: 'Lead Relationship', type: 'string' },
      { key: 'leadId', label: 'Lead ID', type: 'string' },
      { key: 'leadName', label: 'Lead Name', type: 'string' },
      { key: 'companyName', label: 'Company Name', type: 'string' },
      { key: 'companyDomain', label: 'Company Domain', type: 'string' },
      { key: 'meetingWithName', label: 'Meeting With Name', type: 'string' },
      { key: 'meetingWithEmail', label: 'Meeting With Email', type: 'string' },
    ],
  },
};
