/* Premium subscription through Google Play Billing (cordova-plugin-purchase, free & open source).
   Product IDs to create in Play Console > Monetize > Subscriptions:
     premium_monthly  and  premium_yearly
   In a normal web browser there is no Play Store, so the buttons explain that. */
(function () {
  'use strict';
  var PRODUCTS = ['premium_monthly', 'premium_yearly'];
  var listeners = [];
  var ready = false;
  var store = null;

  function setPremium(on) {
    var db = window.Store.load();
    if (db.premium !== !!on) { db.premium = !!on; window.Store.save(); listeners.forEach(function (f) { f(!!on); }); }
  }

  function init() {
    if (!window.CdvPurchase || !window.CdvPurchase.store) return;
    var CP = window.CdvPurchase;
    store = CP.store;
    store.register(PRODUCTS.map(function (id) {
      return { id: id, type: CP.ProductType.PAID_SUBSCRIPTION, platform: CP.Platform.GOOGLE_PLAY };
    }));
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
    var owned = PRODUCTS.some(function (id) { return store.owned(id); });
    setPremium(owned || !!window.Store.load().promo);
  }

  function price(id) {
    if (!store) return null;
    var p = store.get(id);
    var offer = p && p.getOffer && p.getOffer();
    var phase = offer && offer.pricingPhases && offer.pricingPhases[0];
    return phase ? phase.price : null;
  }

  function buy(id) {
    return new Promise(function (resolve, reject) {
      if (!store || !ready) { reject(new Error('Purchases work in the Android app installed from Google Play.')); return; }
      var p = store.get(id);
      var offer = p && p.getOffer && p.getOffer();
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
    PRODUCTS: PRODUCTS, buy: buy, restore: restore, manage: manage, price: price,
    available: function () { return !!store && ready; },
    onChange: function (f) { listeners.push(f); }
  };
})();
