/* ==========================================================================
   YEA Plus — app catalogue
   --------------------------------------------------------------------------
   This is the single source of truth for the app shelf. The carousel in
   assets/js/main.js reads this array and renders one card per entry, in order.
   No other file needs to change when a new app is published.

   HOW TO ADD A NEW APP
   1. Copy the object below and paste it at the end of the array.
   2. Fill in every field. Keep `slug` unique and URL-safe.
   3. `link` is relative to the site root (for example "newapp/"). The folder
      or page can live anywhere; the existing CallBlocker page stays untouched.
   4. `icon` is any square image path. `tagline` and `description` are objects
      keyed by locale: { en: "...", pt: "...", es: "..." }. English is the
      fallback when a locale is missing.
   5. `tags` contains translation keys from /locales/*.js (see the examples).
   6. `status` must be one of: "available", "beta", "soon". The label comes
      from the locale files (`apps.status.*`).
   7. Save, reload, done. The carousel, dots and counter scale automatically.

   Field reference
   ---------------
   slug        unique id, used for data attributes and future deep links
   name        product name (brand names normally stay the same in every locale)
   icon        square icon path, relative to the site root
   link        relative app page URL; absolute http(s) URLs open in a new tab
   platforms   array of short platform labels shown on the card
   status      "available" | "beta" | "soon"
   tags        array of i18n keys (optional; rendered after platforms)
   accent      optional app accent colour, used for the icon frame
   tagline     { en, pt, es } short line under the app name
   description { en, pt, es } one-paragraph pitch
   ========================================================================== */

window.YEA_APPS = [
  {
    slug: "callblocker",
    name: "YEA+ Call Blocker",
    icon: "callblocker/assets/img/favicon.svg",
    link: "callblocker/",
    platforms: ["Android 10+"],
    status: "available",
    tags: ["apps.tag.free", "apps.tag.onDevice", "apps.tag.noAccount"],
    accent: "#c8f55b",
    tagline: {
      en: "Quiet calls. Clear mind.",
      pt: "Chamadas silenciosas. Mente tranquila.",
      es: "Llamadas tranquilas. Mente clara."
    },
    description: {
      en: "On-device call screening for Android. Block numbers, prefixes, custom lists, unknown and private callers — while an allowlist keeps the people who matter one step ahead.",
      pt: "Filtragem de chamadas no próprio Android. Bloqueie números, prefixos, listas personalizadas, chamadas desconhecidas e privadas — enquanto uma lista de permissões mantém quem importa sempre à frente.",
      es: "Filtrado de llamadas en el propio Android. Bloquea números, prefijos, listas personalizadas, llamantes desconocidos y privados — mientras una lista de permitidos mantiene siempre por delante a quienes importan."
    }
  }

  /* Add the next app here. */
];
