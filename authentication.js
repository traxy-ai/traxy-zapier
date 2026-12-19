'use strict';

const { callTool, unwrapList } = require('./lib/mcp');

// traxy MCP OAuth 2.1: authorization code with mandatory PKCE S256, public client
// (token_endpoint_auth_method "none"), rotating refresh tokens.
// Metadata: https://api.traxy.ai/.well-known/oauth-authorization-server
const AUTHORIZE_URL = 'https://api.traxy.ai/api/v1/mcp/oauth/authorize';
const TOKEN_URL = 'https://api.traxy.ai/api/v1/mcp/oauth/token';
const RESOURCE = 'https://api.traxy.ai/api/v1/mcp';

// Least set of scopes the triggers, searches, and actions in this integration use.
const SCOPES = [
  'workspace:read',
  'leads:read',
  'leads:contact_read',
  'leads:manage',
  'watchlist:read',
  'watchlist:manage',
  'agent:run',
  'campaigns:send',
  'campaigns:write',
].join(' ');

const clientId = (bundle) => {
  const id = process.env.CLIENT_ID || (bundle.authData && bundle.authData.client_id);
  if (!id) {
    throw new Error('CLIENT_ID is not set. Register the Zapier OAuth client with traxy and set CLIENT_ID.');
  }
  return id;
};

const form = (params) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v))
    .join('&');

const getAuthorizeUrl = (z, bundle) => {
  const params = {
    response_type: 'code',
    client_id: clientId(bundle),
    scope: SCOPES,
    resource: RESOURCE,
  };
  // Zapier appends redirect_uri and state, and adds PKCE parameters itself when enablePkce is true. If a future
  // platform version passes them in, forward them instead of dropping them.
  if (bundle.inputData.code_challenge) {
    params.code_challenge = bundle.inputData.code_challenge;
    params.code_challenge_method = bundle.inputData.code_challenge_method || 'S256';
  }
  return AUTHORIZE_URL + '?' + form(params);
};

const tokenRequest = async (z, body) => {
  const response = await z.request({
    url: TOKEN_URL,
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: form(body),
    skipThrowForStatus: true,
  });
  if (response.status >= 400) {
    const data = response.data && typeof response.data === 'object' ? response.data : {};
    const message = data.error_description || data.message || (data.error && data.error.message) || data.error || 'Token request failed.';
    throw new z.errors.Error('traxy sign-in failed: ' + message, 'AuthenticationError', response.status);
  }
  const data = response.data || {};
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
  };
};

const getAccessToken = async (z, bundle) =>
  tokenRequest(z, {
    grant_type: 'authorization_code',
    code: bundle.inputData.code,
    redirect_uri: bundle.inputData.redirect_uri,
    client_id: clientId(bundle),
    code_verifier: bundle.inputData.code_verifier,
    resource: RESOURCE,
  });

const refreshAccessToken = async (z, bundle) =>
  tokenRequest(z, {
    grant_type: 'refresh_token',
    refresh_token: bundle.authData.refresh_token,
    client_id: clientId(bundle),
  });

// Connection test: list the workspaces this connection can access.
const test = async (z, bundle) => {
  const payload = await callTool(z, bundle, 'traxy_list_workspaces', {});
  const workspaces = unwrapList(payload, ['data', 'workspaces']);
  const first = workspaces[0] || {};
  return {
    workspaces,
    workspaceId: first.id || first.workspaceId || null,
    workspaceName: first.name || first.workspaceName || null,
  };
};

const connectionLabel = (z, bundle) => {
  const data = bundle.inputData || {};
  if (data.workspaceName) return 'traxy: ' + data.workspaceName;
  if (data.workspaceId) return 'traxy workspace ' + String(data.workspaceId).slice(0, 8);
  return 'traxy workspace';
};

module.exports = {
  type: 'oauth2',
  oauth2Config: {
    authorizeUrl: getAuthorizeUrl,
    getAccessToken,
    refreshAccessToken,
    scope: SCOPES,
    autoRefresh: true,
    enablePkce: true,
  },
  test,
  connectionLabel,
};
