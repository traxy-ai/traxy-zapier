'use strict';

const nock = require('nock');

const HOST = 'https://api.traxy.ai';
const MCP_PATH = '/api/v1/mcp';

const authBundle = (inputData = {}) => ({ authData: { access_token: 'test_access_token', refresh_token: 'test_refresh_token' }, inputData });

// Captures tools/call requests and replies with a JSON or SSE JSON-RPC result.
const mockTool = (handler, { sse = false, status = 200 } = {}) => {
  const calls = [];
  nock(HOST)
    .post(MCP_PATH)
    .reply(function (uri, body) {
      const req = typeof body === 'string' ? JSON.parse(body) : body;
      calls.push({ req, headers: this.req.headers });
      if (status !== 200) return [status, { error: { message: 'Invalid MCP OAuth token.' } }];
      const out = handler(req.params.name, req.params.arguments || {});
      const rpc = out && out.rpc ? { jsonrpc: '2.0', id: req.id, ...out.rpc } : {
        jsonrpc: '2.0',
        id: req.id,
        result: out && out.isError
          ? { isError: true, content: [{ type: 'text', text: JSON.stringify(out.payload) }] }
          : { structuredContent: out, content: [{ type: 'text', text: JSON.stringify(out) }] },
      };
      if (sse) {
        return [200, 'event: message\ndata: ' + JSON.stringify(rpc) + '\n\n', { 'Content-Type': 'text/event-stream' }];
      }
      return [200, rpc, { 'Content-Type': 'application/json' }];
    })
    .persist();
  return calls;
};

module.exports = { nock, HOST, MCP_PATH, authBundle, mockTool };
