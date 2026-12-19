'use strict';

const { withDropdowns } = require('../lib/dropdowns');
const { callTool, unwrapObject } = require('../lib/mcp');
const { splitList } = require('../triggers/shape');

const LEAD = '00000000-0000-4000-8000-000000000001';
const CAMPAIGN = '00000000-0000-4000-8000-000000000008';

const leadField = (helpText) => ({
  key: 'leadId',
  label: 'Lead',
  type: 'string',
  required: true,
  helpText: helpText || 'Pick a lead, or map a lead ID from an earlier step.',
});

const result = (payload) => {
  const data = unwrapObject(payload);
  return data && typeof data === 'object' ? data : { result: data };
};

// traxy_add_lead (scope leads:manage)
const addLead = {
  key: 'add_lead',
  noun: 'Lead',
  display: {
    label: 'Add Lead',
    description: 'Adds a person to your traxy leads from their LinkedIn profile URL.',
  },
  operation: {
    perform: async (z, bundle) => {
      const args = { linkedinUrl: String(bundle.inputData.linkedinUrl || '').trim() };
      if (bundle.inputData.addAsIs === true || bundle.inputData.addAsIs === 'true') args.addAsIs = true;
      if (args.addAsIs) {
        const person = { linkedinUrl: args.linkedinUrl };
        for (const k of ['firstName', 'lastName', 'position', 'companyName']) {
          if (bundle.inputData[k]) person[k] = String(bundle.inputData[k]).trim();
        }
        args.linkedinUrls = [person];
        delete args.linkedinUrl;
      }
      return result(await callTool(z, bundle, 'traxy_add_lead', args));
    },
    inputFields: [
      {
        key: 'linkedinUrl',
        label: 'LinkedIn Profile URL',
        type: 'string',
        required: true,
        helpText: 'The person\'s LinkedIn profile URL, for example linkedin.com/in/username.',
      },
      {
        key: 'addAsIs',
        label: 'Add Without ICP Scoring',
        type: 'boolean',
        helpText: 'Optional. Turn on to import the person as a lead whatever their ICP match, for your own lists such as event attendees or customers.',
      },
      { key: 'firstName', label: 'First Name', type: 'string', helpText: 'Optional. Used only when Add Without ICP Scoring is on.' },
      { key: 'lastName', label: 'Last Name', type: 'string', helpText: 'Optional. Used only when Add Without ICP Scoring is on.' },
      { key: 'position', label: 'Job Title', type: 'string', helpText: 'Optional. Used only when Add Without ICP Scoring is on.' },
      { key: 'companyName', label: 'Company Name', type: 'string', helpText: 'Optional. Used only when Add Without ICP Scoring is on.' },
    ],
    sample: { outcome: 'ADDED', leadId: LEAD, linkedinUrl: 'https://www.linkedin.com/in/example/' },
  },
};

// traxy_add_leads_to_campaign (scope campaigns:send)
const addLeadsToCampaign = {
  key: 'add_leads_to_campaign',
  noun: 'Campaign Lead',
  display: {
    label: 'Add Leads to Campaign',
    description: 'Adds one or more existing traxy leads to a launched, running campaign.',
  },
  operation: {
    perform: async (z, bundle) => {
      const ids = splitList(bundle.inputData.leadIds);
      if (!ids.length) throw new z.errors.Error('Add at least one lead ID.', 'missing_lead', 400);
      if (ids.length > 25) throw new z.errors.Error('Add at most 25 leads per step.', 'too_many_leads', 400);
      return result(
        await callTool(z, bundle, 'traxy_add_leads_to_campaign', {
          campaignId: String(bundle.inputData.campaignId || '').trim(),
          leads: ids.map((leadId) => ({ leadId })),
        }),
      );
    },
    inputFields: withDropdowns([
      { key: 'campaignId', label: 'Campaign', type: 'string', required: true, helpText: 'The launched, running campaign to add the leads to.' },
      {
        key: 'leadIds',
        label: 'Lead IDs',
        type: 'string',
        required: true,
        helpText: 'One or more traxy lead IDs, separated by commas. Up to 25 leads per step.',
      },
    ]),
    sample: { counts: { added: 1, alreadyInCampaign: 0, refused: 0 }, results: [{ leadId: LEAD, state: 'WAITING_FOR_MESSAGES' }] },
  },
};

// traxy_set_outbound_play_live (scope agent:run). Turning a campaign on from
// outside the traxy app is person-only, so this action turns a campaign off.
const turnCampaignOff = {
  key: 'turn_campaign_off',
  noun: 'Campaign',
  display: {
    label: 'Turn Campaign Off',
    description: 'Turns a running traxy campaign off. New leads stop starting, and leads already in it finish. Turn a campaign back on in traxy.',
  },
  operation: {
    perform: async (z, bundle) =>
      result(
        await callTool(z, bundle, 'traxy_set_outbound_play_live', {
          campaignId: String(bundle.inputData.campaignId || '').trim(),
          enabled: false,
        }),
      ),
    inputFields: withDropdowns([
      { key: 'campaignId', label: 'Campaign', type: 'string', required: true, helpText: 'The campaign to turn off.' },
    ]),
    sample: { campaignId: CAMPAIGN, enabled: false, status: 'OFF' },
  },
};

// traxy_decide_campaign_approval (scope campaigns:send). Approves one lead's
// waiting message draft. Approving a campaign plan is person-only in traxy.
const approveCampaignMessage = {
  key: 'approve_campaign_message',
  noun: 'Campaign Approval',
  display: {
    label: 'Approve Campaign Message',
    description: 'Approves or skips one lead message draft that is waiting for approval in a traxy campaign.',
  },
  operation: {
    perform: async (z, bundle) => {
      const approvalId = String(bundle.inputData.approvalId || '').trim();
      let revision = bundle.inputData.expectedRevision;
      if (revision === undefined || revision === null || revision === '') {
        // Look up the draft's current revision so users do not have to map it.
        const list = await callTool(z, bundle, 'traxy_list_campaign_approvals', { limit: 50 });
        const approvals = Array.isArray(list.approvals) ? list.approvals : [];
        const match = approvals.find((a) => a && a.approvalId === approvalId);
        if (!match) {
          throw new z.errors.Error('That message draft is no longer waiting for approval. Pick another draft.', 'APPROVAL_NOT_FOUND', 404);
        }
        revision = match.revision;
      }
      return result(
        await callTool(z, bundle, 'traxy_decide_campaign_approval', {
          approvalId,
          expectedRevision: Number(revision),
          decision: bundle.inputData.decision === 'SKIP' ? 'SKIP' : 'APPROVE',
        }),
      );
    },
    inputFields: withDropdowns([
      {
        key: 'approvalId',
        label: 'Message Draft Waiting for Approval',
        type: 'string',
        required: true,
        helpText: 'Pick the lead message draft to decide.',
      },
      {
        key: 'decision',
        label: 'Decision',
        type: 'string',
        required: true,
        choices: { APPROVE: 'Approve and send on schedule', SKIP: 'Skip this lead' },
        default: 'APPROVE',
        helpText: 'Approving sends the draft to the campaign sender on the campaign schedule.',
      },
      {
        key: 'expectedRevision',
        label: 'Draft Revision',
        type: 'integer',
        helpText: 'Optional. Leave blank to use the draft\'s current revision.',
      },
    ]),
    sample: { approvalId: '00000000-0000-4000-8000-000000000009', decision: 'APPROVE', status: 'APPROVED' },
  },
};

// traxy_apply_lead_action (scope leads:manage)
const updateLeadStatus = {
  key: 'update_lead_status',
  noun: 'Lead',
  display: {
    label: 'Update Lead Status',
    description: 'Marks a traxy lead as a good fit, a bad fit, Done, snoozed, or a client.',
  },
  operation: {
    perform: async (z, bundle) => {
      const action = String(bundle.inputData.action || '').trim();
      const args = { leadId: String(bundle.inputData.leadId || '').trim(), action };
      if (action === 'done') args.confirmDone = true;
      if (bundle.inputData.note && (action === 'good' || action === 'bad')) args.note = String(bundle.inputData.note);
      return result(await callTool(z, bundle, 'traxy_apply_lead_action', args));
    },
    inputFields: withDropdowns([
      leadField(),
      {
        key: 'action',
        label: 'New Status',
        type: 'string',
        required: true,
        choices: { good: 'Good fit', bad: 'Bad fit', done: 'Done', snooze: 'Snooze', client: 'Client' },
        helpText: 'Good fit and bad fit record feedback that improves traxy scoring. Done marks a finished lead.',
      },
      { key: 'note', label: 'Feedback Note', type: 'text', helpText: 'Optional. Why the lead is a good or bad fit.' },
    ]),
    sample: { leadId: LEAD, action: 'good', status: 'updated' },
  },
};

// traxy_tag_leads (scope leads:manage)
const tagLead = {
  key: 'tag_lead',
  noun: 'Lead',
  display: { label: 'Tag Lead', description: 'Adds or removes tags on a traxy lead. A new tag name creates the tag.' },
  operation: {
    perform: async (z, bundle) => {
      const args = { leadIds: [String(bundle.inputData.leadId || '').trim()] };
      const add = splitList(bundle.inputData.addTags);
      const remove = splitList(bundle.inputData.removeTags);
      if (!add.length && !remove.length) throw new z.errors.Error('Enter at least one tag to add or remove.', 'missing_tag', 400);
      if (add.length) args.add = add;
      if (remove.length) args.remove = remove;
      return result(await callTool(z, bundle, 'traxy_tag_leads', args));
    },
    inputFields: withDropdowns([
      leadField(),
      { key: 'addTags', label: 'Tags to Add', type: 'string', helpText: 'Optional. Tag names separated by commas, for example Event, Webinar.' },
      { key: 'removeTags', label: 'Tags to Remove', type: 'string', helpText: 'Optional. Tag names separated by commas.' },
    ]),
    sample: { updatedLeadCount: 1, addedTags: ['Event'], removedTags: [], createdTagNames: [] },
  },
};

// traxy_add_lead_note (scope leads:manage)
const addLeadNote = {
  key: 'add_lead_note',
  noun: 'Lead Note',
  display: { label: 'Add Lead Note', description: 'Adds a note to a traxy lead, shared with your workspace.' },
  operation: {
    perform: async (z, bundle) => {
      const args = {
        leadId: String(bundle.inputData.leadId || '').trim(),
        body: String(bundle.inputData.body || ''),
      };
      if (bundle.inputData.title) args.title = String(bundle.inputData.title);
      return result(await callTool(z, bundle, 'traxy_add_lead_note', args));
    },
    inputFields: withDropdowns([
      leadField(),
      { key: 'body', label: 'Note', type: 'text', required: true, helpText: 'The note text, up to 5000 characters.' },
      { key: 'title', label: 'Note Title', type: 'string', helpText: 'Optional. A short title for the note.' },
    ]),
    sample: { id: '00000000-0000-4000-8000-000000000010', leadId: LEAD, title: 'Met at event', body: 'Asked for a demo.' },
  },
};

// traxy_track_profiles or traxy_track_companies (scope watchlist:manage)
const trackProfileOrCompany = {
  key: 'track_profile_or_company',
  noun: 'Tracked Profile',
  display: {
    label: 'Track Profile or Company',
    description: 'Adds a LinkedIn person or company to traxy Tracking so traxy watches their posts and qualifies the people who engage.',
  },
  operation: {
    perform: async (z, bundle) => {
      const kind = bundle.inputData.trackType === 'COMPANY' ? 'COMPANY' : 'PERSON';
      const ref = String(bundle.inputData.linkedinUrl || '').trim();
      if (kind === 'COMPANY') {
        const company = { reference: ref };
        if (bundle.inputData.companyRelationship) company.relationship = bundle.inputData.companyRelationship;
        return result(await callTool(z, bundle, 'traxy_track_companies', { companies: [company] }));
      }
      const profileType = bundle.inputData.personRelationship || 'CUSTOM';
      const args = { profiles: [{ linkedinUrl: ref }], profileType };
      if (profileType === 'CUSTOM') args.customRelationshipLabel = String(bundle.inputData.customRelationshipLabel || 'Tracked from Zapier');
      return result(await callTool(z, bundle, 'traxy_track_profiles', args));
    },
    inputFields: [
      {
        key: 'trackType',
        label: 'Track a Person or a Company',
        type: 'string',
        required: true,
        choices: { PERSON: 'Person', COMPANY: 'Company' },
        default: 'PERSON',
      },
      {
        key: 'linkedinUrl',
        label: 'LinkedIn URL or Company Domain',
        type: 'string',
        required: true,
        helpText: 'For a person, the LinkedIn profile URL (linkedin.com/in/...). For a company, the LinkedIn company page URL or website domain.',
      },
      {
        key: 'personRelationship',
        label: 'Person Relationship',
        type: 'string',
        choices: { TEAMMATE: 'Teammate', COMPETITOR: 'Competitor', INFLUENCER: 'Influencer', INVESTOR: 'Investor', CUSTOM: 'Custom' },
        helpText: 'Optional. Used when tracking a person. Defaults to Custom.',
      },
      {
        key: 'companyRelationship',
        label: 'Company Relationship',
        type: 'string',
        choices: { TARGET_ACCOUNT: 'Target account', CUSTOMER: 'Customer', COMPETITOR: 'Competitor', PARTNER: 'Partner', CUSTOM: 'Custom' },
        helpText: 'Optional. Used when tracking a company. Defaults to target account.',
      },
      {
        key: 'customRelationshipLabel',
        label: 'Custom Relationship Label',
        type: 'string',
        helpText: 'Optional. Label used when the person relationship is Custom, for example Prospect.',
      },
    ],
    sample: { results: [{ linkedinUrl: 'https://www.linkedin.com/in/example/', outcome: 'TRACKED' }] },
  },
};

// traxy_add_do_not_contact (scope campaigns:write or agent:run)
const addToDoNotContact = {
  key: 'add_to_do_not_contact',
  noun: 'Do Not Contact Entry',
  display: {
    label: 'Add to Do Not Contact',
    description: 'Adds an email address or LinkedIn profile to your traxy do-not-contact list so traxy stops outreach to them.',
  },
  operation: {
    perform: async (z, bundle) =>
      result(
        await callTool(z, bundle, 'traxy_add_do_not_contact', {
          kind: bundle.inputData.kind === 'LINKEDIN' ? 'LINKEDIN' : 'EMAIL',
          value: String(bundle.inputData.value || '').trim(),
        }),
      ),
    inputFields: [
      {
        key: 'kind',
        label: 'Entry Type',
        type: 'string',
        required: true,
        choices: { EMAIL: 'Email address', LINKEDIN: 'LinkedIn profile' },
        default: 'EMAIL',
      },
      { key: 'value', label: 'Email Address or LinkedIn Profile', type: 'string', required: true, helpText: 'The email address, or the LinkedIn profile URL or identifier.' },
    ],
    sample: { kind: 'EMAIL', value: 'jordan@example.com', outcome: 'ADDED' },
  },
};

// traxy_add_company_blocklist (scope leads:manage)
const blockCompany = {
  key: 'block_company',
  noun: 'Blocked Company',
  display: { label: 'Block Company', description: 'Adds a company domain to your traxy blocklist so its people are excluded from lead results.' },
  operation: {
    perform: async (z, bundle) =>
      result(
        await callTool(z, bundle, 'traxy_add_company_blocklist', {
          entries: splitList(bundle.inputData.domains).map((domain) => ({ domain })),
        }),
      ),
    inputFields: [
      { key: 'domains', label: 'Company Domains', type: 'string', required: true, helpText: 'One or more company domains, separated by commas, for example example.com.' },
    ],
    sample: { results: [{ domain: 'example.com', outcome: 'ADDED' }] },
  },
};

module.exports = {
  addLead,
  addLeadsToCampaign,
  turnCampaignOff,
  approveCampaignMessage,
  updateLeadStatus,
  tagLead,
  addLeadNote,
  trackProfileOrCompany,
  addToDoNotContact,
  blockCompany,
};
