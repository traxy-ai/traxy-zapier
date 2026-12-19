'use strict';

// OAuth bearer tokens are attached per MCP request in lib/mcp.js, so no global
// request middleware is needed.
module.exports = { befores: [], afters: [] };
