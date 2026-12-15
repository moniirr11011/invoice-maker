/* Invoice & Estimate Maker - core business logic (no UI, no storage).
   Works in the browser (window.InvoiceCore) and in Node (require) for tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.InvoiceCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FREE_DOCS_PER_MONTH = 5;

  // code, symbol, decimals, name
  var CURRENCIES = [
    ['USD', '$', 2, 'US Dollar'], ['EUR', '€', 2, 'Euro'], ['GBP', '£', 2, 'British Pound'],
    ['INR', '₹', 2, 'Indian Rupee'], ['BDT', '৳', 2, 'Bangladeshi Taka'], ['PKR', 'Rs', 2, 'Pakistani Rupee'],
    ['AED', 'AED', 2, 'UAE Dirham'], ['SAR', 'SAR', 2, 'Saudi Riyal'], ['QAR', 'QAR', 2, 'Qatari Riyal'],
    ['KWD', 'KWD', 3, 'Kuwaiti Dinar'], ['OMR', 'OMR', 3, 'Omani Rial'], ['BHD', 'BHD', 3, 'Bahraini Dinar'],
    ['CAD', 'C$', 2, 'Canadian Dollar'], ['AUD', 'A$', 2, 'Australian Dollar'], ['NZD', 'NZ$', 2, 'New Zealand Dollar'],
    ['SGD', 'S$', 2, 'Singapore Dollar'], ['MYR', 'RM', 2, 'Malaysian Ringgit'], ['IDR', 'Rp', 0, 'Indonesian Rupiah'],
    ['PHP', '₱', 2, 'Philippine Peso'], ['THB', '฿', 2, 'Thai Baht'], ['VND', '₫', 0, 'Vietnamese Dong'],
    ['JPY', '¥', 0, 'Japanese Yen'], ['CNY', 'CN¥', 2, 'Chinese Yuan'], ['KRW', '₩', 0, 'South Korean Won'],
    ['HKD', 'HK$', 2, 'Hong Kong Dollar'], ['LKR', 'Rs', 2, 'Sri Lankan Rupee'], ['NPR', 'Rs', 2, 'Nepalese Rupee'],
    ['NGN', '₦', 2, 'Nigerian Naira'], ['KES', 'KSh', 2, 'Kenyan Shilling'], ['ZAR', 'R', 2, 'South African Rand'],
    ['EGP', 'E£', 2, 'Egyptian Pound'], ['GHS', 'GH₵', 2, 'Ghanaian Cedi'], ['TRY', '₺', 2, 'Turkish Lira'],
    ['BRL', 'R$', 2, 'Brazilian Real'], ['MXN', 'MX$', 2, 'Mexican Peso'], ['CHF', 'CHF', 2, 'Swiss Franc'],
    ['SEK', 'kr', 2, 'Swedish Krona'], ['NOK', 'kr', 2, 'Norwegian Krone'], ['DKK', 'kr', 2, 'Danish Krone'],
    ['PLN', 'zł', 2, 'Polish Zloty']
  ];

  function currencyInfo(code) {
    for (var i = 0; i < CURRENCIES.length; i++) {
      if (CURRENCIES[i][0] === code) return { code: code, symbol: CURRENCIES[i][1], decimals: CURRENCIES[i][2], name: CURRENCIES[i][3] };
    }
    return { code: code || 'USD', symbol: code || '$', decimals: 2, name: code || 'USD' };
  }

  function num(v) {
    var n = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(/,/g, ''));
    return isFinite(n) ? n : 0;
  }

  // Round half away from zero to the currency's decimals (avoids 1.005 -> 1.00 float issues)
  function round(value, decimals) {
    var d = decimals == null ? 2 : decimals;
    var f = Math.pow(10, d);
    var sign = value < 0 ? -1 : 1;
    return sign * Math.round(Math.abs(value) * f + 1e-9) / f;
  }

  function lineAmount(item, decimals) {
    return round(num(item.qty) * num(item.rate), decimals);
  }

  /* doc = { currency, items:[{desc, qty, rate, taxable}], discountType:'percent'|'fixed', discountValue,
             taxes:[{name, rate}], shipping, amountPaid } */
  function calcTotals(doc) {
    var dec = currencyInfo(doc.currency).decimals;
    var items = doc.items || [];
    var subtotal = 0, taxableBase = 0;
    var lines = items.map(function (it) {
      var amt = lineAmount(it, dec);
      subtotal += amt;
      if (it.taxable !== false) taxableBase += amt;
      return amt;
    });
    subtotal = round(subtotal, dec);
    taxableBase = round(taxableBase, dec);

    var dv = Math.max(0, num(doc.discountValue));
    var discount = doc.discountType === 'fixed' ? dv : subtotal * Math.min(dv, 100) / 100;
    discount = round(Math.min(discount, subtotal), dec);

    // Discount reduces the taxable base in proportion
    var ratio = subtotal > 0 ? (subtotal - discount) / subtotal : 0;
    var taxBase = round(taxableBase * ratio, dec);

    var taxLines = (doc.taxes || []).filter(function (t) { return t && (t.name || num(t.rate)); }).map(function (t) {
      return { name: t.name || 'Tax', rate: num(t.rate), amount: round(taxBase * num(t.rate) / 100, dec) };
    });
    var taxTotal = round(taxLines.reduce(function (s, t) { return s + t.amount; }, 0), dec);
    var shipping = round(Math.max(0, num(doc.shipping)), dec);
    var total = round(subtotal - discount + taxTotal + shipping, dec);
    var paid = round(Math.max(0, num(doc.amountPaid)), dec);
    var balance = round(total - paid, dec);

    return { lines: lines, subtotal: subtotal, discount: discount, taxBase: taxBase, taxLines: taxLines,
             taxTotal: taxTotal, shipping: shipping, total: total, paid: paid, balance: balance, decimals: dec };
  }

  function groupDigits(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // Plain, predictable formatting: "$1,234.50", "BDT 1,234.50" (pdf=true uses safe symbols only)
  function formatMoney(amount, code, opts) {
    opts = opts || {};
    var c = currencyInfo(code);
    var v = round(num(amount), c.decimals);
    var neg = v < 0;
    var parts = Math.abs(v).toFixed(c.decimals).split('.');
    var body = groupDigits(parts[0]) + (parts[1] ? '.' + parts[1] : '');
    var pdfSafe = { '$': 1, '£': 1, '€': 1 };
    var sym = c.symbol;
    var useCode = opts.pdf ? !pdfSafe[sym] : false;
    var prefix = useCode ? c.code + ' ' : (/^[A-Z]{2,}$/.test(sym) ? sym + ' ' : sym);
    return (neg ? '-' : '') + prefix + body;
  }

  var TYPE_PREFIX = { invoice: 'INV-', estimate: 'EST-', receipt: 'RCT-' };

  // Next number for a document type, e.g. INV-0007, based on the highest existing number with that prefix
  function nextNumber(type, docs, prefix) {
    var p = prefix != null ? prefix : (TYPE_PREFIX[type] || 'DOC-');
    var max = 0;
    (docs || []).forEach(function (d) {
      if (d.type !== type || typeof d.number !== 'string') return;
      if (d.number.indexOf(p) !== 0) return;
      var n = parseInt(d.number.slice(p.length), 10);
      if (isFinite(n) && n > max) max = n;
    });
    return p + String(max + 1).padStart(4, '0');
  }

  function ymd(date) {
    var d = date instanceof Date ? date : new Date(date);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function addDays(dateStr, days) {
    var p = String(dateStr).split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    d.setDate(d.getDate() + num(days));
    return ymd(d);
  }

  // Status shown to the user. Invoices: paid / partial / overdue / unpaid. Estimates: draft/sent/accepted/declined. Receipts: paid.
  function displayStatus(doc, today) {
    if (doc.type === 'receipt') return 'paid';
    if (doc.type === 'estimate') return doc.status || 'draft';
    if (doc.status === 'paid') return 'paid';
    var t = calcTotals(doc);
    if (t.total > 0 && t.balance <= 0) return 'paid';
    var now = today || ymd(new Date());
    if (doc.dueDate && doc.dueDate < now) return 'overdue';
    if (t.paid > 0) return 'partial';
    return 'unpaid';
  }

  // How many documents were created in the same calendar month as `now` (free-tier limit)
  function docsCreatedThisMonth(docs, now) {
    var key = ymd(now || new Date()).slice(0, 7);
    return (docs || []).filter(function (d) { return String(d.createdAt || '').slice(0, 7) === key; }).length;
  }

  function canCreateDoc(docs, isPremium, now) {
    if (isPremium) return { ok: true, used: docsCreatedThisMonth(docs, now), limit: Infinity };
    var used = docsCreatedThisMonth(docs, now);
    return { ok: used < FREE_DOCS_PER_MONTH, used: used, limit: FREE_DOCS_PER_MONTH, left: Math.max(0, FREE_DOCS_PER_MONTH - used) };
  }

  // Turn an estimate into a new invoice (copy of items/taxes/client, new number, fresh dates)
  function estimateToInvoice(estimate, docs, today, dueDays, prefix) {
    var t = today || ymd(new Date());
    var copy = JSON.parse(JSON.stringify(estimate));
    copy.id = null;
    copy.type = 'invoice';
    copy.number = nextNumber('invoice', docs, prefix);
    copy.date = t;
    copy.dueDate = addDays(t, dueDays == null ? 14 : dueDays);
    copy.status = 'unpaid';
    copy.amountPaid = 0;
    copy.fromEstimate = estimate.number;
    return copy;
  }

  // Sum of balance due across unpaid invoices, grouped by currency
  function outstandingByCurrency(docs) {
    var out = {};
    (docs || []).forEach(function (d) {
      if (d.type !== 'invoice' || d.status === 'paid') return;
      var t = calcTotals(d);
      if (t.balance <= 0) return;
      out[d.currency] = round((out[d.currency] || 0) + t.balance, t.decimals);
    });
    return out;
  }

  function toCSV(docs) {
    var head = ['Type', 'Number', 'Date', 'Due date', 'Client', 'Currency', 'Subtotal', 'Discount', 'Tax', 'Shipping', 'Total', 'Paid', 'Balance', 'Status'];
    var esc = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var rows = (docs || []).map(function (d) {
      var t = calcTotals(d);
      return [d.type, d.number, d.date, d.dueDate || '', d.client && d.client.name || '', d.currency,
              t.subtotal, t.discount, t.taxTotal, t.shipping, t.total, t.paid, t.balance, displayStatus(d)].map(esc).join(',');
    });
    return [head.join(',')].concat(rows).join('\n');
  }

  function shareText(doc, business) {
    var t = calcTotals(doc);
    var label = { invoice: 'Invoice', estimate: 'Estimate', receipt: 'Receipt' }[doc.type] || 'Document';
    var lines = [];
    lines.push((business && business.name ? business.name + ' - ' : '') + label + ' ' + doc.number);
    if (doc.client && doc.client.name) lines.push('To: ' + doc.client.name);
    lines.push('Date: ' + doc.date + (doc.type === 'invoice' && doc.dueDate ? '  |  Due: ' + doc.dueDate : ''));
    lines.push('Total: ' + formatMoney(t.total, doc.currency));
    if (doc.type === 'invoice') lines.push('Balance due: ' + formatMoney(t.balance, doc.currency));
    if (doc.type === 'invoice' && business && business.paymentInfo) lines.push('Payment details: ' + business.paymentInfo);
    lines.push('Thank you!');
    return lines.join('\n');
  }

  return {
    FREE_DOCS_PER_MONTH: FREE_DOCS_PER_MONTH, CURRENCIES: CURRENCIES, TYPE_PREFIX: TYPE_PREFIX,
    currencyInfo: currencyInfo, round: round, num: num, lineAmount: lineAmount, calcTotals: calcTotals,
    formatMoney: formatMoney, nextNumber: nextNumber, ymd: ymd, addDays: addDays, displayStatus: displayStatus,
    docsCreatedThisMonth: docsCreatedThisMonth, canCreateDoc: canCreateDoc, estimateToInvoice: estimateToInvoice,
    outstandingByCurrency: outstandingByCurrency, toCSV: toCSV, shareText: shareText
  };
});
