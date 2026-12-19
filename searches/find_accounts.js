'use strict';

const { withDropdowns } = require('../lib/dropdowns');

const { PATHS, get, listData, pickParams } = require('../lib/api');
const { optionalSearchFiltersCopy } = require('../lib/fields');
const samples = require('../lib/samples');

const inputFields = [
  optionalSearchFiltersCopy('find_accounts_filters_note', 'accounts'),
  { key: 'query', label: 'Filter by Keyword', type: 'string', helpText: 'Optional. Free-text search across account names.' },
  { key: 'minIcpMatchPercent', label: 'Filter by Minimum Average ICP Match (%)', type: 'integer', helpText: 'Optional. Only return accounts with an average ICP match at or above this percent (0 to 100).' },
  { key: 'maxIcpMatchPercent', label: 'Filter by Maximum Average ICP Match (%)', type: 'integer', helpText: 'Optional. Only return accounts with an average ICP match at or below this percent (0 to 100).' },
  { key: 'dateFrom', label: 'Filter by Date From', type: 'datetime', helpText: 'Optional. Inclusive start of the date range.' },
  { key: 'dateTo', label: 'Filter by Date To', type: 'datetime', helpText: 'Optional. Inclusive end of the date range.' },
  {
    key: 'sort',
    label: 'Sort By',
    type: 'string',
    choices: {
      latestSignalAt: 'Latest signal',
      leadCount: 'Lead count',
      averageIcpMatchPercent: 'Average ICP match percent',
      accountName: 'Account name',
    },
    default: 'latestSignalAt',
  },
  { key: 'sortDirection', label: 'Sort Direction', type: 'string', choices: { asc: 'Ascending', desc: 'Descending' }, default: 'desc' },
  { key: 'limit', label: 'Limit', type: 'integer', helpText: 'Maximum number of results to return (1 to 100). Defaults to 50.' },
];
const KEYS = ['query', 'minIcpMatchPercent', 'maxIcpMatchPercent', 'dateFrom', 'dateTo', 'sort', 'sortDirection'];

// GET /customer/account-reports (scope leads:read)
const perform = async (z, bundle) => {
  const params = pickParams(bundle.inputData, KEYS);
  const limit = Number(bundle.inputData.limit);
  params.limit = Number.isFinite(limit) && limit >= 1 ? Math.min(Math.floor(limit), 100) : 50;
  const body = await get(z, PATHS.accountReports, params);
  return listData(body).map((item, index) => ({
    ...item,
    id: item && (item.id || item.accountId) ? item.id || item.accountId : `account_${index}`,
  }));
};

module.exports = {
  key: 'find_accounts',
  noun: 'Account',
  display: {
    label: 'Find Accounts',
    description: 'Finds company-level account summaries derived from visible active traxy leads.',
  },
  operation: {
    perform,
    inputFields,
    sample: samples.accountReport,
    outputFields: [
      { key: 'id', label: 'Account ID', type: 'string', primary: true },
      { key: 'accountName', label: 'Account Name', type: 'string' },
      { key: 'leadCount', label: 'Lead Count', type: 'integer' },
      { key: 'latestSignalAt', label: 'Latest Signal At', type: 'datetime' },
    ],
  },
};
