// Tests for the money maths and rules. Run: npm test
const assert = require('assert');
const C = require('../www/js/core.js');

let passed = 0;
function test(name, fn) { fn(); passed++; console.log('  ok  ' + name); }

test('line amounts and subtotal', () => {
  const t = C.calcTotals({ currency: 'USD', items: [{ qty: 2, rate: 10.5 }, { qty: 3, rate: '1,000' }] });
  assert.deepStrictEqual(t.lines, [21, 3000]);
  assert.strictEqual(t.subtotal, 3021);
  assert.strictEqual(t.total, 3021);
});

test('percent discount then tax on discounted amount', () => {
  const t = C.calcTotals({ currency: 'USD', items: [{ qty: 1, rate: 200 }], discountType: 'percent', discountValue: 10,
    taxes: [{ name: 'VAT', rate: 15 }] });
  assert.strictEqual(t.discount, 20);
  assert.strictEqual(t.taxBase, 180);
  assert.strictEqual(t.taxLines[0].amount, 27);
  assert.strictEqual(t.total, 207);
});

test('fixed discount is capped at subtotal', () => {
  const t = C.calcTotals({ currency: 'USD', items: [{ qty: 1, rate: 50 }], discountType: 'fixed', discountValue: 80 });
  assert.strictEqual(t.discount, 50);
  assert.strictEqual(t.total, 0);
});

test('two tax lines, non-taxable item excluded, shipping added untaxed', () => {
  const t = C.calcTotals({ currency: 'CAD', items: [{ qty: 1, rate: 100 }, { qty: 1, rate: 40, taxable: false }],
    taxes: [{ name: 'GST', rate: 5 }, { name: 'PST', rate: 7 }], shipping: 10 });
  assert.strictEqual(t.taxBase, 100);
  assert.deepStrictEqual(t.taxLines.map(x => x.amount), [5, 7]);
  assert.strictEqual(t.total, 140 + 12 + 10);
});

test('discount shared proportionally with non-taxable items', () => {
  const t = C.calcTotals({ currency: 'USD', items: [{ qty: 1, rate: 100 }, { qty: 1, rate: 100, taxable: false }],
    discountType: 'fixed', discountValue: 50, taxes: [{ name: 'Tax', rate: 10 }] });
  assert.strictEqual(t.taxBase, 75);
  assert.strictEqual(t.taxTotal, 7.5);
  assert.strictEqual(t.total, 157.5);
});

test('rounding: 1.005 rounds to 1.01; zero-decimal currencies', () => {
  assert.strictEqual(C.round(1.005, 2), 1.01);
  const t = C.calcTotals({ currency: 'JPY', items: [{ qty: 3, rate: 333.4 }], taxes: [{ name: 'CT', rate: 10 }] });
  assert.strictEqual(t.subtotal, 1000);
  assert.strictEqual(t.total, 1100);
  const k = C.calcTotals({ currency: 'KWD', items: [{ qty: 1, rate: 1.2345 }] });
  assert.strictEqual(k.subtotal, 1.235);
});

test('amount paid and balance', () => {
  const t = C.calcTotals({ currency: 'USD', items: [{ qty: 1, rate: 100 }], amountPaid: 30 });
  assert.strictEqual(t.balance, 70);
});

test('money formatting', () => {
  assert.strictEqual(C.formatMoney(1234.5, 'USD'), '$1,234.50');
  assert.strictEqual(C.formatMoney(1234567, 'JPY'), '¥1,234,567');
  assert.strictEqual(C.formatMoney(99.5, 'AED'), 'AED 99.50');
  assert.strictEqual(C.formatMoney(-5, 'EUR'), '-€5.00');
  assert.strictEqual(C.formatMoney(1500, 'BDT', { pdf: true }), 'BDT 1,500.00');
  assert.strictEqual(C.formatMoney(1500, 'GBP', { pdf: true }), '£1,500.00');
});

test('document numbering', () => {
  const docs = [{ type: 'invoice', number: 'INV-0003' }, { type: 'invoice', number: 'INV-0010' },
    { type: 'estimate', number: 'EST-0050' }, { type: 'invoice', number: 'custom' }];
  assert.strictEqual(C.nextNumber('invoice', docs), 'INV-0011');
  assert.strictEqual(C.nextNumber('estimate', docs), 'EST-0051');
  assert.strictEqual(C.nextNumber('receipt', docs), 'RCT-0001');
  assert.strictEqual(C.nextNumber('invoice', docs, 'A/'), 'A/0001');
});

test('dates', () => {
  assert.strictEqual(C.addDays('2026-12-25', 14), '2027-01-08');
  assert.strictEqual(C.addDays('2028-02-28', 1), '2028-02-29');
});

test('status: unpaid, partial, overdue, paid', () => {
  const base = { type: 'invoice', currency: 'USD', items: [{ qty: 1, rate: 100 }], dueDate: '2026-12-31' };
  assert.strictEqual(C.displayStatus(base, '2026-12-11'), 'unpaid');
  assert.strictEqual(C.displayStatus({ ...base, amountPaid: 20 }, '2026-12-11'), 'partial');
  assert.strictEqual(C.displayStatus(base, '2027-01-01'), 'overdue');
  assert.strictEqual(C.displayStatus({ ...base, amountPaid: 100 }, '2027-01-01'), 'paid');
  assert.strictEqual(C.displayStatus({ ...base, status: 'paid' }, '2027-01-01'), 'paid');
  assert.strictEqual(C.displayStatus({ type: 'receipt' }), 'paid');
  assert.strictEqual(C.displayStatus({ type: 'estimate', status: 'accepted' }), 'accepted');
});

test('free tier: 5 documents per calendar month, premium unlimited', () => {
  const now = new Date(2026, 11, 11);
  const docs = [1, 2, 3, 4].map(i => ({ createdAt: '2026-12-0' + i })).concat([{ createdAt: '2026-11-30' }]);
  let r = C.canCreateDoc(docs, false, now);
  assert.strictEqual(r.used, 4); assert.strictEqual(r.ok, true); assert.strictEqual(r.left, 1);
  docs.push({ createdAt: '2026-12-10' });
  r = C.canCreateDoc(docs, false, now);
  assert.strictEqual(r.ok, false);
  assert.strictEqual(C.canCreateDoc(docs, true, now).ok, true);
  assert.strictEqual(C.canCreateDoc(docs, false, new Date(2027, 0, 1)).ok, true);
});

test('estimate converts to invoice', () => {
  const est = { id: 'x', type: 'estimate', number: 'EST-0002', status: 'accepted', currency: 'EUR', items: [{ qty: 1, rate: 9 }] };
  const inv = C.estimateToInvoice(est, [{ type: 'invoice', number: 'INV-0004' }], '2026-12-11', 7);
  assert.strictEqual(inv.type, 'invoice');
  assert.strictEqual(inv.number, 'INV-0005');
  assert.strictEqual(inv.dueDate, '2026-12-18');
  assert.strictEqual(inv.fromEstimate, 'EST-0002');
  assert.strictEqual(inv.id, null);
  assert.strictEqual(est.type, 'estimate'); // original untouched
});

test('outstanding by currency and CSV export', () => {
  const docs = [
    { type: 'invoice', number: 'INV-1', currency: 'USD', items: [{ qty: 1, rate: 100 }], amountPaid: 40, client: { name: 'A, Inc' } },
    { type: 'invoice', number: 'INV-2', currency: 'USD', items: [{ qty: 1, rate: 50 }], status: 'paid' },
    { type: 'invoice', number: 'INV-3', currency: 'EUR', items: [{ qty: 2, rate: 10 }] },
    { type: 'estimate', number: 'EST-1', currency: 'USD', items: [{ qty: 1, rate: 999 }] }
  ];
  assert.deepStrictEqual(C.outstandingByCurrency(docs), { USD: 60, EUR: 20 });
  const csv = C.toCSV(docs).split('\n');
  assert.strictEqual(csv.length, 5);
  assert.ok(csv[1].includes('"A, Inc"'));
});

test('share text', () => {
  const s = C.shareText({ type: 'invoice', number: 'INV-0001', date: '2026-12-11', dueDate: '2026-12-25', currency: 'USD',
    client: { name: 'Acme' }, items: [{ qty: 1, rate: 10 }] }, { name: 'My Shop', paymentInfo: 'Bank 123' });
  assert.ok(s.includes('My Shop - Invoice INV-0001'));
  assert.ok(s.includes('Balance due: $10.00'));
  assert.ok(s.includes('Payment details: Bank 123'));
});

console.log('\nAll ' + passed + ' tests passed.');
