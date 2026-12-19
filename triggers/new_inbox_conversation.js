'use strict';

const { callTool, unwrapList } = require('../lib/mcp');
const { optionalFiltersCopy } = require('../lib/fields');
const { shapeConversation, pickArgs } = require('./shape');
const samples = require('../lib/samples');

// traxy_list_inbox_conversations (scope workspace:read), newest first.
// The conversation id stays the same when a lead replies again, so Zapier
// deduplicates on the conversation and each conversation triggers once.
const perform = async (z, bundle) => {
  const args = { limit: 50, view: 'ALL', ...pickArgs(bundle.inputData, { channel: 'string', view: 'string' }) };
  const payload = await callTool(z, bundle, 'traxy_list_inbox_conversations', args);
  return unwrapList(payload, ['data', 'conversations', 'items'])
    .map(shapeConversation)
    .filter((c) => c && c.id);
};

module.exports = {
  key: 'new_inbox_conversation',
  noun: 'Inbox Conversation',
  display: {
    label: 'New Inbox Conversation',
    description:
      'Triggers when a new conversation appears in your traxy inbox. It fires once per conversation. Optional filters can narrow it by channel or inbox view.',
  },
  operation: {
    type: 'polling',
    perform,
    inputFields: [
      optionalFiltersCopy('new_inbox_conversation_filters_note', 'inbox conversation', 'conversations'),
      {
        key: 'channel',
        label: 'Filter by Channel',
        type: 'string',
        choices: { LINKEDIN: 'LinkedIn', EMAIL: 'Email', INSTAGRAM: 'Instagram' },
        helpText: 'Optional. Only trigger on conversations in this channel.',
      },
      {
        key: 'view',
        label: 'Filter by Inbox View',
        type: 'string',
        choices: { UNRESPONDED: 'Unresponded', UNREAD: 'Unread', REPLIED: 'Replied', ALL: 'All', ARCHIVED: 'Archived' },
        helpText: 'Optional. Only trigger on conversations in this inbox view. Defaults to all conversations.',
      },
    ],
    sample: shapeConversation(samples.conversation),
    outputFields: [
      { key: 'id', label: 'Conversation ID', type: 'string', primary: true },
      { key: 'leadId', label: 'Lead ID', type: 'string' },
      { key: 'leadName', label: 'Lead Name', type: 'string' },
      { key: 'leadCompany', label: 'Lead Company', type: 'string' },
      { key: 'unread', label: 'Unread', type: 'boolean' },
      { key: 'response', label: 'Response', type: 'string' },
      { key: 'lastInboundAt', label: 'Last Reply From Lead At', type: 'datetime' },
      { key: 'lastOutboundAt', label: 'Last Message From You At', type: 'datetime' },
      { key: 'latestMessageSnippet', label: 'Latest Message Snippet', type: 'string' },
      { key: 'latestMessageDirection', label: 'Latest Message Direction', type: 'string' },
    ],
  },
};
