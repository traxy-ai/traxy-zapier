'use strict';
/* globals describe, it, expect, afterEach */

const zapier = require('zapier-platform-core');
const App = require('../index');
const samples = require('../lib/samples');
const { nock, HOST, PREFIX, authBundle, errorBody, page } = require('./helpers');

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

afterEach(() => nock.cleanAll());

const S = App.searches;

describe('searches', () => {
  it('find_lead returns the lead by id', async () => {
    nock(HOST).get(`${PREFIX}/customer/leads/${samples.lead.id}`).reply(200, { data: samples.lead });
    const results = await appTester(S.find_lead.operation.perform, authBundle({ leadId: samples.lead.id }));
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe(samples.lead.id);
    expect(results[0].headline).toBe('VP of Sales at Example Co');
  });

  it('find_lead returns an empty array on 404', async () => {
    nock(HOST).get(`${PREFIX}/customer/leads/missing`).reply(404, errorBody(404, 'not_found', 'Lead not found.'));
    const results = await appTester(S.find_lead.operation.perform, authBundle({ leadId: 'missing' }));
    expect(results).toEqual([]);
  });

  it('find_leads forwards filters and caps limit at 100', async () => {
    let query;
    nock(HOST)
      .get(`${PREFIX}/customer/leads`)
      .query((q) => {
        query = q;
        return true;
      })
      .reply(200, page([samples.lead]));
    const results = await appTester(S.find_leads.operation.perform, authBundle({ query: 'sales', companyNames: 'Example Co', limit: 500 }));
    expect(query).toEqual({ query: 'sales', companyNames: 'Example Co', limit: '100' });
    expect(results[0].name).toBe('Jordan Example');
  });

  it('find_lead_signals returns signals', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/leads/signals`)
      .query({ leadId: samples.lead.id, limit: '50' })
      .reply(200, page([samples.leadSignalRecord]));
    const results = await appTester(S.find_lead_signals.operation.perform, authBundle({ leadId: samples.lead.id }));
    expect(results[0].leadCompany).toBe('Example Co');
  });

  it('find_lead_engagements lists engagements for a lead', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/leads/${samples.lead.id}/engagements`)
      .query({ limit: '50', engagementType: 'LIKE' })
      .reply(200, page([samples.leadEngagement]));
    const results = await appTester(
      S.find_lead_engagements.operation.perform,
      authBundle({ leadId: samples.lead.id, engagementType: 'LIKE' }),
    );
    expect(results).toHaveLength(1);
    expect(results[0].leadId).toBe(samples.lead.id);
  });

  it('find_meetings lists attributed meetings', async () => {
    nock(HOST).get(`${PREFIX}/customer/meetings`).query({ limit: '50', targetType: 'PERSON' }).reply(200, page([samples.meeting]));
    const results = await appTester(S.find_meetings.operation.perform, authBundle({ targetType: 'PERSON' }));
    expect(results[0].companyName).toBe('Example Co');
  });

  it('find_post_qualified_leads lists leads for a post', async () => {
    nock(HOST).get(`${PREFIX}/customer/analytics/posts/post-1/qualified-leads`).query({ limit: '50' }).reply(200, page([samples.lead]));
    const results = await appTester(S.find_post_qualified_leads.operation.perform, authBundle({ postId: 'post-1' }));
    expect(results[0].id).toBe(samples.lead.id);
  });

  it('find_watchlist_profiles lists tracked profiles', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/watchlist/profiles`)
      .query({ limit: '50', entityType: 'PERSON' })
      .reply(200, { ...page([samples.watchlistProfile]), total: 1, totalByEntityType: { PERSON: 1, COMPANY: 0 } });
    const results = await appTester(S.find_watchlist_profiles.operation.perform, authBundle({ entityType: 'PERSON' }));
    expect(results[0].id).toBe(samples.watchlistProfile.id);
  });

  it('find_accounts lists account summaries', async () => {
    nock(HOST).get(`${PREFIX}/customer/account-reports`).query({ limit: '50', query: 'Example' }).reply(200, page([samples.accountReport]));
    const results = await appTester(S.find_accounts.operation.perform, authBundle({ query: 'Example' }));
    expect(results[0].accountName).toBe('Example Co');
  });

  it('turns a 401 into an authentication error', async () => {
    nock(HOST).get(`${PREFIX}/customer/account-reports`).query(true).reply(401, errorBody(401, 'invalid_api_key', 'Invalid API key.'));
    await expect(appTester(S.find_accounts.operation.perform, authBundle())).rejects.toThrow(/Invalid API key/);
  });

  it('has no creates because the public REST API is read-only', () => {
    expect(Object.keys(App.creates)).toHaveLength(0);
  });
});
