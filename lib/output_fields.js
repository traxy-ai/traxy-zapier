'use strict';

module.exports = {
  "lead": [
    {
      "key": "id",
      "label": "Lead ID",
      "type": "string",
      "primary": true
    },
    {
      "key": "name",
      "label": "Name",
      "type": "string"
    },
    {
      "key": "headline",
      "label": "Headline",
      "type": "string"
    },
    {
      "key": "company",
      "label": "Current Company",
      "type": "string"
    },
    {
      "key": "location",
      "label": "Location",
      "type": "string"
    },
    {
      "key": "profileUrl",
      "label": "LinkedIn Profile URL",
      "type": "string"
    },
    {
      "key": "leadTier",
      "label": "Lead Tier",
      "type": "string"
    },
    {
      "key": "icpMatchPercent",
      "label": "ICP Match Percent",
      "type": "integer"
    },
    {
      "key": "intentScore",
      "label": "Intent Score",
      "type": "number"
    },
    {
      "key": "workEmail",
      "label": "Work Email",
      "type": "string"
    },
    {
      "key": "personalEmail",
      "label": "Personal Email",
      "type": "string"
    },
    {
      "key": "contactPhone",
      "label": "Contact Phone",
      "type": "string"
    },
    {
      "key": "signalSummary",
      "label": "Signal Summary",
      "type": "string"
    },
    {
      "key": "signalWhyRelevant",
      "label": "Signal Why Relevant",
      "type": "string"
    },
    {
      "key": "signalTopic",
      "label": "Signal Topic",
      "type": "string"
    },
    {
      "key": "signalOccurredAt",
      "label": "Signal Occurred At",
      "type": "datetime"
    },
    {
      "key": "profile__displayName",
      "label": "Profile Display Name",
      "type": "string"
    },
    {
      "key": "profile__currentCompany",
      "label": "Profile Current Company",
      "type": "string"
    },
    {
      "key": "contact__workEmail",
      "label": "Contact Work Email",
      "type": "string"
    },
    {
      "key": "signal__summary",
      "label": "Signal Summary (nested)",
      "type": "string"
    },
    {
      "key": "signal__type",
      "label": "Signal Type",
      "type": "string"
    },
    {
      "key": "signal__strength",
      "label": "Signal Strength",
      "type": "string"
    },
    {
      "key": "signal__sentiment",
      "label": "Signal Sentiment",
      "type": "string"
    }
  ],
  "signal": [
    {
      "key": "id",
      "label": "Signal Record ID",
      "type": "string",
      "primary": true
    },
    {
      "key": "engagementType",
      "label": "Engagement Type",
      "type": "string"
    },
    {
      "key": "reactionType",
      "label": "Reaction Type",
      "type": "string"
    },
    {
      "key": "commentText",
      "label": "Comment Text",
      "type": "string"
    },
    {
      "key": "engagedAt",
      "label": "Engaged At",
      "type": "datetime"
    },
    {
      "key": "capturedAt",
      "label": "Captured At",
      "type": "datetime"
    },
    {
      "key": "leadId",
      "label": "Lead ID",
      "type": "string"
    },
    {
      "key": "leadName",
      "label": "Lead Name",
      "type": "string"
    },
    {
      "key": "leadCompany",
      "label": "Lead Company",
      "type": "string"
    },
    {
      "key": "signal__summary",
      "label": "Signal Summary",
      "type": "string"
    },
    {
      "key": "signal__topic",
      "label": "Signal Topic",
      "type": "string"
    },
    {
      "key": "lead__workEmail",
      "label": "Lead Work Email",
      "type": "string"
    }
  ],
  "meeting": [
    {
      "key": "id",
      "label": "Meeting ID",
      "type": "string",
      "primary": true
    },
    {
      "key": "meetingStartAt",
      "label": "Meeting Start",
      "type": "datetime"
    },
    {
      "key": "bookedAt",
      "label": "Booked At",
      "type": "datetime"
    },
    {
      "key": "attributedAt",
      "label": "Attributed At",
      "type": "datetime"
    },
    {
      "key": "lifecycleStatus",
      "label": "Lifecycle Status",
      "type": "string"
    },
    {
      "key": "direction",
      "label": "Direction",
      "type": "string"
    },
    {
      "key": "targetType",
      "label": "Target Type",
      "type": "string"
    },
    {
      "key": "meetingCount",
      "label": "Meeting Count",
      "type": "integer"
    },
    {
      "key": "meetingOutcome",
      "label": "Meeting Outcome",
      "type": "string"
    },
    {
      "key": "leadRelationship",
      "label": "Lead Relationship",
      "type": "string"
    },
    {
      "key": "leadId",
      "label": "Lead ID",
      "type": "string"
    },
    {
      "key": "leadName",
      "label": "Lead Name",
      "type": "string"
    },
    {
      "key": "companyName",
      "label": "Company Name",
      "type": "string"
    },
    {
      "key": "companyDomain",
      "label": "Company Domain",
      "type": "string"
    },
    {
      "key": "meetingWithName",
      "label": "Meeting With Name",
      "type": "string"
    },
    {
      "key": "meetingWithEmail",
      "label": "Meeting With Email",
      "type": "string"
    }
  ],
  "profile": [
    {
      "key": "id",
      "label": "Profile ID",
      "type": "string",
      "primary": true
    },
    {
      "key": "displayName",
      "label": "Display Name",
      "type": "string"
    },
    {
      "key": "entityType",
      "label": "Entity Type",
      "type": "string"
    },
    {
      "key": "profileType",
      "label": "Profile Type",
      "type": "string"
    }
  ]
};
