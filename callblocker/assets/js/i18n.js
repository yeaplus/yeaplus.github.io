/* ==========================================================================
   YEA+ Call Blocker — i18n engine
   Edit SITE below to set the contact email and repository links.
   ========================================================================== */

(function () {
  "use strict";

  const SITE = {
    email: "yeapictures@gmail.com",
    playStore: "https://play.google.com/store/apps/details?id=com.yeaplus.callblocker"
  };

  const SUPPORTED = ["en", "es", "pt"];
  const HTML_LANG = { en: "en", es: "es", pt: "pt-BR" };
  const SHORT_CODE = { en: "EN", es: "ES", pt: "PT" };
  const STORAGE_KEY = "yea-callblocker-lang";
  const DATA = window.YEA_TRANSLATIONS || {};

  function detectLang() {
    try {
      const param = new URLSearchParams(location.search).get("lang");
      if (param) {
        const code = param.toLowerCase().slice(0, 2);
        if (code === "pt" || code === "es" || code === "en") return code;
      }
    } catch (e) { /* ignore */ }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) { /* storage unavailable */ }
    const list = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en"];
    for (let i = 0; i < list.length; i++) {
      const code = String(list[i]).toLowerCase();
      if (code.indexOf("pt") === 0) return "pt";
      if (code.indexOf("es") === 0) return "es";
      if (code.indexOf("en") === 0) return "en";
    }
    return "en";
  }

  let lang = detectLang();

  function t(key, vars) {
    const table = DATA[lang] || {};
    const fallback = DATA.en || {};
    let value = table[key];
    if (value == null) value = fallback[key];
    if (value == null) return key;
    if (vars) {
      value = value.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] != null ? String(vars[name]) : match;
      });
    }
    return value;
  }

  function siteHref(key) {
    if (key === "email") return "mailto:" + SITE.email;
    if (key === "play-store") return SITE.playStore;
    return null;
  }

  function applySiteLinks() {
    document.querySelectorAll("[data-site]").forEach(function (el) {
      const key = el.getAttribute("data-site");
      if (key === "email-text") {
        el.textContent = SITE.email;
        return;
      }
      const href = siteHref(key);
      if (href) el.setAttribute("href", href);
    });
  }

  function updateMeta() {
    const isPolicy = document.body.classList.contains("page-policy") ||
      /privacy\.html$/.test(location.pathname);
    const title = t(isPolicy ? "meta.title.policy" : "meta.title.home");
    const desc = t(isPolicy ? "meta.desc.policy" : "meta.desc.home");
    document.title = title;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", desc);
  }

  function apply(langCode) {
    if (SUPPORTED.indexOf(langCode) === -1) langCode = "en";
    lang = langCode;

    document.documentElement.lang = HTML_LANG[lang];

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        const idx = pair.indexOf(":");
        if (idx === -1) return;
        const attr = pair.slice(0, idx).trim();
        const key = pair.slice(idx + 1).trim();
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });

    document.querySelectorAll(".lang-code").forEach(function (el) {
      el.textContent = SHORT_CODE[lang];
    });

    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });

    applySiteLinks();
    updateMeta();

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }

    window.dispatchEvent(new CustomEvent("yea:lang", { detail: { lang: lang } }));
  }

  function setLang(langCode) {
    apply(langCode);
  }

  window.YEA = {
    SITE: SITE,
    t: t,
    getLang: function () { return lang; },
    setLang: setLang,
    supported: SUPPORTED
  };

  apply(lang);
})();
