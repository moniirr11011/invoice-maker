/* Local storage on the phone. Nothing leaves the device. */
(function () {
  'use strict';
  var KEY = 'invoiceMaker.v1';

  function defaults() {
    return {
      docs: [], clients: [], products: [], payMethods: [], signatures: [], expenses: [], taxRates: [],
      settings: {
        business: { name: '', email: '', phone: '', address: '', taxId: '', website: '', paymentInfo: '', logo: '' },
        currency: 'USD',
        taxes: [],
        dueDays: 14,
        terms: 'net15',
        prefixes: { invoice: 'INV-', estimate: 'EST-', receipt: 'RCT-' },
        notes: 'Thank you for your business.',
        termsText: '',
        dateFmt: 'ymd',
        lang: 'en',
        theme: 'system',
        docTypes: { estimate: true, receipt: true },
        estimateLabel: 'Estimate',
        customTerms: [],
        style: { templateId: 's02', color: '', shading: 'none', font: '', sizes: { title: 'M', info: 'M', party: 'M' },
                 show: { logo: true, signature: true, stamp: true } },
        defaultPayMethods: [],
        defaultSignature: '',
        onboarded: false,
        tips: {}
      },
      premium: false,
      promo: ''
    };
  }

  var memory = null;

  function merge(target, src) {
    Object.keys(src || {}).forEach(function (k) {
      var v = src[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) merge(target[k], v);
      else if (v !== undefined) target[k] = v;
    });
    return target;
  }

  function load() {
    if (memory) return memory;
    var data = null;
    try { data = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { data = null; }
    var d = defaults();
    if (data && typeof data === 'object') {
      ['docs', 'clients', 'products', 'payMethods', 'signatures', 'expenses', 'taxRates'].forEach(function (k) { d[k] = Array.isArray(data[k]) ? data[k] : []; });
      d.premium = !!data.premium;
      d.promo = data.promo || '';
      d.offer = data.offer || null;
      merge(d.settings, data.settings || {});
      // older versions stored terms text in settings.terms
      if (d.settings.terms && !/^(receipt|net\d+|custom)$/.test(d.settings.terms)) { d.settings.termsText = d.settings.terms; d.settings.terms = 'net15'; }
    }
    memory = d;
    return memory;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(memory)); return true; }
    catch (e) { return false; }
  }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function upsert(listName, obj) {
    var db = load();
    var list = db[listName];
    if (!obj.id) { obj.id = uid(); list.unshift(obj); }
    else {
      var i = list.findIndex(function (x) { return x.id === obj.id; });
      if (i >= 0) list[i] = obj; else list.unshift(obj);
    }
    return save() ? obj : null;
  }

  function remove(listName, id) {
    var db = load();
    db[listName] = db[listName].filter(function (x) { return x.id !== id; });
    save();
  }

  function get(listName, id) {
    return load()[listName].find(function (x) { return x.id === id; }) || null;
  }

  function exportJSON() {
    var copy = JSON.parse(JSON.stringify(load()));
    delete copy.premium; delete copy.promo; delete copy.offer;
    return JSON.stringify(copy, null, 2);
  }

  function importJSON(text) {
    var data = JSON.parse(text);
    if (!data || !Array.isArray(data.docs)) throw new Error('Not a backup file');
    var keep = { premium: load().premium, promo: load().promo }; // premium comes from Google Play, never from a backup file
    data.premium = keep.premium; data.promo = keep.promo;
    localStorage.setItem(KEY, JSON.stringify(data));
    memory = null;
    load();
  }

  window.Store = { load: load, save: save, upsert: upsert, remove: remove, get: get, uid: uid,
                   exportJSON: exportJSON, importJSON: importJSON, defaults: defaults };
})();
