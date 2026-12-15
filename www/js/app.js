/* Invoice & Estimate Maker - screens and interactions */
(function () {
  'use strict';
  var C = window.InvoiceCore, S = window.Store;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var view = $('#view');
  var LABEL = { invoice: 'Invoice', estimate: 'Estimate', receipt: 'Receipt' };
  var COLORS = ['#3730A3', '#0F766E', '#1D4ED8', '#B91C1C', '#C2410C', '#7E22CE', '#111827', '#15803D'];
  var PROMO_CODES = ['PLAYREVIEW2026']; // unlocks Premium on this device (for Google Play review / giveaways)
  var cur = null;          // document being edited
  var docFilter = 'all', docSearch = '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function db() { return S.load(); }
  function settings() { return db().settings; }
  function premium() { return !!db().premium; }
  function today() { return C.ymd(new Date()); }
  function money(v, code) { return C.formatMoney(v, code || settings().currency); }

  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function setTop(title, opts) {
    opts = opts || {};
    $('#title').textContent = title;
    $('#backBtn').hidden = !opts.back;
    $('#topActions').innerHTML = opts.actions || '';
    document.body.classList.toggle('editing', !!opts.editing);
    $('#fab').hidden = !opts.fab;
    $$('#tabs a').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === opts.tab); });
  }

  function premiumBtn() {
    return premium() ? '' : '<button class="pill-btn gold" data-go="#/premium">★ Premium</button>';
  }

  // ---------- Bottom sheet ----------
  function openSheet(html) {
    var sh = $('#sheet');
    sh.innerHTML = '<div class="grab"></div>' + html;
    sh.hidden = false; $('#sheetBackdrop').hidden = false;
  }
  function closeSheet() { $('#sheet').hidden = true; $('#sheetBackdrop').hidden = true; }
  $('#sheetBackdrop').addEventListener('click', closeSheet);

  // ---------- Router ----------
  function route() {
    closeSheet();
    var h = location.hash.replace(/^#/, '') || '/';
    var p = h.split('/').filter(Boolean);
    window.scrollTo(0, 0);
    if (!settings().onboarded && p[0] !== 'settings' && p[0] !== 'premium') return renderWelcome();
    switch (p[0]) {
      case undefined: return renderDocs();
      case 'clients': return renderClients();
      case 'client': return renderClientEdit(p[1]);
      case 'items': return renderItems();
      case 'item': return renderItemEdit(p[1]);
      case 'settings': return renderSettings();
      case 'premium': return renderPremium();
      case 'new': return startNew(p[1]);
      case 'edit': if (p[1] === 'new') { if (cur && !cur.id) return renderEditor(null, true); location.replace('#/'); return; } return renderEditor(p[1]);
      case 'view': return renderPreview(p[1]);
      default: return renderDocs();
    }
  }
  window.addEventListener('hashchange', route);
  $('#backBtn').addEventListener('click', function () { if (history.length > 1) history.back(); else location.hash = '#/'; });

  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); location.hash = go.getAttribute('data-go'); }
  });

  // ---------- Welcome ----------
  function renderWelcome() {
    setTop('Welcome', {});
    var b = settings().business;
    view.innerHTML =
      '<div class="prem-hero"><h2>Get paid faster</h2><div>Make professional invoices, estimates and receipts in under a minute. Works offline. Your data stays on your phone.</div></div>' +
      '<div class="card"><h2>Your business</h2>' +
      field('Business name', '<input type="text" id="w_name" value="' + esc(b.name) + '" placeholder="e.g. Bright Studio">') +
      field('Currency', currencySelect('w_cur', settings().currency)) +
      field('Email (optional)', '<input type="email" id="w_email" value="' + esc(b.email) + '">') +
      '<button class="btn block" id="w_go">Start making invoices</button>' +
      '<p class="tiny">You can add your logo, address, tax and payment details later in Settings.</p></div>';
    $('#w_go').onclick = function () {
      var s = settings();
      s.business.name = $('#w_name').value.trim();
      s.business.email = $('#w_email').value.trim();
      s.currency = $('#w_cur').value;
      s.onboarded = true; S.save();
      location.hash = '#/'; route();
    };
  }

  function field(label, input) { return '<label class="f"><span>' + label + '</span>' + input + '</label>'; }
  function currencySelect(id, val) {
    return '<select id="' + id + '">' + C.CURRENCIES.map(function (c) {
      return '<option value="' + c[0] + '"' + (c[0] === val ? ' selected' : '') + '>' + c[0] + ' - ' + esc(c[3]) + ' (' + esc(c[1]) + ')</option>';
    }).join('') + '</select>';
  }

  // ---------- Documents list ----------
  function renderDocs() {
    setTop('Documents', { tab: 'docs', fab: true, actions: premiumBtn() });
    var docs = db().docs.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || (b.updatedAt || '').localeCompare(a.updatedAt || ''); });
    var out = C.outstandingByCurrency(docs);
    var outKeys = Object.keys(out);
    var paidThisMonth = {};
    var m = today().slice(0, 7);
    docs.forEach(function (d) {
      if (d.type === 'estimate') return;
      var st = C.displayStatus(d);
      if (st === 'paid' && (d.paidDate || d.date || '').slice(0, 7) === m) {
        var t = C.calcTotals(d); paidThisMonth[d.currency] = (paidThisMonth[d.currency] || 0) + t.total;
      }
    });
    var overdue = docs.filter(function (d) { return C.displayStatus(d) === 'overdue'; }).length;
    var fmtMulti = function (o) {
      var k = Object.keys(o); if (!k.length) return esc(money(0));
      return k.map(function (c) { return esc(money(o[c], c)); }).join('<br>');
    };

    var html = '';
    if (docs.length) {
      html += '<div class="summary">' +
        '<div class="stat hero"><div class="k">Waiting to be paid</div><div class="v">' + (outKeys.length ? fmtMulti(out) : esc(money(0))) + '</div></div>' +
        '<div class="stat"><div class="k">Paid this month</div><div class="v" style="color:var(--green)">' + fmtMulti(paidThisMonth) + '</div></div>' +
        '<div class="stat"><div class="k">Overdue</div><div class="v" style="color:' + (overdue ? 'var(--red)' : 'inherit') + '">' + overdue + '</div></div></div>';
    }
    if (!premium()) {
      var lim = C.canCreateDoc(db().docs, false);
      html += '<div class="card small" data-go="#/premium" style="cursor:pointer"><div class="row"><div>Free plan: <b>' + lim.used + ' of ' + lim.limit + '</b> documents this month</div><div class="right" style="flex:none;color:var(--brand-2);font-weight:700">Go unlimited ›</div></div>' +
        '<div class="meter' + (lim.ok ? '' : ' full') + '"><i style="width:' + Math.min(100, lim.used / lim.limit * 100) + '%"></i></div></div>';
    }
    html += '<input class="search" id="docSearch" type="text" placeholder="Search by client or number" value="' + esc(docSearch) + '">';
    html += '<div class="chips">' + [['all', 'All'], ['invoice', 'Invoices'], ['estimate', 'Estimates'], ['receipt', 'Receipts'], ['unpaid', 'Unpaid'], ['paid', 'Paid']].map(function (f) {
      return '<button class="chip' + (docFilter === f[0] ? ' on' : '') + '" data-f="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div><div id="docList"></div>';
    view.innerHTML = html;
    $$('.chip', view).forEach(function (c) { c.onclick = function () { docFilter = c.dataset.f; renderDocs(); }; });
    $('#docSearch').oninput = function (e) { docSearch = e.target.value; drawList(); };
    function drawList() {
      var q = docSearch.trim().toLowerCase();
      var list = docs.filter(function (d) {
        var st = C.displayStatus(d);
        if (docFilter === 'unpaid' && !(d.type === 'invoice' && st !== 'paid')) return false;
        if (docFilter === 'paid' && st !== 'paid') return false;
        if (['invoice', 'estimate', 'receipt'].indexOf(docFilter) >= 0 && d.type !== docFilter) return false;
        if (q && ((d.client && d.client.name || '') + ' ' + d.number).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      if (!docs.length) {
        $('#docList').innerHTML = '<div class="empty"><div class="big">🧾</div><h3>No documents yet</h3><div>Tap the <b>+</b> button to create your first invoice, estimate or receipt.</div><br><button class="btn" data-go="#/new/invoice">Create invoice</button></div>';
        return;
      }
      if (!list.length) { $('#docList').innerHTML = '<div class="empty">Nothing matches.</div>'; return; }
      $('#docList').innerHTML = '<div class="list">' + list.map(function (d) {
        var t = C.calcTotals(d), st = C.displayStatus(d);
        return '<a class="li" href="#/view/' + d.id + '"><div class="avatar av-' + d.type + '">' + { invoice: 'INV', estimate: 'EST', receipt: 'RCT' }[d.type] + '</div>' +
          '<div class="main"><div class="t1">' + esc(d.client && d.client.name || 'No client') + '</div><div class="t2">' + esc(d.number) + ' · ' + esc(d.date) + '</div></div>' +
          '<div><div class="amt">' + esc(money(t.total, d.currency)) + '</div><div class="right"><span class="badge b-' + st + '">' + st + '</span></div></div></a>';
      }).join('') + '</div>';
    }
    drawList();
  }

  $('#fab').addEventListener('click', function () {
    openSheet('<h3>Create new</h3>' + ['invoice', 'estimate', 'receipt'].map(function (t) {
      var sub = { invoice: 'Bill a client and track payment', estimate: 'Send a quote; turn it into an invoice later', receipt: 'Confirm a payment you received' }[t];
      return '<button class="opt" data-go="#/new/' + t + '"><div class="avatar av-' + t + '">' + t.slice(0, 3).toUpperCase() + '</div><div><b>' + LABEL[t] + '</b><div class="tiny">' + sub + '</div></div></button>';
    }).join(''));
  });

  // ---------- New / edit document ----------
  function startNew(type) {
    if (!LABEL[type]) type = 'invoice';
    var lim = C.canCreateDoc(db().docs, premium());
    if (!lim.ok) { location.replace('#/premium'); toast('You have used your ' + lim.limit + ' free documents this month'); return; }
    var s = settings();
    cur = {
      id: null, type: type, number: C.nextNumber(type, db().docs, s.prefixes[type]),
      date: today(), dueDate: type === 'receipt' ? '' : C.addDays(today(), type === 'estimate' ? 30 : s.dueDays),
      currency: s.currency, client: null, clientId: null,
      items: [{ desc: '', qty: 1, rate: '', taxable: true }],
      discountType: 'percent', discountValue: '', taxes: JSON.parse(JSON.stringify(s.taxes || [])), shipping: '',
      amountPaid: '', status: type === 'estimate' ? 'draft' : (type === 'receipt' ? 'paid' : 'unpaid'),
      notes: s.notes || '', terms: s.terms || '', color: s.color, paymentMethod: ''
    };
    renderEditor(null, true);
  }

  function renderEditor(id, isNew) {
    if (!isNew) {
      var d = S.get('docs', id);
      if (!d) { location.hash = '#/'; return; }
      if (!cur || cur.id !== id) cur = JSON.parse(JSON.stringify(d));
    }
    var d0 = cur;
    setTop((d0.id ? 'Edit ' : 'New ') + LABEL[d0.type], { back: true, editing: true });
    var clients = db().clients;
    var html = '';
    html += '<div class="card"><h2>' + LABEL[d0.type] + ' details</h2>' +
      '<div class="row">' + field('Number', '<input type="text" data-k="number" value="' + esc(d0.number) + '">') +
      field('Currency', currencySelect('e_cur', d0.currency)) + '</div>' +
      '<div class="row">' + field('Date', '<input type="date" data-k="date" value="' + esc(d0.date) + '">') +
      (d0.type === 'receipt' ? field('Payment method', '<input type="text" data-k="paymentMethod" value="' + esc(d0.paymentMethod) + '" placeholder="Cash, card, bank…">')
        : field(d0.type === 'estimate' ? 'Valid until' : 'Due date', '<input type="date" data-k="dueDate" value="' + esc(d0.dueDate) + '">')) + '</div></div>';

    html += '<div class="card"><h2>Client</h2>' +
      field('Choose client', '<select id="e_client"><option value="">- Select or add new -</option>' + clients.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === d0.clientId ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('') + '<option value="__new">+ Add new client</option></select>') +
      '<div id="e_clientBox"></div></div>';

    html += '<div class="card"><h2>Items</h2><div id="e_items"></div>' +
      '<div class="row"><button class="btn sec" id="e_addItem">+ Add item</button>' +
      (db().products.length ? '<button class="btn ghost" id="e_pickItem">Saved items</button>' : '') + '</div></div>';

    html += '<div class="card"><h2>Discount, tax &amp; shipping</h2>' +
      '<div class="row">' + field('Discount', '<input type="number" inputmode="decimal" data-k="discountValue" value="' + esc(d0.discountValue) + '" placeholder="0">') +
      field('Type', '<select data-k="discountType"><option value="percent"' + (d0.discountType === 'percent' ? ' selected' : '') + '>% percent</option><option value="fixed"' + (d0.discountType === 'fixed' ? ' selected' : '') + '>Fixed amount</option></select>') + '</div>' +
      '<div id="e_taxes"></div><button class="link-btn" id="e_addTax">+ Add tax line (VAT, GST, sales tax…)</button>' +
      field('Shipping / delivery', '<input type="number" inputmode="decimal" data-k="shipping" value="' + esc(d0.shipping) + '" placeholder="0">') + '</div>';

    if (d0.type === 'invoice') {
      html += '<div class="card"><h2>Payment</h2>' +
        '<div class="seg" id="e_status"><button data-s="unpaid">Unpaid</button><button data-s="paid">Paid</button></div>' +
        field('Amount already paid (deposit / part payment)', '<input type="number" inputmode="decimal" data-k="amountPaid" value="' + esc(d0.amountPaid) + '" placeholder="0">') + '</div>';
    } else if (d0.type === 'estimate') {
      html += '<div class="card"><h2>Status</h2><div class="seg" id="e_status">' + ['draft', 'sent', 'accepted', 'declined'].map(function (s) {
        return '<button data-s="' + s + '">' + s[0].toUpperCase() + s.slice(1) + '</button>'; }).join('') + '</div></div>';
    }

    html += '<div class="card totals" id="e_totals"></div>';
    html += '<div class="card"><h2>Notes &amp; terms</h2>' +
      field('Notes (shown on the document)', '<textarea data-k="notes">' + esc(d0.notes) + '</textarea>') +
      field('Terms', '<textarea data-k="terms" placeholder="e.g. Payment due within 14 days">' + esc(d0.terms) + '</textarea>') + '</div>';
    html += '<div style="height:70px"></div>';
    html += '<div class="actionbar"><button class="btn ghost" id="e_save">Save</button><button class="btn" id="e_preview">Save &amp; preview</button></div>';
    view.innerHTML = html;

    // generic fields
    $$('[data-k]', view).forEach(function (el) {
      el.addEventListener('input', function () { cur[el.dataset.k] = el.value; drawTotals(); });
      el.addEventListener('change', function () { cur[el.dataset.k] = el.value; drawTotals(); });
    });
    $('#e_cur').onchange = function (e) { cur.currency = e.target.value; drawItems(); drawTotals(); };
    $('#e_client').onchange = function (e) {
      var v = e.target.value;
      if (v === '__new') { cur.clientId = null; cur.client = { name: '', email: '', phone: '', address: '' }; drawClient(true); }
      else if (v) { var c = S.get('clients', v); cur.clientId = v; cur.client = c ? { name: c.name, email: c.email, phone: c.phone, address: c.address } : null; drawClient(false); }
      else { cur.clientId = null; cur.client = null; drawClient(false); }
    };
    $('#e_addItem').onclick = function () { cur.items.push({ desc: '', qty: 1, rate: '', taxable: true }); drawItems(); drawTotals(); var ins = $$('#e_items .item'); if (ins.length) ins[ins.length - 1].querySelector('input').focus(); };
    if ($('#e_pickItem')) $('#e_pickItem').onclick = pickProduct;
    $('#e_addTax').onclick = function () { cur.taxes.push({ name: 'Tax', rate: '' }); drawTaxes(); drawTotals(); };
    var seg = $('#e_status');
    if (seg) {
      var mark = function () { $$('button', seg).forEach(function (b) { b.classList.toggle('on', b.dataset.s === (cur.status || '')); }); };
      $$('button', seg).forEach(function (b) { b.onclick = function () { cur.status = b.dataset.s; if (b.dataset.s === 'paid') cur.paidDate = today(); mark(); drawTotals(); }; });
      mark();
    }
    $('#e_save').onclick = function () { if (saveDoc()) { toast('Saved'); history.replaceState(null, '', '#/edit/' + cur.id); } };
    $('#e_preview').onclick = function () { if (saveDoc()) location.replace('#/view/' + cur.id); };

    drawClient(cur.client && !cur.clientId);
    drawItems(); drawTaxes(); drawTotals();
  }

  function drawClient(isNewClient) {
    var box = $('#e_clientBox');
    if (!cur.client) { box.innerHTML = ''; return; }
    if (isNewClient) {
      box.innerHTML = field('Client name', '<input type="text" data-c="name" value="' + esc(cur.client.name) + '">') +
        '<div class="row">' + field('Phone / WhatsApp', '<input type="tel" data-c="phone" value="' + esc(cur.client.phone) + '">') +
        field('Email', '<input type="email" data-c="email" value="' + esc(cur.client.email) + '">') + '</div>' +
        field('Address', '<textarea data-c="address" style="min-height:50px">' + esc(cur.client.address) + '</textarea>') +
        '<div class="tiny">This client will be saved to your client list.</div>';
      $$('[data-c]', box).forEach(function (el) { el.oninput = function () { cur.client[el.dataset.c] = el.value; }; });
    } else {
      var c = cur.client;
      box.innerHTML = '<div class="small muted">' + [c.phone, c.email, c.address].filter(Boolean).map(esc).join('<br>') + '</div>';
    }
  }

  function drawItems() {
    var box = $('#e_items');
    box.innerHTML = cur.items.map(function (it, i) {
      return '<div class="item" data-i="' + i + '">' +
        '<input type="text" data-f="desc" placeholder="Item or service description" value="' + esc(it.desc) + '">' +
        '<div class="row"><label class="f" style="margin:0"><span>Qty</span><input type="number" inputmode="decimal" data-f="qty" value="' + esc(it.qty) + '"></label>' +
        '<label class="f" style="margin:0"><span>Rate (' + esc(C.currencyInfo(cur.currency).symbol) + ')</span><input type="number" inputmode="decimal" data-f="rate" value="' + esc(it.rate) + '" placeholder="0.00"></label></div>' +
        '<div class="amtline"><label class="check"><input type="checkbox" data-f="taxable"' + (it.taxable !== false ? ' checked' : '') + '> Taxable</label>' +
        '<b class="lineamt">' + esc(money(C.lineAmount(it, C.currencyInfo(cur.currency).decimals), cur.currency)) + '</b>' +
        '<button class="link-btn danger" data-del="' + i + '">Remove</button></div></div>';
    }).join('') || '<div class="tiny">No items yet.</div>';
    $$('.item', box).forEach(function (row) {
      var i = +row.dataset.i;
      $$('[data-f]', row).forEach(function (el) {
        el.addEventListener('input', function () {
          cur.items[i][el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
          row.querySelector('.lineamt').textContent = money(C.lineAmount(cur.items[i], C.currencyInfo(cur.currency).decimals), cur.currency);
          drawTotals();
        });
      });
      row.querySelector('[data-del]').onclick = function () { cur.items.splice(i, 1); drawItems(); drawTotals(); };
    });
  }

  function drawTaxes() {
    var box = $('#e_taxes');
    box.innerHTML = cur.taxes.map(function (t, i) {
      return '<div class="row" data-t="' + i + '" style="align-items:flex-end">' + field('Tax name', '<input type="text" data-tf="name" value="' + esc(t.name) + '">') +
        field('Rate %', '<input type="number" inputmode="decimal" data-tf="rate" value="' + esc(t.rate) + '">') +
        '<button class="link-btn danger" style="flex:none;margin-bottom:14px" data-tdel="' + i + '">✕</button></div>';
    }).join('');
    $$('[data-t]', box).forEach(function (row) {
      var i = +row.dataset.t;
      $$('[data-tf]', row).forEach(function (el) { el.oninput = function () { cur.taxes[i][el.dataset.tf] = el.value; drawTotals(); }; });
      row.querySelector('[data-tdel]').onclick = function () { cur.taxes.splice(i, 1); drawTaxes(); drawTotals(); };
    });
  }

  function drawTotals() {
    var t = C.calcTotals(cur), c = cur.currency;
    var h = '<div class="tl"><span>Subtotal</span><b>' + esc(money(t.subtotal, c)) + '</b></div>';
    if (t.discount) h += '<div class="tl"><span>Discount</span><b>-' + esc(money(t.discount, c)) + '</b></div>';
    t.taxLines.forEach(function (x) { h += '<div class="tl"><span>' + esc(x.name) + ' (' + x.rate + '%)</span><b>' + esc(money(x.amount, c)) + '</b></div>'; });
    if (t.shipping) h += '<div class="tl"><span>Shipping</span><b>' + esc(money(t.shipping, c)) + '</b></div>';
    h += '<div class="tl grand"><span>Total</span><span>' + esc(money(t.total, c)) + '</span></div>';
    if (cur.type === 'invoice' && t.paid) h += '<div class="tl"><span>Paid</span><b>' + esc(money(t.paid, c)) + '</b></div><div class="tl"><span>Balance due</span><b>' + esc(money(t.balance, c)) + '</b></div>';
    $('#e_totals').innerHTML = h;
  }

  function pickProduct() {
    var prods = db().products;
    openSheet('<h3>Add a saved item</h3>' + prods.map(function (p) {
      return '<button class="opt" data-pid="' + p.id + '"><div class="grow"><b>' + esc(p.name) + '</b><div class="tiny">' + esc(p.desc || '') + '</div></div><b>' + esc(money(p.rate, cur.currency)) + '</b></button>';
    }).join(''));
    $$('[data-pid]', $('#sheet')).forEach(function (b) {
      b.onclick = function () {
        var p = S.get('products', b.dataset.pid);
        var blank = cur.items.length === 1 && !cur.items[0].desc && !cur.items[0].rate;
        var it = { desc: p.name + (p.desc ? ' - ' + p.desc : ''), qty: 1, rate: p.rate, taxable: p.taxable !== false };
        if (blank) cur.items[0] = it; else cur.items.push(it);
        closeSheet(); drawItems(); drawTotals();
      };
    });
  }

  function saveDoc() {
    if (cur.client && !cur.clientId) {
      if (!String(cur.client.name || '').trim()) { toast('Please enter the client name'); return false; }
      var nc = S.upsert('clients', { name: cur.client.name.trim(), email: cur.client.email || '', phone: cur.client.phone || '', address: cur.client.address || '' });
      cur.clientId = nc.id;
    }
    if (!String(cur.number || '').trim()) { toast('Please enter a document number'); return false; }
    cur.items = cur.items.filter(function (it) { return String(it.desc).trim() || C.num(it.rate); });
    if (!cur.items.length) { cur.items = [{ desc: '', qty: 1, rate: '', taxable: true }]; toast('Add at least one item'); drawItems(); return false; }
    var isNewDoc = !cur.id;
    if (isNewDoc) {
      var lim = C.canCreateDoc(db().docs, premium());
      if (!lim.ok) { location.hash = '#/premium'; return false; }
      cur.createdAt = today();
    }
    cur.updatedAt = new Date().toISOString();
    var saved = S.upsert('docs', JSON.parse(JSON.stringify(cur)));
    if (!saved) { toast('Could not save - phone storage is full'); return false; }
    cur.id = saved.id;
    return true;
  }

  // ---------- Preview & share ----------
  function renderPreview(id) {
    var d = S.get('docs', id);
    if (!d) { location.hash = '#/'; return; }
    cur = JSON.parse(JSON.stringify(d));
    setTop(LABEL[d.type] + ' ' + d.number, { back: true, editing: true,
      actions: '<button class="icon-btn" id="p_more" aria-label="More"><svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/></svg></button>' });
    view.innerHTML = paperHTML(d) +
      '<div class="row" style="margin-top:14px"><button class="btn sec" data-go="#/edit/' + d.id + '">Edit</button>' +
      (d.type === 'invoice' && C.displayStatus(d) !== 'paid' ? '<button class="btn sec" id="p_paid">Mark as paid</button>' : '') +
      (d.type === 'estimate' ? '<button class="btn sec" id="p_conv">Make invoice</button>' : '') + '</div>' +
      '<div style="height:80px"></div>' +
      '<div class="actionbar"><button class="btn wa" id="p_wa"><svg viewBox="0 0 24 24"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/></svg>WhatsApp</button>' +
      '<button class="btn" id="p_share"><svg viewBox="0 0 24 24"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13"/></svg>Share PDF</button></div>';
    $('#p_share').onclick = function () { sharePdf(d); };
    $('#p_wa').onclick = function () { whatsappSheet(d); };
    if ($('#p_paid')) $('#p_paid').onclick = function () { d.status = 'paid'; d.paidDate = today(); S.upsert('docs', d); toast('Marked as paid'); renderPreview(d.id); };
    if ($('#p_conv')) $('#p_conv').onclick = function () { convertEstimate(d); };
    $('#p_more').onclick = function () { moreSheet(d); };
  }

  function paperHTML(d) {
    var s = settings(), b = s.business, t = C.calcTotals(d), c = d.currency;
    var color = premium() ? (d.color || s.color) : '#3730A3';
    var st = C.displayStatus(d);
    var cl = d.client || {};
    var meta = 'No. ' + esc(d.number) + '<br>Date: ' + esc(d.date) +
      (d.dueDate && d.type !== 'receipt' ? '<br>' + (d.type === 'estimate' ? 'Valid until' : 'Due') + ': ' + esc(d.dueDate) : '') +
      (d.type === 'receipt' && d.paymentMethod ? '<br>Paid by: ' + esc(d.paymentMethod) : '');
    var h = '<div class="paper" style="--pc:' + color + '">';
    h += '<div class="ph"><div>' + (b.logo ? '<img class="plogo" src="' + b.logo + '" alt="">' : '') +
      '<div class="bizname">' + esc(b.name || 'Your Business') + '</div><div class="muted">' + [b.address, b.phone, b.email].filter(Boolean).map(esc).join('<br>') + '</div></div>' +
      '<div><div class="ptitle">' + LABEL[d.type].toUpperCase() + '</div><div class="meta">' + meta + '</div></div></div>';
    h += '<div class="lbl">' + (d.type === 'receipt' ? 'RECEIVED FROM' : 'BILL TO') + '</div><b>' + esc(cl.name || '-') + '</b><div class="muted">' + [cl.phone, cl.email, cl.address].filter(Boolean).map(esc).join('<br>') + '</div>';
    h += '<table><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>' + d.items.map(function (it, i) {
      return '<tr><td>' + esc(it.desc) + '</td><td>' + C.num(it.qty) + '</td><td class="nowrap">' + esc(money(it.rate, c)) + '</td><td class="nowrap">' + esc(money(t.lines[i], c)) + '</td></tr>';
    }).join('') + '</table>';
    h += '<div class="ptot"><div><span>Subtotal</span><span>' + esc(money(t.subtotal, c)) + '</span></div>' +
      (t.discount ? '<div><span>Discount</span><span>-' + esc(money(t.discount, c)) + '</span></div>' : '') +
      t.taxLines.map(function (x) { return '<div><span>' + esc(x.name) + ' (' + x.rate + '%)</span><span>' + esc(money(x.amount, c)) + '</span></div>'; }).join('') +
      (t.shipping ? '<div><span>Shipping</span><span>' + esc(money(t.shipping, c)) + '</span></div>' : '') +
      '<div class="g"><span>TOTAL</span><span>' + esc(money(t.total, c)) + '</span></div>' +
      (d.type === 'invoice' && t.paid ? '<div><span>Paid</span><span>' + esc(money(t.paid, c)) + '</span></div><div><b>Balance due</b><b>' + esc(money(t.balance, c)) + '</b></div>' : '') + '</div>';
    if (st === 'paid' && d.type !== 'estimate') h += '<div class="stamp">PAID</div>';
    if (d.type === 'invoice' && b.paymentInfo) h += '<div class="lbl">PAYMENT DETAILS</div><div>' + esc(b.paymentInfo).replace(/\n/g, '<br>') + '</div>';
    if (d.notes) h += '<div class="lbl">NOTES</div><div>' + esc(d.notes).replace(/\n/g, '<br>') + '</div>';
    if (d.terms) h += '<div class="lbl">TERMS</div><div>' + esc(d.terms).replace(/\n/g, '<br>') + '</div>';
    if (!premium()) h += '<div class="foot">Made with Invoice &amp; Estimate Maker</div>';
    return h + '</div>';
  }

  function native() { return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform(); }
  function plugin(name) { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]; }

  function sharePdf(d) {
    var pdf, name = window.PdfMaker.fileName(d);
    try { pdf = window.PdfMaker.build(d, settings(), premium()); } catch (e) { toast('Could not make the PDF'); return; }
    if (d.type === 'estimate' && d.status === 'draft') { d.status = 'sent'; S.upsert('docs', d); }
    var FS = plugin('Filesystem'), SH = plugin('Share');
    if (native() && FS && SH) {
      var b64 = pdf.output('datauristring').split(',')[1];
      FS.writeFile({ path: name, data: b64, directory: 'CACHE' })
        .then(function (r) { return SH.share({ title: name, text: C.shareText(d, settings().business), files: [r.uri], dialogTitle: 'Send ' + LABEL[d.type] }); })
        .catch(function (e) { if (!/cancel/i.test(String(e && e.message))) toast('Sharing failed: ' + (e && e.message || e)); });
      return;
    }
    var blob = pdf.output('blob');
    var file = null;
    try { file = new File([blob], name, { type: 'application/pdf' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: name, text: C.shareText(d, settings().business) }).catch(function () {});
    } else {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      toast('PDF downloaded');
    }
  }

  function openExternal(url) {
    if (native()) window.open(url, '_system'); else window.open(url, '_blank');
  }

  function whatsappSheet(d) {
    openSheet('<h3>Send on WhatsApp</h3>' +
      '<button class="opt" id="wa_pdf"><b>Send the PDF</b><div class="tiny grow" style="text-align:right">Choose WhatsApp in the share list</div></button>' +
      '<button class="opt" id="wa_text"><b>Send a message</b><div class="tiny grow" style="text-align:right">Summary with total and balance' + (d.client && d.client.phone ? ' to ' + esc(d.client.phone) : '') + '</div></button>');
    $('#wa_pdf').onclick = function () { closeSheet(); sharePdf(d); };
    $('#wa_text').onclick = function () {
      closeSheet();
      var phone = String(d.client && d.client.phone || '').replace(/[^\d]/g, '');
      openExternal('https://wa.me/' + phone + '?text=' + encodeURIComponent(C.shareText(d, settings().business)));
    };
  }

  function moreSheet(d) {
    var opts = [['m_email', '✉️ Email to client'], ['m_dup', '📄 Duplicate']];
    if (d.type === 'estimate') opts.push(['m_conv', '🧾 Convert to invoice']);
    if (d.type === 'invoice' && C.displayStatus(d) === 'paid') opts.push(['m_unpaid', '↩️ Mark as unpaid']);
    if (d.type === 'invoice') opts.push(['m_receipt', '✅ Make receipt for this payment']);
    opts.push(['m_del', '🗑️ Delete']);
    openSheet('<h3>' + esc(d.number) + '</h3>' + opts.map(function (o) { return '<button class="opt" id="' + o[0] + '">' + o[1] + '</button>'; }).join(''));
    $('#m_email').onclick = function () {
      closeSheet();
      var to = d.client && d.client.email || '';
      openExternal('mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(LABEL[d.type] + ' ' + d.number + (settings().business.name ? ' from ' + settings().business.name : '')) +
        '&body=' + encodeURIComponent(C.shareText(d, settings().business) + '\n\n(Tip: use "Share PDF" to attach the PDF.)'));
    };
    $('#m_dup').onclick = function () {
      closeSheet();
      var lim = C.canCreateDoc(db().docs, premium());
      if (!lim.ok) { location.hash = '#/premium'; return; }
      var c = JSON.parse(JSON.stringify(d));
      c.id = null; c.number = C.nextNumber(d.type, db().docs, settings().prefixes[d.type]); c.date = today();
      if (c.dueDate) c.dueDate = C.addDays(today(), d.type === 'estimate' ? 30 : settings().dueDays);
      c.status = d.type === 'estimate' ? 'draft' : (d.type === 'receipt' ? 'paid' : 'unpaid'); c.amountPaid = ''; delete c.paidDate;
      cur = c; location.hash = '#/edit/new'; renderEditor(null, true);
    };
    if ($('#m_conv')) $('#m_conv').onclick = function () { closeSheet(); convertEstimate(d); };
    if ($('#m_unpaid')) $('#m_unpaid').onclick = function () { closeSheet(); d.status = 'unpaid'; d.amountPaid = ''; S.upsert('docs', d); renderPreview(d.id); };
    if ($('#m_receipt')) $('#m_receipt').onclick = function () {
      closeSheet();
      var lim = C.canCreateDoc(db().docs, premium());
      if (!lim.ok) { location.hash = '#/premium'; return; }
      var r = JSON.parse(JSON.stringify(d));
      r.id = null; r.type = 'receipt'; r.number = C.nextNumber('receipt', db().docs, settings().prefixes.receipt);
      r.date = today(); r.dueDate = ''; r.status = 'paid'; r.amountPaid = ''; r.notes = 'Payment received for invoice ' + d.number + '. Thank you!';
      cur = r; location.hash = '#/edit/new'; renderEditor(null, true);
    };
    $('#m_del').onclick = function () {
      if (confirm('Delete ' + d.number + '? This cannot be undone.')) { S.remove('docs', d.id); closeSheet(); toast('Deleted'); location.hash = '#/'; }
    };
  }

  function convertEstimate(d) {
    var lim = C.canCreateDoc(db().docs, premium());
    if (!lim.ok) { location.hash = '#/premium'; return; }
    d.status = 'accepted'; S.upsert('docs', d);
    cur = C.estimateToInvoice(d, db().docs, today(), settings().dueDays, settings().prefixes.invoice);
    location.hash = '#/edit/new'; renderEditor(null, true);
  }

  // ---------- Clients ----------
  function renderClients() {
    setTop('Clients', { tab: 'clients', actions: '<button class="pill-btn" data-go="#/client/new">+ Add</button>' });
    var list = db().clients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (!list.length) { view.innerHTML = '<div class="empty"><div class="big">👥</div><h3>No clients yet</h3><div>Save clients once and pick them in one tap on every invoice.</div><br><button class="btn" data-go="#/client/new">Add client</button></div>'; return; }
    view.innerHTML = '<div class="list">' + list.map(function (c) {
      var docs = db().docs.filter(function (d) { return d.clientId === c.id; });
      var owed = C.outstandingByCurrency(docs);
      var owedTxt = Object.keys(owed).map(function (k) { return money(owed[k], k); }).join(' + ');
      return '<a class="li" href="#/client/' + c.id + '"><div class="avatar av-client">' + esc((c.name || '?').slice(0, 2).toUpperCase()) + '</div>' +
        '<div class="main"><div class="t1">' + esc(c.name) + '</div><div class="t2">' + esc(c.phone || c.email || '') + ' · ' + docs.length + ' docs</div></div>' +
        (owedTxt ? '<div class="amt" style="color:var(--red)">' + esc(owedTxt) + '</div>' : '') + '</a>';
    }).join('') + '</div>';
  }

  function renderClientEdit(id) {
    var c = id === 'new' ? { name: '', email: '', phone: '', address: '', notes: '' } : S.get('clients', id);
    if (!c) { location.hash = '#/clients'; return; }
    setTop(id === 'new' ? 'New client' : 'Edit client', { back: true, editing: true });
    view.innerHTML = '<div class="card">' + field('Name', '<input type="text" id="c_name" value="' + esc(c.name) + '">') +
      field('Phone / WhatsApp (with country code)', '<input type="tel" id="c_phone" value="' + esc(c.phone) + '" placeholder="+1 555 123 4567">') +
      field('Email', '<input type="email" id="c_email" value="' + esc(c.email) + '">') +
      field('Address', '<textarea id="c_address">' + esc(c.address) + '</textarea>') + '</div>' +
      (c.id ? '<button class="btn danger block" id="c_del">Delete client</button>' : '') +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn" id="c_save">Save client</button></div>';
    $('#c_save').onclick = function () {
      c.name = $('#c_name').value.trim(); if (!c.name) { toast('Please enter a name'); return; }
      c.phone = $('#c_phone').value.trim(); c.email = $('#c_email').value.trim(); c.address = $('#c_address').value.trim();
      S.upsert('clients', c); toast('Client saved'); history.back();
    };
    if ($('#c_del')) $('#c_del').onclick = function () { if (confirm('Delete this client? Their documents are kept.')) { S.remove('clients', c.id); location.hash = '#/clients'; } };
  }

  // ---------- Saved items ----------
  function renderItems() {
    setTop('Saved items', { tab: 'items', actions: '<button class="pill-btn" data-go="#/item/new">+ Add</button>' });
    var list = db().products;
    if (!list.length) { view.innerHTML = '<div class="empty"><div class="big">📦</div><h3>No saved items</h3><div>Save the products and services you sell, then add them to invoices in one tap.</div><br><button class="btn" data-go="#/item/new">Add item</button></div>'; return; }
    view.innerHTML = '<div class="list">' + list.map(function (p) {
      return '<a class="li" href="#/item/' + p.id + '"><div class="main"><div class="t1">' + esc(p.name) + '</div><div class="t2">' + esc(p.desc || '') + '</div></div><div class="amt">' + esc(money(p.rate)) + '</div></a>';
    }).join('') + '</div>';
  }

  function renderItemEdit(id) {
    var p = id === 'new' ? { name: '', desc: '', rate: '', taxable: true } : S.get('products', id);
    if (!p) { location.hash = '#/items'; return; }
    setTop(id === 'new' ? 'New item' : 'Edit item', { back: true, editing: true });
    view.innerHTML = '<div class="card">' + field('Name', '<input type="text" id="p_name" value="' + esc(p.name) + '" placeholder="e.g. Logo design">') +
      field('Description (optional)', '<input type="text" id="p_desc" value="' + esc(p.desc) + '">') +
      field('Price (' + esc(settings().currency) + ')', '<input type="number" inputmode="decimal" id="p_rate" value="' + esc(p.rate) + '">') +
      '<label class="check"><input type="checkbox" id="p_tax"' + (p.taxable !== false ? ' checked' : '') + '> Taxable</label></div>' +
      (p.id ? '<button class="btn danger block" id="p_del">Delete item</button>' : '') +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn" id="p_save">Save item</button></div>';
    $('#p_save').onclick = function () {
      p.name = $('#p_name').value.trim(); if (!p.name) { toast('Please enter a name'); return; }
      p.desc = $('#p_desc').value.trim(); p.rate = $('#p_rate').value; p.taxable = $('#p_tax').checked;
      S.upsert('products', p); toast('Item saved'); history.back();
    };
    if ($('#p_del')) $('#p_del').onclick = function () { if (confirm('Delete this item?')) { S.remove('products', p.id); location.hash = '#/items'; } };
  }

  // ---------- Settings ----------
  function renderSettings() {
    setTop('Settings', { tab: 'settings', actions: premiumBtn() });
    var s = settings(), b = s.business, P = premium();
    view.innerHTML =
      '<div class="card"><h2>Logo</h2><div class="logo-box"><div class="logo-prev" id="s_logoPrev">' + (b.logo ? '<img src="' + b.logo + '" alt="logo">' : 'No logo') + '</div>' +
      '<div><button class="btn sec" id="s_logoBtn">' + (b.logo ? 'Change logo' : 'Add logo') + '</button>' + (b.logo ? '<br><button class="link-btn danger" id="s_logoDel">Remove</button>' : '') + '</div></div>' +
      '<input type="file" id="s_logo" accept="image/*" hidden></div>' +
      '<div class="card"><h2>Business details</h2>' +
      field('Business name', '<input type="text" data-b="name" value="' + esc(b.name) + '">') +
      '<div class="row">' + field('Phone', '<input type="tel" data-b="phone" value="' + esc(b.phone) + '">') + field('Email', '<input type="email" data-b="email" value="' + esc(b.email) + '">') + '</div>' +
      field('Address', '<textarea data-b="address" style="min-height:50px">' + esc(b.address) + '</textarea>') +
      '<div class="row">' + field('Tax / VAT number', '<input type="text" data-b="taxId" value="' + esc(b.taxId) + '">') + field('Website', '<input type="url" data-b="website" value="' + esc(b.website) + '">') + '</div>' +
      field('Payment details (bank, mobile wallet, PayPal…)', '<textarea data-b="paymentInfo" placeholder="Shown on every invoice">' + esc(b.paymentInfo) + '</textarea>') + '</div>' +
      '<div class="card"><h2>Defaults for new documents</h2>' +
      field('Currency', currencySelect('s_cur', s.currency)) +
      '<div class="row">' + field('Default tax name', '<input type="text" id="s_taxName" value="' + esc(s.taxes[0] ? s.taxes[0].name : '') + '" placeholder="VAT / GST">') +
      field('Tax rate %', '<input type="number" inputmode="decimal" id="s_taxRate" value="' + esc(s.taxes[0] ? s.taxes[0].rate : '') + '">') + '</div>' +
      field('Payment due in (days)', '<input type="number" id="s_due" value="' + esc(s.dueDays) + '">') +
      '<div class="row">' + field('Invoice prefix', '<input type="text" data-px="invoice" value="' + esc(s.prefixes.invoice) + '">') +
      field('Estimate prefix', '<input type="text" data-px="estimate" value="' + esc(s.prefixes.estimate) + '">') +
      field('Receipt prefix', '<input type="text" data-px="receipt" value="' + esc(s.prefixes.receipt) + '">') + '</div>' +
      field('Default notes', '<textarea id="s_notes">' + esc(s.notes) + '</textarea>') +
      field('Default terms', '<textarea id="s_terms">' + esc(s.terms) + '</textarea>') + '</div>' +
      '<div class="card"><h2>Document colour ' + (P ? '' : '<span class="lock">PREMIUM</span>') + '</h2><div class="swatches">' + COLORS.map(function (c) {
        return '<button class="sw' + (s.color === c ? ' on' : '') + '" style="background:' + c + '" data-color="' + c + '" aria-label="colour ' + c + '"></button>'; }).join('') + '</div></div>' +
      '<div class="card"><h2>Your data</h2><div class="small muted">Everything is stored only on this phone. Make a backup file and keep it in Google Drive or email it to yourself.</div><br>' +
      '<div class="row"><button class="btn ghost" id="s_backup">Backup</button><button class="btn ghost" id="s_restore">Restore</button></div>' +
      '<br><button class="btn ghost block" id="s_csv">Export report (CSV for Excel) ' + (P ? '' : '<span class="lock">PREMIUM</span>') + '</button>' +
      '<input type="file" id="s_restoreFile" accept=".json,application/json" hidden></div>' +
      '<div class="card"><h2>Subscription</h2>' + (P ? '<div>✅ Premium is active. Thank you!</div><br><button class="btn ghost block" id="s_manage">Manage subscription</button>' :
        '<div class="small">Free plan: ' + C.FREE_DOCS_PER_MONTH + ' documents per month.</div><br><button class="btn block" data-go="#/premium">See Premium</button>') +
      '<button class="link-btn" id="s_restorePurch">Restore purchase</button>' +
      (P ? '' : '<div class="row" style="margin-top:8px"><input type="text" id="s_code" placeholder="Promo code" autocomplete="off"><button class="btn ghost" style="flex:none" id="s_codeBtn">Apply</button></div>') + '</div>' +
      '<div class="card small"><a href="privacy.html">Privacy policy</a> · Contact: <a href="mailto:monir.islam.monirul@gmail.com">monir.islam.monirul@gmail.com</a><div class="tiny">Version 1.0</div></div>';

    var persist = function () { S.save(); };
    $$('[data-b]', view).forEach(function (el) { el.oninput = function () { b[el.dataset.b] = el.value; persist(); }; });
    $$('[data-px]', view).forEach(function (el) { el.oninput = function () { s.prefixes[el.dataset.px] = el.value; persist(); }; });
    $('#s_cur').onchange = function (e) { s.currency = e.target.value; persist(); };
    var taxUpd = function () {
      var n = $('#s_taxName').value.trim(), r = $('#s_taxRate').value;
      s.taxes = (n || r) ? [{ name: n || 'Tax', rate: r }] : []; persist();
    };
    $('#s_taxName').oninput = taxUpd; $('#s_taxRate').oninput = taxUpd;
    $('#s_due').oninput = function (e) { s.dueDays = Math.max(0, parseInt(e.target.value, 10) || 0); persist(); };
    $('#s_notes').oninput = function (e) { s.notes = e.target.value; persist(); };
    $('#s_terms').oninput = function (e) { s.terms = e.target.value; persist(); };
    $$('[data-color]', view).forEach(function (el) {
      el.onclick = function () { if (!premium()) { location.hash = '#/premium'; return; } s.color = el.dataset.color; persist(); renderSettings(); };
    });
    $('#s_logoBtn').onclick = function () { $('#s_logo').click(); };
    $('#s_logo').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      resizeImage(f, 480, function (url) { if (!url) { toast('Could not read that image'); return; } b.logo = url; persist(); renderSettings(); toast('Logo added'); });
    };
    if ($('#s_logoDel')) $('#s_logoDel').onclick = function () { b.logo = ''; persist(); renderSettings(); };
    $('#s_backup').onclick = function () { shareTextFile('invoice-maker-backup-' + today() + '.json', S.exportJSON(), 'application/json'); };
    $('#s_restore').onclick = function () { $('#s_restoreFile').click(); };
    $('#s_restoreFile').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        if (!confirm('Replace all current data with this backup?')) return;
        try { S.importJSON(r.result); toast('Backup restored'); renderSettings(); } catch (err) { toast('That is not a valid backup file'); }
      };
      r.readAsText(f);
    };
    $('#s_csv').onclick = function () {
      if (!premium()) { location.hash = '#/premium'; return; }
      shareTextFile('invoices-report-' + today() + '.csv', C.toCSV(db().docs), 'text/csv');
    };
    if ($('#s_manage')) $('#s_manage').onclick = function () { window.Billing.manage(); };
    if ($('#s_codeBtn')) $('#s_codeBtn').onclick = function () {
      var c = $('#s_code').value.trim().toUpperCase();
      if (PROMO_CODES.indexOf(c) >= 0) { db().premium = true; db().promo = c; S.save(); toast('Premium unlocked'); renderSettings(); }
      else toast('That code is not valid');
    };
    $('#s_restorePurch').onclick = function () {
      window.Billing.restore().then(function () { toast(premium() ? 'Premium restored' : 'No active subscription found'); renderSettings(); })
        .catch(function (e) { toast(e.message); });
    };
  }

  function resizeImage(file, max, cb) {
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, max / Math.max(img.width, img.height));
        var cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL('image/png'));
      };
      img.onerror = function () { cb(null); };
      img.src = r.result;
    };
    r.onerror = function () { cb(null); };
    r.readAsDataURL(file);
  }

  function shareTextFile(name, text, mime) {
    var FS = plugin('Filesystem'), SH = plugin('Share');
    if (native() && FS && SH) {
      FS.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' })
        .then(function (r) { return SH.share({ title: name, files: [r.uri] }); })
        .catch(function (e) { if (!/cancel/i.test(String(e && e.message))) toast('Could not share: ' + (e && e.message || e)); });
      return;
    }
    var blob = new Blob([text], { type: mime });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    toast('File downloaded');
  }

  // ---------- Premium ----------
  function renderPremium() {
    setTop('Premium', { back: true });
    var P = premium();
    var pm = window.Billing.price('premium_monthly') || '';
    var py = window.Billing.price('premium_yearly') || '';
    var lim = C.canCreateDoc(db().docs, false);
    view.innerHTML =
      '<div class="prem-hero"><h2>' + (P ? 'You are Premium ✓' : 'Invoice Maker Premium') + '</h2><div>Look professional. Get paid faster.</div>' +
      '<ul class="prem-list"><li>Unlimited invoices, estimates &amp; receipts</li><li>No "Made with" line on your PDFs</li><li>8 brand colours for your documents</li><li>Export reports to Excel (CSV)</li><li>Support an independent developer</li></ul></div>' +
      (P ? '<button class="btn ghost block" id="pr_manage">Manage subscription</button>' :
        '<div class="small muted" style="margin:0 2px 10px">Free plan: ' + lim.used + ' of ' + lim.limit + ' documents used this month.</div>' +
        '<button class="plan best" data-buy="premium_yearly"><div><b>Yearly</b><span class="save">BEST VALUE</span><div class="tiny">Billed once a year · cancel any time</div></div><b>' + esc(py) + '</b></button>' +
        '<button class="plan" data-buy="premium_monthly"><div><b>Monthly</b><div class="tiny">Billed every month · cancel any time</div></div><b>' + esc(pm) + '</b></button>' +
        '<button class="link-btn" id="pr_restore">Restore purchase</button>' +
        '<p class="tiny">Payment is handled by Google Play. Subscriptions renew automatically until cancelled in Google Play &gt; Payments &amp; subscriptions.</p>');
    $$('[data-buy]', view).forEach(function (b) {
      b.onclick = function () {
        window.Billing.buy(b.dataset.buy).then(function () { toast('Thank you! Activating…'); })
          .catch(function (e) { toast(e.message); });
      };
    });
    if ($('#pr_restore')) $('#pr_restore').onclick = function () {
      window.Billing.restore().then(function () { toast(premium() ? 'Premium restored' : 'No active subscription found'); renderPremium(); }).catch(function (e) { toast(e.message); });
    };
    if ($('#pr_manage')) $('#pr_manage').onclick = function () { window.Billing.manage(); };
  }

  window.Billing.onChange(function () { if (/premium|settings|^#?\/?$/.test(location.hash)) route(); });

  // Offline support for the web version (the Android app already has the files inside)
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !native()) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  route();
})();
