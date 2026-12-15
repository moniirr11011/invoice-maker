/* Local storage on the phone. Nothing leaves the device. */
(function () {
  'use strict';
  var KEY = 'invoiceMaker.v1';
  var C = window.InvoiceCore;

  function defaults() {
    return {
      docs: [], clients: [], products: [],
      settings: {
        business: { name: '', email: '', phone: '', address: '', taxId: '', website: '', paymentInfo: '', logo: '' },
        currency: 'USD',
        taxes: [],
        dueDays: 14,
        prefixes: { invoice: 'INV-', estimate: 'EST-', receipt: 'RCT-' },
        notes: 'Thank you for your business.',
        terms: '',
        color: '#3730A3',
        onboarded: false
      },
      premium: false
    };
  }

  var memory = null;

  function load() {
    if (memory) return memory;
    var data = null;
    try { data = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { data = null; }
    var d = defaults();
    if (data && typeof data === 'object') {
      d.docs = Array.isArray(data.docs) ? data.docs : [];
      d.clients = Array.isArray(data.clients) ? data.clients : [];
      d.products = Array.isArray(data.products) ? data.products : [];
      d.premium = !!data.premium;
      d.promo = data.promo || '';
      var s = data.settings || {};
      Object.keys(d.settings).forEach(function (k) {
        if (s[k] === undefined) return;
        if (k === 'business' || k === 'prefixes') d.settings[k] = Object.assign(d.settings[k], s[k]);
        else d.settings[k] = s[k];
      });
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

  function exportJSON() { return JSON.stringify(load(), null, 2); }

  function importJSON(text) {
    var data = JSON.parse(text);
    if (!data || !Array.isArray(data.docs)) throw new Error('Not a backup file');
    var keepPremium = load().premium;
    localStorage.setItem(KEY, JSON.stringify(data));
    memory = null;
    load().premium = keepPremium; // premium comes from the Play Store purchase, never from a backup file
    save();
  }

  window.Store = { load: load, save: save, upsert: upsert, remove: remove, get: get, uid: uid,
                   exportJSON: exportJSON, importJSON: importJSON, defaults: defaults };
})();
