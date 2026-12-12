/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function load(file, imports = {}) {
  const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require: (name) => imports[name] ?? require(name), BigInt, Date, Number, String });
  return exports;
}

const money = load('src/lib/deal-money.ts');
const validation = load('src/lib/validation/deal.ts', { '@/lib/deal-money': money });
const dealErrors = load('src/lib/deal-errors.ts');

const updatedDeal = {
  id: 'DEAL-1', leadId: 'LEAD-1', customerId: 'CUST-1', propertyId: 'MAD-0001',
  propertyTitle: 'Test property', customerName: 'Test customer',
  dealValue: '4500000.00', brokerageDue: '4000000.00', brokerageReceived: '3500000.00',
  paymentStatus: 'partially-paid', closingDate: '2026-12-01',
  receiptNumber: 'RCPT-1', notes: 'note',
};
const stats = {
  totalDeals: 1, lifetimeReceived: '3500000.00', monthReceived: '3500000.00',
  pendingBrokerage: '500000.00', pendingDeals: 1,
};
let rpcCalls = [];
let rpcError = null;
let authorized = true;
let queryCalls = [];
const queries = {
  getBrokerDealById: async (id) => { queryCalls.push(['byId', id]); return id === updatedDeal.id ? updatedDeal : null; },
  getBrokerDealStats: async () => { queryCalls.push(['stats']); return stats; },
  getBrokerDealPage: async (filters) => { queryCalls.push(['page', filters]); return { deals: [updatedDeal], page: filters.page, pageSize: 25, matchingTotal: 1, total: 1 }; },
};

const actions = load('src/app/admin/(dashboard)/deals/actions.ts', {
  'next/cache': { revalidatePath: (path) => rpcCalls.push(['revalidate', path]) },
  '@/lib/auth/broker': { requireBroker: async () => { if (!authorized) throw new Error('denied'); } },
  '@/lib/deal-errors': dealErrors,
  '@/lib/validation/deal': validation,
  '@/lib/supabase/queries/broker-deals': queries,
  '@/lib/supabase/server': { createSupabaseServerClient: async () => ({ rpc: async (name, input) => { rpcCalls.push(['rpc', name, input]); return { data: input.p_deal_id, error: rpcError }; } }) },
});

const validUpdate = {
  dealId: 'DEAL-1',
  dealValue: '45,00,000',
  brokerageDue: '₹40,00,000',
  brokerageReceived: ' 35,00,000 ',
  closingDate: '2026-12-01',
  receiptNumber: ' RCPT-1 ',
  notes: ' note ',
};

(async () => {
  // Update validation shares the amount/date rules and normalizes input.
  let checked = validation.validateDealUpdateInput(validUpdate);
  assert.equal(checked.ok, true);
  assert.equal(checked.values.dealId, 'DEAL-1');
  assert.equal(checked.values.dealValue, '4500000.00');
  assert.equal(checked.values.brokerageDue, '4000000.00');
  assert.equal(checked.values.brokerageReceived, '3500000.00');
  assert.equal(checked.values.closingDate, '2026-12-01');
  assert.equal(checked.values.receiptNumber, 'RCPT-1');
  assert.equal(checked.values.notes, 'note');

  checked = validation.validateDealUpdateInput({ ...validUpdate, brokerageReceived: '40,00,001' });
  assert.equal(checked.ok, false);
  assert.match(checked.fields.brokerageReceived, /cannot exceed/);

  checked = validation.validateDealUpdateInput({ ...validUpdate, dealId: 'LEAD-1' });
  assert.equal(checked.ok, false);

  checked = validation.validateDealUpdateInput({ ...validUpdate, closingDate: '2026-02-30' });
  assert.equal(checked.ok, false);
  assert.match(checked.fields.closingDate, /valid closing date/);

  checked = validation.validateDealUpdateInput({ ...validUpdate, brokerageDue: '2%' });
  assert.equal(checked.ok, false);
  assert.match(checked.fields.brokerageDue, /rupees/);

  // The action normalizes what it sends to the update RPC.
  rpcCalls = []; queryCalls = [];
  let result = await actions.updateBrokerDealAction(validUpdate);
  assert.equal(result.ok, true);
  assert.equal(rpcCalls[0][1], 'update_closed_deal');
  assert.equal(rpcCalls[0][2].p_deal_id, 'DEAL-1');
  assert.equal(rpcCalls[0][2].p_deal_value, '4500000.00');
  assert.equal(rpcCalls[0][2].p_due, '4000000.00');
  assert.equal(rpcCalls[0][2].p_received, '3500000.00');
  assert.equal(rpcCalls[0][2].p_date, '2026-12-01');
  assert.equal(rpcCalls[0][2].p_receipt, 'RCPT-1');
  assert.equal(rpcCalls[0][2].p_notes, 'note');
  assert.equal(result.deal.id, 'DEAL-1');
  assert.equal(result.stats.pendingDeals, 1);
  assert.ok(rpcCalls.some((call) => call[1] === '/admin/deals'));
  assert.deepEqual(queryCalls.map((call) => call[0]).sort(), ['byId', 'stats']);

  // Invalid input never reaches the database.
  rpcCalls = [];
  result = await actions.updateBrokerDealAction({ ...validUpdate, brokerageReceived: '40,00,001' });
  assert.equal(result.ok, false);
  assert.equal(rpcCalls.length, 0);
  assert.match(result.fields.brokerageReceived, /cannot exceed/);

  // Database errors map to a specific message.
  rpcCalls = []; rpcError = { code: '22023' };
  result = await actions.updateBrokerDealAction(validUpdate);
  assert.equal(result.ok, false);
  assert.match(result.message, /no longer exists|invalid/);
  rpcError = null;

  // Page loading goes through the guarded query layer.
  rpcCalls = []; queryCalls = [];
  const page = await actions.loadBrokerDealPage({ page: 2, query: 'test', status: 'pending', sort: 'value-high' });
  assert.equal(page.ok, true);
  assert.equal(page.data.page, 2);
  assert.deepEqual(queryCalls[0], ['page', { page: 2, query: 'test', status: 'pending', sort: 'value-high' }]);

  // Authorization is checked before any action work.
  authorized = false;
  await assert.rejects(actions.updateBrokerDealAction(validUpdate), /denied/);
  authorized = true;

  // Static checks: schema, navigation, page and UI wiring.
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261212000001_deal_management.sql'), 'utf8');
  assert.match(sql, /create function public\.update_closed_deal/);
  assert.match(sql, /security definer set search_path = ''/);
  assert.match(sql, /v_received > v_due/);
  assert.match(sql, /when v_received = v_due then 'paid'/);
  assert.match(sql, /when v_received > 0 then 'partially-paid'/);
  assert.match(sql, /'Deal updated'/);
  assert.match(sql, /revoke all on function public\.update_closed_deal/);
  assert.match(sql, /grant execute on function public\.update_closed_deal/);
  assert.doesNotMatch(sql, /grant update on public\.deals/);

  const nav = fs.readFileSync(path.join(root, 'src/config/admin-navigation.ts'), 'utf8');
  assert.match(nav, /href: "\/admin\/deals"/);

  // Sidebar order and labels are part of the broker workflow.
  const navOrder = ['/admin/dashboard', '/admin/properties/new', '/admin/properties', '/admin/leads', '/admin/customers', '/admin/deals', '/admin/areas'];
  const navPositions = navOrder.map((href) => {
    const position = nav.indexOf(`href: "${href}"`);
    assert.notEqual(position, -1, `navigation is missing ${href}`);
    return position;
  });
  assert.deepEqual(navPositions, [...navPositions].sort((a, b) => a - b), 'navigation order changed');
  assert.match(nav, /label: "Enquiries", href: "\/admin\/leads"/);

  const pageSource = fs.readFileSync(path.join(root, 'src/app/admin/(dashboard)/deals/page.tsx'), 'utf8');
  assert.match(pageSource, /getBrokerDealPage/);
  assert.match(pageSource, /AdminDealsClient/);

  const clientSource = fs.readFileSync(path.join(root, 'src/app/admin/(dashboard)/deals/admin-deals-client.tsx'), 'utf8');
  assert.match(clientSource, /loadBrokerDealPage/);
  assert.match(clientSource, /ManageDealDialog/);
  assert.match(clientSource, /DealPaymentBadge/);
  assert.match(clientSource, /dealPaymentStatusOptions/);

  const dialogSource = fs.readFileSync(path.join(root, 'src/components/admin/manage-deal-dialog.tsx'), 'utf8');
  assert.match(dialogSource, /validateDealUpdateInput/);
  assert.match(dialogSource, /updateBrokerDealAction/);
  assert.match(dialogSource, /aria-invalid/);

  const actionSource = fs.readFileSync(path.join(root, 'src/app/admin/(dashboard)/deals/actions.ts'), 'utf8');
  assert.match(actionSource, /update_closed_deal/);
  assert.doesNotMatch(actionSource, /from\("deals"\)\.update/);

  console.log('deal management checks passed (SQL runtime requires database verification)');
})().catch((error) => { console.error(error); process.exitCode = 1; });
