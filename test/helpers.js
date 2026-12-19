'use strict';

const nock = require('nock');

const HOST = 'https://api.traxy.ai';
const PREFIX = '/api/v1';

const API_KEY = 'test_key_placeholder';
const authBundle = (inputData = {}) => ({ authData: { apiKey: API_KEY }, inputData });

const errorBody = (status, code, message) => ({
  error: { code, message, status, request_id: 'req_test' },
});

const page = (data, nextCursor = null) => ({
  data,
  page: { limit: 100, cursor: null, nextCursor },
});

module.exports = { nock, HOST, PREFIX, API_KEY, authBundle, errorBody, page };
