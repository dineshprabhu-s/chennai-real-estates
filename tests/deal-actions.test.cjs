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
let authorized = true, calls = [], error = null;
const actions = load('src/app/admin/(dashboard)/leads/deal-actions.ts', {
  'next/cache': { revalidatePath: (path) => calls.push(['revalidate', path]) },
  '@/lib/auth/broker': { requireBroker: async () => { calls.push(['auth']); if (!authorized) throw new Error('denied'); } },
  '@/lib/deal-errors': dealErrors,
  '@/lib/deal-money': money,
  '@/lib/validation/deal': validation,
  '@/lib/supabase/server': { createSupabaseServerClient: async () => ({ rpc: async (name, input) => { calls.push(['rpc', name, input]); return { data: 'DEAL-1', error }; } }) },
});
const valid = { leadId: 'LEAD-1', dealValue: '1500000.00', brokerageDue: '30000.00', brokerageReceived: '10000.00', closingDate: '2026-11-21', receiptNumber: '', notes: '' };
(async () => {
  assert.equal(money.parseDealMoney('0'), BigInt(0));
  assert.equal(money.parseDealMoney('999999999999.99'), BigInt('99999999999999'));
  for (const invalid of ['-1', '1.001', '1000000000000', '', '1e3']) assert.equal(money.parseDealMoney(invalid), null);
  assert.equal(money.formatDealMoney('1234567.89'), '₹12,34,567.89');
  assert.equal(money.suggestBrokerage('1500000', 'percentage', '2'), '30000.00');
  assert.equal(money.suggestBrokerage('1000000', 'percentage', '2'), '20000.00');
  assert.equal(money.suggestBrokerage('1.00', 'percentage', '0.50'), '0.01');
  assert.equal(money.suggestBrokerage('1000000', 'fixed', '15000.50'), '15000.50');
  assert.equal(money.suggestBrokerage('invalid', 'percentage', '2'), '');
  assert.equal(money.suggestBrokerage('100', null, null), '');

  // Amount normalization accepts the formats brokers paste in.
  for (const [input, expected] of [
    ['15,00,000', '1500000.00'],
    ['1,500,000.00', '1500000.00'],
    ['₹1500000', '1500000.00'],
    ['Rs. 45,00,000', '4500000.00'],
    [' 1500000 ', '1500000.00'],
    ['.5', '0.50'],
    ['1500000.', '1500000.00'],
    ['+1500000', '1500000.00'],
  ]) {
    assert.equal(validation.normalizeDealAmount(input).value, expected, `normalize ${input}`);
  }
  assert.equal(validation.normalizeDealAmount('').error, 'required');
  assert.equal(validation.normalizeDealAmount('  ').error, 'required');
  assert.equal(validation.normalizeDealAmount('2%').error, 'percent');
  assert.equal(validation.normalizeDealAmount('2 percent').error, 'percent');
  assert.equal(validation.normalizeDealAmount('-1500').error, 'negative');
  assert.equal(validation.normalizeDealAmount('1e6').error, 'format');
  assert.equal(validation.normalizeDealAmount('1.001').error, 'format');

  // Per-field messages instead of one catch-all string.
  let checked = validation.validateDealInput({ ...valid, brokerageReceived: '30000.01' });
  assert.equal(checked.ok, false);
  assert.match(checked.fields.brokerageReceived, /cannot exceed/);
  assert.equal(checked.fields.dealValue, undefined);
  assert.equal(checked.fields.closingDate, undefined);
  assert.doesNotMatch(checked.fields.brokerageReceived, /closing date/i);

  checked = validation.validateDealInput({ ...valid, dealValue: '0' });
  assert.equal(checked.ok, false);
  assert.match(checked.fields.dealValue, /greater than zero/);
  assert.equal(checked.fields.brokerageReceived, undefined);

  checked = validation.validateDealInput({ ...valid, closingDate: '2026-02-30' });
  assert.equal(checked.ok, false);
  assert.match(checked.fields.closingDate, /valid closing date/);
  assert.equal(checked.fields.dealValue, undefined);
  assert.equal(checked.fields.brokerageReceived, undefined);

  assert.equal(validation.validateDealInput({ ...valid, brokerageDue: '2%' }).fields.brokerageDue.includes('rupees'), true);

  checked = validation.validateDealInput(valid);
  assert.equal(checked.ok, true);
  assert.equal(validation.getBrokerageComparisonError('30000', '30000'), null);
  assert.match(validation.getBrokerageComparisonError('30000', '30000.01'), /cannot exceed/);

  const dialog = fs.readFileSync(path.join(root, 'src/components/admin/record-deal-dialog.tsx'), 'utf8');
  assert.match(dialog, /dueOverride \?\? suggestBrokerage\(normalizedDealValue\.value \?\? dealValue/);
  assert.match(dialog, /setDueOverride\(event\.target\.value\)/);
  assert.match(dialog, /validateDealInput/);
  assert.match(dialog, /aria-invalid/);
  assert.match(dialog, /brokerageTerms/);
  assert.match(dialog, /focusFirstInvalid/);

  let result = await actions.recordClosedDealAction(valid);
  assert.equal(result.ok, true);
  assert.equal(calls[0][0], 'auth');
  assert.equal(calls[1][1], 'record_closed_deal');
  assert.equal(calls[1][2].p_received, '10000.00');
  assert.ok(calls.some((call) => call[1] === '/admin/dashboard'));

  // Punctuation from the form is normalized before it reaches the RPC.
  calls = [];
  result = await actions.recordClosedDealAction({ ...valid, dealValue: '15,00,000', brokerageDue: '₹30,000.00', brokerageReceived: ' 10,000 ' });
  assert.equal(result.ok, true);
  assert.equal(calls[1][2].p_deal_value, '1500000.00');
  assert.equal(calls[1][2].p_due, '30000.00');
  assert.equal(calls[1][2].p_received, '10000.00');

  for (const update of [{ dealValue: '0' }, { brokerageReceived: '30000.01' }, { brokerageDue: '3.001' }, { closingDate: '2026-02-30' }]) {
    calls = []; result = await actions.recordClosedDealAction({ ...valid, ...update });
    assert.equal(result.ok, false); assert.equal(calls.length, 1);
    assert.equal(typeof result.fields, 'object');
    assert.ok(Object.keys(result.fields).length > 0, `fields present for ${JSON.stringify(update)}`);
  }

  calls = []; authorized = false;
  await assert.rejects(actions.recordClosedDealAction(valid), /denied/);
  assert.equal(calls.length, 1); authorized = true;
  error = { code: '23505' }; result = await actions.recordClosedDealAction(valid);
  assert.match(result.message, /already/);
  error = { code: 'P1002' }; result = await actions.recordClosedDealAction(valid);
  assert.match(result.message, /already sold/);
  error = { code: '22023' }; result = await actions.recordClosedDealAction(valid);
  assert.match(result.message, /no longer valid/);
  error = null;
  const sql = fs.readFileSync(path.join(root, 'supabase/migrations/20261121000000_deals_ledger.sql'), 'utf8');
  assert.match(sql, /lead_id text not null unique/);
  assert.match(sql, /for update/g);
  assert.match(sql, /when v_received = v_due then 'paid'/);
  assert.match(sql, /when v_received > 0 then 'partially-paid'/);
  assert.match(sql, /sum\(brokerage_due - brokerage_received\)/);
  assert.match(sql, /security definer set search_path = ''/);
  assert.match(sql, /grant select on public\.deals to authenticated/);
  assert.doesNotMatch(sql, /grant select, insert, update on public\.deals/);
  assert.match(sql, /leads_guard_closed_deal_status/);
  assert.match(sql, /before insert or update of status, property_id, is_demo on public\.leads/);
  assert.match(sql, /not exists \(select 1 from public\.deals where lead_id = new\.id\)/);
  assert.match(sql, /errcode = 'P1003'/);
  console.log('deal action and money checks passed (SQL behavior requires database verification)');
})().catch((error) => { console.error(error); process.exitCode = 1; });
