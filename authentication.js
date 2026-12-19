'use strict';

const { PATHS, get, listData } = require('./lib/api');

// Verifies the API key against the documented Customer REST API.
// GET /customer/workspace-access needs the workspace:read scope. If the key is valid
// but lacks that scope (403), fall back to GET /customer/leads?limit=1 (leads:read).
// A 401 means the key itself is invalid, expired, or revoked.
const test = async (z, bundle) => {
  const apiKey = (bundle.authData.apiKey || '').trim();
  if (!apiKey) {
    throw new z.errors.Error('Enter your traxy API key.', 'AuthenticationError', 401);
  }

  try {
    const access = await get(z, PATHS.workspaceAccess);
    const organizationId = access && access.organizationId ? String(access.organizationId) : null;
    return {
      organizationId,
      connectionLabel: organizationId
        ? `traxy workspace ${organizationId.slice(0, 8)}`
        : 'traxy workspace',
    };
  } catch (error) {
    if (error.status !== 403) {
      throw error;
    }
  }

  const leads = await get(z, PATHS.leads, { limit: 1 });
  listData(leads);
  return { organizationId: null, connectionLabel: 'traxy workspace' };
};

const connectionLabel = (z, bundle) =>
  (bundle.inputData && bundle.inputData.connectionLabel) || 'traxy workspace';

module.exports = {
  type: 'custom',
  fields: [
    {
      key: 'apiKey',
      label: 'API Key',
      type: 'password',
      required: true,
      helpText:
        'Create a workspace API key in traxy under **Integrations** > **API** (workspace admin). Include the `leads:read` scope, plus `leads:contact_read` if you want saved contact details and LinkedIn profile URLs. See the [REST quickstart](https://docs.traxy.ai/api-reference/quickstart).',
    },
  ],
  test,
  connectionLabel,
};
