/*
 * Minimal bilingual (EN/RU) localisation helper shared by all pages.
 * Works from file:// (no modules, no fetch).
 *
 *   I18N.add({ en: {...}, ru: {...} })   register strings
 *   I18N.t(key, params)                   translate, "{name}" placeholders
 *   I18N.setLang('ru')                    switch language (saved for other pages)
 *   I18N.onChange(fn)                     called after every switch
 *
 * Markup: data-i18n="key" (text), data-i18n-html="key" (trusted HTML),
 *         data-i18n-title / data-i18n-aria / data-i18n-placeholder,
 *         data-lang-btn="en|ru" for switch buttons,
 *         data-keep-lang on links to other pages of the app.
 */
(function () {
  'use strict';
  var STORAGE_KEY = 'dtm-lang';
  var SUPPORTED = ['en', 'ru'];
  var DEFAULT = 'en';
  var dict = { en: {}, ru: {} };
  var listeners = [];

  function detect() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (SUPPORTED.indexOf(q) >= 0) return q;
    } catch (e) { /* ignore */ }
    try {
      var s = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.indexOf(s) >= 0) return s;
    } catch (e) { /* ignore */ }
    return DEFAULT;
  }

  var lang = detect();

  function add(strings) {
    SUPPORTED.forEach(function (l) {
      var src = strings[l] || {};
      Object.keys(src).forEach(function (k) { dict[l][k] = src[k]; });
    });
  }

  function t(key, params) {
    var s = dict[lang][key];
    if (s == null) s = dict[DEFAULT][key];
    if (s == null) return key;
    if (typeof s === 'function') return s(params || {});
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return params && params[k] != null ? params[k] : m;
    });
  }

  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    root.querySelectorAll('[data-i18n-title]').forEach(function (el) { el.title = t(el.getAttribute('data-i18n-title')); });
    root.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-i18n-placeholder')); });
    root.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      var on = b.getAttribute('data-lang-btn') === lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    root.querySelectorAll('a[data-keep-lang]').forEach(function (a) {
      if (!a.dataset.baseHref) a.dataset.baseHref = a.getAttribute('href');
      a.setAttribute('href', a.dataset.baseHref + '?lang=' + lang);
    });
    document.documentElement.lang = lang;
  }

  function setLang(l) {
    if (SUPPORTED.indexOf(l) < 0 || l === lang) return;
    lang = l;
    try { localStorage.setItem(STORAGE_KEY, l); } catch (e) { /* ignore */ }
    apply();
    listeners.forEach(function (f) { f(lang); });
  }

  function init() {
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang-btn')); });
    });
    apply();
  }

  window.I18N = {
    add: add,
    t: t,
    apply: apply,
    setLang: setLang,
    init: init,
    onChange: function (f) { listeners.push(f); },
    get lang() { return lang; }
  };
})();
