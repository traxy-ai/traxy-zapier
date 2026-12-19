'use strict';
/* globals describe, it, expect, afterEach */

const zapier = require('zapier-platform-core');
const App = require('../index');
const samples = require('../lib/samples');
const { nock, HOST, PREFIX, authBundle, errorBody, page } = require('./helpers');

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

afterEach(() => nock.cleanAll());

describe('triggers', () => {
  it('new_lead returns flattened leads and forwards documented filters', async () => {
    let query;
    nock(HOST)
      .get(`${PREFIX}/customer/leads`)
      .query((q) => {
        query = q;
        return true;
      })
      .reply(200, page([samples.lead, { profile: {} }]));

    const results = await appTester(App.triggers.new_lead.operation.perform, authBundle({ tier: 'QUALIFIED', minIcpMatchPercent: 70 }));
    expect(query).toEqual({ limit: '100', tier: 'QUALIFIED', minIcpMatchPercent: '70' });
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe(samples.lead.id);
    expect(results[0].name).toBe('Jordan Example');
    expect(results[0].company).toBe('Example Co');
    expect(results[0].workEmail).toBe('jordan@example.com');
    expect(results[0].profile.displayName).toBe('Jordan Example');
  });

  it('new_lead_signal returns signal records with lead convenience fields', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/leads/signals`)
      .query({ limit: '100', engagementType: 'COMMENT' })
      .reply(200, page([samples.leadSignalRecord]));

    const results = await appTester(App.triggers.new_lead_signal.operation.perform, authBundle({ engagementType: 'COMMENT' }));
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe(samples.leadSignalRecord.id);
    expect(results[0].leadId).toBe(samples.lead.id);
    expect(results[0].leadName).toBe('Jordan Example');
  });

  it('new_meeting returns attributed meetings', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/meetings`)
      .query({ limit: '100', range: '7d' })
      .reply(200, page([samples.meeting]));

    const results = await appTester(App.triggers.new_meeting.operation.perform, authBundle({ range: '7d' }));
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe(samples.meeting.id);
    expect(results[0].leadName).toBe('Jordan Example');
    expect(results[0].companyDomain).toBe('example.com');
  });

  it('surfaces traxy API errors with their message', async () => {
    nock(HOST)
      .get(`${PREFIX}/customer/leads`)
      .query(true)
      .reply(429, errorBody(429, 'rate_limited', 'Too many requests.'));

    await expect(appTester(App.triggers.new_lead.operation.perform, authBundle())).rejects.toThrow(/Too many requests/);
  });
});
