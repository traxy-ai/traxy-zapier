'use strict';

// Adds flat, easy-to-map copies of nested lead fields without removing the originals.
const flattenLead = (lead) => {
  if (!lead || typeof lead !== 'object') return lead;
  const profile = lead.profile || {};
  const contact = lead.contact || {};
  const signal = lead.signal || {};
  return {
    ...lead,
    name: profile.displayName ?? lead.name ?? null,
    headline: profile.headline ?? lead.headline ?? null,
    location: profile.location ?? lead.location ?? null,
    company: profile.currentCompany ?? lead.company ?? null,
    profileUrl: profile.profileUrl ?? lead.profileUrl ?? null,
    workEmail: contact ? contact.workEmail ?? null : null,
    personalEmail: contact ? contact.personalEmail ?? null : null,
    contactPhone: contact ? contact.contactPhone ?? null : null,
    signalSummary: signal ? signal.summary ?? null : null,
    signalWhyRelevant: signal ? signal.whyRelevant ?? null : null,
    signalTopic: signal ? signal.topic ?? null : null,
    signalOccurredAt: signal ? signal.occurredAt ?? null : null,
  };
};

const shapeSignal = (record) => {
  const lead = flattenLead(record.lead);
  return {
    ...record,
    lead,
    leadId: lead ? lead.id ?? null : null,
    leadName: lead ? lead.name ?? null : null,
    leadCompany: lead ? lead.company ?? null : null,
  };
};

const shapeMeeting = (meeting) => {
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

const shapeConversation = (c) => {
  const lead = c.lead || (c.contact && c.contact.lead) || {};
  const latest = c.latestMessage || {};
  return {
    ...c,
    id: c.conversationId || c.id,
    leadId: c.leadId || lead.id || null,
    leadName: lead.name ?? null,
    leadCompany: lead.companyName ?? null,
    latestMessageSnippet: latest.snippet ?? null,
    latestMessageDirection: latest.direction ?? null,
    latestMessageAt: latest.at ?? null,
  };
};

const isBlank = (v) => v === undefined || v === null || v === '';

// Copies filled-in input values, converting types the MCP schema expects.
const pickArgs = (input, spec) => {
  const args = {};
  for (const [key, type] of Object.entries(spec)) {
    const value = input ? input[key] : undefined;
    if (isBlank(value)) continue;
    if (type === 'number') {
      const n = Number(value);
      if (Number.isFinite(n)) args[key] = n;
    } else if (type === 'datetime') {
      const d = new Date(value);
      args[key] = Number.isNaN(d.getTime()) ? String(value) : d.toISOString();
    } else {
      args[key] = typeof value === 'string' ? value.trim() : value;
    }
  }
  return args;
};

const splitList = (value) =>
  String(value || '')
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

module.exports = { flattenLead, shapeSignal, shapeMeeting, shapeConversation, pickArgs, splitList, isBlank };
