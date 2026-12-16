/* Invoice & Estimate Maker - all screens */
(function () {
  'use strict';
  var C = window.InvoiceCore, S = window.Store, T = window.Templates;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var view = $('#view');
  var LABEL = { invoice: 'Invoice', estimate: 'Estimate', receipt: 'Receipt' };
  var EXP_CATS = ['Supplies', 'Rent', 'Salary', 'Transport', 'Utilities', 'Marketing', 'Software', 'Tax & fees', 'Other'];
  var PROMO_CODES = ['PLAYREVIEW2026']; // unlocks PRO on this device (for Google Play review / giveaways)
  var UNITS = ['', 'hrs', 'days', 'pcs', 'items', 'kg', 'g', 'm', 'sq ft', 'pages', 'sessions', 'months'];
  var cur = null;            // document being edited
  var listState = { invoice: { filter: 'all', q: '' }, estimate: { filter: 'all', q: '' } };
  var period = 'month';
  var pendingTemplatePick = null; // where the template gallery should return

  // ---------- Icons ----------
  var P = {
    back: '<path d="M15 18l-6-6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>', more: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    est: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>', dots: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="12" cy="12" r="10"/>',
    crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    tpl: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    store: '<path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    adjust: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>', money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>', pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    clip: '<path d="M21 11l-9 9a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8"/>', flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
    stamp: '<path d="M5 21h14M6 17h12l-1-4H7zM9 13V9a3 3 0 1 1 6 0v4"/>', trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    chev: '<path d="M9 6l6 6-6 6"/>', updown: '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>', check: '<path d="M5 12l5 5L20 7"/>',
    share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13"/>', edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.6 0-1-.8-1.4-.8-2.3 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/>',
    font: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>', size: '<path d="M3 7V5h10v2M8 5v14M6 19h4M14 13v-2h7v2M17.5 11v8M16 19h3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    shade: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15l6-6 4 4 3-3 5 5"/>', opts: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>',
    chart: '<path d="M3 3v18h18"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    receipt: '<path d="M5 3v18l2-1.5L9 21l2-1.5L13 21l2-1.5L17 21l2-1.5V3l-2 1.5L15 3l-2 1.5L11 3 9 4.5 7 3z"/><path d="M9 9h6M9 13h6"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>', shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', star: '<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z"/>',
    wa: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8c-1-.4-1.8-1.2-2.2-2.2l.8-1-1-2z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>', download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>', printer: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>', home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7M16 14h.01"/>', percent: '<path d="M19 5L5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>'
  };
  function I(name, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24">' + (P[name] || '') + '</svg>'; }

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
  function fmtDate(d) { return C.formatDate(d, settings().dateFmt); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function applyLabels() { LABEL.estimate = settings().estimateLabel === 'Quotation' ? 'Quotation' : 'Estimate'; var sp = $('#tabs a[data-tab=est] span'); if (sp) sp.textContent = LABEL.estimate + 's'; var a = $('#tabs a[data-tab=est]'); if (a) a.hidden = settings().docTypes.estimate === false; }
  function dueFor(date, terms, custom) { var m = /^d(\d+)$/.exec(terms || ''); return m ? C.addDays(date, +m[1]) : C.dueFromTerms(date, terms, custom); }
  function termsOptions(sel, withCustom) {
    var list = C.TERMS.filter(function (t) { return withCustom || t[0] !== 'custom'; }).map(function (t) { return [t[0], t[1]]; });
    (settings().customTerms || []).forEach(function (t) { list.splice(list.length - (withCustom ? 1 : 0), 0, ['d' + t.days, t.label || ('Net ' + t.days + ' days')]); });
    return list.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === sel ? ' selected' : '') + '>' + esc(t[1]) + '</option>'; }).join('');
  }

  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function setTop(title, opts) {
    opts = opts || {};
    $('#title').textContent = title;
    $('#backBtn').hidden = !opts.back;
    $('#topActions').innerHTML = opts.actions || '';
    document.body.classList.toggle('full', !!opts.full);
    $('#fab').hidden = !opts.fab;
    $('#fab').onclick = opts.fab || null;
    $$('#tabs a').forEach(function (a) { a.classList.toggle('on', a.dataset.tab === opts.tab); });
  }
  function proPill() { if (premium()) return ''; var o = activeOffer(); return o ? '<button class="pro-pill off" data-go="#/premium">-' + o.pct + '%</button>' : '<button class="pro-pill" data-go="#/premium">' + I('crown') + 'PRO</button>'; }

  // ---------- Theme ----------
  function applyTheme() {
    var t = settings().theme || 'system';
    if (t === 'system') t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'dark' ? '#131C19' : '#F4FAF7');
  }
  applyTheme();
  if (window.matchMedia) { try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) {} }

  // ---------- Limited-time discount (a real Play offer: IDs promo30 / promo50 on premium_yearly) ----------
  var OFFER_HOURS = 24, OFFER_REST_DAYS = 7;
  // A discount is shown only if Google Play can really give it (or the yearly plan is not loaded at all, e.g. in a test install).
  function offerUsable(tag) { return !window.Billing.productLoaded('premium_yearly') || window.Billing.hasPromo('premium_yearly', tag); }
  function timedOffer() {
    var o = db().offer;
    return o && o.start && Date.now() <= o.start + OFFER_HOURS * 3600000 && offerUsable(o.tag) ? o : null;
  }
  // Always-on 30% first-year offer for free users; a 24-hour 50% offer after they look at PRO and leave.
  function activeOffer() {
    if (premium()) return null;
    return timedOffer() || (offerUsable('promo30') ? { tag: 'promo30', pct: 30 } : null);
  }
  function maybeStartOffer() {
    if (premium() || timedOffer()) return false;
    var d = db(), prev = d.offer;
    if (prev && prev.start && Date.now() < prev.start + (OFFER_HOURS + OFFER_REST_DAYS * 24) * 3600000) return false; // rest period between timed offers
    if (!offerUsable('promo50')) return false;
    d.offer = { tag: 'promo50', pct: 50, start: Date.now(), count: (prev && prev.count || 0) + 1 }; S.save();
    return true;
  }
  function cdHTML(cls) { return '<span class="cd' + (cls ? ' ' + cls : '') + '" data-cd><i>--</i>:<i>--</i>:<i>--</i></span>'; }
  function tickCountdown() {
    var o = activeOffer(), els = $$('[data-cd]'); if (!els.length) return;
    if (!o || !o.start) { route(); return; }
    var left = Math.max(0, Math.floor((o.start + OFFER_HOURS * 3600000 - Date.now()) / 1000));
    var p2 = function (n) { return ('0' + n).slice(-2); };
    var parts = [p2(Math.floor(left / 3600)), p2(Math.floor(left % 3600 / 60)), p2(left % 60)];
    els.forEach(function (el) { var is = el.querySelectorAll('i'); for (var k = 0; k < 3; k++) if (is[k].textContent !== parts[k]) is[k].textContent = parts[k]; });
  }
  setInterval(tickCountdown, 1000);
  function promoBanner() {
    var o = activeOffer(); if (!o) return '';
    return '<div class="promo" data-go="#/premium"><div class="burst"><span>' + o.pct + '%<small>OFF</small></span></div><div class="pt">' + (o.start ? '<b>Limited offer ends in</b>' + cdHTML() : '<b>New user offer</b><span class="small">On your first year of PRO</span>') + '</div><button class="get">Get</button></div>';
  }
  function offerPopup() {
    var o = timedOffer(); if (!o) return;
    openSheet('<h3>Special discount for you</h3><div class="ticket"><span class="notr">' + o.pct + '% OFF</span></div>' + cdHTML('big') +
      '<p class="center muted small" style="margin:-6px 0 12px">On the yearly PRO plan, for the first year.</p>' +
      '<button class="btn gold block" id="of_go">Claim discount →</button><button class="link-btn" id="of_no" style="display:block;margin:8px auto 0;color:var(--ink-3)">No thanks</button>', function () {
      tickCountdown();
      $('#of_go').onclick = function () { closeSheet(); plan = 'premium_yearly'; location.hash = '#/premium'; };
      $('#of_no').onclick = closeSheet;
    });
  }

  // ---------- Sheets ----------
  function openSheet(html, onOpen) {
    var sh = $('#sheet');
    sh.innerHTML = '<div class="grab"></div>' + html;
    sh.hidden = false; $('#sheetBackdrop').hidden = false;
    sh.scrollTop = 0;
    if (onOpen) onOpen(sh);
    return sh;
  }
  function closeSheet() { $('#sheet').hidden = true; $('#sheetBackdrop').hidden = true; $('#sheet').innerHTML = ''; }
  $('#sheetBackdrop').addEventListener('click', closeSheet);

  function field(label, input, req) { return '<label class="f"><span>' + label + (req ? ' <i>*</i>' : '') + '</span>' + input + '</label>'; }
  function sw(id, on) { return '<label class="switch"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span></span></label>'; }

  // ---------- Template thumbnails (lazy) ----------
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { fillThumb(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '200px' }) : null;
  function thumb(tplId, opts) {
    opts = opts || {};
    var t = T.get(tplId);
    var lock = t.pro && !premium() ? '<span class="lock">PRO</span>' : '';
    var tick = opts.sel ? '<span class="tick">' + I('check') + '</span>' : '';
    return '<button class="tcard' + (opts.sel ? ' sel' : '') + '" data-tpl="' + t.id + '">' + lock + tick +
      '<div class="page-frame lazy" data-tpl="' + t.id + '" style="aspect-ratio:794/1123"></div></button>';
  }
  function fillThumb(el) {
    var w = el.clientWidth || 160;
    var k = w / T.W;
    el.style.height = Math.round(T.H * k) + 'px';
    var sampleDoc = T.sample(settings().currency);
    var biz = settings().business.name ? settings().business : null;
    el.innerHTML = '<div class="page-scale" style="transform:scale(' + k + ');width:' + T.W + 'px">' +
      T.render(sampleDoc, { style: { templateId: el.dataset.tpl }, sample: true, business: biz || undefined, premium: true }) + '</div>';
  }
  function activateThumbs(root) {
    $$('.page-frame.lazy', root).forEach(function (el) { el.classList.remove('lazy'); if (io) io.observe(el); else fillThumb(el); });
  }

  // A scaled live page of a document
  function pageHTML(doc, width) {
    var k = width / T.W;
    return '<div class="page-frame" style="width:' + width + 'px;min-height:' + Math.round(T.H * k) + 'px"><div class="page-scale" style="transform:scale(' + k + ');width:' + T.W + 'px">' +
      T.render(doc, renderCtx(doc)) + '</div></div>';
  }
  function fixPageHeight(root) {
    $$('.page-frame', root).forEach(function (f) {
      var inner = f.querySelector('.page-scale'); if (!inner) return;
      var k = parseFloat((inner.style.transform.match(/scale\(([\d.]+)\)/) || [0, 1])[1]);
      f.style.height = Math.ceil(inner.scrollHeight * k) + 'px';
    });
  }

  function renderCtx(doc) {
    var s = settings();
    var sig = doc.signatureId ? S.get('signatures', doc.signatureId) : null;
    return {
      business: s.business, style: doc.style || s.style, premium: premium(), dateFmt: s.dateFmt,
      signature: sig ? sig.data : '', signatureName: sig ? sig.name : '',
      paymentMethods: (doc.payMethodIds || []).map(function (id) { return S.get('payMethods', id); }).filter(Boolean),
      attachments: doc.attachments || [], estimateLabel: LABEL.estimate
    };
  }
  function styleUsesPro(style) {
    style = style || {};
    var t = T.get(style.templateId);
    return t.pro || !!style.color || (style.shading && style.shading !== 'none') || !!style.font;
  }

  var lastHash = '';
  // ---------- Router ----------
  function route() {
    closeSheet(); applyLabels();
    var cameFromPaywall = /^#\/premium/.test(lastHash) && !/^#\/premium/.test(location.hash); lastHash = location.hash;
    if (cameFromPaywall && !premium() && settings().onboarded && maybeStartOffer()) setTimeout(offerPopup, 350);
    $('.topbar').style.display = '';
    var h = location.hash.replace(/^#/, '') || '/';
    var p = h.split('/').filter(Boolean);
    window.scrollTo(0, 0);
    if (!settings().onboarded && ['premium', 'welcome', 'welcome2', 'templates'].indexOf(p[0]) < 0) { location.replace('#/welcome'); return; }
    switch (p[0]) {
      case undefined: return renderHome();
      case 'invoices': return renderDocList('invoice');
      case 'expenses': return renderExpenses();
      case 'brand': return renderBrand();
      case 'taxes': return renderTaxes();
      case 'terms': return renderTerms();
      case 'estimates': return renderDocList('estimate');
      case 'receipts': return renderDocList('receipt');
      case 'clients': return renderClients();
      case 'client': return renderClientEdit(p[1]);
      case 'items': return renderItems();
      case 'item': return renderItemPage(p[1]);
      case 'more': return renderMore();
      case 'reports': return renderReports();
      case 'business': return renderBusiness();
      case 'invoice-settings': return renderInvoiceSettings();
      case 'general': return renderGeneral();
      case 'paymethods': return renderPayMethods();
      case 'signatures': return renderSignatures();
      case 'premium': return renderPremium();
      case 'welcome': return renderWelcome();
      case 'welcome2': return renderWelcome2();
      case 'templates': return renderTemplates(p[1]);
      case 'customize': return renderCustomize();
      case 'new': return startNew(p[1]);
      case 'edit': if (p[1] === 'new') { if (cur && !cur.id) return renderEditor(); location.replace('#/'); return; } return renderEditor(p[1]);
      case 'view': return renderPreview(p[1]);
      default: return renderDocList('invoice');
    }
  }
  window.addEventListener('hashchange', route);
  $('#backBtn').addEventListener('click', function () { if (history.length > 1) history.back(); else location.hash = '#/'; });
  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); location.hash = go.getAttribute('data-go'); }
  });

  // ---------- Onboarding ----------
  var onbIndex = 0;
  function renderWelcome() {
    setTop('', { full: true });
    $('.topbar').style.display = 'none';
    var ids = ['p01', 'g01', 'k01', 's02', 'c01', 'p02', 'g02', 'k02', 'r01', 'p04'];
    view.innerHTML = '<div class="onb-title">Select a template for your invoices</div><div class="onb-sub">You can change it any time. 100+ designs inside.</div>' +
      '<div class="carousel" id="car">' + ids.map(function (id, i) { return thumb(id, { sel: i === 0 }); }).join('') + '</div>' +
      '<div class="dots" id="dots">' + ids.map(function (_, i) { return '<i' + (i === 0 ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '<div style="height:80px"></div><div class="actionbar" style="flex-direction:column;gap:6px"><button class="btn block" id="onbGo">Continue</button>' +
      '<button class="link-btn" id="onbSkip" style="color:var(--ink-3)">Use default template</button></div>';
    activateThumbs(view);
    var car = $('#car');
    var sel = function (i) {
      onbIndex = i;
      $$('.tcard', car).forEach(function (c, j) { c.classList.toggle('sel', j === i); var tk = c.querySelector('.tick'); if (tk) tk.remove(); if (j === i) c.insertAdjacentHTML('afterbegin', '<span class="tick">' + I('check') + '</span>'); });
      $$('#dots i').forEach(function (d, j) { d.classList.toggle('on', j === i); });
      var t = T.get(ids[i]);
      $('#onbGo').innerHTML = t.pro && !premium() ? 'Continue ' + I('crown') : 'Continue';
    };
    car.addEventListener('scroll', function () {
      var cards = $$('.tcard', car), mid = car.scrollLeft + car.clientWidth / 2, best = 0, bd = 1e9;
      cards.forEach(function (c, j) { var d = Math.abs(c.offsetLeft + c.clientWidth / 2 - mid); if (d < bd) { bd = d; best = j; } });
      if (best !== onbIndex) sel(best);
    });
    $$('.tcard', car).forEach(function (c, j) { c.onclick = function () { c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); sel(j); }; });
    $('#onbGo').onclick = function () {
      var t = T.get(ids[onbIndex]);
      if (t.pro && !premium()) { pendingTemplatePick = { onboarding: t.id }; location.hash = '#/premium'; return; }
      settings().style.templateId = t.id; S.save(); location.hash = '#/welcome2';
    };
    $('#onbSkip').onclick = function () { settings().style.templateId = 's02'; S.save(); location.hash = '#/welcome2'; };
  }
  function renderWelcome2() {
    $('.topbar').style.display = '';
    setTop('Your business', { full: true });
    var b = settings().business;
    view.innerHTML = '<div class="card">' +
      '<div class="logo-box" id="w_logo">' + (b.logo ? '<img src="' + b.logo + '">' : I('image') + '<br>Add logo') + '</div><input type="file" id="w_logoFile" accept="image/*" hidden>' +
      field('Business name', '<input type="text" id="w_name" value="' + esc(b.name) + '" placeholder="e.g. Bright Studio">', true) +
      field('Currency', currencyButton('w_cur', settings().currency)) +
      field('Email (optional)', '<input type="email" id="w_email" value="' + esc(b.email) + '">') +
      field('Phone (optional)', '<input type="tel" id="w_phone" value="' + esc(b.phone) + '">') +
      field('Language', '<select id="w_lang"><option value="en">English</option><option value="bn"' + (settings().lang === 'bn' ? ' selected' : '') + '>বাংলা (Bangla)</option></select>') + '</div>' +
      '<div class="card"><h2>What will you use the app for?</h2><div class="opt-line"><span>Invoices</span><span class="tiny">Always on</span></div>' +
      '<div class="opt-line"><span>Estimates / Quotations</span>' + sw('w_est', settings().docTypes.estimate !== false) + '</div>' +
      '<div class="opt-line"><span>Receipts</span>' + sw('w_rct', settings().docTypes.receipt !== false) + '</div>' +
      '<div class="opt-line"><span>Call estimates "Quotation"</span>' + sw('w_quo', settings().estimateLabel === 'Quotation') + '</div></div>' +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn" id="w_go">Start making invoices</button></div>';
    bindCurrencyButton('w_cur', function (c) { settings().currency = c; S.save(); });
    bindLogo('w_logo', 'w_logoFile', function () { renderWelcome2(); });
    $('#w_go').onclick = function () {
      var name = $('#w_name').value.trim();
      if (!name) { toast('Please enter your business name'); return; }
      Object.assign(b, { name: name, email: $('#w_email').value.trim(), phone: $('#w_phone').value.trim() });
      settings().docTypes = { estimate: $('#w_est').checked, receipt: $('#w_rct').checked };
      settings().estimateLabel = $('#w_quo').checked ? 'Quotation' : 'Estimate';
      var newLang = $('#w_lang').value, langChanged = newLang !== settings().lang; settings().lang = newLang;
      settings().onboarded = true; S.save();
      location.replace('#/'); if (langChanged) location.reload();
    };
  }

  // ---------- Currency picker ----------
  function currencyButton(id, code) {
    var c = C.currencyInfo(code);
    return '<button type="button" class="search" style="text-align:left;margin:0;cursor:pointer" id="' + id + '" data-code="' + c.code + '">' + esc(c.code + ' — ' + c.name + ' (' + c.symbol + ')') + '</button>';
  }
  function bindCurrencyButton(id, onPick) {
    $('#' + id).onclick = function () {
      pickCurrency($('#' + id).dataset.code, function (code) {
        var c = C.currencyInfo(code); var b = $('#' + id);
        if (b) { b.dataset.code = code; b.textContent = c.code + ' — ' + c.name + ' (' + c.symbol + ')'; }
        onPick(code);
      });
    };
  }
  function pickCurrency(selected, cb) {
    openSheet('<h3>Currency</h3><input class="search" id="curQ" placeholder="Search currency or country">' +
      '<div id="curList"></div>', function (sh) {
      var draw = function () {
        var q = $('#curQ').value.trim().toLowerCase();
        $('#curList', sh).innerHTML = C.CURRENCIES.filter(function (c) { return !q || (c[0] + ' ' + c[3]).toLowerCase().indexOf(q) >= 0; }).map(function (c) {
          return '<button class="opt' + (c[0] === selected ? ' sel' : '') + '" data-c="' + c[0] + '"><span class="grow">' + esc(c[3]) + '</span><span style="width:52px;text-align:center">' + esc(c[1]) + '</span><b style="width:44px;text-align:right">' + c[0] + '</b></button>';
        }).join('');
        $$('[data-c]', sh).forEach(function (b) { b.onclick = function () { closeSheet(); cb(b.dataset.c); }; });
      };
      $('#curQ').oninput = draw; draw();
    });
  }

  // ---------- Logo ----------
  function bindLogo(boxId, fileId, after) {
    $('#' + boxId).onclick = function () { $('#' + fileId).click(); };
    $('#' + fileId).onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      resizeImage(f, 480, 'image/png', function (url) { if (!url) { toast('Could not read that image'); return; } settings().business.logo = url; S.save(); toast('Logo added'); after(); });
    };
  }
  function resizeImage(file, max, type, cb) {
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, max / Math.max(img.width, img.height));
        var cv = document.createElement('canvas');
        cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
        var g = cv.getContext('2d');
        if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); }
        g.drawImage(img, 0, 0, cv.width, cv.height);
        cb(cv.toDataURL(type, 0.85));
      };
      img.onerror = function () { cb(null); };
      img.src = r.result;
    };
    r.onerror = function () { cb(null); };
    r.readAsDataURL(file);
  }

  // ---------- Home ----------
  function renderHome() {
    setTop(settings().business.name || 'Invoice Maker', { tab: 'home', fab: newDocSheet, actions: proPill() });
    var hr = new Date().getHours();
    var greet = hr < 12 ? 'Good morning!' : (hr < 17 ? 'Good afternoon!' : 'Good evening!');
    var o = C.overview(db().docs, period);
    var recent = db().docs.slice().sort(function (a, b) { return (b.updatedAt || b.date || '').localeCompare(a.updatedAt || a.date || ''); }).slice(0, 6);
    var qa = [['#/new/invoice', 'doc', 'Invoice']];
    if (settings().docTypes.estimate !== false) qa.push(['#/new/estimate', 'est', LABEL.estimate]);
    if (settings().docTypes.receipt !== false) qa.push(['#/new/receipt', 'receipt', 'Receipt']);
    qa.push(['#/expenses', 'wallet', 'Expense']);
    var h = '<div style="margin:2px 4px 12px"><b style="font-size:20px"><span>' + greet + '</span><span> 👋</span></b><div class="small muted">Here is what is happening today.</div></div>' +
      '<div class="ov-head"><b>Overview</b><select id="period">' + [['month', 'This month'], ['lastmonth', 'Last month'], ['year', 'This year'], ['all', 'All time']].map(function (x) {
        return '<option value="' + x[0] + '"' + (x[0] === period ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="ov"><div class="stat paid"><div class="k">Paid</div><div class="v">' + fmtMulti(o.paid) + '</div></div>' +
      '<div class="stat unpaid"><div class="k">Unpaid</div><div class="v">' + fmtMulti(o.unpaid) + '</div></div>' +
      '<div class="stat overdue"><div class="k">Overdue</div><div class="v">' + fmtMulti(o.overdue) + '</div></div></div>' +
      promoBanner() + '<div class="sec-title">Create new</div><div class="qa">' + qa.map(function (q) { return '<a href="' + q[0] + '"><span>' + I(q[1]) + '</span>' + q[2] + '</a>'; }).join('') + '</div>';
    if (!premium()) {
      var lim = C.canCreateDoc(db().docs, false);
      h += '<div class="banner" data-go="#/premium">' + I('crown') + '<div class="t"><b>' + lim.used + ' of ' + lim.limit + ' free documents used this month</b>Go PRO for unlimited invoices and 100+ templates' +
        '<div class="meter"><i style="width:' + Math.min(100, lim.used / lim.limit * 100) + '%"></i></div></div>' + I('chev') + '</div>';
    }
    h += '<div class="ov-head" style="margin-top:6px"><b>Recent documents</b><a href="#/invoices" style="font-weight:700;text-decoration:none">See all ›</a></div>';
    h += recent.length ? '<div class="list">' + recent.map(function (d) {
      var t = C.calcTotals(d), s = C.displayStatus(d);
      return '<a class="li" href="#/view/' + d.id + '"><div class="avatar">' + { invoice: 'INV', estimate: 'EST', receipt: 'RCT' }[d.type] + '</div><div class="main"><div class="t1">' + esc(d.client && d.client.name || 'Unknown client') + '</div><div class="t2">' + esc(d.number) + ' | ' + esc(fmtDate(d.date)) + '</div></div>' +
        '<div><div class="amt">' + esc(money(t.total, d.currency)) + '</div><div class="right"><span class="badge b-' + s + '">' + (s === 'partial' ? 'Partially paid' : s) + '</span></div></div></a>';
    }).join('') + '</div>' : '<div class="empty">' + I('doc', 'big') + '<h3>No documents yet</h3><div>Create your first invoice, estimate or receipt.</div></div>';
    view.innerHTML = h + '<div style="height:70px"></div>';
    $('#period').onchange = function (e) { period = e.target.value; renderHome(); };
  }
  function newDocSheet() {
    var opts = [['invoice', 'doc', 'Invoice']];
    if (settings().docTypes.estimate !== false) opts.push(['estimate', 'est', LABEL.estimate]);
    if (settings().docTypes.receipt !== false) opts.push(['receipt', 'receipt', 'Receipt']);
    openSheet('<h3>Create new</h3>' + opts.map(function (o) { return '<button class="opt" data-go="#/new/' + o[0] + '">' + I(o[1]) + o[2] + '</button>'; }).join(''));
  }

  // ---------- Brand Match: style invoices from the user's OWN website (logo, colours, font) ----------
  var brandState = null;
  function netGet(url, kind) {
    var H = plugin('CapacitorHttp');
    if (native() && H) {
      return H.get({ url: url, responseType: kind === 'blob' ? 'blob' : 'text', connectTimeout: 12000, readTimeout: 12000 }).then(function (r) {
        if (r.status >= 400) throw new Error('HTTP ' + r.status);
        if (kind !== 'blob') return typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
        var ct = (r.headers && (r.headers['Content-Type'] || r.headers['content-type']) || '').split(';')[0] || guessType(url);
        return 'data:' + ct + ';base64,' + r.data;
      });
    }
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      if (kind !== 'blob') return r.text();
      return r.blob().then(function (b) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(b); }); });
    });
  }
  function guessType(u) { return /\.svg(\?|$)/i.test(u) ? 'image/svg+xml' : (/\.ico(\?|$)/i.test(u) ? 'image/x-icon' : (/\.jpe?g(\?|$)/i.test(u) ? 'image/jpeg' : 'image/png')); }
  // Draw any image (png, jpg, svg, ico) onto a canvas: returns {png, w, h, colors}
  function readImage(dataUrl) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || 300, h = img.naturalHeight || 300;
        if (w < 40 || h < 40) { resolve(null); return; }
        var k = Math.min(1, 480 / Math.max(w, h)), cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
        var g = cv.getContext('2d'); g.drawImage(img, 0, 0, cv.width, cv.height);
        try { resolve({ png: cv.toDataURL('image/png'), w: w, h: h, colors: dominantColors(g.getImageData(0, 0, cv.width, cv.height).data) }); } catch (e) { resolve(null); }
      };
      img.onerror = function () { resolve(null); };
      img.src = dataUrl;
    });
  }
  function dominantColors(px) {
    var count = {}, step = Math.max(4, Math.floor(px.length / 4 / 6000) * 4);
    for (var i = 0; i < px.length; i += step) {
      var r = px[i], g = px[i + 1], b = px[i + 2], a = px[i + 3];
      if (a < 200) continue;
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx > 238 && mn > 238) continue;               // white
      var sat = mx ? (mx - mn) / mx : 0;
      var key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
      var c = count[key] || (count[key] = { n: 0, r: 0, g: 0, b: 0, w: 0 });
      c.n++; c.r += r; c.g += g; c.b += b; c.w += 0.35 + sat;   // colourful pixels count more than grey ones
    }
    var list = Object.keys(count).map(function (k) { var c = count[k]; return { r: c.r / c.n, g: c.g / c.n, b: c.b / c.n, w: c.w }; }).sort(function (a, b) { return b.w - a.w; });
    var out = [];
    list.forEach(function (c) {
      if (out.length >= 3) return;
      if (out.some(function (o) { return Math.abs(o.r - c.r) + Math.abs(o.g - c.g) + Math.abs(o.b - c.b) < 90; })) return;
      out.push(c);
    });
    return out.map(function (c) {
      // darken very light colours so white text stays readable on them
      var lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b), f = lum > 170 ? 170 / lum : 1;
      return '#' + [c.r * f, c.g * f, c.b * f].map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join('').toUpperCase();
    });
  }
  function parseSite(html, base) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var abs = function (u) { try { return new URL(u, base).href; } catch (e) { return ''; } };
    var logos = [], add = function (u, score) { u = abs(u); if (u && /^https?:/i.test(u) && !logos.some(function (l) { return l.url === u; })) logos.push({ url: u, score: score }); };
    Array.prototype.forEach.call(doc.querySelectorAll('img'), function (im) {
      var sig = [im.getAttribute('src'), im.getAttribute('alt'), im.className, im.id, im.parentElement && im.parentElement.className].join(' ').toLowerCase();
      var src = im.getAttribute('src') || im.getAttribute('data-src');
      if (src && /logo|brand/.test(sig)) add(src, im.closest && im.closest('header, nav, [class*=header], [class*=navbar]') ? 10 : 8);
    });
    Array.prototype.forEach.call(doc.querySelectorAll('link[rel*=icon]'), function (l) {
      var rel = (l.getAttribute('rel') || '').toLowerCase(), size = parseInt((l.getAttribute('sizes') || '0').split('x')[0], 10) || 0;
      if (l.getAttribute('href')) add(l.getAttribute('href'), /apple/.test(rel) ? 7 : (size >= 96 ? 6 : 3));
    });
    var og = doc.querySelector('meta[property="og:logo"], meta[itemprop=logo]'); if (og && og.getAttribute('content')) add(og.getAttribute('content'), 9);
    add('/favicon.ico', 1);
    logos.sort(function (a, b) { return b.score - a.score; });
    var theme = doc.querySelector('meta[name=theme-color]');
    var tc = theme && /^#[0-9a-f]{6}$/i.test((theme.getAttribute('content') || '').trim()) ? theme.getAttribute('content').trim().toUpperCase() : '';
    var fontSig = (html.match(/font-family\s*:\s*([^;}{<]{3,80})/i) || ['', ''])[1].toLowerCase() + ' ' + (html.match(/fonts\.googleapis\.com\/css2?\?family=([^"'&]+)/i) || ['', ''])[1].toLowerCase();
    var font = /mono|courier/.test(fontSig) ? 'mono' : (/(^|[^-])serif|georgia|times|playfair|merriweather|garamond|lora/.test(fontSig) && !/sans-serif\s*$/.test(fontSig.split(',')[0]) && !/^[^,]*sans/.test(fontSig) ? 'serif' : 'sans');
    return { logos: logos.slice(0, 8), themeColor: tc, font: font };
  }
  function suggestTemplates(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    var sat = mx ? (mx - mn) / mx : 0, lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (sat < 0.2) return ['s01', 'p02', 's04', 'p05', 'c01', 'p06'];
    if (lum < 90) return ['p01', 'p05', 'p02', 'g01', 's02', 'p07'];
    return ['k01', 'p03', 's05', 'p08', 'g03', 'k07'];
  }
  function renderBrand() {
    if (!premium()) { location.replace('#/premium'); toast('Brand Match is a PRO feature'); return; }
    setTop('Brand Match', { back: true, full: true });
    var st = brandState;
    var h = '<div class="card"><h2>Match your invoices to your brand</h2><div class="small muted" style="margin-bottom:10px">Type your own business website. The app reads your logo, colours and font from it and suggests matching invoice designs.</div>' +
      field('Your business website', '<input type="url" id="bm_url" inputmode="url" autocapitalize="off" value="' + esc(st ? st.url : (settings().business.website || '')) + '" placeholder="e.g. www.mybusiness.com">') +
      '<label class="check" style="align-items:flex-start;margin-bottom:12px"><input type="checkbox" id="bm_own"' + (st ? ' checked' : '') + '><span>This is my own business, and I have the right to use its logo and name.</span></label>' +
      '<button class="btn block" id="bm_go">' + I('search') + 'Find my brand</button><div class="tiny" style="margin-top:8px">Needs an internet connection. Only for your own business: invoices must not be made in another company\'s name.</div></div>';
    if (st) {
      h += '<div class="card"><h2>1. Choose your logo</h2>' + (st.logos.length ? '<div class="bm-logos">' + st.logos.map(function (l, i) { return '<button class="bm-logo' + (i === st.logo ? ' on' : '') + '" data-l="' + i + '"><img src="' + l.png + '" alt=""></button>'; }).join('') +
        '<button class="bm-logo' + (st.logo === -1 ? ' on' : '') + '" data-l="-1"><span class="tiny">Keep my current logo</span></button></div>' : '<div class="tiny">No logo was found on that website. You can upload one in Business Settings.</div>') + '</div>' +
        '<div class="card"><h2>2. Choose your colour</h2><div class="swatches">' + st.colors.map(function (c) { return '<button class="sw' + (c === st.color ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '"></button>'; }).join('') + '</div>' +
        '<div class="sec-title" style="margin-top:14px">Font</div><div class="pill-btns">' + [['sans', 'Modern'], ['serif', 'Elegant'], ['mono', 'Typewriter']].map(function (f) { return '<button data-f="' + f[0] + '"' + (st.font === f[0] ? ' class="on"' : '') + ' style="font-family:' + T.FONTS[f[0]] + '">' + f[1] + (f[0] === st.siteFont ? ' ✓' : '') + '</button>'; }).join('') + '</div></div>' +
        '<div class="card"><h2>3. Choose a design</h2><div class="tstrip" id="bm_tpls">' + st.templates.map(function (id) { return '<button class="tcard' + (id === st.templateId ? ' sel' : '') + '" data-t="' + id + '"><div class="page-frame" style="width:72px;height:102px"><div class="page-scale" style="transform:scale(' + (72 / T.W) + ');width:' + T.W + 'px">' + T.render(T.sample(settings().currency), brandCtx(st, id)) + '</div></div></button>'; }).join('') + '</div></div>' +
        '<div class="preview-wrap" id="bm_prev"></div><div style="height:76px"></div><div class="actionbar"><button class="btn" id="bm_apply">Use this brand for my invoices</button></div>';
    }
    view.innerHTML = h;
    if (st) {
      var w = Math.min(view.clientWidth - 40, 520);
      $('#bm_prev').innerHTML = '<div class="page-frame" style="width:' + w + 'px;height:' + Math.round(T.H * w / T.W) + 'px"><div class="page-scale" style="transform:scale(' + (w / T.W) + ');width:' + T.W + 'px">' + T.render(T.sample(settings().currency), brandCtx(st, st.templateId)) + '</div></div>';
      $$('[data-l]').forEach(function (b) { b.onclick = function () { st.logo = +b.dataset.l; renderBrandKeep(); }; });
      $$('[data-c]').forEach(function (b) { b.onclick = function () { st.color = b.dataset.c; renderBrandKeep(); }; });
      $$('[data-f]').forEach(function (b) { b.onclick = function () { st.font = b.dataset.f; renderBrandKeep(); }; });
      $$('#bm_tpls [data-t]').forEach(function (b) { b.onclick = function () { st.templateId = b.dataset.t; renderBrandKeep(); }; });
      $('#bm_apply').onclick = function () {
        var s0 = settings();
        if (st.logo >= 0 && st.logos[st.logo]) s0.business.logo = st.logos[st.logo].png;
        if (!s0.business.website) s0.business.website = st.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
        s0.style.templateId = st.templateId; s0.style.color = st.color; s0.style.font = st.font;
        S.save(); brandState = null; toast('Brand saved for new invoices'); history.back();
      };
    }
    $('#bm_go').onclick = function () {
      var url = $('#bm_url').value.trim();
      if (!url) { toast('Type your website address'); return; }
      if (!$('#bm_own').checked) { toast('Please confirm this is your own business'); return; }
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      var btn = $('#bm_go'); btn.disabled = true; btn.textContent = 'Reading your website…';
      netGet(url, 'text').then(function (html) {
        var info = parseSite(html, url);
        return Promise.all(info.logos.map(function (l) { return netGet(l.url, 'blob').then(readImage).catch(function () { return null; }); })).then(function (imgs) {
          var logos = imgs.filter(Boolean).filter(function (x, i, arr) { return arr.findIndex(function (y) { return y.png === x.png; }) === i; }).slice(0, 5);
          var colors = [];
          var push = function (c) { if (c && colors.indexOf(c) < 0) colors.push(c); };
          push(info.themeColor); logos.forEach(function (l) { l.colors.forEach(push); });
          if (!colors.length) push('#1F2937');
          colors = colors.slice(0, 6);
          brandState = { url: url, logos: logos, logo: logos.length ? 0 : -1, colors: colors, color: colors[0], font: info.font, siteFont: info.font, templates: suggestTemplates(colors[0]) };
          brandState.templateId = brandState.templates[0];
          renderBrand();
        });
      }).catch(function () {
        btn.disabled = false; btn.innerHTML = I('search') + 'Find my brand';
        toast(native() ? 'Could not read that website. Check the address and your internet.' : 'Could not read that website here. This feature works in the installed Android app.');
      });
    };
  }
  function renderBrandKeep() { var y = window.scrollY; renderBrand(); window.scrollTo(0, y); }
  function brandCtx(st, tplId) {
    var biz = clone(settings().business);
    if (st.logo >= 0 && st.logos[st.logo]) biz.logo = st.logos[st.logo].png;
    return { business: biz, style: { templateId: tplId, color: st.color, font: st.font }, sample: true, premium: true };
  }

  // ---------- Expenses ----------
  function renderExpenses() {
    setTop('Expenses', { back: true, tab: 'more', fab: function () { expenseForm(null); } });
    var list = db().expenses.slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
    if (!list.length) { view.innerHTML = '<div class="empty">' + I('wallet', 'big') + '<h3>No expenses yet</h3><div>Record your business costs to see your profit in the dashboard.</div></div>'; return; }
    var tot = {}; list.forEach(function (e) { if (C.inPeriod(e.date, 'month')) tot[e.currency] = (tot[e.currency] || 0) + C.num(e.amount); });
    view.innerHTML = '<div class="ov" style="grid-template-columns:1fr"><div class="stat overdue"><div class="k">Spent this month</div><div class="v">' + fmtMulti(tot) + '</div></div></div><div class="list">' + list.map(function (e) {
      return '<button class="li" data-e="' + e.id + '"><div class="avatar" style="background:#FEF3C7;color:#B45309">' + I('wallet') + '</div><div class="main"><div class="t1">' + esc(e.note || e.category) + '</div><div class="t2">' + esc(e.category) + ' | ' + esc(fmtDate(e.date)) + (e.vendor ? ' | ' + esc(e.vendor) : '') + '</div></div><div class="amt">' + esc(money(e.amount, e.currency)) + '</div></button>';
    }).join('') + '</div><div style="height:70px"></div>';
    $$('[data-e]').forEach(function (b) { b.onclick = function () { expenseForm(S.get('expenses', b.dataset.e)); }; });
  }
  function expenseForm(e) {
    e = e || { date: today(), category: 'Supplies', amount: '', currency: settings().currency, note: '', vendor: '' };
    openSheet('<h3>' + (e.id ? 'Edit expense' : 'New expense') + '</h3>' +
      '<div class="row">' + field('Amount (' + esc(e.currency) + ')', '<input type="number" inputmode="decimal" id="ex_a" value="' + esc(e.amount) + '" placeholder="0.00">', true) + field('Date', '<input type="date" id="ex_d" value="' + esc(e.date) + '">') + '</div>' +
      field('Category', '<select id="ex_c">' + EXP_CATS.map(function (c) { return '<option' + (c === e.category ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select>') +
      field('What was it for?', '<input type="text" id="ex_n" value="' + esc(e.note) + '">') +
      field('Paid to (optional)', '<input type="text" id="ex_v" value="' + esc(e.vendor) + '">') +
      '<div class="foot">' + (e.id ? '<button class="btn danger" id="ex_del">Delete</button>' : '<button class="btn ghost" id="ex_x">Cancel</button>') + '<button class="btn" id="ex_ok">Save</button></div>', function () {
      if ($('#ex_x')) $('#ex_x').onclick = closeSheet;
      if ($('#ex_del')) $('#ex_del').onclick = function () { S.remove('expenses', e.id); closeSheet(); renderExpenses(); };
      $('#ex_ok').onclick = function () {
        var a = C.num($('#ex_a').value); if (a <= 0) { toast('Enter the amount'); return; }
        Object.assign(e, { amount: a, date: $('#ex_d').value || today(), category: $('#ex_c').value, note: $('#ex_n').value.trim(), vendor: $('#ex_v').value.trim() });
        S.upsert('expenses', e); closeSheet(); toast('Saved'); renderExpenses();
      };
    });
  }

  // ---------- Saved taxes and payment terms ----------
  function renderTaxes() {
    setTop('Taxes', { back: true, full: true });
    var list = db().taxRates;
    view.innerHTML = '<div class="tiny" style="margin:0 4px 10px">Save your tax rates once, then pick them in one tap on items and invoices.</div><div class="list">' + (list.map(function (x) {
      return '<button class="li" data-t="' + x.id + '"><div class="main"><div class="t1">' + esc(x.name) + '</div></div><div class="amt">' + C.num(x.rate) + '%</div></button>';
    }).join('') || '<div class="empty">' + I('percent', 'big') + '<h3>No taxes yet</h3></div>') + '</div><div style="height:70px"></div><div class="actionbar"><button class="btn" id="tx_new">' + I('plus') + 'Add tax</button></div>';
    var form = function (x) {
      x = x || { name: '', rate: '' };
      openSheet('<h3>' + (x.id ? 'Edit tax' : 'Add tax') + '</h3>' + field('Name', '<input type="text" id="tr_n" value="' + esc(x.name) + '" placeholder="e.g. VAT, GST 18%">', true) + field('Rate (%)', '<input type="number" inputmode="decimal" id="tr_r" value="' + esc(x.rate) + '">', true) +
        '<div class="foot">' + (x.id ? '<button class="btn danger" id="tr_del">Delete</button>' : '<button class="btn ghost" id="tr_x">Cancel</button>') + '<button class="btn" id="tr_ok">Save</button></div>', function () {
        if ($('#tr_x')) $('#tr_x').onclick = closeSheet;
        if ($('#tr_del')) $('#tr_del').onclick = function () { S.remove('taxRates', x.id); closeSheet(); renderTaxes(); };
        $('#tr_ok').onclick = function () { var n = $('#tr_n').value.trim(); if (!n || $('#tr_r').value === '') { toast('Enter the name and rate'); return; } x.name = n; x.rate = $('#tr_r').value; S.upsert('taxRates', x); closeSheet(); renderTaxes(); };
      });
    };
    $('#tx_new').onclick = function () { form(null); };
    $$('[data-t]').forEach(function (b) { b.onclick = function () { form(S.get('taxRates', b.dataset.t)); }; });
  }
  function renderTerms() {
    setTop('Payment terms', { back: true, full: true });
    var custom = settings().customTerms || [];
    view.innerHTML = '<div class="sec-title">Built in</div><div class="list">' + C.TERMS.filter(function (t) { return t[0] !== 'custom'; }).map(function (t) { return '<div class="li" style="cursor:default"><div class="main">' + t[1] + '</div></div>'; }).join('') + '</div>' +
      '<div class="sec-title" style="margin-top:14px">Your own</div><div class="list">' + (custom.map(function (t, i) {
        return '<div class="li" style="cursor:default"><div class="main"><div class="t1">' + esc(t.label) + '</div><div class="t2">' + t.days + ' days</div></div><button class="link-btn danger" data-rm="' + i + '">' + I('trash') + '</button></div>';
      }).join('') || '<div class="li" style="cursor:default"><div class="main tiny">None yet</div></div>') + '</div><div style="height:70px"></div><div class="actionbar"><button class="btn" id="pt_new">' + I('plus') + 'Add payment term</button></div>';
    $$('[data-rm]').forEach(function (b) { b.onclick = function () { custom.splice(+b.dataset.rm, 1); settings().customTerms = custom; S.save(); renderTerms(); }; });
    $('#pt_new').onclick = function () {
      openSheet('<h3>Add payment term</h3>' + field('Days until payment is due', '<input type="number" inputmode="numeric" id="pt_d" placeholder="e.g. 10">', true) + field('Name', '<input type="text" id="pt_l" placeholder="e.g. Net 10 days">') +
        '<div class="foot"><button class="btn ghost" id="pt_x">Cancel</button><button class="btn" id="pt_ok">Save</button></div>', function () {
        $('#pt_x').onclick = closeSheet;
        $('#pt_ok').onclick = function () { var dd = parseInt($('#pt_d').value, 10); if (!(dd >= 0)) { toast('Enter the number of days'); return; } custom.push({ days: dd, label: $('#pt_l').value.trim() || ('Net ' + dd + ' days') }); settings().customTerms = custom; S.save(); closeSheet(); renderTerms(); };
      });
    };
  }

  // ---------- Document lists ----------
  function fmtMulti(o) {
    var k = Object.keys(o); if (!k.length) return esc(money(0));
    return k.map(function (c) { return esc(money(o[c], c)); }).join('<br>');
  }
  function renderDocList(type) {
    var tab = type === 'receipt' ? null : (type === 'invoice' ? 'docs' : 'est');
    var title = { invoice: 'Invoices', estimate: LABEL.estimate + 's', receipt: 'Receipts' }[type];
    setTop(title, { tab: tab, back: type === 'receipt', fab: function () { location.hash = '#/new/' + type; },
      actions: '<button class="icon-btn" id="srchBtn">' + I('search') + '</button>' + proPill() });
    var st = listState[type] || (listState[type] = { filter: 'all', q: '' });
    var all = db().docs.filter(function (d) { return d.type === type; })
      .sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || (b.updatedAt || '').localeCompare(a.updatedAt || ''); });
    var h = '';
    if (type === 'invoice') {
      var o = C.overview(db().docs, period);
      h += '<div class="ov-head"><b>Overview</b><select id="period">' + [['month', 'This month'], ['lastmonth', 'Last month'], ['year', 'This year'], ['all', 'All time']].map(function (x) {
        return '<option value="' + x[0] + '"' + (x[0] === period ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="ov"><div class="stat paid" data-f="paid"><div class="k">Paid</div><div class="v">' + fmtMulti(o.paid) + '</div></div>' +
        '<div class="stat unpaid" data-f="unpaid"><div class="k">Unpaid</div><div class="v">' + fmtMulti(o.unpaid) + '</div></div>' +
        '<div class="stat overdue" data-f="overdue"><div class="k">Overdue</div><div class="v">' + fmtMulti(o.overdue) + '</div></div></div>';
    }
    if (type !== 'receipt') h += promoBanner();
    if (!premium() && type !== 'receipt' && !activeOffer()) {
      var lim = C.canCreateDoc(db().docs, false);
      h += '<div class="banner" data-go="#/premium">' + I('crown') + '<div class="t"><b>' + lim.used + ' of ' + lim.limit + ' free documents used this month</b>Go PRO for unlimited invoices and 100+ templates' +
        '<div class="meter"><i style="width:' + Math.min(100, lim.used / lim.limit * 100) + '%"></i></div></div>' + I('chev') + '</div>';
    }
    h += '<input class="search" id="docSearch" type="text" placeholder="Search client or number" value="' + esc(st.q) + '"' + (st.q ? '' : ' hidden') + '>';
    var chips = type === 'invoice' ? [['all', 'All'], ['unpaid', 'Unpaid'], ['partial', 'Partially Paid'], ['overdue', 'Overdue'], ['paid', 'Paid']]
      : type === 'estimate' ? [['all', 'All'], ['draft', 'Draft'], ['sent', 'Sent'], ['accepted', 'Accepted'], ['declined', 'Declined']] : [];
    if (chips.length) h += '<div class="chips">' + chips.map(function (c) { return '<button class="chip' + (st.filter === c[0] ? ' on' : '') + '" data-f="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    h += '<div id="docList"></div><div style="height:70px"></div>';
    view.innerHTML = h;
    if ($('#period')) $('#period').onchange = function (e) { period = e.target.value; renderDocList(type); };
    $$('.ov .stat').forEach(function (el) { el.onclick = function () { st.filter = el.dataset.f; renderDocList(type); }; });
    $$('.chip', view).forEach(function (c) { c.onclick = function () { st.filter = c.dataset.f; renderDocList(type); }; });
    $('#srchBtn').onclick = function () { var s = $('#docSearch'); s.hidden = !s.hidden; if (!s.hidden) s.focus(); };
    $('#docSearch').oninput = function (e) { st.q = e.target.value; draw(); };
    function draw() {
      var q = st.q.trim().toLowerCase();
      var list = all.filter(function (d) {
        var s = C.displayStatus(d);
        if (st.filter !== 'all' && s !== st.filter) return false;
        if (q && ((d.client && d.client.name || '') + ' ' + d.number).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      if (!all.length) {
        $('#docList').innerHTML = '<div class="empty">' + I(type === 'estimate' ? 'est' : (type === 'receipt' ? 'receipt' : 'doc'), 'big') + '<h3>No ' + title.toLowerCase() + ' yet</h3><div>Tap <b>+</b> to create your first ' + LABEL[type].toLowerCase() + '.</div></div>';
        return;
      }
      if (!list.length) { $('#docList').innerHTML = '<div class="empty">Nothing matches.</div>'; return; }
      var html = '', lastM = '';
      list.forEach(function (d) {
        var m = (d.date || '').slice(0, 7);
        if (m !== lastM) { if (lastM) html += '</div>'; lastM = m; var pp = m.split('-'); html += '<div class="month-h">' + (C.MONTHS[+pp[1] - 1] || '') + ' ' + pp[0] + '</div><div class="list">'; }
        var t = C.calcTotals(d), s = C.displayStatus(d);
        html += '<a class="li" href="#/view/' + d.id + '"><div class="main"><div class="t1">' + esc(d.client && d.client.name || 'Unknown client') + '</div><div class="t2">' + esc(d.number) + ' | ' + esc(fmtDate(d.date)) + '</div></div>' +
          '<div><div class="amt">' + esc(money(t.total, d.currency)) + '</div><div class="right"><span class="badge b-' + s + '">' + (s === 'partial' ? 'Partially paid' : s) + '</span></div></div></a>';
      });
      $('#docList').innerHTML = html + '</div>';
    }
    draw();
  }

  // ---------- New / edit document ----------
  function startNew(type) {
    if (!LABEL[type]) type = 'invoice';
    var lim = C.canCreateDoc(db().docs, premium());
    if (!lim.ok) { location.replace('#/premium'); toast('You have used your ' + lim.limit + ' free documents this month'); return; }
    var s = settings();
    var terms = type === 'invoice' ? (s.terms || 'net15') : '';
    cur = {
      id: null, type: type, number: C.nextNumber(type, db().docs, s.prefixes[type]),
      date: today(), terms: terms, dueDate: type === 'invoice' ? dueFor(today(), terms) : (type === 'estimate' ? C.addDays(today(), 30) : ''),
      po: '', currency: s.currency, client: null, clientId: null, items: [],
      discountType: 'percent', discountValue: '', taxes: clone(s.taxes || []), shipping: '', payments: [],
      status: type === 'estimate' ? 'draft' : (type === 'receipt' ? 'paid' : 'unpaid'),
      notes: s.notes || '', terms_text: s.termsText || '', style: clone(s.style), payMethodIds: clone(s.defaultPayMethods || []),
      signatureId: s.defaultSignature || '', attachments: [], paymentMethod: ''
    };
    if (type === 'receipt') cur.paidDate = today();
    history.replaceState(null, '', '#/edit/new');
    renderEditor();
  }

  function renderEditor(id) {
    if (id) {
      var d = S.get('docs', id);
      if (!d) { location.hash = '#/'; return; }
      if (!cur || cur.id !== id) cur = clone(d);
    }
    if (!cur) { location.hash = '#/'; return; }
    var d0 = cur, s = settings(), t = C.calcTotals(d0), c = d0.currency;
    if (!d0.style) d0.style = clone(s.style);
    setTop((d0.id ? 'Edit ' : 'Create ') + LABEL[d0.type], { back: true, full: true,
      actions: (premium() ? '' : '<button class="icon-btn" data-go="#/premium" style="color:#F59E0B">' + I('crown') + '</button>') + '<button class="icon-btn" id="edMore">' + I('more') + '</button>' });
    var tpl = T.get(d0.style.templateId);
    var dueTxt = d0.type === 'invoice' ? (d0.terms === 'receipt' ? 'Due on receipt' : 'Due ' + fmtDate(d0.dueDate)) : (d0.type === 'estimate' ? 'Valid until ' + fmtDate(d0.dueDate) : fmtDate(d0.date));
    var cl = d0.client;
    var pms = (d0.payMethodIds || []).map(function (i) { return S.get('payMethods', i); }).filter(Boolean);
    var sig = d0.signatureId ? S.get('signatures', d0.signatureId) : null;
    var stLabel = d0.type === 'estimate' ? (d0.status || 'draft') : ({ paid: 'Paid', partial: 'Partially paid', unpaid: 'Unpaid', overdue: 'Unpaid (overdue)' }[C.displayStatus(d0)] || 'Unpaid');
    var h = '';
    h += '<button class="erow" id="e_num"><div class="tx"><b style="font-size:17px">' + esc(d0.number) + '</b><small>' + esc(fmtDate(d0.date)) + ' · ' + esc(dueTxt) + '</small></div>' + I('chev', 'chev') + '</button>';
    h += '<button class="erow" id="e_tpl"><div class="ic gray">' + I('tpl') + '</div><div class="tx"><b>Templates</b><small>' + esc(tpl.cat[0].toUpperCase() + tpl.cat.slice(1)) + (tpl.pro ? ' · PRO' : '') + '</small></div><div class="thumb" id="e_tplThumb"></div>' + I('chev', 'chev') + '</button>';
    h += '<div class="egroup"><button class="erow" data-go="#/business"><div class="ic">' + I('store') + '</div><div class="tx"><b>Bill From</b><small>' + esc(s.business.name || 'Add business') + '</small></div>' + (s.business.name ? I('chev', 'chev') : '<span class="plus">' + I('plus') + '</span>') + '</button></div>';
    h += '<div class="egroup"><button class="erow" id="e_client"><div class="ic orange">' + I('user') + '</div><div class="tx"><b>' + (d0.type === 'receipt' ? 'Received From' : 'Bill To') + '</b><small>' + esc(cl && cl.name || 'Add client') + '</small></div>' + (cl ? I('chev', 'chev') : '<span class="plus">' + I('plus') + '</span>') + '</button></div>';
    h += '<div class="egroup"><button class="erow" id="e_addItem"><div class="ic green">' + I('list') + '</div><div class="tx"><b>Items</b><small>' + (d0.items.length ? d0.items.length + ' item' + (d0.items.length > 1 ? 's' : '') : 'Add items') + '</small></div><span class="plus">' + I('plus') + '</span></button>' +
      d0.items.map(function (it, i) {
        var ld = t.lineDetail[i];
        return '<div class="itemline" data-i="' + i + '"><div class="n"><b>' + esc(it.name || it.desc || 'Item') + '</b><small>' + C.num(it.qty) + (it.unit ? ' ' + esc(it.unit) : '') + ' × ' + esc(money(it.rate, c)) +
          (ld.discount ? ' · -' + esc(money(ld.discount, c)) : '') + (C.num(it.taxRate) ? ' · tax ' + C.num(it.taxRate) + '%' : '') + '</small></div><b>' + esc(money(ld.net, c)) + '</b></div>';
      }).join('') + '</div>';
    h += '<div class="subline"><span>Subtotal</span><span>' + esc(money(t.subtotal, c)) + '</span></div>';
    var adjOpen = !!(d0._adj || t.discount || t.docTax || t.shipping);
    h += '<div class="egroup"><button class="erow" id="e_adj"><div class="ic gray">' + I('adjust') + '</div><div class="tx"><b>Adjustment</b><small>Add discount, tax &amp; shipping</small></div>' + I('updown', 'chev') + '</button>' +
      (adjOpen ? '<div class="adj" id="e_disc"><span>Discount' + (d0.discountType === 'percent' && C.num(d0.discountValue) ? ' (' + C.num(d0.discountValue) + '%)' : '') + '</span><span>-' + esc(money(t.discount, c)) + ' ›</span></div>' +
        '<div class="adj" id="e_tax"><span>Tax' + (t.taxLines.length ? ' (' + t.taxLines.map(function (x) { return esc(x.name) + ' ' + x.rate + '%'; }).join(', ') + ')' : '') + '</span><span>' + esc(money(t.docTax, c)) + ' ›</span></div>' +
        '<div class="adj" id="e_ship"><span>Shipping</span><span>' + esc(money(t.shipping, c)) + ' ›</span></div>' +
        '<div class="adj" style="cursor:default;align-items:center"><span>Round off total' + (t.roundAdj ? ' (' + (t.roundAdj > 0 ? '+' : '-') + esc(money(Math.abs(t.roundAdj), c)) + ')' : '') + '</span>' + sw('e_round', !!d0.roundOff) + '</div>' : '') + '</div>';
    if (t.itemTax) h += '<div class="subline"><span>Item tax</span><span>' + esc(money(t.itemTax, c)) + '</span></div>';
    h += '<div class="totline"><span>Total</span><span>' + esc(money(t.total, c)) + '</span></div>';
    if (d0.type === 'invoice' && t.paid) h += '<div class="subline"><span>Paid</span><span>' + esc(money(t.paid, c)) + '</span></div><div class="subline"><span>Balance due</span><span>' + esc(money(t.balance, c)) + '</span></div>';
    h += '<button class="erow" id="e_cur"><div class="ic gray">' + I('money') + '</div><div class="tx"><b>Currency</b></div><span class="val">' + esc(c + ' ' + C.currencyInfo(c).symbol) + '</span>' + I('chev', 'chev') + '</button>';
    if (d0.type !== 'estimate') h += '<button class="erow" id="e_pay"><div class="ic gray">' + I('card') + '</div><div class="tx"><b>Payment Method</b><small>' + esc(pms.map(function (x) { return x.label; }).join(', ') || (d0.type === 'receipt' ? (d0.paymentMethod || 'How you were paid') : 'Bank, PayPal, mobile wallet…')) + '</small></div>' + I('chev', 'chev') + '</button>';
    h += '<button class="erow" id="e_sig"><div class="ic gray">' + I('pen') + '</div><div class="tx"><b>Signature</b><small>' + esc(sig ? sig.name : 'Add your signature') + '</small></div>' + I('chev', 'chev') + '</button>';
    h += '<button class="erow" id="e_notes"><div class="ic gray">' + I('note') + '</div><div class="tx"><b>Terms or Notes</b><small>' + esc((d0.notes || d0.terms_text || 'Add notes').replace(/\n/g, ' ')) + '</small></div>' + I('chev', 'chev') + '</button>';
    h += '<button class="erow" id="e_att"><div class="ic gray">' + I('clip') + '</div><div class="tx"><b>Attachments</b><small>' + ((d0.attachments || []).length ? d0.attachments.length + ' photo(s) added to the PDF' : 'Add photos, receipts or proof') + '</small></div>' + I('chev', 'chev') + '</button>';
    if (d0.type !== 'receipt') h += '<button class="erow" id="e_mark"><div class="ic gray">' + I('flag') + '</div><div class="tx"><b>Mark as</b></div><span class="val" style="text-transform:capitalize">' + esc(stLabel) + '</span>' + I('chev', 'chev') + '</button>';
    if (d0.type !== 'estimate') h += '<div class="erow" style="cursor:default"><div class="ic gray">' + I('stamp') + '</div><div class="tx"><b>Show \'PAID\' stamp on ' + LABEL[d0.type].toLowerCase() + '</b></div>' + sw('e_stamp', d0.style.show ? d0.style.show.stamp !== false : true) + '</div>';
    if (d0.id) h += '<button class="link-btn danger" id="e_del" style="display:flex;align-items:center;gap:6px;margin:6px auto 0">' + I('trash') + 'Delete ' + LABEL[d0.type].toLowerCase() + '</button>';
    h += '<div style="height:20px"></div><div class="actionbar"><button class="btn outline s" id="e_prev">Preview</button><button class="btn" id="e_save">Save</button></div>';
    view.innerHTML = h;

    // template thumb
    var th = $('#e_tplThumb'); th.innerHTML = '<div class="page-scale" style="transform:scale(' + (44 / T.W) + ');width:' + T.W + 'px">' + T.render(T.sample(c), { style: d0.style, sample: true, premium: true, business: s.business.name ? s.business : undefined }) + '</div>';

    $('#e_num').onclick = numberSheet;
    $('#e_tpl').onclick = function () { pendingTemplatePick = { doc: true }; location.hash = '#/templates/doc'; };
    $('#e_client').onclick = clientSheet;
    $('#e_addItem').onclick = itemChooser;
    $$('.itemline').forEach(function (el) { el.onclick = function () { itemSheet(+el.dataset.i); }; });
    $('#e_adj').onclick = function () { cur._adj = !adjOpen; renderEditor(); };
    if ($('#e_disc')) $('#e_disc').onclick = discountSheet;
    if ($('#e_tax')) $('#e_tax').onclick = taxSheet;
    if ($('#e_ship')) $('#e_ship').onclick = shippingSheet;
    if ($('#e_round')) $('#e_round').onchange = function (e) { cur.roundOff = e.target.checked; cur._adj = true; renderEditor(); };
    $('#e_cur').onclick = function () { pickCurrency(cur.currency, function (code) { cur.currency = code; renderEditor(); }); };
    if ($('#e_pay')) $('#e_pay').onclick = payMethodSheet;
    $('#e_sig').onclick = signatureSheet;
    $('#e_notes').onclick = notesSheet;
    $('#e_att').onclick = attachSheet;
    if ($('#e_mark')) $('#e_mark').onclick = markSheet;
    if ($('#e_stamp')) $('#e_stamp').onchange = function (e) { cur.style.show = Object.assign({}, cur.style.show, { stamp: e.target.checked }); };
    if ($('#e_del')) $('#e_del').onclick = function () { deleteDoc(cur); };
    $('#edMore').onclick = function () { if (cur.id) moreSheet(S.get('docs', cur.id) || cur); else toast('Save first to see more options'); };
    $('#e_save').onclick = function () { if (saveDoc()) { toast('Saved'); location.replace('#/view/' + cur.id); } };
    $('#e_prev').onclick = function () { if (saveDoc()) location.replace('#/view/' + cur.id); };
  }

  function numberSheet() {
    var d = cur;
    openSheet('<h3>' + LABEL[d.type] + ' details</h3>' +
      field(LABEL[d.type] + ' number', '<input type="text" id="n_num" value="' + esc(d.number) + '">') +
      field('Date', '<input type="date" id="n_date" value="' + esc(d.date) + '">') +
      (d.type === 'invoice' ? field('Terms', '<select id="n_terms">' + termsOptions(d.terms, true) + '</select>') : '') +
      (d.type !== 'receipt' ? '<div id="n_dueWrap">' + field(d.type === 'estimate' ? 'Valid until' : 'Due date', '<input type="date" id="n_due" value="' + esc(d.dueDate) + '">') + '</div>' : '') +
      (d.type !== 'receipt' ? field('P.O. number (optional)', '<input type="text" id="n_po" value="' + esc(d.po) + '">') : '') +
      '<div class="foot"><button class="btn ghost" id="n_cancel">Cancel</button><button class="btn" id="n_ok">Save</button></div>', function () {
      var upd = function () {
        if (!$('#n_terms')) return;
        var tm = $('#n_terms').value;
        $('#n_dueWrap').hidden = tm !== 'custom';
        if (tm !== 'custom') $('#n_due').value = dueFor($('#n_date').value, tm);
      };
      if ($('#n_terms')) { $('#n_terms').onchange = upd; $('#n_date').onchange = upd; upd(); }
      $('#n_cancel').onclick = closeSheet;
      $('#n_ok').onclick = function () {
        var n = $('#n_num').value.trim(); if (!n) { toast('Enter a number'); return; }
        d.number = n; d.date = $('#n_date').value || today();
        if ($('#n_terms')) d.terms = $('#n_terms').value;
        if ($('#n_due')) d.dueDate = $('#n_due').value;
        if ($('#n_po')) d.po = $('#n_po').value.trim();
        closeSheet(); renderEditor();
      };
    });
  }

  function clientSheet() {
    var clients = db().clients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    openSheet('<h3>Add Clients</h3><button class="opt" id="cs_new" style="color:var(--brand);font-weight:700">' + I('plus') + 'Create Client</button>' +
      (clients.length > 5 ? '<input class="search" id="cs_q" placeholder="Search">' : '') + '<div id="cs_list"></div>' +
      (cur.client ? '<button class="link-btn danger" id="cs_rm">Remove client from this ' + LABEL[cur.type].toLowerCase() + '</button>' : ''), function (sh) {
      var draw = function () {
        var q = ($('#cs_q') && $('#cs_q').value || '').toLowerCase();
        $('#cs_list').innerHTML = clients.filter(function (c) { return !q || c.name.toLowerCase().indexOf(q) >= 0; }).map(function (c) {
          return '<button class="opt' + (c.id === cur.clientId ? ' sel' : '') + '" data-id="' + c.id + '"><div class="avatar">' + esc(c.name.slice(0, 2).toUpperCase()) + '</div><div class="grow"><b>' + esc(c.name) + '</b><div class="tiny">' + esc(c.email || c.phone || '') + '</div></div></button>';
        }).join('') || '<div class="empty" style="padding:20px">' + I('users', 'big') + '<div>No clients</div></div>';
        $$('[data-id]', sh).forEach(function (b) { b.onclick = function () {
          var c = S.get('clients', b.dataset.id); cur.clientId = c.id; cur.client = { name: c.name, email: c.email, phone: c.phone, address: c.address }; closeSheet(); renderEditor();
        }; });
      };
      if ($('#cs_q')) $('#cs_q').oninput = draw; draw();
      $('#cs_new').onclick = function () { clientForm(null, function (c) { cur.clientId = c.id; cur.client = { name: c.name, email: c.email, phone: c.phone, address: c.address }; renderEditor(); }); };
      if ($('#cs_rm')) $('#cs_rm').onclick = function () { cur.client = null; cur.clientId = null; closeSheet(); renderEditor(); };
    });
  }
  function clientForm(c, after) {
    c = c || { name: '', email: '', phone: '', address: '' };
    openSheet('<h3>' + (c.id ? 'Edit client' : 'Create client') + '</h3>' +
      field('Name', '<input type="text" id="cf_name" value="' + esc(c.name) + '">', true) +
      field('Phone / WhatsApp (with country code)', '<input type="tel" id="cf_phone" value="' + esc(c.phone) + '" placeholder="+1 555 123 4567">') +
      field('Email', '<input type="email" id="cf_email" value="' + esc(c.email) + '">') +
      field('Address', '<textarea id="cf_addr" style="min-height:60px">' + esc(c.address) + '</textarea>') +
      '<div class="foot"><button class="btn ghost" id="cf_x">Cancel</button><button class="btn" id="cf_ok">Save</button></div>', function () {
      $('#cf_x').onclick = closeSheet;
      $('#cf_ok').onclick = function () {
        var name = $('#cf_name').value.trim(); if (!name) { toast('Please enter a name'); return; }
        Object.assign(c, { name: name, phone: $('#cf_phone').value.trim(), email: $('#cf_email').value.trim(), address: $('#cf_addr').value.trim() });
        S.upsert('clients', c); closeSheet(); toast('Client saved'); after(c);
      };
    });
  }

  function itemChooser() {
    var prods = db().products;
    openSheet('<h3>Add Items</h3><button class="opt" id="ic_new" style="color:var(--brand);font-weight:700">' + I('plus') + 'Create Item</button>' +
      prods.map(function (p) { return '<button class="opt" data-pid="' + p.id + '"><div class="grow"><b>' + esc(p.name) + '</b><div class="tiny">' + esc(p.desc || '') + '</div></div><b>' + esc(money(p.rate, cur.currency)) + (p.unit ? '<span class="tiny"> /' + esc(p.unit) + '</span>' : '') + '</b></button>'; }).join('') +
      (prods.length ? '' : '<div class="empty" style="padding:20px">' + I('box', 'big') + '<div>No saved items yet</div></div>'), function (sh) {
      $('#ic_new').onclick = function () { itemSheet(-1); };
      $$('[data-pid]', sh).forEach(function (b) { b.onclick = function () {
        var p = S.get('products', b.dataset.pid);
        cur.items.push({ name: p.name, desc: p.desc || '', qty: 1, rate: p.rate, unit: p.unit || '', taxRate: p.taxRate || '', kind: p.kind || '', code: p.code || '', discType: '', discValue: '', taxable: p.taxable !== false });
        closeSheet(); renderEditor();
      }; });
    });
  }

  function itemSheet(i) {
    var isNew = i < 0;
    var it = isNew ? { name: '', desc: '', qty: 1, rate: '', unit: '', discType: '', discValue: '', taxRate: '', taxable: true } : clone(cur.items[i]);
    var unitOpts = UNITS.indexOf(it.unit || '') < 0 ? UNITS.concat([it.unit]) : UNITS;
    openSheet('<h3>' + (isNew ? 'Create Item' : 'Edit Item') + '</h3>' +
      '<div class="seg" id="it_kind"><button type="button" data-v="product">Product</button><button type="button" data-v="service">Service</button></div>' +
      field('Item Name', '<input type="text" id="it_name" value="' + esc(it.name || it.desc) + '" placeholder="Enter item name here">', true) +
      field('Description', '<textarea id="it_desc" style="min-height:56px" placeholder="Add item description or note">' + esc(it.name ? it.desc : '') + '</textarea>') +
      '<div class="row">' + field('Price', '<input type="number" inputmode="decimal" id="it_rate" value="' + esc(it.rate) + '" placeholder="0.00">', true) + field('Quantity', '<input type="number" inputmode="decimal" id="it_qty" value="' + esc(it.qty) + '">') + '</div>' +
      field('Unit of Measure', '<select id="it_unit">' + unitOpts.map(function (u) { return '<option value="' + esc(u) + '"' + (u === (it.unit || '') ? ' selected' : '') + '>' + (u ? esc(u) : 'Optional') + '</option>'; }).join('') + '</select>') +
      '<div class="row">' + field('Discount Type', '<select id="it_dt"><option value="">None</option><option value="percent"' + (it.discType === 'percent' ? ' selected' : '') + '>Percentage (%)</option><option value="fixed"' + (it.discType === 'fixed' ? ' selected' : '') + '>Fixed amount</option></select>') +
      field('Discount', '<input type="number" inputmode="decimal" id="it_dv" value="' + esc(it.discValue) + '" placeholder="0">') + '</div>' +
      field('Tax Rate (%)', '<input type="number" inputmode="decimal" id="it_tax" value="' + esc(it.taxRate) + '" placeholder="0%">') + taxChips('it_tax') +
      field('HSN / SAC code (optional)', '<input type="text" id="it_code" value="' + esc(it.code || '') + '">') +
      '<div class="subline" style="background:var(--tint)"><span>Amount</span><b id="it_amt"></b></div>' +
      (isNew ? '<label class="check" style="margin:4px 0 6px"><input type="checkbox" id="it_saveP" checked> Save to my items list</label>' : '') +
      '<div class="foot">' + (isNew ? '<button class="btn ghost" id="it_x">Cancel</button>' : '<button class="btn danger" id="it_del">Delete</button>') + '<button class="btn" id="it_ok">Save</button></div>', function () {
      var kind = it.kind || 'service';
      var markKind = function () { $$('#it_kind button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === kind); }); };
      $$('#it_kind button').forEach(function (b) { b.onclick = function () { kind = b.dataset.v; markKind(); }; }); markKind();
      bindTaxChips('it_tax');
      var readIt = function () {
        return { kind: kind, code: $('#it_code').value.trim(), name: $('#it_name').value.trim(), desc: $('#it_desc').value.trim(), rate: $('#it_rate').value, qty: $('#it_qty').value || 1, unit: $('#it_unit').value,
                 discType: $('#it_dt').value, discValue: $('#it_dv').value, taxRate: $('#it_tax').value, taxable: it.taxable !== false };
      };
      var upd = function () {
        var x = readIt(); var dec = C.currencyInfo(cur.currency).decimals; var ln = C.lineNet(x, dec);
        var tax = C.round(ln.net * C.num(x.taxRate) / 100, dec);
        $('#it_amt').textContent = money(ln.net + tax, cur.currency) + (tax ? ' (incl. tax)' : '');
        $('#it_dv').disabled = !x.discType;
      };
      $$('#sheet input, #sheet select').forEach(function (el) { el.addEventListener('input', upd); el.addEventListener('change', upd); });
      upd();
      if ($('#it_x')) $('#it_x').onclick = closeSheet;
      if ($('#it_del')) $('#it_del').onclick = function () { cur.items.splice(i, 1); closeSheet(); renderEditor(); };
      $('#it_ok').onclick = function () {
        var x = readIt();
        if (!x.name) { toast('Enter the item name'); return; }
        if ($('#it_rate').value === '') { toast('Enter the price'); return; }
        if (isNew) {
          cur.items.push(x);
          if ($('#it_saveP') && $('#it_saveP').checked && !db().products.some(function (p) { return p.name.toLowerCase() === x.name.toLowerCase(); })) {
            S.upsert('products', { name: x.name, desc: x.desc, rate: x.rate, unit: x.unit, taxRate: x.taxRate, kind: x.kind, code: x.code, taxable: true });
          }
        } else cur.items[i] = x;
        closeSheet(); renderEditor();
      };
    });
  }

  function discountSheet() {
    openSheet('<h3>Discount</h3><div class="seg" id="ds_t"><button data-v="percent">Percentage (%)</button><button data-v="fixed">Fixed amount</button></div>' +
      field('Discount', '<input type="number" inputmode="decimal" id="ds_v" value="' + esc(cur.discountValue) + '" placeholder="0">') +
      '<div class="tiny">Applied to the subtotal. Taxes are worked out after the discount.</div>' +
      '<div class="foot"><button class="btn ghost" id="ds_x">Cancel</button><button class="btn" id="ds_ok">Save</button></div>', function () {
      var type = cur.discountType || 'percent';
      var mark = function () { $$('#ds_t button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === type); }); };
      $$('#ds_t button').forEach(function (b) { b.onclick = function () { type = b.dataset.v; mark(); }; }); mark();
      $('#ds_x').onclick = closeSheet;
      $('#ds_ok').onclick = function () { cur.discountType = type; cur.discountValue = $('#ds_v').value; closeSheet(); renderEditor(); };
    });
  }
  function taxSheet() {
    var taxes = clone(cur.taxes || []);
    var draw = function () {
      $('#tx_list').innerHTML = taxes.map(function (t, i) {
        return '<div class="row" style="align-items:flex-end">' + field('Tax name', '<input type="text" data-tn="' + i + '" value="' + esc(t.name) + '" placeholder="VAT / GST / Sales tax">') +
          field('Rate %', '<input type="number" inputmode="decimal" data-tr="' + i + '" value="' + esc(t.rate) + '">') + '<button class="link-btn danger" style="flex:none;margin-bottom:14px" data-tx="' + i + '">' + I('x') + '</button></div>';
      }).join('') || '<div class="tiny" style="margin-bottom:8px">No tax on this document. Tax per item is set inside each item.</div>';
      $$('[data-tn]').forEach(function (el) { el.oninput = function () { taxes[+el.dataset.tn].name = el.value; }; });
      $$('[data-tr]').forEach(function (el) { el.oninput = function () { taxes[+el.dataset.tr].rate = el.value; }; });
      $$('[data-tx]').forEach(function (el) { el.onclick = function () { taxes.splice(+el.dataset.tx, 1); draw(); }; });
    };
    openSheet('<h3>Tax</h3><div id="tx_list"></div><button class="link-btn" id="tx_add">+ Add tax line</button>' +
      (db().taxRates.length ? '<div class="sec-title">Saved taxes</div><div class="pill-btns" style="margin-bottom:10px">' + db().taxRates.map(function (x) { return '<button type="button" data-st="' + x.id + '">' + esc(x.name) + ' ' + C.num(x.rate) + '%</button>'; }).join('') + '</div>' : '') +
      '<div class="tiny">Applied to the subtotal after discount, on all items.</div>' +
      '<div class="foot"><button class="btn ghost" id="tx_x">Cancel</button><button class="btn" id="tx_ok">Save</button></div>', function () {
      draw();
      $('#tx_add').onclick = function () { taxes.push({ name: 'Tax', rate: '' }); draw(); };
      $$('[data-st]').forEach(function (b) { b.onclick = function () { var x = S.get('taxRates', b.dataset.st); taxes.push({ name: x.name, rate: x.rate }); draw(); }; });
      $('#tx_x').onclick = closeSheet;
      $('#tx_ok').onclick = function () { cur.taxes = taxes.filter(function (t) { return t.name || t.rate; }); closeSheet(); renderEditor(); };
    });
  }
  function shippingSheet() {
    openSheet('<h3>Shipping</h3>' + field('Shipping / delivery charge', '<input type="number" inputmode="decimal" id="sh_v" value="' + esc(cur.shipping) + '" placeholder="0">') +
      '<div class="foot"><button class="btn ghost" id="sh_x">Cancel</button><button class="btn" id="sh_ok">Save</button></div>', function () {
      $('#sh_x').onclick = closeSheet;
      $('#sh_ok').onclick = function () { cur.shipping = $('#sh_v').value; closeSheet(); renderEditor(); };
    });
  }

  function payMethodSheet() {
    var sel = (cur.payMethodIds || []).slice();
    var draw = function () {
      var list = db().payMethods;
      $('#pm_list').innerHTML = list.map(function (p) {
        return '<label class="opt"><input type="checkbox" data-pm="' + p.id + '"' + (sel.indexOf(p.id) >= 0 ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--brand)"><div class="grow"><b>' + esc(p.label) + '</b><div class="tiny">' + esc(p.details).replace(/\n/g, ' · ') + '</div></div></label>';
      }).join('') || '<div class="empty" style="padding:16px">' + I('card', 'big') + '<div>No payments</div></div>';
      $$('[data-pm]').forEach(function (cb) { cb.onchange = function () {
        if (cb.checked) sel.push(cb.dataset.pm); else sel = sel.filter(function (x) { return x !== cb.dataset.pm; });
      }; });
    };
    openSheet('<h3>Add Payments</h3><button class="opt" id="pm_new" style="color:var(--brand);font-weight:700">' + I('plus') + 'Create Payment</button><div id="pm_list"></div>' +
      (cur.type === 'receipt' ? field('Paid by (shown on receipt)', '<input type="text" id="pm_by" value="' + esc(cur.paymentMethod) + '" placeholder="Cash, card, bank transfer…">') : '') +
      '<div class="foot"><button class="btn ghost" id="pm_x">Cancel</button><button class="btn" id="pm_ok">Save</button></div>', function () {
      draw();
      $('#pm_new').onclick = function () { payMethodForm(null, function (p) { cur.payMethodIds = sel.concat([p.id]); payMethodSheet(); }); };
      $('#pm_x').onclick = closeSheet;
      $('#pm_ok').onclick = function () { cur.payMethodIds = sel; if ($('#pm_by')) cur.paymentMethod = $('#pm_by').value.trim(); closeSheet(); renderEditor(); };
    });
  }
  function payMethodForm(p, after) {
    p = p || { label: '', details: '' };
    openSheet('<h3>' + (p.id ? 'Edit payment method' : 'Create payment method') + '</h3>' +
      '<div class="pill-btns" style="margin-bottom:12px">' + ['Bank transfer', 'PayPal', 'Card', 'Cash', 'bKash', 'Wise', 'UPI', 'Cheque'].map(function (x) { return '<button type="button" data-q="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
      field('Name', '<input type="text" id="pf_label" value="' + esc(p.label) + '" placeholder="e.g. Bank transfer">', true) +
      field('Details shown on the invoice', '<textarea id="pf_det" placeholder="Bank name, account name, account number, SWIFT / PayPal email / wallet number">' + esc(p.details) + '</textarea>') +
      '<div class="foot">' + (p.id ? '<button class="btn danger" id="pf_del">Delete</button>' : '<button class="btn ghost" id="pf_x">Cancel</button>') + '<button class="btn" id="pf_ok">Save</button></div>', function () {
      $$('[data-q]').forEach(function (b) { b.onclick = function () { $('#pf_label').value = b.dataset.q; }; });
      if ($('#pf_x')) $('#pf_x').onclick = closeSheet;
      if ($('#pf_del')) $('#pf_del').onclick = function () { S.remove('payMethods', p.id); closeSheet(); after && after(null); };
      $('#pf_ok').onclick = function () {
        var l = $('#pf_label').value.trim(); if (!l) { toast('Enter a name'); return; }
        p.label = l; p.details = $('#pf_det').value.trim(); S.upsert('payMethods', p); closeSheet(); after && after(p);
      };
    });
  }

  function signatureSheet() {
    var sigs = db().signatures;
    openSheet('<h3>Add Signature</h3><button class="opt" id="sg_new" style="color:var(--brand);font-weight:700">' + I('plus') + 'Create Signature</button>' +
      '<div class="sig-item' + (!cur.signatureId ? ' sel' : '') + '" data-sg="">No signature</div>' +
      sigs.map(function (s) { return '<div class="sig-item' + (s.id === cur.signatureId ? ' sel' : '') + '" data-sg="' + s.id + '"><img src="' + s.data + '"><span class="grow">' + esc(s.name) + '</span></div>'; }).join(''), function (sh) {
      $('#sg_new').onclick = function () { signaturePad(function (s) { cur.signatureId = s.id; renderEditor(); }); };
      $$('[data-sg]', sh).forEach(function (el) { el.onclick = function () { cur.signatureId = el.dataset.sg; closeSheet(); renderEditor(); }; });
    });
  }
  function signaturePad(after) {
    openSheet('<h3>Draw your signature</h3><canvas class="sigpad" id="sp"></canvas>' +
      field('Name under signature', '<input type="text" id="sp_name" value="' + esc(settings().business.name ? 'For ' + settings().business.name : 'Authorised signature') + '">') +
      '<input type="file" id="sp_file" accept="image/*" hidden><div class="foot"><button class="btn ghost" id="sp_clear">Clear</button><button class="btn ghost" id="sp_up">' + I('upload') + 'Upload</button><button class="btn" id="sp_ok">Save</button></div>', function () {
      $('#sp_up').onclick = function () { $('#sp_file').click(); };
      $('#sp_file').onchange = function (e) {
        var f = e.target.files[0]; if (!f) return;
        resizeImage(f, 600, 'image/png', function (url) {
          if (!url) { toast('Could not read that image'); return; }
          var s2 = S.upsert('signatures', { name: $('#sp_name').value.trim() || 'Authorised signature', data: url });
          if (!settings().defaultSignature) { settings().defaultSignature = s2.id; S.save(); }
          closeSheet(); toast('Signature saved'); after && after(s2);
        });
      };
      var cv = $('#sp'), r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      var g = cv.getContext('2d'); g.scale(dpr, dpr); g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#111827';
      var drawing = false, has = false, last = null;
      var pos = function (e) { var b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
      cv.addEventListener('pointerdown', function (e) { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', function (e) {
        if (!drawing) return; var p = pos(e);
        g.beginPath(); g.moveTo(last.x, last.y); g.quadraticCurveTo(last.x, last.y, p.x, p.y); g.stroke(); last = p; has = true;
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });
      $('#sp_clear').onclick = function () { g.clearRect(0, 0, cv.width, cv.height); has = false; };
      $('#sp_ok').onclick = function () {
        if (!has) { toast('Please draw your signature'); return; }
        var s = S.upsert('signatures', { name: $('#sp_name').value.trim() || 'Authorised signature', data: trimCanvas(cv) });
        if (!settings().defaultSignature) { settings().defaultSignature = s.id; S.save(); }
        closeSheet(); toast('Signature saved'); after && after(s);
      };
    });
  }
  function trimCanvas(cv) {
    var g = cv.getContext('2d'), w = cv.width, h = cv.height, data = g.getImageData(0, 0, w, h).data;
    var x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    if (x1 <= x0) return cv.toDataURL('image/png');
    var pad = 8, o = document.createElement('canvas');
    o.width = x1 - x0 + pad * 2; o.height = y1 - y0 + pad * 2;
    o.getContext('2d').drawImage(cv, x0 - pad, y0 - pad, o.width, o.height, 0, 0, o.width, o.height);
    return o.toDataURL('image/png');
  }

  function notesSheet() {
    openSheet('<h3>Terms or Notes</h3>' + field('Notes', '<textarea id="nt_n">' + esc(cur.notes) + '</textarea>') +
      field('Terms', '<textarea id="nt_t" placeholder="e.g. Payment due within 15 days. Late payments may incur a fee.">' + esc(cur.terms_text) + '</textarea>') +
      '<div class="foot"><button class="btn ghost" id="nt_x">Cancel</button><button class="btn" id="nt_ok">Save</button></div>', function () {
      $('#nt_x').onclick = closeSheet;
      $('#nt_ok').onclick = function () { cur.notes = $('#nt_n').value; cur.terms_text = $('#nt_t').value; closeSheet(); renderEditor(); };
    });
  }

  function attachSheet() {
    var draw = function () {
      $('#at_grid').innerHTML = (cur.attachments || []).map(function (a, i) { return '<div class="att"><img src="' + a + '"><button data-rm="' + i + '">✕</button></div>'; }).join('') +
        '<label class="add">' + I('plus') + '<input type="file" id="at_file" accept="image/*" hidden></label>';
      $$('[data-rm]').forEach(function (b) { b.onclick = function () { cur.attachments.splice(+b.dataset.rm, 1); draw(); }; });
      $('#at_file').onchange = function (e) {
        var f = e.target.files[0]; if (!f) return;
        resizeImage(f, 1400, 'image/jpeg', function (url) { if (!url) { toast('Could not read that image'); return; } cur.attachments = (cur.attachments || []).concat([url]); draw(); });
      };
    };
    openSheet('<h3>Attachments</h3><div class="tiny" style="margin-bottom:10px">Photos are added as extra pages at the end of the PDF.</div><div class="att-grid" id="at_grid"></div>' +
      '<div class="foot"><button class="btn" id="at_ok">Done</button></div>', function () {
      draw(); $('#at_ok').onclick = function () { closeSheet(); renderEditor(); };
    });
  }

  function markSheet() {
    if (cur.type === 'estimate') {
      openSheet('<h3>Mark as</h3>' + ['draft', 'sent', 'accepted', 'declined'].map(function (s) {
        return '<button class="opt' + (cur.status === s ? ' sel' : '') + '" data-s="' + s + '" style="text-transform:capitalize">' + s + '</button>'; }).join(''), function (sh) {
        $$('[data-s]', sh).forEach(function (b) { b.onclick = function () { cur.status = b.dataset.s; closeSheet(); renderEditor(); }; });
      });
      return;
    }
    var t = C.calcTotals(cur);
    openSheet('<h3>Mark as</h3>' +
      '<button class="opt' + (C.displayStatus(cur) !== 'paid' && !t.paid ? ' sel' : '') + '" data-s="unpaid">Unpaid</button>' +
      '<button class="opt' + (C.displayStatus(cur) === 'paid' ? ' sel' : '') + '" data-s="paid">Paid in full</button>' +
      '<button class="opt' + (C.displayStatus(cur) === 'partial' ? ' sel' : '') + '" data-s="partial">Partially paid (record a payment)</button>' +
      ((cur.payments || []).length ? '<div class="sec-title" style="margin-top:12px">Payments received</div>' + cur.payments.map(function (p, i) {
        return '<div class="opt"><span class="grow">' + esc(fmtDate(p.date)) + (p.method ? ' · ' + esc(p.method) : '') + '</span><b>' + esc(money(p.amount, cur.currency)) + '</b><button class="link-btn danger" data-rp="' + i + '">' + I('x') + '</button></div>';
      }).join('') : ''), function (sh) {
      $$('[data-s]', sh).forEach(function (b) { b.onclick = function () {
        var s = b.dataset.s;
        if (s === 'unpaid') { cur.status = 'unpaid'; cur.payments = []; cur.amountPaid = ''; delete cur.paidDate; closeSheet(); renderEditor(); }
        else if (s === 'paid') { cur.status = 'paid'; cur.paidDate = today(); closeSheet(); renderEditor(); }
        else paymentForm();
      }; });
      $$('[data-rp]', sh).forEach(function (b) { b.onclick = function () { cur.payments.splice(+b.dataset.rp, 1); if (cur.status === 'paid') cur.status = 'unpaid'; markSheet(); }; });
    });
  }
  function paymentForm() {
    var t = C.calcTotals(cur);
    openSheet('<h3>Record payment</h3>' + field('Amount received', '<input type="number" inputmode="decimal" id="rp_amt" value="' + (t.balance > 0 ? t.balance : '') + '">', true) +
      field('Date', '<input type="date" id="rp_date" value="' + today() + '">') +
      field('Method (optional)', '<input type="text" id="rp_m" placeholder="Cash, bank transfer, card…">') +
      '<div class="foot"><button class="btn ghost" id="rp_x">Cancel</button><button class="btn" id="rp_ok">Save</button></div>', function () {
      $('#rp_x').onclick = closeSheet;
      $('#rp_ok').onclick = function () {
        var a = C.num($('#rp_amt').value); if (a <= 0) { toast('Enter the amount'); return; }
        cur.payments = (cur.payments || []).concat([{ amount: a, date: $('#rp_date').value || today(), method: $('#rp_m').value.trim() }]);
        cur.status = C.calcTotals(cur).balance <= 0 ? 'paid' : 'unpaid';
        if (cur.status === 'paid') cur.paidDate = today();
        closeSheet(); renderEditor();
      };
    });
  }

  function saveDoc() {
    if (!String(cur.number || '').trim()) { toast('Please enter a document number'); return false; }
    if (!cur.items.length) { toast('Add at least one item'); return false; }
    if (!cur.id) {
      var lim = C.canCreateDoc(db().docs, premium());
      if (!lim.ok) { location.hash = '#/premium'; return false; }
      cur.createdAt = today();
    }
    delete cur._adj;
    cur.updatedAt = new Date().toISOString();
    var saved = S.upsert('docs', clone(cur));
    if (!saved) { toast('Could not save - phone storage is full'); return false; }
    cur.id = saved.id;
    return true;
  }
  function deleteDoc(d) {
    if (!confirm('Delete ' + d.number + '? This cannot be undone.')) return;
    S.remove('docs', d.id); closeSheet(); toast('Deleted'); cur = null;
    location.hash = d.type === 'estimate' ? '#/estimates' : (d.type === 'receipt' ? '#/receipts' : '#/');
  }

  // ---------- Template gallery ----------
  var galleryCat = 'recommend';
  function renderTemplates(mode) {
    $('.topbar').style.display = '';
    var target = mode === 'doc' && cur ? cur.style : settings().style;
    var selected = target.templateId;
    setTop('Select a Template', { back: true, full: true, actions: '<button class="save-btn" id="tg_save">Save</button>' });
    view.innerHTML = '<div class="chips" id="tg_cats">' + T.CATS.map(function (c) { return '<button class="chip' + (c[0] === galleryCat ? ' on' : '') + '" data-c="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      '<div class="tgrid" id="tg_grid"></div><div style="height:20px"></div>';
    var draw = function () {
      $('#tg_grid').innerHTML = T.list(galleryCat).map(function (t) { return thumb(t.id, { sel: t.id === selected }); }).join('');
      activateThumbs($('#tg_grid'));
      $$('#tg_grid .tcard').forEach(function (c) { c.onclick = function () {
        selected = c.dataset.tpl;
        $$('#tg_grid .tcard').forEach(function (x) { x.classList.toggle('sel', x === c); var tk = x.querySelector('.tick'); if (tk) tk.remove(); });
        c.insertAdjacentHTML('afterbegin', '<span class="tick">' + I('check') + '</span>');
      }; });
    };
    $$('#tg_cats .chip').forEach(function (b) { b.onclick = function () { galleryCat = b.dataset.c; $$('#tg_cats .chip').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); window.scrollTo(0, 0); }; });
    draw();
    $('#tg_save').onclick = function () {
      var t = T.get(selected);
      if (t.pro && !premium()) { location.hash = '#/premium'; return; }
      target.templateId = selected;
      if (mode !== 'doc') S.save();
      history.back();
    };
  }

  // ---------- Preview ----------
  function renderPreview(id) {
    var d = S.get('docs', id);
    if (!d) { location.hash = '#/'; return; }
    cur = clone(d);
    $('.topbar').style.display = '';
    setTop('Preview', { back: true, full: true, actions: '<button class="icon-btn" data-go="#/edit/' + d.id + '" title="Edit">' + I('edit') + '</button><button class="icon-btn" id="pv_cust" title="Customize">' + I('sliders') + '</button><button class="icon-btn" id="pv_more">' + I('more') + '</button>' });
    var w = Math.min(view.clientWidth - 28, 680);
    view.innerHTML = '<div class="preview-wrap">' + pageHTML(d, w) + '</div>' +
      '<div style="height:10px"></div><div class="actionbar"><button class="tbtn" id="pv_share" style="color:var(--brand)">' + I('share') + 'Share</button>' +
      '<button class="tbtn" id="pv_wa" style="color:#16A34A">' + I('wa') + 'WhatsApp</button><button class="tbtn" id="pv_mail" style="color:#DC2626">' + I('mail') + 'Email</button>' +
      '<button class="tbtn" id="pv_dl">' + I('download') + 'Download</button><button class="tbtn" id="pv_print">' + I('printer') + 'Print</button></div>';
    fixPageHeight(view);
    $('#pv_cust').onclick = function () { location.hash = '#/customize'; };
    $('#pv_share').onclick = function () { sharePdf(d); };
    $('#pv_wa').onclick = function () { whatsappSheet(d); };
    $('#pv_more').onclick = function () { moreSheet(d); };
    $('#pv_mail').onclick = function () { emailDoc(d); };
    $('#pv_dl').onclick = function () { sharePdf(d, 'download'); };
    $('#pv_print').onclick = function () { sharePdf(d, 'print'); };
  }
  function emailDoc(d) {
    var to = d.client && d.client.email || '';
    openExternal('mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(LABEL[d.type] + ' ' + d.number + (settings().business.name ? ' from ' + settings().business.name : '')) +
      '&body=' + encodeURIComponent(C.shareText(d, settings().business) + '\n\n(Tip: use "Share" to attach the PDF.)'));
  }

  // ---------- Customize ----------
  var custTab = 'templates', custCat = 'recommend';
  function renderCustomize() {
    if (!cur || !cur.id) { location.hash = '#/'; return; }
    var d = cur; d.style = d.style || clone(settings().style);
    var st = d.style; st.sizes = st.sizes || { title: 'M', info: 'M', party: 'M' }; st.show = st.show || { logo: true, signature: true, stamp: true };
    setTop('Customize', { back: true, full: true, actions: '<button class="save-btn" id="cu_save">Save</button>' });
    view.innerHTML = '<div class="preview-wrap" id="cu_prev"></div><div style="height:46vh"></div>' +
      '<div class="toolbar"><div class="panel" id="cu_panel"></div><div class="tools">' +
      [['templates', 'tpl', 'Templates'], ['color', 'palette', 'Color'], ['font', 'font', 'Font'], ['size', 'size', 'Font Size'], ['options', 'opts', 'Options'],
       ['logo', 'image', 'Logo'], ['signature', 'pen', 'Signature'], ['stamp', 'stamp', 'Paid Stamp'], ['shading', 'shade', 'Shading']].map(function (x) {
        return '<button data-t="' + x[0] + '"' + (custTab === x[0] ? ' class="on"' : '') + '>' + I(x[1]) + x[2] + '</button>'; }).join('') + '</div></div>';
    var drawPrev = function () {
      var w = Math.min(view.clientWidth - 60, 520);
      $('#cu_prev').innerHTML = pageHTML(d, w); fixPageHeight($('#cu_prev'));
    };
    var lockTag = premium() ? '' : ' <span class="lock">PRO</span>';
    var panel = function () {
      var p = $('#cu_panel'), h = '';
      switch (custTab) {
        case 'templates':
          h = '<div class="chips" style="margin-bottom:6px">' + T.CATS.map(function (c) { return '<button class="chip' + (c[0] === custCat ? ' on' : '') + '" data-cc="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
            '<div class="tstrip">' + T.list(custCat).map(function (t) { return thumb(t.id, { sel: t.id === st.templateId }); }).join('') + '</div>'; break;
        case 'color':
          h = '<div class="sec-title">Theme colour' + lockTag + '</div><div class="swatches"><button class="sw def' + (!st.color ? ' on' : '') + '" data-col="" title="Template colours"></button>' +
            T.COLORS.map(function (c) { return '<button class="sw' + (st.color === c ? ' on' : '') + '" data-col="' + c + '" style="background:' + c + '"></button>'; }).join('') + '</div>'; break;
        case 'font':
          h = '<div class="sec-title">Font style' + lockTag + '</div><div class="pill-btns">' + [['', 'Template default'], ['sans', 'Modern'], ['serif', 'Elegant'], ['mono', 'Typewriter']].map(function (f) {
            return '<button data-font="' + f[0] + '"' + ((st.font || '') === f[0] ? ' class="on"' : '') + ' style="font-family:' + (T.FONTS[f[0]] || 'inherit') + '">' + f[1] + '</button>'; }).join('') + '</div>'; break;
        case 'size':
          h = '<div class="sizes">' + [['title', 'Title'], ['info', 'Invoice info'], ['party', 'Business & client']].map(function (r) {
            return '<div class="srow"><span>' + r[1] + '</span>' + ['S', 'M', 'L', 'XL'].map(function (z) { return '<button data-sz="' + r[0] + ':' + z + '"' + (st.sizes[r[0]] === z ? ' class="on"' : '') + '>' + z + '</button>'; }).join('') + '</div>';
          }).join('') + '</div>'; break;
        case 'options':
          h = [['logo', 'Show logo'], ['signature', 'Show signature'], ['stamp', 'Show PAID stamp'], ['footer', 'Show "Thank you" line']].map(function (o) {
            return '<div class="opt-line"><span>' + o[1] + '</span>' + sw('op_' + o[0], st.show[o[0]] !== false) + '</div>'; }).join(''); break;
        case 'logo':
          h = '<div class="row"><div class="logo-box" id="cu_logo" style="margin:0;flex:none">' + (settings().business.logo ? '<img src="' + settings().business.logo + '">' : I('image') + '<br>Add logo') + '</div>' +
            '<div><div class="small muted">Your logo appears on every document.</div><button class="link-btn" id="cu_logoBtn">' + (settings().business.logo ? 'Change logo' : 'Upload logo') + '</button>' +
            (settings().business.logo ? '<br><button class="link-btn danger" id="cu_logoDel">Remove</button>' : '') + '</div></div><input type="file" id="cu_logoFile" accept="image/*" hidden>'; break;
        case 'signature':
          var sig = d.signatureId ? S.get('signatures', d.signatureId) : null;
          h = '<div class="opt-line"><span>' + (sig ? esc(sig.name) : 'No signature') + '</span><button class="btn sec" id="cu_sig">' + (sig ? 'Change' : 'Add signature') + '</button></div>'; break;
        case 'stamp':
          h = '<div class="opt-line"><span>Show PAID stamp when paid</span>' + sw('op_stamp2', st.show.stamp !== false) + '</div><div class="tiny">The stamp appears only on paid invoices and receipts.</div>'; break;
        case 'shading':
          h = '<div class="sec-title">Page background' + lockTag + '</div><div class="pill-btns">' + T.SHADING.map(function (x) { return '<button data-sh="' + x[0] + '"' + ((st.shading || 'none') === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; break;
      }
      p.innerHTML = h;
      activateThumbs(p);
      var needPro = function () { if (!premium()) { toast('This is a PRO feature'); location.hash = '#/premium'; return true; } return false; };
      $$('[data-cc]', p).forEach(function (b) { b.onclick = function () { custCat = b.dataset.cc; panel(); }; });
      $$('.tcard', p).forEach(function (b) { b.onclick = function () { st.templateId = b.dataset.tpl; panel(); drawPrev(); }; });
      $$('[data-col]', p).forEach(function (b) { b.onclick = function () { if (b.dataset.col && needPro()) return; st.color = b.dataset.col; panel(); drawPrev(); }; });
      $$('[data-font]', p).forEach(function (b) { b.onclick = function () { if (b.dataset.font && needPro()) return; st.font = b.dataset.font; panel(); drawPrev(); }; });
      $$('[data-sz]', p).forEach(function (b) { b.onclick = function () { var x = b.dataset.sz.split(':'); st.sizes[x[0]] = x[1]; panel(); drawPrev(); }; });
      $$('[data-sh]', p).forEach(function (b) { b.onclick = function () { if (b.dataset.sh !== 'none' && needPro()) return; st.shading = b.dataset.sh; panel(); drawPrev(); }; });
      ['logo', 'signature', 'stamp', 'footer'].forEach(function (k) { var el = $('#op_' + k, p); if (el) el.onchange = function () { st.show[k] = el.checked; drawPrev(); }; });
      if ($('#op_stamp2', p)) $('#op_stamp2', p).onchange = function (e) { st.show.stamp = e.target.checked; drawPrev(); };
      if ($('#cu_logo', p)) { bindLogo('cu_logo', 'cu_logoFile', function () { panel(); drawPrev(); }); $('#cu_logoBtn').onclick = function () { $('#cu_logoFile').click(); }; }
      if ($('#cu_logoDel', p)) $('#cu_logoDel').onclick = function () { settings().business.logo = ''; S.save(); panel(); drawPrev(); };
      if ($('#cu_sig', p)) $('#cu_sig').onclick = function () {
        var sigs = db().signatures;
        if (!sigs.length) signaturePad(function (s) { d.signatureId = s.id; panel(); drawPrev(); });
        else openSheet('<h3>Signature</h3><button class="opt" id="sg_new2" style="color:var(--brand);font-weight:700">' + I('plus') + 'Create Signature</button><div class="sig-item" data-sg="">No signature</div>' +
          sigs.map(function (s) { return '<div class="sig-item" data-sg="' + s.id + '"><img src="' + s.data + '"><span>' + esc(s.name) + '</span></div>'; }).join(''), function (sh) {
          $('#sg_new2').onclick = function () { signaturePad(function (s) { d.signatureId = s.id; panel(); drawPrev(); }); };
          $$('[data-sg]', sh).forEach(function (el) { el.onclick = function () { d.signatureId = el.dataset.sg; closeSheet(); panel(); drawPrev(); }; });
        });
      };
    };
    $$('.toolbar .tools button').forEach(function (b) { b.onclick = function () { custTab = b.dataset.t; $$('.toolbar .tools button').forEach(function (x) { x.classList.toggle('on', x === b); }); panel(); }; });
    panel(); drawPrev();
    $('#cu_save').onclick = function () {
      if (T.get(st.templateId).pro && !premium()) { location.hash = '#/premium'; return; }
      cur.updatedAt = new Date().toISOString();
      S.upsert('docs', clone(cur));
      openSheet('<h3>Saved</h3><p class="center muted">Use this design for all new documents too?</p><div class="foot"><button class="btn ghost" id="cs_no">Only this one</button><button class="btn" id="cs_yes">Yes, make default</button></div>', function () {
        $('#cs_no').onclick = function () { closeSheet(); history.back(); };
        $('#cs_yes').onclick = function () { settings().style = clone(st); S.save(); closeSheet(); toast('Saved as default'); history.back(); };
      });
    };
  }

  // ---------- Share ----------
  function native() { return window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform(); }
  function plugin(name) { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins[name]; }
  var busy = false;
  function sharePdf(d, mode) {
    if (styleUsesPro(d.style) && !premium()) { toast('This design uses PRO features'); location.hash = '#/premium'; return; }
    if (busy) return; busy = true;
    toast('Creating PDF…');
    var name = window.PdfMaker.fileName(d);
    window.PdfMaker.build(d, renderCtx(d)).then(function (pdf) {
      busy = false;
      if (d.type === 'estimate' && (d.status || 'draft') === 'draft') { d.status = 'sent'; S.upsert('docs', d); }
      var FS = plugin('Filesystem'), SH = plugin('Share');
      if (mode === 'print' && !native()) {
        var url = URL.createObjectURL(pdf.output('blob'));
        var fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0'; fr.src = url;
        fr.onload = function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { window.open(url, '_blank'); } };
        document.body.appendChild(fr); setTimeout(function () { fr.remove(); URL.revokeObjectURL(url); }, 60000);
        return;
      }
      if (mode === 'download' && native() && FS) {
        return FS.writeFile({ path: 'InvoiceMaker/' + name, data: pdf.output('datauristring').split(',')[1], directory: 'DOCUMENTS', recursive: true })
          .then(function () { toast('Saved in Documents > InvoiceMaker'); })
          .catch(function () { sharePdf(d); });
      }
      if (mode === 'print' && native() && FS && plugin('Printer')) {
        return FS.writeFile({ path: name, data: pdf.output('datauristring').split(',')[1], directory: 'CACHE' })
          .then(function (r) { return plugin('Printer').print({ path: r.uri, name: name.replace(/\.pdf$/, '') }); })
          .catch(function (e) { toast('Could not print: ' + (e && e.message || e)); });
      }
      if (mode === 'print' && native()) toast('Choose your printer app in the list');
      if (mode === 'download' && !native()) {
        var a0 = document.createElement('a'); a0.href = URL.createObjectURL(pdf.output('blob')); a0.download = name; document.body.appendChild(a0); a0.click(); a0.remove(); toast('PDF downloaded'); return;
      }
      if (native() && FS && SH) {
        var b64 = pdf.output('datauristring').split(',')[1];
        return FS.writeFile({ path: name, data: b64, directory: 'CACHE' })
          .then(function (r) { return SH.share({ title: name, text: C.shareText(d, settings().business), files: [r.uri], dialogTitle: 'Send ' + LABEL[d.type] }); })
          .catch(function (e) { if (!/cancel/i.test(String(e && e.message))) toast('Sharing failed: ' + (e && e.message || e)); });
      }
      var blob = pdf.output('blob'), file = null;
      try { file = new File([blob], name, { type: 'application/pdf' }); } catch (e) { file = null; }
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: name, text: C.shareText(d, settings().business) }).catch(function () {});
      } else {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        toast('PDF downloaded');
      }
    }).catch(function (e) { busy = false; toast('Could not make the PDF: ' + (e && e.message || e)); });
  }
  function openExternal(url) { window.open(url, native() ? '_system' : '_blank'); }
  function whatsappSheet(d) {
    openSheet('<h3>Send on WhatsApp</h3>' +
      '<button class="opt" id="wa_pdf">' + I('doc') + '<div class="grow"><b>Send the PDF</b><div class="tiny">Choose WhatsApp in the share list</div></div></button>' +
      '<button class="opt" id="wa_text">' + I('wa') + '<div class="grow"><b>Send a message</b><div class="tiny">Total and balance' + (d.client && d.client.phone ? ' to ' + esc(d.client.phone) : '') + '</div></div></button>', function () {
      $('#wa_pdf').onclick = function () { closeSheet(); sharePdf(d); };
      $('#wa_text').onclick = function () {
        closeSheet();
        var phone = String(d.client && d.client.phone || '').replace(/[^\d]/g, '');
        openExternal('https://wa.me/' + phone + '?text=' + encodeURIComponent(C.shareText(d, settings().business)));
      };
    });
  }
  function moreSheet(d) {
    var opts = [['m_email', 'mail', 'Email to client'], ['m_dup', 'copy', 'Duplicate']];
    if (d.type === 'estimate') opts.push(['m_conv', 'doc', 'Convert to invoice']);
    if (d.type === 'invoice' && C.displayStatus(d) !== 'paid') opts.push(['m_paid', 'check', 'Mark as paid']);
    if (d.type === 'invoice') opts.push(['m_receipt', 'receipt', 'Make receipt for this payment']);
    opts.push(['m_del', 'trash', 'Delete']);
    openSheet('<h3>' + esc(d.number) + '</h3>' + opts.map(function (o) { return '<button class="opt" id="' + o[0] + '"' + (o[0] === 'm_del' ? ' style="color:var(--red)"' : '') + '>' + I(o[1]) + o[2] + '</button>'; }).join(''), function () {
      $('#m_email').onclick = function () {
        closeSheet();
        var to = d.client && d.client.email || '';
        openExternal('mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(LABEL[d.type] + ' ' + d.number + (settings().business.name ? ' from ' + settings().business.name : '')) +
          '&body=' + encodeURIComponent(C.shareText(d, settings().business) + '\n\n(Tip: use "Share PDF" to attach the PDF.)'));
      };
      $('#m_dup').onclick = function () {
        closeSheet();
        if (!C.canCreateDoc(db().docs, premium()).ok) { location.hash = '#/premium'; return; }
        var c = clone(d);
        c.id = null; c.number = C.nextNumber(d.type, db().docs, settings().prefixes[d.type]); c.date = today();
        if (d.type === 'invoice') c.dueDate = dueFor(today(), c.terms); else if (d.type === 'estimate') c.dueDate = C.addDays(today(), 30);
        c.status = d.type === 'estimate' ? 'draft' : (d.type === 'receipt' ? 'paid' : 'unpaid'); c.payments = []; c.amountPaid = ''; delete c.paidDate; delete c.createdAt;
        cur = c; location.hash = '#/edit/new';
      };
      if ($('#m_conv')) $('#m_conv').onclick = function () {
        closeSheet();
        if (!C.canCreateDoc(db().docs, premium()).ok) { location.hash = '#/premium'; return; }
        d.status = 'accepted'; S.upsert('docs', d);
        cur = C.estimateToInvoice(d, db().docs, today(), settings().dueDays, settings().prefixes.invoice);
        cur.terms = settings().terms || 'net15'; cur.dueDate = dueFor(today(), cur.terms); delete cur.createdAt;
        location.hash = '#/edit/new';
      };
      if ($('#m_paid')) $('#m_paid').onclick = function () { closeSheet(); d.status = 'paid'; d.paidDate = today(); S.upsert('docs', d); toast('Marked as paid'); route(); };
      if ($('#m_receipt')) $('#m_receipt').onclick = function () {
        closeSheet();
        if (!C.canCreateDoc(db().docs, premium()).ok) { location.hash = '#/premium'; return; }
        var r = clone(d);
        r.id = null; r.type = 'receipt'; r.number = C.nextNumber('receipt', db().docs, settings().prefixes.receipt);
        r.date = today(); r.dueDate = ''; r.status = 'paid'; r.payments = []; r.amountPaid = ''; r.notes = 'Payment received for invoice ' + d.number + '. Thank you!'; delete r.createdAt;
        cur = r; location.hash = '#/edit/new';
      };
      $('#m_del').onclick = function () { deleteDoc(d); };
    });
  }

  // ---------- Clients ----------
  function renderClients() {
    $('.topbar').style.display = '';
    setTop('Clients', { tab: 'clients', fab: function () { clientForm(null, function () { renderClients(); }); }, actions: '<button class="icon-btn" id="cl_more">' + I('more') + '</button>' });
    $('#cl_more').onclick = clientsMenu;
    var list = db().clients.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (!list.length) { view.innerHTML = '<div class="empty">' + I('users', 'big') + '<h3>No clients</h3><div>Save clients once and pick them in one tap on every invoice.</div></div>'; return; }
    view.innerHTML = '<input class="search" id="cq" placeholder="Search clients"><div class="list" id="cl"></div><div style="height:70px"></div>';
    var draw = function () {
      var q = $('#cq').value.toLowerCase();
      $('#cl').innerHTML = list.filter(function (c) { return !q || c.name.toLowerCase().indexOf(q) >= 0; }).map(function (c) {
        var docs = db().docs.filter(function (d) { return d.clientId === c.id; });
        var owed = C.outstandingByCurrency(docs);
        var owedTxt = Object.keys(owed).map(function (k) { return money(owed[k], k); }).join(' + ');
        return '<a class="li" href="#/client/' + c.id + '"><div class="avatar">' + esc(c.name.slice(0, 2).toUpperCase()) + '</div>' +
          '<div class="main"><div class="t1">' + esc(c.name) + '</div><div class="t2">' + esc(c.phone || c.email || '') + ' · ' + docs.length + ' docs</div></div>' +
          (owedTxt ? '<div class="amt" style="color:var(--red)">' + esc(owedTxt) + '</div>' : '') + '</a>';
      }).join('');
    };
    $('#cq').oninput = draw; draw();
  }
  function clientsMenu() {
    openSheet('<h3>Clients</h3><button class="opt" id="cm_contacts">' + I('users') + 'Import from contacts</button>' +
      '<button class="opt" id="cm_imp">' + I('upload') + 'Import from Excel or vCard file</button>' +
      '<button class="opt" id="cm_exp">' + I('download') + 'Export to Excel (CSV)</button>' +
      '<button class="opt" id="cm_tpl">' + I('doc') + 'Download the Excel template</button><input type="file" id="cm_file" accept=".xlsx,.xls,.csv,.vcf,text/csv,text/vcard,text/x-vcard,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" hidden>', function () {
      $('#cm_contacts').onclick = function () {
        var CL = plugin('ContactList');
        if (native() && CL) { CL.getAll().then(function (r) { contactPicker(r.contacts || []); }).catch(function (e) { toast(e && e.message || 'Could not read contacts'); }); return; }
        if (!(navigator.contacts && navigator.contacts.select)) { toast('Not supported on this phone. Export your contacts as a vCard file and use Import.'); return; }
        navigator.contacts.select(['name', 'tel', 'email'], { multiple: true }).then(function (list) {
          var n = addClients(list.map(function (c) { return { name: (c.name || [])[0], phone: (c.tel || [])[0], email: (c.email || [])[0] }; }));
          closeSheet(); toast(n + ' clients added'); renderClients();
        }).catch(function () {});
      };
      $('#cm_imp').onclick = function () { $('#cm_file').click(); };
      $('#cm_file').onchange = function (e) {
        var f = e.target.files[0]; if (!f) return;
        var finish = function (rows) { var n = addClients(rows); closeSheet(); toast(n + ' clients added'); renderClients(); };
        var r = new FileReader();
        if (/\.xlsx?$/i.test(f.name)) {
          r.onload = function () {
            loadScript('vendor/xlsx.mini.min.js', function (ok) {
              try {
                if (!ok) throw new Error('x');
                var wb = window.XLSX.read(new Uint8Array(r.result), { type: 'array' });
                finish(clientRows(window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' })));
              } catch (err) { toast('Could not read that Excel file'); }
            });
          };
          r.readAsArrayBuffer(f);
          return;
        }
        r.onload = function () { finish(/BEGIN:VCARD/i.test(r.result) ? parseVcf(r.result) : clientRows(parseCsv(r.result))); };
        r.readAsText(f);
      };
      var csvCell = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      $('#cm_exp').onclick = function () { closeSheet(); shareTextFile('clients-' + today() + '.csv', 'Name,Phone,Email,Address\n' + db().clients.map(function (c) { return [c.name, c.phone, c.email, c.address].map(csvCell).join(','); }).join('\n'), 'text/csv'); };
      $('#cm_tpl').onclick = function () { closeSheet(); shareTextFile('clients-template.csv', 'Name,Phone,Email,Address\nExample Client,+15551234567,client@example.com,"12 Main Street, City"\n', 'text/csv'); };
    });
  }
  function addClients(rows) {
    var n = 0, have = {}; db().clients.forEach(function (c) { have[c.name.toLowerCase()] = 1; });
    rows.forEach(function (r) {
      var name = String(r.name || '').trim(); if (!name || have[name.toLowerCase()]) return;
      have[name.toLowerCase()] = 1; S.upsert('clients', { name: name, phone: String(r.phone || '').trim(), email: String(r.email || '').trim(), address: String(r.address || '').trim() }); n++;
    });
    return n;
  }
  function parseCsv(text) {
    var rows = [], row = [], cell = '', q = false; text = text.replace(/^\uFEFF/, '');
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',' || ch === ';' || ch === '\t') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(function (x) { return x.trim(); })) rows.push(row); row = []; }
      else cell += ch;
    }
    row.push(cell); if (row.some(function (x) { return x.trim(); })) rows.push(row);
    return rows;
  }
  function loadScript(src, cb) {
    if (window.XLSX) { cb(true); return; }
    var sc = document.createElement('script'); sc.src = src; sc.onload = function () { cb(true); }; sc.onerror = function () { cb(false); }; document.head.appendChild(sc);
  }
  function contactPicker(list) {
    if (!list.length) { toast('No contacts found on this phone'); return; }
    var picked = {};
    openSheet('<h3>Import from contacts</h3><input class="search" id="cp_q" placeholder="Search"><label class="check" style="margin:0 0 8px"><input type="checkbox" id="cp_all"> Select all</label>' +
      '<div id="cp_list" class="notr" style="max-height:46vh;overflow-y:auto"></div><div class="foot"><button class="btn ghost" id="cp_x">Cancel</button><button class="btn" id="cp_ok">Import</button></div>', function () {
      var shown = [];
      var draw = function () {
        var q = $('#cp_q').value.trim().toLowerCase();
        shown = []; list.forEach(function (c, i) { if (!q || (c.name + ' ' + (c.phone || '')).toLowerCase().indexOf(q) >= 0) shown.push(i); });
        $('#cp_list').innerHTML = shown.slice(0, 400).map(function (i) { var c = list[i];
          return '<label class="opt"><input type="checkbox" data-ci="' + i + '"' + (picked[i] ? ' checked' : '') + ' style="width:20px;height:20px;accent-color:var(--brand)"><div class="grow"><b>' + esc(c.name) + '</b><div class="tiny">' + esc(c.phone || c.email || '') + '</div></div></label>'; }).join('');
        $$('[data-ci]').forEach(function (cb) { cb.onchange = function () { picked[cb.dataset.ci] = cb.checked; }; });
      };
      $('#cp_q').oninput = draw; draw();
      $('#cp_all').onchange = function (e) { shown.forEach(function (i) { picked[i] = e.target.checked; }); draw(); };
      $('#cp_x').onclick = closeSheet;
      $('#cp_ok').onclick = function () {
        var rows = list.filter(function (c, i) { return picked[i]; });
        if (!rows.length) { toast('Tick at least one contact'); return; }
        var n = addClients(rows); closeSheet(); toast(n + ' clients added'); renderClients();
      };
    });
  }
  function clientRows(rows) {
    rows = rows.map(function (r) { return r.map(function (x) { return x == null ? '' : String(x); }); }).filter(function (r) { return r.some(function (x) { return x.trim(); }); });
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var col = function (re, dflt) { var k = head.findIndex(function (h) { return re.test(h); }); return k >= 0 ? k : dflt; };
    var hasHead = head.some(function (h) { return /name|phone|email|address/.test(h); });
    var ni = hasHead ? col(/name/, 0) : 0, pi = hasHead ? col(/phone|mobile|tel|whatsapp/, -1) : 1, ei = hasHead ? col(/mail/, -1) : 2, ai = hasHead ? col(/address/, -1) : 3;
    return rows.slice(hasHead ? 1 : 0).map(function (r) { return { name: r[ni], phone: r[pi], email: r[ei], address: r[ai] }; });
  }
  function parseVcf(text) {
    return text.split(/BEGIN:VCARD/i).slice(1).map(function (card) {
      var g = function (re) { var m = re.exec(card); return m ? m[1].trim() : ''; };
      return { name: g(/^FN[^:\n]*:(.*)$/mi), phone: g(/^TEL[^:\n]*:(.*)$/mi), email: g(/^EMAIL[^:\n]*:(.*)$/mi), address: g(/^ADR[^:\n]*:(.*)$/mi).replace(/;+/g, ', ').replace(/^, |, $/g, '') };
    });
  }
  function renderClientEdit(id) {
    var c = S.get('clients', id);
    if (!c) { location.hash = '#/clients'; return; }
    setTop(c.name, { back: true, full: true });
    var docs = db().docs.filter(function (d) { return d.clientId === c.id; });
    view.innerHTML = '<div class="card"><div class="row"><div class="avatar" style="flex:none;width:52px;height:52px">' + esc(c.name.slice(0, 2).toUpperCase()) + '</div><div><b style="font-size:17px">' + esc(c.name) + '</b><div class="small muted">' +
      [c.phone, c.email, c.address].filter(Boolean).map(esc).join('<br>') + '</div></div></div></div>' +
      '<div class="sec-title">Documents</div><div class="list">' + (docs.map(function (d) {
        var t = C.calcTotals(d), s = C.displayStatus(d);
        return '<a class="li" href="#/view/' + d.id + '"><div class="main"><div class="t1">' + LABEL[d.type] + ' ' + esc(d.number) + '</div><div class="t2">' + esc(fmtDate(d.date)) + '</div></div><div><div class="amt">' + esc(money(t.total, d.currency)) + '</div><div class="right"><span class="badge b-' + s + '">' + s + '</span></div></div></a>';
      }).join('') || '<div class="empty" style="padding:20px">No documents yet</div>') + '</div>' +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn danger s" id="ce_del">' + I('trash') + '</button><button class="btn ghost" id="ce_edit">Edit</button><button class="btn" id="ce_new">New invoice</button></div>';
    $('#ce_edit').onclick = function () { clientForm(c, function () { renderClientEdit(c.id); }); };
    $('#ce_del').onclick = function () { if (confirm('Delete this client? Their documents are kept.')) { S.remove('clients', c.id); location.hash = '#/clients'; } };
    $('#ce_new').onclick = function () { startNew('invoice'); if (cur) { cur.clientId = c.id; cur.client = { name: c.name, email: c.email, phone: c.phone, address: c.address }; renderEditor(); } };
  }

  // ---------- Items ----------
  function renderItems() {
    $('.topbar').style.display = '';
    setTop('Items', { tab: 'more', back: true, fab: function () { productForm(null); } });
    var list = db().products;
    if (!list.length) { view.innerHTML = '<div class="empty">' + I('box', 'big') + '<h3>No items</h3><div>Save the products and services you sell, then add them to invoices in one tap.</div></div>'; return; }
    view.innerHTML = '<div class="list">' + list.map(function (p) {
      return '<button class="li" data-p="' + p.id + '"><div class="main"><div class="t1">' + esc(p.name) + '</div><div class="t2">' + esc(p.desc || '') + '</div></div><div class="amt">' + esc(money(p.rate)) + (p.unit ? '<span class="tiny"> /' + esc(p.unit) + '</span>' : '') + '</div></button>';
    }).join('') + '</div><div style="height:70px"></div>';
    $$('[data-p]').forEach(function (b) { b.onclick = function () { productForm(S.get('products', b.dataset.p)); }; });
  }
  function renderItemPage() { location.hash = '#/items'; }
  function taxChips(inputId) {
    var list = db().taxRates; if (!list.length) return '';
    return '<div class="pill-btns" style="margin:-4px 0 12px">' + list.map(function (x) { return '<button type="button" data-tc="' + inputId + '" data-r="' + C.num(x.rate) + '">' + esc(x.name) + ' ' + C.num(x.rate) + '%</button>'; }).join('') + '</div>';
  }
  function bindTaxChips(inputId) { $$('[data-tc="' + inputId + '"]').forEach(function (b) { b.onclick = function () { var el = $('#' + inputId); el.value = b.dataset.r; el.dispatchEvent(new Event('input')); }; }); }
  function productForm(p) {
    p = p || { name: '', desc: '', rate: '', unit: '', taxRate: '' };
    openSheet('<h3>' + (p.id ? 'Edit Item' : 'Create Item') + '</h3>' +
      '<div class="seg" id="pf_kind"><button type="button" data-v="product">Product</button><button type="button" data-v="service">Service</button></div>' +
      field('Item Name', '<input type="text" id="pf_n" value="' + esc(p.name) + '" placeholder="Enter item name here">', true) +
      field('Description', '<textarea id="pf_d" style="min-height:56px">' + esc(p.desc) + '</textarea>') +
      '<div class="row">' + field('Price', '<input type="number" inputmode="decimal" id="pf_r" value="' + esc(p.rate) + '">', true) +
      field('Unit', '<select id="pf_u">' + UNITS.map(function (u) { return '<option value="' + esc(u) + '"' + (u === (p.unit || '') ? ' selected' : '') + '>' + (u || 'Optional') + '</option>'; }).join('') + '</select>') + '</div>' +
      field('Tax Rate (%)', '<input type="number" inputmode="decimal" id="pf_t" value="' + esc(p.taxRate) + '" placeholder="0%">') + taxChips('pf_t') +
      field('HSN / SAC code (optional)', '<input type="text" id="pf_c" value="' + esc(p.code || '') + '">') +
      '<div class="foot">' + (p.id ? '<button class="btn danger" id="pf_del">Delete</button>' : '<button class="btn ghost" id="pf_x">Cancel</button>') + '<button class="btn" id="pf_ok">Save</button></div>', function () {
      var kind = p.kind || 'service';
      var markKind = function () { $$('#pf_kind button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === kind); }); };
      $$('#pf_kind button').forEach(function (b) { b.onclick = function () { kind = b.dataset.v; markKind(); }; }); markKind(); bindTaxChips('pf_t');
      p._kind = function () { return kind; };
      if ($('#pf_x')) $('#pf_x').onclick = closeSheet;
      if ($('#pf_del')) $('#pf_del').onclick = function () { S.remove('products', p.id); closeSheet(); renderItems(); };
      $('#pf_ok').onclick = function () {
        var n = $('#pf_n').value.trim(); if (!n) { toast('Enter a name'); return; }
        if ($('#pf_r').value === '') { toast('Enter the price'); return; }
        var kd = p._kind(); delete p._kind; Object.assign(p, { name: n, desc: $('#pf_d').value.trim(), rate: $('#pf_r').value, unit: $('#pf_u').value, taxRate: $('#pf_t').value, kind: kd, code: $('#pf_c').value.trim(), taxable: true });
        S.upsert('products', p); closeSheet(); toast('Item saved'); renderItems();
      };
    });
  }

  // ---------- More ----------
  function renderMore() {
    $('.topbar').style.display = '';
    setTop('More', { tab: 'more' });
    var item = function (go, icon, label, extra) { return '<a class="li" ' + (go[0] === '#' ? 'href="' + go + '"' : 'id="' + go + '"') + '>' + I(icon) + '<div class="main">' + label + '</div>' + (extra || '') + I('chev', 'chev') + '</a>'; };
    view.innerHTML = (premium() ? '<div class="upgrade-card" style="cursor:default">' + I('crown') + '<div class="grow"><b>You are PRO</b>All features unlocked. Thank you!</div></div>' :
      (promoBanner() || '<div class="upgrade-card" data-go="#/premium">' + I('crown') + '<div class="grow"><b>Upgrade to PRO</b>Unlock all features</div><span class="go">' + I('chev') + '</span></div>')) +
      '<div class="sec-title">Tools</div><div class="menu">' + item('#/reports', 'chart', 'Business dashboard') + item('#/expenses', 'wallet', 'Expenses') + (settings().docTypes.receipt === false ? '' : item('#/receipts', 'receipt', 'Receipts')) +
      item('#/items', 'box', 'Items') + item('#/templates/default', 'tpl', 'Templates') + item('#/brand', 'star', 'Brand Match', premium() ? '' : '<span class="lock">PRO</span>') + '</div>' +
      '<div class="sec-title">Lists</div><div class="menu">' + item('#/taxes', 'percent', 'Taxes') + item('#/terms', 'calendar', 'Payment terms') +
      item('#/paymethods', 'card', 'Payment methods') + item('#/signatures', 'pen', 'Signatures') + '</div>' +
      '<div class="sec-title">Settings</div><div class="menu">' + item('#/business', 'store', 'Business Settings') + item('#/invoice-settings', 'doc', 'Invoice Settings') + item('#/general', 'gear', 'General Settings') + '</div>' +
      '<div class="sec-title">About</div><div class="menu">' + item('mo_share', 'share', 'Share this app') + item('mo_mail', 'mail', 'Contact & feedback') +
      '<a class="li" href="privacy.html">' + I('shield') + '<div class="main">Privacy policy</div>' + I('chev', 'chev') + '</a></div>' +
      '<div class="tiny center">Invoice Maker · version 3.0</div><div style="height:70px"></div>';
    $('#mo_mail').onclick = function () { openExternal('mailto:monir.islam.monirul@gmail.com?subject=' + encodeURIComponent('Invoice Maker feedback')); };
    $('#mo_share').onclick = function () {
      var txt = 'Make professional invoices on your phone: https://play.google.com/store/apps/details?id=com.moniirr.invoicemaker';
      var SH = plugin('Share');
      if (native() && SH) SH.share({ text: txt }).catch(function () {});
      else if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else toast('Link copied'), navigator.clipboard && navigator.clipboard.writeText(txt);
    };
  }

  function renderPayMethods() {
    setTop('Payment methods', { back: true, full: true });
    var list = db().payMethods;
    view.innerHTML = '<div class="tiny" style="margin:0 4px 10px">Saved here once, then tick them on any invoice. Ticked as default are added to every new invoice.</div><div class="list">' + (list.map(function (p) {
      var def = (settings().defaultPayMethods || []).indexOf(p.id) >= 0;
      return '<div class="li"><div class="main" data-e="' + p.id + '"><div class="t1">' + esc(p.label) + '</div><div class="t2">' + esc(p.details).replace(/\n/g, ' · ') + '</div></div><label class="check"><input type="checkbox" data-def="' + p.id + '"' + (def ? ' checked' : '') + '>Default</label></div>';
    }).join('') || '<div class="empty">' + I('card', 'big') + '<h3>No payment methods</h3></div>') + '</div>' +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn" id="pm_add">' + I('plus') + 'Create payment method</button></div>';
    $$('[data-e]').forEach(function (el) { el.onclick = function () { payMethodForm(S.get('payMethods', el.dataset.e), function () { renderPayMethods(); }); }; });
    $$('[data-def]').forEach(function (cb) { cb.onchange = function () {
      var arr = settings().defaultPayMethods || [];
      settings().defaultPayMethods = cb.checked ? arr.concat([cb.dataset.def]) : arr.filter(function (x) { return x !== cb.dataset.def; }); S.save();
    }; });
    $('#pm_add').onclick = function () { payMethodForm(null, function (p) { if (p && !(settings().defaultPayMethods || []).length) { settings().defaultPayMethods = [p.id]; S.save(); } renderPayMethods(); }); };
  }
  function renderSignatures() {
    setTop('Signatures', { back: true, full: true });
    var list = db().signatures;
    view.innerHTML = '<div class="card">' + (list.map(function (s) {
      var def = settings().defaultSignature === s.id;
      return '<div class="sig-item"><img src="' + s.data + '"><div class="grow"><b>' + esc(s.name) + '</b>' + (def ? '<div class="tiny">Default</div>' : '<br><button class="link-btn" data-def="' + s.id + '">Make default</button>') + '</div><button class="link-btn danger" data-del="' + s.id + '">' + I('trash') + '</button></div>';
    }).join('') || '<div class="empty">' + I('pen', 'big') + '<h3>No signature added</h3></div>') + '</div>' +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn" id="sg_add">' + I('plus') + 'Create signature</button></div>';
    $$('[data-def]').forEach(function (b) { b.onclick = function () { settings().defaultSignature = b.dataset.def; S.save(); renderSignatures(); }; });
    $$('[data-del]').forEach(function (b) { b.onclick = function () { if (confirm('Delete this signature?')) { S.remove('signatures', b.dataset.del); if (settings().defaultSignature === b.dataset.del) { settings().defaultSignature = ''; S.save(); } renderSignatures(); } }; });
    $('#sg_add').onclick = function () { signaturePad(function () { renderSignatures(); }); };
  }

  function renderBusiness() {
    $('.topbar').style.display = '';
    setTop('Business Settings', { back: true, full: true });
    var b = settings().business;
    view.innerHTML = '<div class="card"><div class="logo-box" id="bz_logo">' + (b.logo ? '<img src="' + b.logo + '">' : I('image') + '<br>Logo') + '</div><input type="file" id="bz_file" accept="image/*" hidden>' +
      (b.logo ? '<div class="center"><button class="link-btn danger" id="bz_logoDel">Remove logo</button></div>' : '') +
      field('Name', '<input type="text" data-b="name" value="' + esc(b.name) + '" placeholder="Enter business name here">', true) +
      field('Phone', '<input type="tel" data-b="phone" value="' + esc(b.phone) + '" placeholder="Optional">') +
      field('Email', '<input type="email" data-b="email" value="' + esc(b.email) + '" placeholder="Optional">') +
      field('Address', '<textarea data-b="address" style="min-height:60px" placeholder="Optional">' + esc(b.address) + '</textarea>') +
      field('Website', '<input type="url" data-b="website" value="' + esc(b.website) + '" placeholder="Optional">') +
      field('Tax / VAT / Business number', '<input type="text" data-b="taxId" value="' + esc(b.taxId) + '" placeholder="Optional">') + '</div>' +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn" id="bz_ok">Save</button></div>';
    bindLogo('bz_logo', 'bz_file', renderBusiness);
    if ($('#bz_logoDel')) $('#bz_logoDel').onclick = function () { b.logo = ''; S.save(); renderBusiness(); };
    $('#bz_ok').onclick = function () {
      $$('[data-b]').forEach(function (el) { b[el.dataset.b] = el.value.trim(); });
      if (!b.name) { toast('Please enter the business name'); return; }
      S.save(); toast('Saved'); history.back();
    };
  }

  function renderInvoiceSettings() {
    setTop('Invoice Settings', { back: true, full: true });
    var s = settings();
    var tpl = T.get(s.style.templateId);
    view.innerHTML = '<button class="erow" id="is_tpl"><div class="ic gray">' + I('tpl') + '</div><div class="tx"><b>Default template</b><small>' + esc(tpl.cat) + ' · ' + tpl.id + '</small></div>' + I('chev', 'chev') + '</button>' +
      '<div class="card"><h2>Documents you use</h2><div class="opt-line"><span>Estimates / Quotations</span>' + sw('is_est', s.docTypes.estimate !== false) + '</div>' +
      '<div class="opt-line"><span>Receipts</span>' + sw('is_rct', s.docTypes.receipt !== false) + '</div>' +
      '<div class="opt-line"><span>Call estimates "Quotation"</span>' + sw('is_quo', s.estimateLabel === 'Quotation') + '</div></div>' +
      '<div class="card"><h2>Numbering</h2><div class="row">' + field('Invoice', '<input type="text" data-px="invoice" value="' + esc(s.prefixes.invoice) + '">') +
      field('Estimate', '<input type="text" data-px="estimate" value="' + esc(s.prefixes.estimate) + '">') + field('Receipt', '<input type="text" data-px="receipt" value="' + esc(s.prefixes.receipt) + '">') + '</div></div>' +
      '<div class="card"><h2>Defaults for new invoices</h2>' +
      field('Payment terms', '<select id="is_terms">' + termsOptions(s.terms, false) + '</select>') +
      '<div class="row">' + field('Default tax name', '<input type="text" id="is_tn" value="' + esc(s.taxes[0] ? s.taxes[0].name : '') + '" placeholder="VAT / GST">') +
      field('Rate %', '<input type="number" inputmode="decimal" id="is_tr" value="' + esc(s.taxes[0] ? s.taxes[0].rate : '') + '">') + '</div>' +
      field('Default notes', '<textarea id="is_notes">' + esc(s.notes) + '</textarea>') +
      field('Default terms', '<textarea id="is_terms_t">' + esc(s.termsText) + '</textarea>') + '</div>' +
      '<div style="height:70px"></div><div class="actionbar"><button class="btn" id="is_ok">Save</button></div>';
    $('#is_tpl').onclick = function () { location.hash = '#/templates/default'; };
    $('#is_ok').onclick = function () {
      $$('[data-px]').forEach(function (el) { s.prefixes[el.dataset.px] = el.value; });
      s.docTypes = { estimate: $('#is_est').checked, receipt: $('#is_rct').checked }; s.estimateLabel = $('#is_quo').checked ? 'Quotation' : 'Estimate';
      s.terms = $('#is_terms').value;
      var tn = $('#is_tn').value.trim(), tr = $('#is_tr').value;
      s.taxes = (tn || tr) ? [{ name: tn || 'Tax', rate: tr }] : [];
      s.notes = $('#is_notes').value; s.termsText = $('#is_terms_t').value;
      S.save(); toast('Saved'); history.back();
    };
  }

  function renderGeneral() {
    setTop('General Settings', { back: true, full: true });
    var s = settings(), P2 = premium();
    view.innerHTML = '<div class="card">' + field('Default currency', currencyButton('gs_cur', s.currency)) +
      field('Language', '<select id="gs_lang"><option value="en">English</option><option value="bn"' + (s.lang === 'bn' ? ' selected' : '') + '>বাংলা (Bangla)</option></select>') +
      field('Appearance', '<select id="gs_theme">' + [['system', 'Same as phone'], ['light', 'Light'], ['dark', 'Dark']].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (s.theme || 'system') ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>') +
      field('Date format', '<select id="gs_df">' + [['ymd', '2026-12-15'], ['dmy', '15/12/2026'], ['mdy', '12/15/2026'], ['long', '15 Dec 2026']].map(function (x) {
        return '<option value="' + x[0] + '"' + (x[0] === s.dateFmt ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>') + '</div>' +
      '<div class="card"><h2>Your data</h2><div class="small muted">Everything is stored only on this phone. Make a backup file and keep it in Google Drive or email it to yourself.</div><br>' +
      '<div class="row"><button class="btn ghost" id="gs_backup">' + I('save') + 'Backup</button><button class="btn ghost" id="gs_restore">' + I('upload') + 'Restore</button></div>' +
      '<input type="file" id="gs_file" accept=".json,application/json" hidden></div>' +
      '<div class="card"><h2>PRO</h2>' + (P2 ? '<div>✅ PRO is active' + (db().promo ? ' (promo code)' : '') + '.</div><br><button class="btn ghost block" id="gs_manage">Manage subscription</button>' :
        '<button class="btn block" data-go="#/premium">' + I('crown') + 'Upgrade to PRO</button>') +
      '<button class="link-btn" id="gs_rest">Restore purchase</button>' +
      (P2 ? '' : '<div class="row" style="margin-top:8px"><input type="text" id="gs_code" placeholder="Promo code" autocomplete="off"><button class="btn ghost" style="flex:none" id="gs_codeBtn">Apply</button></div>') + '</div>';
    bindCurrencyButton('gs_cur', function (c) { s.currency = c; S.save(); });
    $('#gs_theme').onchange = function (e) { s.theme = e.target.value; S.save(); applyTheme(); };
    $('#gs_lang').onchange = function (e) { s.lang = e.target.value; S.save(); location.reload(); };
    $('#gs_df').onchange = function (e) { s.dateFmt = e.target.value; S.save(); toast('Saved'); };
    $('#gs_backup').onclick = function () { shareTextFile('invoice-maker-backup-' + today() + '.json', S.exportJSON(), 'application/json'); };
    $('#gs_restore').onclick = function () { $('#gs_file').click(); };
    $('#gs_file').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        if (!confirm('Replace all current data with this backup?')) return;
        try { S.importJSON(r.result); toast('Backup restored'); renderGeneral(); } catch (err) { toast('That is not a valid backup file'); }
      };
      r.readAsText(f);
    };
    if ($('#gs_manage')) $('#gs_manage').onclick = function () { window.Billing.manage(); };
    $('#gs_rest').onclick = function () { window.Billing.restore().then(function () { toast(premium() ? 'PRO restored' : 'No purchase found'); renderGeneral(); }).catch(function (e) { toast(e.message); }); };
    if ($('#gs_codeBtn')) $('#gs_codeBtn').onclick = function () {
      var c = $('#gs_code').value.trim().toUpperCase();
      if (PROMO_CODES.indexOf(c) >= 0) { db().premium = true; db().promo = c; S.save(); toast('PRO unlocked'); renderGeneral(); }
      else toast('That code is not valid');
    };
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

  // ---------- Reports ----------
  var repCur = null;
  function renderReports() {
    setTop('Business dashboard', { back: true, full: true });
    var docs = db().docs;
    var curs = Object.keys(docs.reduce(function (m, d) { if (d.type === 'invoice') m[d.currency] = 1; return m; }, {}));
    if (!curs.length) curs = [settings().currency];
    if (!repCur || curs.indexOf(repCur) < 0) repCur = curs.indexOf(settings().currency) >= 0 ? settings().currency : curs[0];
    var inv = docs.filter(function (d) { return d.type === 'invoice' && d.currency === repCur && C.inPeriod(d.date, period); });
    var tot = { inv: 0, paid: 0, out: 0, over: 0 };
    inv.forEach(function (d) {
      var t = C.calcTotals(d), s = C.displayStatus(d);
      tot.inv += t.total; tot.paid += s === 'paid' ? t.total : t.paid;
      if (s !== 'paid') { tot.out += t.balance; if (s === 'overdue') tot.over += t.balance; }
    });
    var expTot = db().expenses.filter(function (e) { return e.currency === repCur && C.inPeriod(e.date, period); }).reduce(function (a, e) { return a + C.num(e.amount); }, 0);
    var months = C.monthlySales(docs, repCur, 6);
    var max = Math.max.apply(null, months.map(function (m) { return m.invoiced; }).concat([1]));
    var bw = 22, gap = 50, ch = 140, svgw = 40 + months.length * gap;
    var bars = months.map(function (m, i) {
      var x = 30 + i * gap, h1 = Math.round(m.invoiced / max * ch), h2 = Math.round(m.paid / max * ch);
      return '<rect x="' + x + '" y="' + (ch - h1 + 10) + '" width="' + bw / 1.1 + '" height="' + h1 + '" rx="3" fill="#A7DCCB"/>' +
        '<rect x="' + (x + bw / 1.1 + 2) + '" y="' + (ch - h2 + 10) + '" width="' + bw / 1.1 + '" height="' + h2 + '" rx="3" fill="#0F8A6D"/>' +
        '<text x="' + (x + bw) + '" y="' + (ch + 28) + '" font-size="11" text-anchor="middle" fill="#6B7280">' + m.label + '</text>';
    }).join('');
    var top = C.topClients(docs.filter(function (d) { return C.inPeriod(d.date, period); }), repCur, 5);
    view.innerHTML = '<div class="row" style="margin-bottom:10px"><select id="rp_per">' + [['month', 'This month'], ['lastmonth', 'Last month'], ['year', 'This year'], ['all', 'All time']].map(function (x) {
      return '<option value="' + x[0] + '"' + (x[0] === period ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<select id="rp_cur">' + curs.map(function (c) { return '<option' + (c === repCur ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="rep-cards"><div class="stat"><div class="k">Invoiced</div><div class="v">' + esc(money(tot.inv, repCur)) + '</div><div class="tiny">' + inv.length + ' invoices</div></div>' +
      '<div class="stat"><div class="k">Received</div><div class="v" style="color:var(--green)">' + esc(money(tot.paid, repCur)) + '</div></div>' +
      '<div class="stat"><div class="k">Outstanding</div><div class="v" style="color:var(--brand-d)">' + esc(money(tot.out, repCur)) + '</div></div>' +
      '<div class="stat"><div class="k">Overdue</div><div class="v" style="color:var(--red)">' + esc(money(tot.over, repCur)) + '</div></div>' +
      '<div class="stat" data-go="#/expenses"><div class="k">Expenses</div><div class="v" style="color:var(--amber)">' + esc(money(expTot, repCur)) + '</div></div>' +
      '<div class="stat"><div class="k">Profit (received − expenses)</div><div class="v">' + esc(money(tot.paid - expTot, repCur)) + '</div></div></div>' +
      '<div class="card chart"><h2>Last 6 months</h2><svg viewBox="0 0 ' + svgw + ' ' + (ch + 36) + '">' + bars + '</svg><div class="legend"><span><i style="background:#A7DCCB"></i>Invoiced</span><span><i style="background:#0F8A6D"></i>Received</span></div></div>' +
      '<div class="card"><h2>Top clients</h2>' + (top.map(function (c) {
        return '<div class="opt-line"><span><b>' + esc(c.name) + '</b><div class="tiny">' + c.count + ' invoices' + (c.balance ? ' · owes ' + esc(money(c.balance, repCur)) : '') + '</div></span><b>' + esc(money(c.total, repCur)) + '</b></div>';
      }).join('') || '<div class="tiny">No invoices in this period.</div>') + '</div>' +
      '<button class="btn ghost block" id="rp_csv">' + I('upload') + 'Export to Excel (CSV)' + (premium() ? '' : ' <span class="lock">PRO</span>') + '</button><div style="height:30px"></div>';
    $('#rp_per').onchange = function (e) { period = e.target.value; renderReports(); };
    $('#rp_cur').onchange = function (e) { repCur = e.target.value; renderReports(); };
    $('#rp_csv').onclick = function () {
      if (!premium()) { location.hash = '#/premium'; return; }
      shareTextFile('invoices-report-' + today() + '.csv', C.toCSV(docs.filter(function (d) { return C.inPeriod(d.date, period); })), 'text/csv');
    };
  }

  // ---------- Paywall ----------
  var plan = 'premium_yearly';
  function renderPremium() {
    $('.topbar').style.display = '';
    setTop('', { back: true, full: true });
    var P2 = premium();
    if (P2) {
      view.innerHTML = '<div class="pw-top"><h2>You are <span class="pro-tag">PRO</span></h2><p class="muted">All templates and features are unlocked. Thank you for supporting the app!</p></div>' +
        '<button class="btn ghost block" id="pw_manage">Manage subscription</button>';
      $('#pw_manage').onclick = function () { window.Billing.manage(); };
      return;
    }
    var pr = function (id, fb) { return window.Billing.price(id) || fb; };
    var plans = [
      ['premium_yearly', 'Yearly', pr('premium_yearly', 'See price in Google Play'), window.Billing.hasTrial('premium_yearly') || !window.Billing.available() ? '7-day free trial, then billed yearly' : 'Billed once a year', 'Best Offer'],
      ['premium_monthly', '1 Month', pr('premium_monthly', 'See price in Google Play'), 'Billed every month', ''],
      ['premium_lifetime', 'Lifetime', pr('premium_lifetime', 'See price in Google Play'), 'One-time payment, yours forever', '']
    ];
    var of = activeOffer(); if (of) plan = 'premium_yearly';
    var feats = [['tpl', 'Massive professional templates (100+)'], ['palette', 'Highly customisable: colours, fonts, backgrounds'], ['doc', 'Unlimited invoices, estimates & receipts'],
                 ['share', 'No "Made with" line on your PDFs'], ['chart', 'Business reports & Excel export']];
    view.innerHTML = '<div class="pw"><div class="pw-top"><h2>Upgrade to <span class="pro-tag">PRO</span><br>for Unlimited Access</h2></div>' +
      '<ul class="pw-feats">' + feats.map(function (f) { return '<li><span class="fi">' + I(f[0]) + '</span>' + f[1] + '</li>'; }).join('') + '</ul>' +
      '<div class="tstrip" style="margin-bottom:14px">' + ['p02', 'g02', 'k04', 'r02', 'p06', 'g05', 'k06', 'c04'].map(function (id) { return thumb(id); }).join('') + '</div>' +
      (of ? '<div class="promo" style="cursor:default"><div class="burst"><span>' + of.pct + '%<small>OFF</small></span></div><div class="pt">' + (of.start ? '<b>Limited offer ends in</b>' + cdHTML() : '<b>New user offer</b><span class="small">On your first year of PRO</span>') + '</div></div>' : '') +
      '<div id="plans">' + plans.map(function (p) {
        var promo = of && p[0] === 'premium_yearly';
        var pp = promo ? (window.Billing.promoPrice('premium_yearly', of.tag) || (of.pct + '% off')) : '';
        return '<button class="plan' + (p[0] === plan ? ' on' : '') + '" data-plan="' + p[0] + '">' + (promo ? '<span class="ribbon">' + of.pct + '% OFF</span>' : (p[4] ? '<span class="ribbon">' + p[4] + '</span>' : '')) +
          '<div><b>' + p[1] + '</b><small>' + (promo ? 'Discount on the first year, then the regular price' : p[3]) + '</small></div><div class="pr">' + (promo ? '<s>' + esc(p[2]) + '</s>' + esc(pp) : esc(p[2])) + '</div></button>';
      }).join('') + '</div>' +
      '<div class="sec-title center" style="margin-top:10px">Enjoy unlimited PRO access</div>' +
      '<table class="cmp"><tr><th>Features</th><th>Free</th><th class="pro">PRO</th></tr>' +
      [['Basic templates', '<span class="y">✓</span>', '<span class="y">✓</span>'], ['PRO templates', '<span class="n">✕</span>', '<b>100+</b>'],
       ['Invoices & estimates', C.FREE_DOCS_PER_MONTH + ' / month', '<span class="y">Unlimited</span>'], ['Colours, fonts, backgrounds', '<span class="n">✕</span>', '<span class="y">✓</span>'],
       ['PDF without "Made with" line', '<span class="n">✕</span>', '<span class="y">✓</span>'], ['Excel (CSV) export', '<span class="n">✕</span>', '<span class="y">✓</span>'],
       ['Signature, logo, attachments', '<span class="y">✓</span>', '<span class="y">✓</span>']].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</table>' +
      '<div class="sec-title center">In-App Purchase FAQ</div>' +
      '<details class="faq"><summary>Without an account, how are my PRO benefits guaranteed?</summary><p>Your purchase is linked to your Google account by Google Play. On a new phone, install the app with the same Google account and tap "Restore purchase" in Settings.</p></details>' +
      '<details class="faq"><summary>Can I cancel my order at any time after purchasing?</summary><p>Yes. Open Google Play → Profile → Payments &amp; subscriptions → Subscriptions and cancel. You keep PRO until the end of the period you paid for.</p></details>' +
      '<details class="faq"><summary>Will I be charged during the free trial?</summary><p>No. If you cancel before the trial ends, you pay nothing.</p></details>' +
      '<div class="cta-wrap"><button class="cta" id="pw_buy"></button><div class="pw-links">🛡️ CANCEL ANYTIME · <a href="#" id="pw_restore">Restore purchase</a> · <a href="privacy.html">Privacy Policy</a></div></div></div>';
    activateThumbs(view);
    var setCta = function () {
      var p = plans.find(function (x) { return x[0] === plan; });
      var promoOn = of && plan === 'premium_yearly';
      $('#pw_buy').innerHTML = (promoOn ? 'Claim discount' : (plan === 'premium_yearly' ? 'Start free trial' : 'Continue')) + '<small>' + esc(p[1] + ' · ' + p[2]) + '</small>';
    };
    $$('[data-plan]').forEach(function (b) { b.onclick = function () { plan = b.dataset.plan; $$('[data-plan]').forEach(function (x) { x.classList.toggle('on', x === b); }); setCta(); }; });
    setCta();
    $('#pw_buy').onclick = function () { window.Billing.buy(plan, of && plan === 'premium_yearly' ? of.tag : null).then(function () { toast('Thank you! Activating PRO…'); }).catch(function (e) { toast(e.message); }); };
    $('#pw_restore').onclick = function (e) { e.preventDefault(); window.Billing.restore().then(function () { toast(premium() ? 'PRO restored' : 'No purchase found'); renderPremium(); }).catch(function (er) { toast(er.message); }); };
  }

  window.Billing.onChange(function (on) {
    if (on && pendingTemplatePick && pendingTemplatePick.onboarding) { settings().style.templateId = pendingTemplatePick.onboarding; S.save(); pendingTemplatePick = null; location.hash = '#/welcome2'; return; }
    if (/premium|more|general/.test(location.hash) || location.hash === '' || location.hash === '#/') route();
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:' && !native()) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  window.addEventListener('resize', function () { if (/view|customize/.test(location.hash)) { clearTimeout(window._rz); window._rz = setTimeout(route, 250); } });

  route();
})();
