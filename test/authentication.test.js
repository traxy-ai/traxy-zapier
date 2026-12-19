'use strict';
/* globals describe, it, expect, afterEach */

const zapier = require('zapier-platform-core');
const App = require('../index');
const { nock, HOST, PREFIX, API_KEY, authBundle, errorBody, page } = require('./helpers');

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

afterEach(() => nock.cleanAll());

describe('custom auth', () => {
  it('sends the API key as a bearer token and returns a workspace connection label', async () => {
    let seenAuth;
    nock(HOST)
      .get(`${PREFIX}/customer/workspace-access`)
      .reply(function () {
        seenAuth = this.req.headers.authorization;
        return [200, { organizationId: '1234abcd-0000-4000-8000-000000000000', dataAccess: {}, usage: {} }];
      });

    const result = await appTester(App.authentication.test, authBundle());
    expect([].concat(seenAuth)[0]).toBe(`Bearer ${API_KEY}`);
    expect(result.connectionLabel).toBe('traxy workspace 1234abcd');
    const label = await appTester(App.authentication.connectionLabel, {
      ...authBundle(),
      inputData: result,
    });
    expect(label).toBe('traxy workspace 1234abcd');
  });

  it('falls back to the leads endpoint when the key lacks workspace:read', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/workspace-access`)
      .reply(403, errorBody(403, 'insufficient_scope', 'Missing scope.'));
    nock(HOST)
      .get(`${PREFIX}/customer/leads`)
      .query({ limit: '1' })
      .reply(200, page([]));

    const result = await appTester(App.authentication.test, authBundle());
    expect(result.connectionLabel).toBe('traxy workspace');
  });

  it('fails on an invalid API key', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/workspace-access`)
      .reply(401, errorBody(401, 'invalid_api_key', 'Invalid API key.'));

    await expect(appTester(App.authentication.test, authBundle())).rejects.toThrow(/Invalid API key/);
  });

  it('fails when no API key is supplied', async () => {
    await expect(
      appTester(App.authentication.test, { authData: { apiKey: '' }, inputData: {} }),
    ).rejects.toThrow(/API key/);
  });
});
