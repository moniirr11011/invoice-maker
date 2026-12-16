/* PRO through Google Play Billing (cordova-plugin-purchase, free & open source).
   Create these in Play Console > Monetize with Play:
     Subscriptions:  premium_monthly, premium_yearly (add a 7-day free trial offer to yearly,
                     plus discount offers with offer IDs promo30 and promo50 for the in-app promotions)
     One-time product: premium_lifetime
   In a normal web browser there is no Play Store, so the buttons explain that. */
(function () {
  'use strict';
  var SUBS = ['premium_monthly', 'premium_yearly'];
  var LIFETIME = 'premium_lifetime';
  var PRODUCTS = SUBS.concat([LIFETIME]);
  var listeners = [];
  var ready = false;
  var store = null;

  function setPremium(on) {
    var db = window.Store.load();
    var val = !!on || !!db.promo;
    if (db.premium !== val) { db.premium = val; window.Store.save(); listeners.forEach(function (f) { f(val); }); }
  }

  function init() {
    if (!window.CdvPurchase || !window.CdvPurchase.store) return;
    var CP = window.CdvPurchase;
    store = CP.store;
    var regs = SUBS.map(function (id) { return { id: id, type: CP.ProductType.PAID_SUBSCRIPTION, platform: CP.Platform.GOOGLE_PLAY }; });
    regs.push({ id: LIFETIME, type: CP.ProductType.NON_CONSUMABLE, platform: CP.Platform.GOOGLE_PLAY });
    store.register(regs);
    store.when()
      .approved(function (tx) { tx.verify(); })
      .verified(function (receipt) { receipt.finish(); })
      .finished(function () { refreshOwned(); })
      .receiptUpdated(function () { refreshOwned(); })
      .productUpdated(function () { listeners.forEach(function (f) { f(window.Store.load().premium); }); });
    store.initialize([CP.Platform.GOOGLE_PLAY]).then(function () { ready = true; refreshOwned(); });
  }

  function refreshOwned() {
    if (!store) return;
    setPremium(PRODUCTS.some(function (id) { return store.owned(id); }));
  }

  function isPromo(o) { return /promo\d+/.test(String(o && o.id || '')) || ((o && o.tags) || []).some(function (t) { return /^promo\d+$/.test(t); }); }
  function hasTag(o, tag) { return String(o && o.id || '').indexOf(tag) >= 0 || ((o && o.tags) || []).indexOf(tag) >= 0; }
  function offers(id) { var p = store && store.get(id); return (p && p.offers) || []; }
  function freePhase(o) { return (o.pricingPhases || []).some(function (ph) { return ph.priceMicros === 0; }); }
  function paidPrice(o, first) {
    var phases = (o.pricingPhases || []).filter(function (ph) { return ph.priceMicros > 0; });
    var ph = first ? phases[0] : phases[phases.length - 1];
    return ph ? ph.price : null;
  }
  // Regular price text, e.g. "$19.99" (ignores promo offers)
  function price(id) {
    var list = offers(id).filter(function (o) { return !isPromo(o); });
    if (!list.length) return null;
    return paidPrice(list[list.length - 1]) || paidPrice(list[0]);
  }
  function hasTrial(id) { return offers(id).some(function (o) { return !isPromo(o) && freePhase(o); }); }
  // A real discounted offer set up in Play Console with offer ID or tag like "promo30"
  function promoOffer(id, tag) { return offers(id).find(function (o) { return hasTag(o, tag); }) || null; }
  function promoPrice(id, tag) { var o = promoOffer(id, tag); return o ? paidPrice(o, true) : null; }

  function buy(id, tag) {
    return new Promise(function (resolve, reject) {
      if (!store || !ready) { reject(new Error('Purchases work in the Android app installed from Google Play.')); return; }
      var list = offers(id), offer = null;
      if (tag) offer = promoOffer(id, tag);
      if (!offer) offer = list.find(function (o) { return !isPromo(o) && freePhase(o); }) || list.find(function (o) { return !isPromo(o); }) || list[0];
      if (!offer) { reject(new Error('This plan is not available right now. Please try again later.')); return; }
      offer.order().then(function (err) { if (err) reject(new Error(err.message || 'Purchase cancelled')); else resolve(); });
    });
  }

  function restore() {
    if (!store) return Promise.reject(new Error('Restore works in the Android app installed from Google Play.'));
    return store.restorePurchases().then(refreshOwned);
  }

  function manage() {
    if (store && store.manageSubscriptions) store.manageSubscriptions();
    else window.open('https://play.google.com/store/account/subscriptions', '_blank');
  }

  document.addEventListener('deviceready', init, false);

  window.Billing = {
    PRODUCTS: PRODUCTS, buy: buy, restore: restore, manage: manage, price: price, hasTrial: hasTrial,
    hasPromo: function (id, tag) { return !!promoOffer(id, tag); }, productLoaded: function (id) { return offers(id).length > 0; }, promoPrice: promoPrice,
    available: function () { return !!store && ready; },
    onChange: function (f) { listeners.push(f); }
  };
})();
