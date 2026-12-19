'use strict';
/* globals describe, it, expect, afterEach, beforeEach */

const zapier = require('zapier-platform-core');
const App = require('../index');

// Modules kept in the repo for v2.1.0 but not registered in lean v2.0.1.
const deferred = {
  newLeadSignal: require('../triggers/new_lead_signal'),
  newMeeting: require('../triggers/new_meeting'),
  newInboxConversation: require('../triggers/new_inbox_conversation'),
  findLeads: require('../searches/find_leads'),
  findTrackedProfiles: require('../searches/find_tracked_profiles'),
  findCampaigns: require('../searches/find_campaigns'),
  dropdowns: require('../triggers/dropdowns'),
  actions: require('../creates/actions'),
};
const samples = require('../lib/samples');
const { parseRpcBody } = require('../lib/mcp');
const { nock, HOST, authBundle, mockTool } = require('./helpers');

const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

beforeEach(() => {
  process.env.CLIENT_ID = 'test_client';
});
afterEach(() => nock.cleanAll());

const visible = (group) => Object.keys(group).filter((k) => !(group[k].display && group[k].display.hidden));

describe('app lineup', () => {
  it('v2.0.1 registers only the 4 core items plus 2 hidden dropdowns', () => {
    expect(visible(App.triggers).sort()).toEqual(['new_lead']);
    expect(Object.keys(App.triggers).sort()).toEqual(['campaign_list', 'lead_list', 'new_lead']);
    expect(App.triggers.lead_list.display.hidden).toBe(true);
    expect(App.triggers.campaign_list.display.hidden).toBe(true);
    expect(Object.keys(App.searches).sort()).toEqual(['find_lead']);
    expect(Object.keys(App.creates).sort()).toEqual(['add_lead', 'add_leads_to_campaign']);
  });

  it('keeps OAuth2 authentication and middleware wired', () => {
    expect(App.version).toBe('2.0.1');
    expect(App.authentication.type).toBe('oauth2');
    expect(Array.isArray(App.beforeRequest)).toBe(true);
    expect(Array.isArray(App.afterResponse)).toBe(true);
  });

  it('starts every trigger Configure screen with an optional filters note', () => {
    for (const key of visible(App.triggers)) {
      const fields = App.triggers[key].operation.inputFields;
      expect(fields[0].type).toBe('copy');
      expect(fields[0].helpText).toMatch(/Optional filters/);
      const filters = fields.slice(1);
      expect(filters.length).toBeLessThanOrEqual(4);
      for (const f of filters) expect(f.label.startsWith('Filter by ')).toBe(true);
    }
  });

  it('uses lowercase traxy and no em dashes in user-facing copy', () => {
    const text = JSON.stringify({ a: App.authentication, t: App.triggers, s: App.searches, c: App.creates });
    expect(text.includes('\u2014')).toBe(false);
    expect(/Traxy/.test(text)).toBe(false);
  });
});

describe('oauth2 authentication', () => {
  const cfg = App.authentication.oauth2Config;

  it('is OAuth2 with PKCE and automatic refresh', () => {
    expect(App.authentication.type).toBe('oauth2');
    expect(cfg.enablePkce).toBe(true);
    expect(cfg.autoRefresh).toBe(true);
    expect(cfg.scope).toContain('leads:manage');
    expect(cfg.scope).toContain('campaigns:send');
  });

  it('builds the traxy authorize URL', () => {
    const url = cfg.authorizeUrl(null, { inputData: { redirect_uri: 'https://zapier.com/dashboard/auth/oauth/return/App253651CLIAPI/', state: 'xyz' }, authData: {} });
    expect(url.startsWith('https://api.traxy.ai/api/v1/mcp/oauth/authorize?')).toBe(true);
    expect(url).toContain('client_id=test_client');
    expect(url).not.toContain('state=');
    expect(url).toContain('resource=' + encodeURIComponent('https://api.traxy.ai/api/v1/mcp'));
  });

  it('exchanges the code with the PKCE verifier and refreshes tokens', async () => {
    let exchange;
    nock(HOST)
      .post('/api/v1/mcp/oauth/token', (body) => {
        exchange = body;
        return true;
      })
      .reply(200, { access_token: 'a1', refresh_token: 'r1', token_type: 'Bearer' });
    const tokens = await appTester(cfg.getAccessToken, {
      inputData: { code: 'code1', redirect_uri: 'https://zapier.com/cb', code_verifier: 'v'.repeat(43) },
      authData: {},
    });
    expect(tokens).toEqual({ access_token: 'a1', refresh_token: 'r1' });
    expect(exchange.grant_type).toBe('authorization_code');
    expect(exchange.code_verifier).toBe('v'.repeat(43));
    expect(exchange.client_id).toBe('test_client');

    let refresh;
    nock(HOST)
      .post('/api/v1/mcp/oauth/token', (body) => {
        refresh = body;
        return true;
      })
      .reply(200, { access_token: 'a2', refresh_token: 'r2' });
    const refreshed = await appTester(cfg.refreshAccessToken, authBundle());
    expect(refreshed.access_token).toBe('a2');
    expect(refresh).toMatchObject({ grant_type: 'refresh_token', refresh_token: 'test_refresh_token' });
  });

  it('tests the connection through traxy_list_workspaces and labels it', async () => {
    const calls = mockTool(() => ({ workspaces: [{ id: 'ws-123456789', name: 'Example Workspace' }] }));
    const result = await appTester(App.authentication.test, authBundle());
    expect(calls[0].req.params.name).toBe('traxy_list_workspaces');
    expect(result.workspaceName).toBe('Example Workspace');
    const label = await appTester(App.authentication.connectionLabel, { ...authBundle(), inputData: result });
    expect(label).toBe('traxy: Example Workspace');
  });
});

describe('MCP client', () => {
  it('parses SSE data frames', () => {
    const body = 'event: message\ndata: {"jsonrpc":"2.0","id":7,"result":{"ok":true}}\n\n';
    expect(parseRpcBody({ data: body, headers: { 'content-type': 'text/event-stream' } }, 7).result).toEqual({ ok: true });
  });

  it('sends the bearer token and reads SSE tool results', async () => {
    const calls = mockTool(() => ({ data: [samples.lead] }), { sse: true });
    const results = await appTester(App.triggers.new_lead.operation.perform, authBundle({}));
    expect([].concat(calls[0].headers.authorization)[0]).toBe('Bearer test_access_token');
    expect(results[0].name).toBe('Jordan Example');
  });

  it('reads JSON tool results returned as text content', async () => {
    nock(HOST)
      .post('/api/v1/mcp')
      .reply(200, (uri, body) => ({ jsonrpc: '2.0', id: body.id, result: { content: [{ type: 'text', text: JSON.stringify({ data: [samples.lead] }) }] } }));
    const results = await appTester(App.triggers.new_lead.operation.perform, authBundle({}));
    expect(results).toHaveLength(1);
  });

  it('raises a refresh error on 401', async () => {
    mockTool(() => ({}), { status: 401 });
    // Zapier core turns a 401 on an OAuth2 app with autoRefresh into RefreshAuthError,
    // which makes Zapier refresh the token and retry the step.
    const err = await appTester(App.triggers.new_lead.operation.perform, authBundle({})).catch((e) => e);
    expect(err).toBeInstanceOf(Error);
    expect(err.name + ' ' + err.message).toMatch(/RefreshAuthError|expired|refresh/i);
  });

  it('surfaces tool errors with their message', async () => {
    mockTool(() => ({ isError: true, payload: { error: { message: 'Lead not editable.', next: 'Pick another lead.' } } }));
    await expect(appTester(deferred.actions.addLeadNote.operation.perform, authBundle({ leadId: samples.lead.id, body: 'x' }))).rejects.toThrow(/Lead not editable. Pick another lead./);
  });
});

describe('triggers', () => {
  it('new_lead forwards filters to traxy_list_leads', async () => {
    const calls = mockTool(() => ({ data: [samples.lead] }));
    const results = await appTester(App.triggers.new_lead.operation.perform, authBundle({ tier: 'QUALIFIED', minIcpMatchPercent: '70' }));
    expect(calls[0].req.params).toEqual({ name: 'traxy_list_leads', arguments: { limit: 100, tier: 'QUALIFIED', minIcpMatchPercent: 70 } });
    expect(results[0].company).toBe('Example Co');
  });

  it('new_lead_signal calls traxy_list_lead_signals', async () => {
    const calls = mockTool(() => ({ data: [samples.leadSignalRecord] }));
    const results = await appTester(deferred.newLeadSignal.operation.perform, authBundle({ engagementType: 'COMMENT' }));
    expect(calls[0].req.params.name).toBe('traxy_list_lead_signals');
    expect(results[0].leadName).toBe('Jordan Example');
  });

  it('new_meeting calls traxy_list_meetings', async () => {
    const calls = mockTool(() => ({ data: [samples.meeting] }));
    const results = await appTester(deferred.newMeeting.operation.perform, authBundle({ range: '7d' }));
    expect(calls[0].req.params.arguments).toMatchObject({ range: '7d' });
    expect(results[0].companyDomain).toBe('example.com');
  });

  it('new_inbox_conversation uses the conversation id', async () => {
    const calls = mockTool(() => ({ data: [samples.conversation] }));
    const results = await appTester(deferred.newInboxConversation.operation.perform, authBundle({ channel: 'LINKEDIN' }));
    expect(calls[0].req.params).toEqual({ name: 'traxy_list_inbox_conversations', arguments: { limit: 50, view: 'ALL', channel: 'LINKEDIN' } });
    expect(results[0].id).toBe(samples.conversation.conversationId);
    expect(results[0].leadName).toBe('Jordan Example');
  });

  it('dropdowns list leads, profiles, campaigns, and approvals', async () => {
    mockTool((name) => {
      if (name === 'traxy_list_leads') return { data: [samples.lead] };
      if (name === 'traxy_list_watchlist_profiles') return { data: [samples.watchlistProfile] };
      if (name === 'traxy_get_campaign_context') return { campaigns: [{ campaignId: samples.campaign.id, title: 'Launch', running: true }] };
      return { approvals: [{ approvalId: 'ap1', revision: 2, lead: { name: 'Jordan Example' }, campaignTitle: 'Launch' }] };
    });
    expect(await appTester(App.triggers.lead_list.operation.perform, authBundle())).toEqual([{ id: samples.lead.id, name: 'Jordan Example' }]);
    expect(await appTester(deferred.dropdowns.profileList.operation.perform, authBundle())).toEqual([{ id: samples.watchlistProfile.id, name: 'Example Creator' }]);
    expect(await appTester(App.triggers.campaign_list.operation.perform, authBundle())).toEqual([{ id: samples.campaign.id, name: 'Launch (on)' }]);
    expect((await appTester(deferred.dropdowns.approvalList.operation.perform, authBundle()))[0].name).toBe('Jordan Example in Launch');
  });
});

describe('searches', () => {
  it('find_lead returns a lead and an empty array when missing', async () => {
    mockTool((name, args) => (args.leadId === 'missing' ? { isError: true, payload: { error: { code: 'not_found', message: 'Lead not found.' } } } : { data: samples.lead }));
    expect((await appTester(App.searches.find_lead.operation.perform, authBundle({ leadId: samples.lead.id })))[0].id).toBe(samples.lead.id);
    expect(await appTester(App.searches.find_lead.operation.perform, authBundle({ leadId: 'missing' }))).toEqual([]);
  });

  it('find_leads caps the limit', async () => {
    const calls = mockTool(() => ({ data: [samples.lead] }));
    await appTester(deferred.findLeads.operation.perform, authBundle({ query: 'sales', limit: 500 }));
    expect(calls[0].req.params.arguments).toEqual({ query: 'sales', limit: 100 });
  });

  it('find_tracked_profiles lists profiles', async () => {
    const calls = mockTool(() => ({ data: [samples.watchlistProfile] }));
    const results = await appTester(deferred.findTrackedProfiles.operation.perform, authBundle({ entityType: 'PERSON' }));
    expect(calls[0].req.params.name).toBe('traxy_list_watchlist_profiles');
    expect(results[0].id).toBe(samples.watchlistProfile.id);
  });

  it('find_campaigns filters by name and status', async () => {
    mockTool(() => ({ campaigns: [
      { campaignId: 'c1', title: 'LinkedIn founders', running: true },
      { campaignId: 'c2', title: 'Email founders', running: false },
      { campaignId: 'c3', title: 'Webinar', running: true },
    ] }));
    const results = await appTester(deferred.findCampaigns.operation.perform, authBundle({ query: 'founders', status: 'ON' }));
    expect(results.map((c) => c.id)).toEqual(['c1']);
  });
});

describe('actions', () => {
  const run = (key, input) => appTester((App.creates[key] || Object.values(deferred.actions).find((a) => a.key === key)).operation.perform, authBundle(input));

  it('add_lead sends the LinkedIn URL', async () => {
    const calls = mockTool(() => ({ outcome: 'ADDED', leadId: samples.lead.id }));
    const out = await run('add_lead', { linkedinUrl: 'https://www.linkedin.com/in/example/' });
    expect(calls[0].req.params).toEqual({ name: 'traxy_add_lead', arguments: { linkedinUrl: 'https://www.linkedin.com/in/example/' } });
    expect(out.outcome).toBe('ADDED');
  });

  it('add_lead can import as-is with known details', async () => {
    const calls = mockTool(() => ({ outcome: 'ADDED' }));
    await run('add_lead', { linkedinUrl: 'https://www.linkedin.com/in/example/', addAsIs: true, firstName: 'Jordan' });
    expect(calls[0].req.params.arguments).toEqual({ addAsIs: true, linkedinUrls: [{ linkedinUrl: 'https://www.linkedin.com/in/example/', firstName: 'Jordan' }] });
  });

  it('add_leads_to_campaign splits lead IDs', async () => {
    const calls = mockTool(() => ({ counts: { added: 2 } }));
    await run('add_leads_to_campaign', { campaignId: 'c1', leadIds: 'l1, l2' });
    expect(calls[0].req.params.arguments).toEqual({ campaignId: 'c1', leads: [{ leadId: 'l1' }, { leadId: 'l2' }] });
  });

  it('turn_campaign_off disables the campaign', async () => {
    const calls = mockTool(() => ({ status: 'OFF' }));
    await run('turn_campaign_off', { campaignId: 'c1' });
    expect(calls[0].req.params.arguments).toEqual({ campaignId: 'c1', enabled: false });
  });

  it('approve_campaign_message looks up the revision', async () => {
    const calls = mockTool((name) => (name === 'traxy_list_campaign_approvals' ? { approvals: [{ approvalId: 'ap1', revision: 3 }] } : { status: 'APPROVED' }));
    await run('approve_campaign_message', { approvalId: 'ap1', decision: 'APPROVE' });
    expect(calls[1].req.params).toEqual({ name: 'traxy_decide_campaign_approval', arguments: { approvalId: 'ap1', expectedRevision: 3, decision: 'APPROVE' } });
  });

  it('update_lead_status confirms Done', async () => {
    const calls = mockTool(() => ({ status: 'updated' }));
    await run('update_lead_status', { leadId: 'l1', action: 'done' });
    expect(calls[0].req.params.arguments).toEqual({ leadId: 'l1', action: 'done', confirmDone: true });
  });

  it('tag_lead adds tags', async () => {
    const calls = mockTool(() => ({ updatedLeadCount: 1 }));
    await run('tag_lead', { leadId: 'l1', addTags: 'Event, Webinar' });
    expect(calls[0].req.params.arguments).toEqual({ leadIds: ['l1'], add: ['Event', 'Webinar'] });
  });

  it('add_lead_note sends body and title', async () => {
    const calls = mockTool(() => ({ id: 'n1' }));
    await run('add_lead_note', { leadId: 'l1', body: 'Met at event', title: 'Event' });
    expect(calls[0].req.params.arguments).toEqual({ leadId: 'l1', body: 'Met at event', title: 'Event' });
  });

  it('track_profile_or_company routes people and companies', async () => {
    const calls = mockTool(() => ({ results: [] }));
    await run('track_profile_or_company', { trackType: 'PERSON', linkedinUrl: 'https://www.linkedin.com/in/example/' });
    await run('track_profile_or_company', { trackType: 'COMPANY', linkedinUrl: 'example.com', companyRelationship: 'COMPETITOR' });
    expect(calls[0].req.params).toEqual({
      name: 'traxy_track_profiles',
      arguments: { profiles: [{ linkedinUrl: 'https://www.linkedin.com/in/example/' }], profileType: 'CUSTOM', customRelationshipLabel: 'Tracked from Zapier' },
    });
    expect(calls[1].req.params).toEqual({ name: 'traxy_track_companies', arguments: { companies: [{ reference: 'example.com', relationship: 'COMPETITOR' }] } });
  });

  it('add_to_do_not_contact sends kind and value', async () => {
    const calls = mockTool(() => ({ outcome: 'ADDED' }));
    await run('add_to_do_not_contact', { kind: 'EMAIL', value: 'jordan@example.com' });
    expect(calls[0].req.params.arguments).toEqual({ kind: 'EMAIL', value: 'jordan@example.com' });
  });

  it('block_company sends domain entries', async () => {
    const calls = mockTool(() => ({ results: [] }));
    await run('block_company', { domains: 'example.com, example.org' });
    expect(calls[0].req.params).toEqual({ name: 'traxy_add_company_blocklist', arguments: { entries: [{ domain: 'example.com' }, { domain: 'example.org' }] } });
  });
});
