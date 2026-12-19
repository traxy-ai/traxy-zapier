'use strict';
/* globals describe, it, expect */

const App = require('../index');

const keys = (fields) => fields.filter((f) => f.type !== 'copy').map((f) => f.key);

describe('Configure screens', () => {
  const triggers = {
    new_lead: ['tier', 'minIcpMatchPercent', 'query'],
    new_lead_signal: ['engagementType', 'monitoredProfileId', 'minIcpMatchPercent', 'disposition'],
    new_meeting: ['range', 'targetType', 'leadId'],
  };

  for (const [key, expected] of Object.entries(triggers)) {
    it(key + ' starts with an optional filters note and keeps only the clean filters', () => {
      const fields = App.triggers[key].operation.inputFields;
      expect(fields[0].type).toBe('copy');
      expect(fields[0].helpText).toMatch(/^\*\*Optional filters:\*\* Leave all fields blank to trigger on every new /);
      expect(keys(fields)).toEqual(expected);
      for (const f of fields.slice(1)) {
        expect(f.required).toBeFalsy();
        expect(f.label.startsWith('Filter by ')).toBe(true);
        expect(f.helpText.startsWith('Optional.')).toBe(true);
      }
    });
  }

  it('keeps all 3 triggers and 8 searches', () => {
    expect(Object.keys(App.triggers).filter((k) => !App.triggers[k].display.hidden)).toHaveLength(3);
    expect(Object.keys(App.searches)).toHaveLength(8);
  });

  it('keeps required lookup fields on searches', () => {
    const req = (s) => App.searches[s].operation.inputFields.filter((f) => f.required).map((f) => f.key);
    expect(req('find_lead')).toEqual(['leadId']);
    expect(req('find_lead_engagements')).toEqual(['leadId']);
    expect(req('find_post_qualified_leads')).toEqual(['postId']);
  });

  it('removes duplicate comma-separated filters from searches', () => {
    for (const s of Object.values(App.searches)) {
      const k = keys(s.operation.inputFields);
      expect(k).not.toContain('engagementTypes');
      expect(k).not.toContain('leadTiers');
    }
  });

  it('uses no em dashes in labels, help text, or descriptions', () => {
    const text = JSON.stringify({ t: App.triggers, s: App.searches });
    expect(text.includes('\u2014')).toBe(false);
    expect(/Traxy/.test(text)).toBe(false);
  });
});
