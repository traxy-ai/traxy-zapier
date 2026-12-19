'use strict';

const { PATHS, get, listData } = require('../lib/api');

// Hidden polling triggers that power dynamic dropdowns for ID input fields.
// Zapier passes the selected item's `id` (or the `dynamic` value field) to the action.

const cursorParam = async (z, bundle) => {
  if (bundle.meta && bundle.meta.page > 0) {
    const cursor = await z.cursor.get();
    return cursor ? { cursor } : {};
  }
  return {};
};

const rememberCursor = async (z, body) => {
  const next = body && body.page ? body.page.nextCursor : null;
  if (next) await z.cursor.set(next);
};

const hidden = (key, noun, label, perform) => ({
  key,
  noun,
  display: { label, description: `Lists ${noun.toLowerCase()}s for dropdown menus.`, hidden: true },
  operation: { type: 'polling', perform, canPaginate: true },
});

// GET /customer/leads (scope leads:read)
const leadList = async (z, bundle) => {
  const body = await get(z, PATHS.leads, { limit: 100, ...(await cursorParam(z, bundle)) });
  await rememberCursor(z, body);
  return listData(body)
    .filter((lead) => lead && lead.id)
    .map((lead) => ({
      id: lead.id,
      name: (lead.profile && (lead.profile.displayName || lead.profile.currentCompany)) || lead.id,
    }));
};

// GET /customer/watchlist/profiles (scope watchlist:read)
const profileList = async (z, bundle) => {
  const body = await get(z, PATHS.watchlistProfiles, { limit: 100, ...(await cursorParam(z, bundle)) });
  await rememberCursor(z, body);
  return listData(body)
    .map((item) => {
      const id = item && (item.id || item.monitoredProfileId);
      if (!id) return null;
      return { id, name: item.displayName || item.name || id };
    })
    .filter(Boolean);
};

// GET /customer/analytics/posts (scope analytics:read), newest first by date.
const postList = async (z, bundle) => {
  const body = await get(z, PATHS.analyticsPosts, {
    limit: 100,
    sort: 'date',
    sortDirection: 'desc',
    ...(await cursorParam(z, bundle)),
  });
  await rememberCursor(z, body);
  return listData(body)
    .map((item) => {
      const id = item && (item.id || item.postId);
      if (!id) return null;
      const text = item.contentText ? String(item.contentText).replace(/\s+/g, ' ').slice(0, 60) : null;
      return { id, name: item.title || text || item.postUrl || id };
    })
    .filter(Boolean);
};

module.exports = {
  leadList: hidden('lead_list', 'Lead', 'Lead List', leadList),
  profileList: hidden('profile_list', 'Tracked Profile', 'Tracked Profile List', profileList),
  postList: hidden('post_list', 'Post', 'Post List', postList),
};
