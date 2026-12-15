/* PRO through Google Play Billing (cordova-plugin-purchase, free & open source).
   Create these in Play Console > Monetize with Play:
     Subscriptions:  premium_monthly, premium_yearly (add a 7-day free trial offer to yearly)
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

  function offerOf(id) {
    if (!store) return null;
    var p = store.get(id);
    return p && p.getOffer ? p.getOffer() : null;
  }

  // Price text of the main (paid) phase, e.g. "$19.99"
  function price(id) {
    var offer = offerOf(id);
    if (!offer || !offer.pricingPhases) return null;
    var phases = offer.pricingPhases.filter(function (ph) { return ph.priceMicros > 0; });
    return (phases[phases.length - 1] || offer.pricingPhases[0]).price;
  }
  function hasTrial(id) {
    var p = store && store.get(id);
    return !!(p && p.offers && p.offers.some(function (o) { return (o.pricingPhases || []).some(function (ph) { return ph.priceMicros === 0; }); }));
  }

  function buy(id) {
    return new Promise(function (resolve, reject) {
      if (!store || !ready) { reject(new Error('Purchases work in the Android app installed from Google Play.')); return; }
      var p = store.get(id);
      var offers = (p && p.offers) || [];
      var offer = offers.find(function (o) { return (o.pricingPhases || []).some(function (ph) { return ph.priceMicros === 0; }); }) || offerOf(id);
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
    available: function () { return !!store && ready; },
    onChange: function (f) { listeners.push(f); }
  };
})();
