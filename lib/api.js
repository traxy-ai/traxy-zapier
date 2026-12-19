'use strict';

// Base URL of the public traxy Customer REST API (https://docs.traxy.ai/api-reference/overview).
const BASE_URL = 'https://api.traxy.ai/api/v1';

// Only endpoints documented in the public OpenAPI spec
// (https://docs.traxy.ai/api-reference/customer-api-mcp-v1.openapi.yaml) are used.
const PATHS = {
  workspaceAccess: '/customer/workspace-access',
  leads: '/customer/leads',
  lead: (leadId) => `/customer/leads/${encodeURIComponent(leadId)}`,
  leadEngagements: (leadId) => `/customer/leads/${encodeURIComponent(leadId)}/engagements`,
  leadSignals: '/customer/leads/signals',
  meetings: '/customer/meetings',
  watchlistProfiles: '/customer/watchlist/profiles',
  accountReports: '/customer/account-reports',
  analyticsPosts: '/customer/analytics/posts',
  postQualifiedLeads: (postId) => `/customer/analytics/posts/${encodeURIComponent(postId)}/qualified-leads`,
};

const isBlank = (value) => value === undefined || value === null || value === '';

// Copies only documented query params that the user actually filled in.
const pickParams = (input, keys) => {
  const params = {};
  for (const key of keys) {
    const value = input ? input[key] : undefined;
    if (isBlank(value)) continue;
    params[key] = typeof value === 'string' ? value.trim() : value;
  }
  return params;
};

const get = async (z, path, params = {}) => {
  const response = await z.request({
    url: `${BASE_URL}${path}`,
    method: 'GET',
    params,
    skipThrowForStatus: true,
    throwForThrottlingEarly: false,
  });
  if (response.status >= 400) {
    throw apiError(z, response);
  }
  return response.data;
};

const apiError = (z, response) => {
  const body = response.data && typeof response.data === 'object' ? response.data : {};
  const err = body.error && typeof body.error === 'object' ? body.error : {};
  const message = err.message || `traxy API request failed with status ${response.status}.`;
  const code = err.code || 'api_error';
  if (response.status === 401) {
    const authError = new z.errors.Error(
      `${message} Check that the traxy API key is correct and has not been revoked.`,
      'AuthenticationError',
      401,
    );
    authError.status = 401;
    return authError;
  }
  const error = new z.errors.Error(message, code, response.status);
  error.status = response.status;
  return error;
};

// Cursor-paginated list endpoints return { data: [...], page: { limit, cursor, nextCursor } }.
const listData = (body) => (body && Array.isArray(body.data) ? body.data : []);

// Adds flat, easy-to-map copies of nested lead fields without removing the originals.
const flattenLead = (lead) => {
  if (!lead || typeof lead !== 'object') return lead;
  const profile = lead.profile || {};
  const contact = lead.contact || {};
  const signal = lead.signal || {};
  return {
    ...lead,
    name: profile.displayName ?? null,
    headline: profile.headline ?? null,
    location: profile.location ?? null,
    company: profile.currentCompany ?? null,
    profileUrl: profile.profileUrl ?? null,
    workEmail: contact ? contact.workEmail ?? null : null,
    personalEmail: contact ? contact.personalEmail ?? null : null,
    contactPhone: contact ? contact.contactPhone ?? null : null,
    signalSummary: signal ? signal.summary ?? null : null,
    signalWhyRelevant: signal ? signal.whyRelevant ?? null : null,
    signalTopic: signal ? signal.topic ?? null : null,
    signalOccurredAt: signal ? signal.occurredAt ?? null : null,
  };
};

module.exports = { BASE_URL, PATHS, pickParams, get, listData, flattenLead };
