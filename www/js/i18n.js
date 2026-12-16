/* Bangla interface. Text on screen is swapped using the dictionary in i18n-bn.js; the invoice page itself stays in English. */
(function () {
  'use strict';
  var lang = (window.Store.load().settings.lang) || 'en';
  document.documentElement.lang = lang;
  if (lang !== 'bn' || !window.I18N_BN) return;
  var D = window.I18N_BN.words, R = window.I18N_BN.patterns || [];
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|SVG|svg)$/;
  function inSkip(node) {
    for (var el = node.nodeType === 1 ? node : node.parentElement; el && el !== document.body; el = el.parentElement) {
      if (el.classList && (el.classList.contains('inv') || el.classList.contains('t1') || el.classList.contains('notr'))) return true;
      if (el.tagName === 'svg' || el.tagName === 'TEXTAREA') return true;
    }
    return false;
  }
  function tr(text) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text), core = m[2];
    if (!core) return null;
    if (D[core]) return m[1] + D[core] + m[3];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(core)) return m[1] + core.replace(R[i][0], R[i][1]) + m[3];
    return null;
  }
  function walk(node) {
    if (node.nodeType === 3) { if (!inSkip(node)) { var t = tr(node.nodeValue); if (t != null && t !== node.nodeValue) node.nodeValue = t; } return; }
    if (node.nodeType !== 1) return;
    if (node.placeholder && !(node.closest && node.closest('.inv'))) { var p0 = tr(node.placeholder); if (p0 != null) node.placeholder = p0; }
    if (inSkip(node)) return;
    if (node.tagName === 'OPTION') { var o = tr(node.textContent); if (o != null) node.textContent = o; return; }
    if (node.placeholder) { var p = tr(node.placeholder); if (p != null) node.placeholder = p; }
    if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE' || node.tagName === 'TEXTAREA') return;
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  new MutationObserver(function (muts) {
    muts.forEach(function (mu) {
      if (mu.type === 'characterData') walk(mu.target);
      else mu.addedNodes.forEach(walk);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  walk(document.body);
})();
