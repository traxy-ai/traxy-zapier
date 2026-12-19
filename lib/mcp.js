'use strict';

// Shared client for the traxy MCP server (https://api.traxy.ai/api/v1/mcp).
// MCP accepts only OAuth access tokens, never workspace API keys, so every call
// sends the OAuth access token Zapier stores for the connection.

const MCP_URL = 'https://api.traxy.ai/api/v1/mcp';
const PROTOCOL_VERSION = '2025-06-18';

let nextId = 1;

// Parses a Streamable HTTP response body that is either plain JSON or an SSE
// stream of "data:" frames, and returns the JSON-RPC message matching id.
const parseRpcBody = (response, id) => {
  const contentType = String((response.headers && (response.headers['content-type'] || response.headers['Content-Type'])) || '');
  let body = response.data;
  if (typeof body !== 'string') {
    if (body && typeof body === 'object') return body;
    body = response.content ? String(response.content) : '';
  }
  const text = String(body || '').trim();
  if (!text) return null;
  if (!contentType.includes('text/event-stream') && !/^(event:|data:|:)/.test(text)) {
    try {
      return JSON.parse(text);
    } catch (e) {
      // fall through to SSE parsing
    }
  }
  const messages = [];
  for (const block of text.split(/\r?\n\r?\n/)) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .join('\n');
    if (!data) continue;
    try {
      messages.push(JSON.parse(data));
    } catch (e) {
      // ignore non-JSON frames
    }
  }
  return messages.find((m) => m && m.id === id) || messages.find((m) => m && (m.result || m.error)) || null;
};

const errorMessage = (payload, fallback) => {
  if (!payload || typeof payload !== 'object') return fallback;
  const err = payload.error && typeof payload.error === 'object' ? payload.error : payload;
  return err.message || fallback;
};

const throwHttpError = (z, response) => {
  const status = response.status;
  if (status === 401) {
    throw new z.errors.RefreshAuthError('Your traxy connection expired. Zapier will refresh it, or reconnect traxy.');
  }
  const message = errorMessage(response.data, 'traxy returned status ' + status + '.');
  if (status === 403) {
    throw new z.errors.Error(message + ' Reconnect traxy and approve the requested permissions.', 'Forbidden', 403);
  }
  throw new z.errors.Error(message, 'traxy_http_' + status, status);
};

// Calls one MCP tool and returns its result payload (structuredContent when
// present, otherwise the JSON parsed from the first text content block).
const callTool = async (z, bundle, name, args = {}) => {
  const id = nextId++;
  const token = bundle && bundle.authData ? bundle.authData.access_token : null;
  const response = await z.request({
    url: MCP_URL,
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + (token || ''),
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': PROTOCOL_VERSION,
    },
    body: { jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: args } },
    skipThrowForStatus: true,
    throwForThrottlingEarly: false,
  });

  if (response.status >= 400) throwHttpError(z, response);

  const rpc = parseRpcBody(response, id);
  if (!rpc) {
    throw new z.errors.Error('traxy returned an empty response.', 'traxy_empty_response', 502);
  }
  if (rpc.error) {
    const code = rpc.error.code;
    throw new z.errors.Error(rpc.error.message || 'traxy rejected the request.', 'traxy_rpc_' + code, 400);
  }

  const result = rpc.result || {};
  const textBlock = Array.isArray(result.content) ? result.content.find((c) => c && c.type === 'text') : null;
  let payload = result.structuredContent;
  if (payload === undefined && textBlock) {
    try {
      payload = JSON.parse(textBlock.text);
    } catch (e) {
      payload = { text: textBlock.text };
    }
  }
  if (payload === undefined) payload = {};

  if (result.isError) {
    const err = payload && payload.error && typeof payload.error === 'object' ? payload.error : payload;
    const message = (err && (err.message || err.reason)) || (textBlock && textBlock.text) || 'traxy could not complete this step.';
    const next = err && err.next ? ' ' + err.next : '';
    throw new z.errors.Error(String(message) + next, (err && (err.code || err.reason)) || 'traxy_tool_error', 400);
  }
  return payload;
};

// Tool results sometimes wrap lists in { data: [...] }.
const unwrapList = (payload, keys = ['data']) => {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return [];
};

const unwrapObject = (payload) => {
  if (payload && typeof payload === 'object' && payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return payload.data;
  }
  return payload;
};

module.exports = { MCP_URL, PROTOCOL_VERSION, callTool, parseRpcBody, unwrapList, unwrapObject };
