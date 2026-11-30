/* ==========================================================================
   YEA Plus — i18n engine
   --------------------------------------------------------------------------
   - Locale dictionaries live in /locales/<code>.js (loaded before this file).
   - Detection order: ?lang= → localStorage → navigator.languages → English.
   - A manual choice is stored under "yeaplus-locale" and reflected in the URL.
   - Elements opt in with:
       data-i18n="key"              → textContent
       data-i18n-html="key"         → innerHTML (trusted locale strings only)
       data-i18n-attr="aria-label:key;title:key"
       data-i18n-placeholder="key"
   - Other modules can call window.YEA_I18N.t(key, vars) and listen for the
     "yeaplus:locale" event on window.
   ========================================================================== */

(function () {
  "use strict";

  var SUPPORTED = ["en", "pt", "es"];
  var HTML_LANG = { en: "en", pt: "pt-BR", es: "es" };
  var SHORT_CODE = { en: "EN", pt: "PT", es: "ES" };
  var STORAGE_KEY = "yeaplus-locale";
  var DATA = window.YEA_LOCALES || {};
  var current = detectLocale();

  function normalize(code) {
    var value = String(code || "").toLowerCase().slice(0, 2);
    return SUPPORTED.indexOf(value) !== -1 ? value : null;
  }

  function detectLocale() {
    var fromUrl = null;
    try {
      fromUrl = normalize(new URLSearchParams(location.search).get("lang"));
    } catch (e) { /* ignore */ }
    if (fromUrl) return fromUrl;

    try {
      var saved = normalize(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (e) { /* storage unavailable */ }

    var languages = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en"];

    for (var i = 0; i < languages.length; i++) {
      var code = String(languages[i]).toLowerCase();
      if (code.indexOf("pt") === 0) return "pt";
      if (code.indexOf("es") === 0) return "es";
      if (code.indexOf("en") === 0) return "en";
    }
    return "en";
  }

  function t(key, vars) {
    var table = DATA[current] || {};
    var value = table[key];
    if (value == null) value = (DATA.en || {})[key];
    if (value == null) return key;
    if (vars) {
      value = value.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] != null ? String(vars[name]) : match;
      });
    }
    return value;
  }

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute("content", value);
  }

  function updateMeta() {
    var title = t("meta.title");
    var description = t("meta.description");

    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta('meta[property="og:locale"]', t("meta.ogLocale"));

    var locale = current;
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      var base = canonical.getAttribute("href").split("?")[0];
      canonical.setAttribute("href", locale === "en" ? base : base + "?lang=" + locale);
    }
    setMeta('meta[property="og:url"]', locale === "en"
      ? "https://yeaplus.github.io/"
      : "https://yeaplus.github.io/?lang=" + locale);
  }

  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (key) el.innerHTML = t(key);
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var idx = pair.indexOf(":");
        if (idx === -1) return;
        var attr = pair.slice(0, idx).trim();
        var key = pair.slice(idx + 1).trim();
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
  }

  function updateLanguageControls() {
    document.querySelectorAll("[data-lang-code]").forEach(function (el) {
      el.textContent = SHORT_CODE[current];
    });

    document.querySelectorAll("[data-lang]").forEach(function (el) {
      var active = el.getAttribute("data-lang") === current;
      if (el.tagName === "BUTTON") {
        el.setAttribute("aria-pressed", active ? "true" : "false");
      } else {
        el.setAttribute("aria-selected", active ? "true" : "false");
      }
      el.classList.toggle("is-active", active);
    });

    document.querySelectorAll("[data-lang-name]").forEach(function (el) {
      el.textContent = el.getAttribute("data-lang-name-" + current) || el.getAttribute("data-lang-name-en") || "";
    });
  }

  function updateUrl() {
    try {
      var url = new URL(location.href);
      if (current === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", current);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) { /* ignore */ }
  }

  function apply() {
    document.documentElement.lang = HTML_LANG[current];
    document.documentElement.setAttribute("data-locale", current);

    applyTranslations();
    updateLanguageControls();
    updateMeta();

    document.documentElement.classList.remove("i18n-pending");

    window.dispatchEvent(new CustomEvent("yeaplus:locale", {
      detail: { locale: current, htmlLang: HTML_LANG[current] }
    }));
  }

  function setLocale(code, options) {
    var next = normalize(code);
    if (!next || next === current) {
      if (next) apply();
      return;
    }
    current = next;
    try { localStorage.setItem(STORAGE_KEY, current); } catch (e) { /* ignore */ }
    if (!options || options.updateUrl !== false) updateUrl();
    apply();
  }

  // Apply once the DOM is parsed. This file is loaded with `defer`, so the
  // document is already parsed here; the guard keeps it safe if that changes.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply, { once: true });
  } else {
    apply();
  }

  window.YEA_I18N = {
    t: t,
    get locale() { return current; },
    get htmlLang() { return HTML_LANG[current]; },
    setLocale: setLocale,
    supported: SUPPORTED,
    storageKey: STORAGE_KEY
  };
})();
