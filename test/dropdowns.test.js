'use strict';
/* globals describe, it, expect, afterEach */

const zapier = require('zapier-platform-core');
const App = require('../index');
const samples = require('../lib/samples');
const { nock, HOST, PREFIX, authBundle, page } = require('./helpers');

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

afterEach(() => nock.cleanAll());

describe('hidden dropdown triggers', () => {
  it('lead_list returns id and name pairs', async () => {
    nock(HOST).get(`${PREFIX}/customer/leads`).query({ limit: '100' }).reply(200, page([samples.lead]));
    const results = await appTester(App.triggers.lead_list.operation.perform, { ...authBundle(), meta: { page: 0 } });
    expect(results).toEqual([{ id: samples.lead.id, name: 'Jordan Example' }]);
  });

  it('profile_list returns tracked profiles', async () => {
    nock(HOST).get(`${PREFIX}/customer/watchlist/profiles`).query({ limit: '100' }).reply(200, page([samples.watchlistProfile]));
    const results = await appTester(App.triggers.profile_list.operation.perform, { ...authBundle(), meta: { page: 0 } });
    expect(results).toEqual([{ id: samples.watchlistProfile.id, name: 'Example Creator' }]);
  });

  it('post_list returns posts sorted by date', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/analytics/posts`)
      .query({ limit: '100', sort: 'date', sortDirection: 'desc' })
      .reply(200, page([{ id: 'post-1', contentText: 'Hello from a post' }]));
    const results = await appTester(App.triggers.post_list.operation.perform, { ...authBundle(), meta: { page: 0 } });
    expect(results).toEqual([{ id: 'post-1', name: 'Hello from a post' }]);
  });

  it('ID input fields use dynamic dropdowns', () => {
    const leadId = App.searches.find_lead.operation.inputFields.find((f) => f.key === 'leadId');
    expect(leadId.dynamic).toBe('lead_list.id.name');
  });
});
