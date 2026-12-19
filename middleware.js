'use strict';

// Sends the traxy workspace API key as a bearer token:
// Authorization: Bearer trxy_live_... (https://docs.traxy.ai/api-reference/authentication)
const includeApiKey = (request, z, bundle) => {
  request.headers = request.headers || {};
  request.headers.Accept = 'application/json';
  const apiKey = bundle.authData && bundle.authData.apiKey;
  if (apiKey) {
    request.headers.Authorization = `Bearer ${String(apiKey).trim()}`;
  }
  return request;
};

module.exports = { befores: [includeApiKey], afters: [] };
