'use strict';

// Sample records shaped after the public OpenAPI schemas (Lead, LeadSignalRecord,
// CustomerMeetingsFeed). Values are fictional placeholders.

const leadSignal = {
  summary: 'Commented on a post about outbound pipeline.',
  whyRelevant: 'Engaged with content about the problem traxy solves.',
  topic: 'outbound',
  type: 'TOPIC',
  strength: 'DIRECT',
  sentiment: 'POSITIVE',
  occurredAt: '2026-01-15T10:00:00.000Z',
  source: {
    name: 'Example Creator',
    title: 'How we build outbound pipeline',
    url: 'https://www.linkedin.com/posts/example',
  },
};

const lead = {
  id: '00000000-0000-4000-8000-000000000001',
  icpMatchPercent: 86,
  intentScore: 0.72,
  leadTier: 'QUALIFIED',
  profile: {
    displayName: 'Jordan Example',
    headline: 'VP of Sales at Example Co',
    location: 'New York, United States',
    currentCompany: 'Example Co',
    profileUrl: 'https://www.linkedin.com/in/example',
  },
  contact: {
    workEmail: 'jordan@example.com',
    workEmailStatus: 'valid',
    personalEmail: null,
    personalEmailStatus: null,
    contactPhone: null,
    contactPhoneStatus: null,
  },
  signal: leadSignal,
};

const leadSignalRecord = {
  id: '00000000-0000-4000-8000-000000000002',
  engagementType: 'COMMENT',
  reactionType: null,
  commentText: 'Great breakdown, thanks for sharing.',
  engagedAt: '2026-01-15T10:00:00.000Z',
  capturedAt: '2026-01-15T10:05:00.000Z',
  signal: leadSignal,
  lead,
  primarySignal: {},
  engagedWith: {},
  post: {},
};

const meeting = {
  id: '00000000-0000-4000-8000-000000000003',
  meetingCount: 1,
  targetType: 'PERSON',
  lifecycleStatus: 'ACCEPTED',
  direction: 'INBOUND',
  meetingStartAt: '2026-01-20T15:00:00.000Z',
  bookedAt: '2026-01-16T12:00:00.000Z',
  attributedAt: '2026-01-16T12:05:00.000Z',
  company: { name: 'Example Co', domain: 'example.com' },
  leadRelationship: 'DIRECT',
  meetingOutcome: null,
  lead: {
    id: lead.id,
    name: 'Jordan Example',
    headline: 'VP of Sales at Example Co',
    title: 'VP of Sales',
    icpMatchPercent: 86,
    foundAt: '2026-01-15T10:00:00.000Z',
  },
  meetingWith: { name: 'Jordan Example', email: 'jordan@example.com' },
};

const watchlistProfile = {
  id: '00000000-0000-4000-8000-000000000004',
  displayName: 'Example Creator',
  entityType: 'PERSON',
  profileType: 'INFLUENCER',
};

const accountReport = {
  id: '00000000-0000-4000-8000-000000000005',
  accountName: 'Example Co',
  leadCount: 4,
  latestSignalAt: '2026-01-15T10:00:00.000Z',
};

const leadEngagement = {
  id: '00000000-0000-4000-8000-000000000006',
  engagementType: 'LIKE',
  engagedAt: '2026-01-15T10:00:00.000Z',
};


const conversation = {
  conversationId: '00000000-0000-4000-8000-000000000007',
  leadId: lead.id,
  lead: { id: lead.id, name: 'Jordan Example', title: 'VP of Sales', companyName: 'Example Co' },
  channels: ['LINKEDIN'],
  latestMessage: { channel: 'LINKEDIN', direction: 'INBOUND', snippet: 'Thanks, happy to chat next week.', at: '2026-01-17T09:00:00.000Z' },
  unread: true,
  archived: false,
  response: 'POSITIVE',
  lastInboundAt: '2026-01-17T09:00:00.000Z',
  lastOutboundAt: '2026-01-16T09:00:00.000Z',
};

const campaign = {
  id: '00000000-0000-4000-8000-000000000008',
  campaignId: '00000000-0000-4000-8000-000000000008',
  title: 'LinkedIn outbound to qualified leads',
  name: 'LinkedIn outbound to qualified leads',
  running: true,
};
module.exports = {
  lead,
  leadSignalRecord,
  meeting,
  watchlistProfile,
  accountReport,
  leadEngagement,
  conversation,
  campaign,
};
