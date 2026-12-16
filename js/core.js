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
    ['JOD', 'JOD', 3, 'Jordanian Dinar'], ['CAD', 'C$', 2, 'Canadian Dollar'], ['AUD', 'A$', 2, 'Australian Dollar'],
    ['NZD', 'NZ$', 2, 'New Zealand Dollar'], ['SGD', 'S$', 2, 'Singapore Dollar'], ['MYR', 'RM', 2, 'Malaysian Ringgit'],
    ['IDR', 'Rp', 0, 'Indonesian Rupiah'], ['PHP', '₱', 2, 'Philippine Peso'], ['THB', '฿', 2, 'Thai Baht'],
    ['VND', '₫', 0, 'Vietnamese Dong'], ['JPY', '¥', 0, 'Japanese Yen'], ['CNY', 'CN¥', 2, 'Chinese Yuan'],
    ['KRW', '₩', 0, 'South Korean Won'], ['HKD', 'HK$', 2, 'Hong Kong Dollar'], ['TWD', 'NT$', 2, 'Taiwan Dollar'],
    ['LKR', 'Rs', 2, 'Sri Lankan Rupee'], ['NPR', 'Rs', 2, 'Nepalese Rupee'], ['MVR', 'Rf', 2, 'Maldivian Rufiyaa'],
    ['AFN', '؋', 2, 'Afghan Afghani'], ['IRR', 'IRR', 0, 'Iranian Rial'], ['IQD', 'IQD', 0, 'Iraqi Dinar'],
    ['ILS', '₪', 2, 'Israeli Shekel'], ['TRY', '₺', 2, 'Turkish Lira'], ['EGP', 'E£', 2, 'Egyptian Pound'],
    ['MAD', 'MAD', 2, 'Moroccan Dirham'], ['DZD', 'DZD', 2, 'Algerian Dinar'], ['TND', 'TND', 3, 'Tunisian Dinar'],
    ['NGN', '₦', 2, 'Nigerian Naira'], ['GHS', 'GH₵', 2, 'Ghanaian Cedi'], ['KES', 'KSh', 2, 'Kenyan Shilling'],
    ['UGX', 'USh', 0, 'Ugandan Shilling'], ['TZS', 'TSh', 0, 'Tanzanian Shilling'], ['ETB', 'Br', 2, 'Ethiopian Birr'],
    ['RWF', 'FRw', 0, 'Rwandan Franc'], ['XOF', 'CFA', 0, 'West African CFA'], ['XAF', 'FCFA', 0, 'Central African CFA'],
    ['ZAR', 'R', 2, 'South African Rand'], ['ZMW', 'ZK', 2, 'Zambian Kwacha'], ['BWP', 'P', 2, 'Botswana Pula'],
    ['MUR', 'Rs', 2, 'Mauritian Rupee'], ['BRL', 'R$', 2, 'Brazilian Real'], ['MXN', 'MX$', 2, 'Mexican Peso'],
    ['ARS', 'AR$', 2, 'Argentine Peso'], ['CLP', 'CLP$', 0, 'Chilean Peso'], ['COP', 'COL$', 0, 'Colombian Peso'],
    ['PEN', 'S/', 2, 'Peruvian Sol'], ['JMD', 'J$', 2, 'Jamaican Dollar'], ['TTD', 'TT$', 2, 'Trinidad Dollar'],
    ['CHF', 'CHF', 2, 'Swiss Franc'], ['SEK', 'kr', 2, 'Swedish Krona'], ['NOK', 'kr', 2, 'Norwegian Krone'],
    ['DKK', 'kr', 2, 'Danish Krone'], ['PLN', 'zł', 2, 'Polish Zloty'], ['CZK', 'Kč', 2, 'Czech Koruna'],
    ['HUF', 'Ft', 0, 'Hungarian Forint'], ['RON', 'lei', 2, 'Romanian Leu'], ['BGN', 'лв', 2, 'Bulgarian Lev'],
    ['UAH', '₴', 2, 'Ukrainian Hryvnia'], ['RUB', '₽', 2, 'Russian Ruble'], ['KZT', '₸', 2, 'Kazakh Tenge'],
    ['UZS', 'soʻm', 0, 'Uzbek Som'], ['GEL', '₾', 2, 'Georgian Lari'], ['AMD', '֏', 0, 'Armenian Dram'],
    ['AZN', '₼', 2, 'Azerbaijani Manat'], ['MMK', 'K', 0, 'Myanmar Kyat'], ['KHR', '៛', 0, 'Cambodian Riel'],
    ['LAK', '₭', 0, 'Lao Kip'], ['MNT', '₮', 0, 'Mongolian Tögrög'], ['FJD', 'FJ$', 2, 'Fijian Dollar'],
    ['PGK', 'K', 2, 'Papua New Guinean Kina'], ['ISK', 'kr', 0, 'Icelandic Króna']
  ];

  var TERMS = [
    ['receipt', 'Due on receipt', 0], ['net7', 'Net 7 days', 7], ['net15', 'Net 15 days', 15],
    ['net30', 'Net 30 days', 30], ['net45', 'Net 45 days', 45], ['net60', 'Net 60 days', 60], ['custom', 'Custom date', null]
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

  // Line after its own discount (before tax)
  function lineNet(item, decimals) {
    var base = lineAmount(item, decimals);
    var dv = Math.max(0, num(item.discValue));
    var d = item.discType === 'fixed' ? dv : (item.discType === 'percent' ? base * Math.min(dv, 100) / 100 : 0);
    d = round(Math.min(d, Math.max(base, 0)), decimals);
    return { base: base, discount: d, net: round(base - d, decimals) };
  }

  /* doc = { currency, items:[{name|desc, qty, rate, unit, discType, discValue, taxRate, taxable}],
             discountType:'percent'|'fixed', discountValue, taxes:[{name, rate}], shipping,
             payments:[{date, amount, method}] or amountPaid } */
  function calcTotals(doc) {
    var dec = currencyInfo(doc.currency).decimals;
    var items = doc.items || [];
    var lines = items.map(function (it) { return lineNet(it, dec); });
    var subtotal = round(lines.reduce(function (s, l) { return s + l.net; }, 0), dec);
    var itemDiscounts = round(lines.reduce(function (s, l) { return s + l.discount; }, 0), dec);
    var taxableBase = round(items.reduce(function (s, it, i) { return s + (it.taxable === false ? 0 : lines[i].net); }, 0), dec);

    var dv = Math.max(0, num(doc.discountValue));
    var discount = doc.discountType === 'fixed' ? dv : subtotal * Math.min(dv, 100) / 100;
    discount = round(Math.min(discount, Math.max(subtotal, 0)), dec);
    var ratio = subtotal > 0 ? (subtotal - discount) / subtotal : 0;

    // Per-item tax, on the line after its share of the document discount
    var itemTax = round(items.reduce(function (s, it, i) {
      var r = num(it.taxRate);
      return r ? s + round(lines[i].net * ratio * r / 100, dec) : s;
    }, 0), dec);

    var taxBase = round(taxableBase * ratio, dec);
    var taxLines = (doc.taxes || []).filter(function (t) { return t && (t.name || num(t.rate)); }).map(function (t) {
      return { name: t.name || 'Tax', rate: num(t.rate), amount: round(taxBase * num(t.rate) / 100, dec) };
    });
    var docTax = round(taxLines.reduce(function (s, t) { return s + t.amount; }, 0), dec);
    var taxTotal = round(itemTax + docTax, dec);
    var shipping = round(Math.max(0, num(doc.shipping)), dec);
    var total = round(subtotal - discount + taxTotal + shipping, dec);
    var roundAdj = 0;
    if (doc.roundOff) { var whole = Math.round(total + 1e-9); roundAdj = round(whole - total, dec); total = whole; }
    var paid = round(Math.max(0, paidAmount(doc)), dec);
    if (doc.status === 'paid' && doc.type !== 'estimate' && paid < total) paid = total; // marked paid in full
    var balance = round(total - paid, dec);

    return { lines: lines.map(function (l) { return l.net; }), lineDetail: lines, subtotal: subtotal, itemDiscounts: itemDiscounts,
             discount: discount, taxBase: taxBase, taxLines: taxLines, itemTax: itemTax, docTax: docTax,
             taxTotal: taxTotal, shipping: shipping, roundAdj: roundAdj, total: total, paid: paid, balance: balance, decimals: dec };
  }

  function paidAmount(doc) {
    if (Array.isArray(doc.payments) && doc.payments.length) {
      return doc.payments.reduce(function (s, p) { return s + Math.max(0, num(p.amount)); }, 0);
    }
    return num(doc.amountPaid);
  }

  function groupDigits(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  // Plain, predictable formatting: "$1,234.50", "AED 1,234.50"
  function formatMoney(amount, code, opts) {
    opts = opts || {};
    var c = currencyInfo(code);
    var v = round(num(amount), c.decimals);
    var neg = v < 0;
    var parts = Math.abs(v).toFixed(c.decimals).split('.');
    var body = groupDigits(parts[0]) + (parts[1] ? '.' + parts[1] : '');
    var pdfSafe = { '$': 1, '£': 1, '€': 1 };
    var sym = c.symbol;
    var useCode = opts.code || (opts.pdf ? !pdfSafe[sym] : false);
    var prefix = useCode ? c.code + ' ' : (/^[A-Za-z]{2,}$/.test(sym) ? sym + ' ' : sym);
    return (neg ? '-' : '') + prefix + body;
  }

  var TYPE_PREFIX = { invoice: 'INV-', estimate: 'EST-', receipt: 'RCT-' };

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

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // fmt: 'ymd' 2026-12-15 | 'dmy' 15/12/2026 | 'mdy' 12/15/2026 | 'long' 15 Dec 2026
  function formatDate(s, fmt) {
    if (!s) return '';
    var p = String(s).split('-'); if (p.length !== 3) return String(s);
    switch (fmt) {
      case 'dmy': return p[2] + '/' + p[1] + '/' + p[0];
      case 'mdy': return p[1] + '/' + p[2] + '/' + p[0];
      case 'long': return (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
      default: return s;
    }
  }

  function dueFromTerms(date, terms, customDate) {
    for (var i = 0; i < TERMS.length; i++) {
      if (TERMS[i][0] === terms) return TERMS[i][2] == null ? (customDate || date) : addDays(date, TERMS[i][2]);
    }
    return customDate || date;
  }
  function termsLabel(terms) {
    for (var i = 0; i < TERMS.length; i++) if (TERMS[i][0] === terms) return TERMS[i][1];
    return '';
  }

  // Invoices: paid / partial / overdue / unpaid. Estimates: draft/sent/accepted/declined. Receipts: paid.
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

  function docsCreatedThisMonth(docs, now) {
    var key = ymd(now || new Date()).slice(0, 7);
    return (docs || []).filter(function (d) { return String(d.createdAt || '').slice(0, 7) === key; }).length;
  }

  function canCreateDoc(docs, isPremium, now) {
    var used = docsCreatedThisMonth(docs, now);
    if (isPremium) return { ok: true, used: used, limit: Infinity };
    return { ok: used < FREE_DOCS_PER_MONTH, used: used, limit: FREE_DOCS_PER_MONTH, left: Math.max(0, FREE_DOCS_PER_MONTH - used) };
  }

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
    copy.payments = [];
    copy.fromEstimate = estimate.number;
    return copy;
  }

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

  // Period filter: 'month' | 'lastmonth' | 'year' | 'all'
  function inPeriod(dateStr, period, now) {
    if (!dateStr || period === 'all') return true;
    var n = now || new Date();
    var y = n.getFullYear(), m = n.getMonth();
    var key = String(dateStr);
    if (period === 'month') return key.slice(0, 7) === ymd(new Date(y, m, 1)).slice(0, 7);
    if (period === 'lastmonth') return key.slice(0, 7) === ymd(new Date(y, m - 1, 1)).slice(0, 7);
    if (period === 'year') return key.slice(0, 4) === String(y);
    return true;
  }

  // Overview: paid / unpaid / overdue totals per currency for invoices in a period
  function overview(docs, period, now) {
    var today = ymd(now || new Date());
    var res = { paid: {}, unpaid: {}, overdue: {}, counts: { paid: 0, unpaid: 0, overdue: 0, partial: 0 } };
    (docs || []).forEach(function (d) {
      if (d.type !== 'invoice' || !inPeriod(d.date, period, now)) return;
      var t = calcTotals(d), st = displayStatus(d, today), c = d.currency;
      if (st === 'paid') { res.paid[c] = round((res.paid[c] || 0) + t.total, t.decimals); res.counts.paid++; return; }
      if (t.paid > 0) res.paid[c] = round((res.paid[c] || 0) + t.paid, t.decimals);
      var bucket = st === 'overdue' ? 'overdue' : 'unpaid';
      res[bucket][c] = round((res[bucket][c] || 0) + t.balance, t.decimals);
      res.counts[st === 'partial' ? 'partial' : bucket]++;
    });
    return res;
  }

  // Monthly sales (invoice totals) for the last n months, one currency
  function monthlySales(docs, currency, n, now) {
    var base = now || new Date();
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(base.getFullYear(), base.getMonth() - i, 1);
      out.push({ key: ymd(d).slice(0, 7), label: MONTHS[d.getMonth()], invoiced: 0, paid: 0 });
    }
    (docs || []).forEach(function (doc) {
      if (doc.type !== 'invoice' || doc.currency !== currency) return;
      var b = out.find(function (x) { return x.key === String(doc.date).slice(0, 7); });
      if (!b) return;
      var t = calcTotals(doc);
      b.invoiced = round(b.invoiced + t.total, t.decimals);
      b.paid = round(b.paid + (displayStatus(doc) === 'paid' ? t.total : t.paid), t.decimals);
    });
    return out;
  }

  function topClients(docs, currency, limit) {
    var map = {};
    (docs || []).forEach(function (d) {
      if (d.type !== 'invoice' || d.currency !== currency) return;
      var name = d.client && d.client.name || 'No client';
      var t = calcTotals(d);
      map[name] = map[name] || { name: name, total: 0, count: 0, balance: 0 };
      map[name].total = round(map[name].total + t.total, t.decimals);
      map[name].balance = round(map[name].balance + (displayStatus(d) === 'paid' ? 0 : t.balance), t.decimals);
      map[name].count++;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.total - a.total; }).slice(0, limit || 5);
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
    FREE_DOCS_PER_MONTH: FREE_DOCS_PER_MONTH, CURRENCIES: CURRENCIES, TYPE_PREFIX: TYPE_PREFIX, TERMS: TERMS, MONTHS: MONTHS,
    currencyInfo: currencyInfo, round: round, num: num, lineAmount: lineAmount, lineNet: lineNet, calcTotals: calcTotals,
    paidAmount: paidAmount, formatMoney: formatMoney, nextNumber: nextNumber, ymd: ymd, addDays: addDays, formatDate: formatDate,
    dueFromTerms: dueFromTerms, termsLabel: termsLabel, displayStatus: displayStatus,
    docsCreatedThisMonth: docsCreatedThisMonth, canCreateDoc: canCreateDoc, estimateToInvoice: estimateToInvoice,
    outstandingByCurrency: outstandingByCurrency, inPeriod: inPeriod, overview: overview, monthlySales: monthlySales,
    topClients: topClients, toCSV: toCSV, shareText: shareText
  };
});
