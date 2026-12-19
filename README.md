# traxy for Zapier

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Zapier Platform CLI integration for [traxy](https://traxy.ai), the AI GTM engine for B2B teams. Start Zaps when new leads, lead signals, or attributed meetings show up in your traxy workspace, and look up leads, signals, engagements, meetings, accounts, and tracked profiles from any Zap.

Built with `zapier-platform-core` and `zapier-platform-cli` against the public traxy Customer REST API (`https://api.traxy.ai/api/v1`), as documented at [docs.traxy.ai/api-reference](https://docs.traxy.ai/api-reference).

,"## Authentication

v2.0.0 connects with traxy OAuth2 (authorization code with PKCE, refresh tokens) and calls the traxy MCP server at `https://api.traxy.ai/api/v1/mcp`. Set the Zapier environment variable `CLIENT_ID` to the client id returned when the Zapier OAuth client is registered with traxy. traxy registers public clients, so no client secret is needed.

Earlier 1.x versions used a workspace API key:

Custom API key authentication. A workspace admin creates a key in traxy under **Integrations** > **API**. The key is sent as a bearer token:

```http
Authorization: Bearer trxy_live_...
```

Recommended scopes: `leads:read` (leads, signals, engagements, meetings, accounts), `workspace:read` (connection label), `watchlist:read` (tracked profiles), and `analytics:read` (qualified leads for a post). Add `leads:contact_read` if you want saved contact details and LinkedIn profile URLs; without it those fields are empty.

The connection test calls `GET /customer/workspace-access` and labels the connection `traxy workspace <id prefix>`. If the key is valid but lacks `workspace:read`, it falls back to `GET /customer/leads?limit=1`.

## Triggers (polling)

| Key | Name | Endpoint |
| - | - | - |
| `new_lead` | New Lead | `GET /customer/leads` |
| `new_lead_signal` | New Lead Signal | `GET /customer/leads/signals` |
| `new_meeting` | New Attributed Meeting | `GET /customer/meetings` |

Three hidden polling triggers (`lead_list`, `profile_list`, `post_list`) power the dynamic dropdowns on ID fields.

### Instant lead delivery with webhooks

traxy can also push signed lead events to a Zapier webhook URL. In traxy, open **Integrations** > **Zapier**, paste the HTTPS URL from a "Webhooks by Zapier" Catch Hook step, and connect an audience through **Routes**. See [docs.traxy.ai/integrations/zapier](https://docs.traxy.ai/integrations/zapier). The public REST API does not document webhook subscription endpoints, so this integration uses polling triggers plus that built-in outbound webhook option.

## Searches

| Key | Name | Endpoint |
| - | - | - |
| `find_lead` | Find Lead | `GET /customer/leads/{leadId}` |
| `find_leads` | Find Leads | `GET /customer/leads` |
| `find_lead_signals` | Find Lead Signals | `GET /customer/leads/signals` |
| `find_lead_engagements` | Find Lead Engagements | `GET /customer/leads/{leadId}/engagements` |
| `find_meetings` | Find Attributed Meetings | `GET /customer/meetings` |
| `find_post_qualified_leads` | Find Qualified Leads for Post | `GET /customer/analytics/posts/{postId}/qualified-leads` |
| `find_tracked_profiles` | Find Tracked Profiles | MCP `traxy_list_watchlist_profiles` |
| `find_accounts` | Find Accounts | `GET /customer/account-reports` |

## Actions (creates)

None. The public traxy Customer REST API is read-only, so there are no verified write endpoints to expose as Zapier actions.

## Development

```bash
npm install
npm test               # Jest unit tests with mocked HTTP (auth, triggers, searches)
npx zapier validate    # Zapier integration checks
npx zapier build       # builds build/build.zip
```

`npx zapier` is a local alias for the `zapier-platform` binary shipped by `zapier-platform-cli`.

## Deploy checklist (once signed into Zapier)

Run these from the repository root after `npm install`:

1. `npx zapier login` (sign in to the Zapier developer account)
2. `npx zapier register "traxy"` (creates the integration in that account and writes `.zapierapprc`)
3. `npx zapier push` (builds and uploads the current version)

If the global CLI is installed (`npm install -g zapier-platform-cli`), the same steps work as `zapier login`, `zapier register "traxy"`, and `zapier push` when the `zapier` command is available, or with `zapier-platform` otherwise.

After pushing, invite testers or submit the integration for Zapier review from the Zapier developer platform.

## License

[MIT](LICENSE)
