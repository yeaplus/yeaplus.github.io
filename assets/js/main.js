/* ==========================================================================
   YEA Plus — site behaviour
   --------------------------------------------------------------------------
   Small, dependency-free modules:
   1. language picker (header dropdown + mobile menu)
   2. mobile navigation dialog
   3. app carousel rendered from /data/apps.js
   4. scroll progress, reveal-on-scroll, header state
   ========================================================================== */

(function () {
  "use strict";

  var EMAIL = "yeapictures@gmail.com"; // Edit here and in index.html.
  var i18n = window.YEA_I18N;
  var APPS = Array.isArray(window.YEA_APPS) ? window.YEA_APPS : [];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function t(key, vars) {
    return i18n ? i18n.t(key, vars) : key;
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function localized(value, locale) {
    if (value && typeof value === "object") {
      return value[locale] || value.en || "";
    }
    return value || "";
  }

  function pad(number) {
    return String(number).padStart(2, "0");
  }

  /* ------------------------------------------------------------------------
     Language picker
     ---------------------------------------------------------------------- */
  var langRoot = document.querySelector("[data-lang-menu]");
  var langButton = langRoot ? langRoot.querySelector("[data-lang-button]") : null;
  var langList = langRoot ? langRoot.querySelector("[data-lang-list]") : null;
  var langOptions = langList ? Array.prototype.slice.call(langList.querySelectorAll("[data-lang]")) : [];

  function openLangMenu(focusIndex) {
    if (!langRoot || !langButton) return;
    langRoot.classList.add("is-open");
    langButton.setAttribute("aria-expanded", "true");
    var selected = langOptions.findIndex(function (option) {
      return option.getAttribute("data-lang") === (i18n ? i18n.locale : "en");
    });
    var index = typeof focusIndex === "number" ? focusIndex : Math.max(0, selected);
    var target = langOptions[index];
    if (target) window.setTimeout(function () { target.focus(); }, 0);
  }

  function closeLangMenu(returnFocus) {
    if (!langRoot || !langButton) return;
    langRoot.classList.remove("is-open");
    langButton.setAttribute("aria-expanded", "false");
    if (returnFocus) langButton.focus();
  }

  if (langButton && langList) {
    langButton.addEventListener("click", function () {
      if (langRoot.classList.contains("is-open")) closeLangMenu(false);
      else openLangMenu();
    });

    langButton.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openLangMenu(0);
      }
      if (event.key === "Escape") closeLangMenu(false);
    });

    langList.addEventListener("keydown", function (event) {
      var currentIndex = langOptions.indexOf(document.activeElement);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        var direction = event.key === "ArrowDown" ? 1 : -1;
        var next = (currentIndex + direction + langOptions.length) % langOptions.length;
        langOptions[next].focus();
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        langOptions[event.key === "Home" ? 0 : langOptions.length - 1].focus();
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (currentIndex !== -1) langOptions[currentIndex].click();
      } else if (event.key === "Escape") {
        event.preventDefault();
        closeLangMenu(true);
      } else if (event.key === "Tab") {
        closeLangMenu(false);
      }
    });

    document.addEventListener("click", function (event) {
      if (!langRoot.contains(event.target)) closeLangMenu(false);
    });
  }

  // Any element with data-lang (header options and mobile buttons) can switch.
  document.addEventListener("click", function (event) {
    var option = event.target.closest("[data-lang]");
    if (!option || !i18n) return;
    var code = option.getAttribute("data-lang");
    if (!code) return;
    i18n.setLocale(code);
    var inHeaderList = langList && langList.contains(option);
    closeLangMenu(inHeaderList);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && langRoot && langRoot.classList.contains("is-open")) {
      closeLangMenu(true);
    }
  });

  /* ------------------------------------------------------------------------
     Mobile navigation
     ---------------------------------------------------------------------- */
  var mobileMenu = document.getElementById("mobileMenu");
  var menuButton = document.getElementById("menuBtn");

  function openMobileMenu() {
    if (!mobileMenu) return;
    if (typeof mobileMenu.showModal === "function") {
      if (!mobileMenu.open) mobileMenu.showModal();
    } else {
      mobileMenu.setAttribute("open", "");
    }
    document.body.classList.add("menu-open");
    if (menuButton) menuButton.setAttribute("aria-expanded", "true");
  }

  function closeMobileMenu() {
    if (!mobileMenu) return;
    if (typeof mobileMenu.close === "function" && mobileMenu.open) mobileMenu.close();
    else mobileMenu.removeAttribute("open");
    document.body.classList.remove("menu-open");
    if (menuButton) {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.focus();
    }
  }

  if (menuButton) {
    menuButton.addEventListener("click", function () {
      if (mobileMenu && (mobileMenu.open || mobileMenu.hasAttribute("open"))) closeMobileMenu();
      else openMobileMenu();
    });
  }

  if (mobileMenu) {
    mobileMenu.addEventListener("close", function () {
      document.body.classList.remove("menu-open");
      if (menuButton) menuButton.setAttribute("aria-expanded", "false");
    });
    mobileMenu.addEventListener("click", function (event) {
      if (event.target === mobileMenu) closeMobileMenu();
    });
    mobileMenu.querySelectorAll("[data-close-dialog], .mobile-nav a").forEach(function (link) {
      link.addEventListener("click", function () { closeMobileMenu(); });
    });
    mobileMenu.querySelectorAll("[data-close-button]").forEach(function (button) {
      button.addEventListener("click", closeMobileMenu);
    });
  }

  /* ------------------------------------------------------------------------
     App carousel
     ---------------------------------------------------------------------- */
  var carousel = document.querySelector("[data-carousel]");
  var viewport = document.getElementById("appsViewport");
  var track = document.getElementById("appsTrack");
  var dotsBox = document.getElementById("appsDots");
  var progressBar = document.getElementById("appsProgress");
  var currentLabel = document.getElementById("appsCurrent");
  var totalLabel = document.getElementById("appsTotal");
  var prevButton = document.getElementById("appsPrev");
  var nextButton = document.getElementById("appsNext");
  var status = document.getElementById("appsStatus");
  var hud = carousel ? carousel.querySelector(".apps-hud") : null;
  var hint = carousel ? carousel.querySelector(".apps-hint") : null;
  var activeIndex = 0;
  var slideCount = 0;

  function appCardHTML(app, index, total) {
    var locale = i18n ? i18n.locale : "en";
    var name = escapeHTML(app.name || app.slug);
    var tagline = escapeHTML(localized(app.tagline, locale));
    var description = escapeHTML(localized(app.description, locale));
    var platforms = Array.isArray(app.platforms) ? app.platforms : [];
    var tags = Array.isArray(app.tags) ? app.tags : [];
    var chips = platforms.concat(tags.map(function (key) { return t(key); }));
    var statusKey = "apps.status." + (app.status || "available");
    var statusLabel = t(statusKey);
    var isExternal = /^https?:\/\//i.test(app.link || "");
    var linkAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
    var icon = app.icon
      ? '<img src="' + escapeHTML(app.icon) + '" alt="" width="96" height="96" loading="lazy" decoding="async">'
      : '<span class="app-icon-fallback" aria-hidden="true">+</span>';
    var chipHTML = chips.map(function (chip) {
      return '<li>' + escapeHTML(chip) + '</li>';
    }).join("");

    return '' +
      '<div class="app-card" role="group" aria-roledescription="slide" aria-label="' +
        escapeHTML(name + " — " + t("apps.slide", { current: index + 1, total: total })) + '"' +
        ' style="--app-accent:' + escapeHTML(app.accent || "#c8f55b") + '">' +
        '<div class="app-card-main">' +
          '<div class="app-card-top">' +
            '<span class="app-status"><i aria-hidden="true"></i>' + escapeHTML(statusLabel) + '</span>' +
            '<span class="app-index" aria-hidden="true">' + pad(index + 1) + '</span>' +
          '</div>' +
          '<div class="app-identity">' +
            '<span class="app-icon">' + icon + '</span>' +
            '<div class="app-name-wrap">' +
              '<h3 class="app-name">' + name + '</h3>' +
              '<p class="app-tagline">' + tagline + '</p>' +
            '</div>' +
          '</div>' +
          '<p class="app-desc">' + description + '</p>' +
          '<ul class="app-chips" aria-label="' + escapeHTML(t("apps.tags")) + '">' + chipHTML + '</ul>' +
          '<div class="app-card-foot">' +
            '<a class="btn btn-ink" href="' + escapeHTML(app.link || "#") + '"' + linkAttrs + '>' +
              '<span>' + escapeHTML(t("apps.visit")) + '</span>' +
              '<span class="sr-only"> — ' + name + '</span>' +
              '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>' +
            '</a>' +
          '</div>' +
        '</div>' +
        '<div class="app-card-art" aria-hidden="true">' +
          '<span class="app-art-label">YEA+ / APP ' + pad(index + 1) + '</span>' +
          '<span class="app-art-plus">+</span>' +
          '<span class="app-art-disc"><span class="app-art-ring"></span><span class="app-art-ring app-art-ring-2"></span>' +
            (app.icon ? '<img src="' + escapeHTML(app.icon) + '" alt="" width="120" height="120" loading="lazy" decoding="async">' : '<span>+</span>') +
          '</span>' +
          '<span class="app-art-word">' + escapeHTML((app.name || "").replace("YEA+ ", "")) + '</span>' +
        '</div>' +
      '</div>';
  }

  function noteCardHTML(index, total) {
    var hasApps = APPS.length > 0;
    var title = hasApps ? t("apps.noteTitle") : t("apps.empty");
    var kicker = hasApps ? t("apps.noteKicker", { index: pad(index + 1) }) : "YEA+";
    return '' +
      '<div class="app-card app-card--note" role="group" aria-roledescription="slide" aria-label="' +
        escapeHTML(hasApps ? t("apps.noteLabel") : t("apps.empty")) + '">' +
        '<div class="note-main">' +
          '<div class="note-top"><span class="note-kicker">' + escapeHTML(kicker) + '</span>' +
            '<span class="note-index" aria-hidden="true">' + pad(index + 1) + '</span></div>' +
          '<span class="note-plus" aria-hidden="true">+</span>' +
          '<h3>' + escapeHTML(title) + '</h3>' +
          '<p>' + escapeHTML(hasApps ? t("apps.noteBody") : t("apps.noteBody")) + '</p>' +
          (hasApps
            ? '<a class="link-arrow" href="mailto:' + EMAIL + '?subject=YEA%20Plus%20%E2%80%94%20an%20idea">' +
                '<span>' + escapeHTML(t("apps.noteCta")) + '</span>' +
                '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>'
            : '') +
        '</div>' +
        '<div class="note-art" aria-hidden="true">' +
          '<span class="note-art-label">' + escapeHTML(t("apps.noteArtLabel")) + '</span>' +
          '<span class="note-art-plus">+</span>' +
          '<span class="note-art-ring"></span>' +
          '<span class="note-art-word">' + escapeHTML(t("apps.noteArtWord")) + '</span>' +
        '</div>' +
      '</div>';
  }

  function buildDots() {
    if (!dotsBox) return;
    dotsBox.innerHTML = "";
    for (var i = 0; i < slideCount; i++) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "apps-dot";
      button.setAttribute("aria-label", t("apps.dot", { current: i + 1, total: slideCount }));
      button.setAttribute("aria-current", i === activeIndex ? "true" : "false");
      button.setAttribute("data-index", String(i));
      button.addEventListener("click", function () {
        var target = Number(this.getAttribute("data-index"));
        goTo(target);
        announce(target);
      });
      dotsBox.appendChild(button);
    }
  }

  function updateHud() {
    if (currentLabel) currentLabel.textContent = pad(activeIndex + 1);
    if (totalLabel) totalLabel.textContent = pad(slideCount);
    if (dotsBox) {
      Array.prototype.forEach.call(dotsBox.children, function (dot, index) {
        dot.setAttribute("aria-current", index === activeIndex ? "true" : "false");
      });
    }
    if (progressBar && viewport) {
      var max = viewport.scrollWidth - viewport.clientWidth;
      var ratio = max > 0 ? viewport.scrollLeft / max : 1;
      progressBar.style.transform = "scaleX(" + Math.max(0, Math.min(1, ratio)) + ")";
    }
    if (prevButton) prevButton.disabled = viewport ? viewport.scrollLeft <= 2 : true;
    if (nextButton) {
      var maxScroll = viewport ? viewport.scrollWidth - viewport.clientWidth : 0;
      nextButton.disabled = viewport ? viewport.scrollLeft >= maxScroll - 2 : true;
    }
    if (hud) hud.hidden = slideCount <= 1;
    if (hint) hint.hidden = slideCount <= 1;
  }

  function nearestIndex() {
    if (!viewport || !track) return 0;
    var cards = Array.prototype.slice.call(track.children);
    var x = viewport.scrollLeft;
    var best = 0;
    var bestDistance = Infinity;
    cards.forEach(function (card, index) {
      var distance = Math.abs(card.offsetLeft - x);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return best;
  }

  function goTo(index, smooth) {
    if (!viewport || !track) return;
    var cards = Array.prototype.slice.call(track.children);
    if (!cards.length) return;
    var next = Math.max(0, Math.min(cards.length - 1, index));
    activeIndex = next;
    viewport.scrollTo({
      left: cards[next].offsetLeft,
      behavior: smooth === false || reduceMotion ? "auto" : "smooth"
    });
    updateHud();
  }

  function announce(index) {
    if (!status) return;
    status.textContent = t("apps.slide", { current: index + 1, total: slideCount });
  }

  function renderApps(preserve) {
    if (!track) return;
    var previous = preserve ? activeIndex : 0;
    var total = APPS.length + 1;
    slideCount = total;
    var html = APPS.map(function (app, index) {
      return appCardHTML(app, index, total);
    }).join("");
    html += noteCardHTML(APPS.length, total);
    track.innerHTML = html;
    activeIndex = Math.min(previous, total - 1);
    buildDots();
    if (viewport) viewport.setAttribute("aria-label", t("apps.carousel"));
    if (status) status.textContent = "";
    requestAnimationFrame(function () {
      goTo(activeIndex, false);
      updateHud();
    });
  }

  if (viewport && track) {
    viewport.addEventListener("scroll", function () {
      if (viewport.__raf) return;
      viewport.__raf = requestAnimationFrame(function () {
        viewport.__raf = null;
        activeIndex = nearestIndex();
        updateHud();
      });
    }, { passive: true });

    viewport.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        var direction = event.key === "ArrowRight" ? 1 : -1;
        var target = Math.max(0, Math.min(slideCount - 1, activeIndex + direction));
        goTo(target);
        announce(target);
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        var edge = event.key === "Home" ? 0 : slideCount - 1;
        goTo(edge);
        announce(edge);
      }
    });

    if (prevButton) {
      prevButton.addEventListener("click", function () {
        var target = Math.max(0, activeIndex - 1);
        goTo(target);
        announce(target);
      });
    }
    if (nextButton) {
      nextButton.addEventListener("click", function () {
        var target = Math.min(slideCount - 1, activeIndex + 1);
        goTo(target);
        announce(target);
      });
    }

    // Mouse drag. Touch keeps the browser's native momentum scrolling.
    var drag = null;
    viewport.addEventListener("pointerdown", function (event) {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      if (event.target.closest("a, button")) return;
      drag = {
        id: event.pointerId,
        startX: event.clientX,
        startScroll: viewport.scrollLeft,
        moved: false
      };
      viewport.classList.add("is-dragging");
      try { viewport.setPointerCapture(event.pointerId); } catch (e) { /* ignore */ }
    });

    viewport.addEventListener("pointermove", function (event) {
      if (!drag || event.pointerId !== drag.id) return;
      var dx = event.clientX - drag.startX;
      if (Math.abs(dx) > 4) drag.moved = true;
      if (drag.moved) {
        event.preventDefault();
        viewport.scrollLeft = drag.startScroll - dx;
      }
    });

    function endDrag() {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      viewport.classList.remove("is-dragging");
      if (moved) {
        var target = nearestIndex();
        goTo(target);
        announce(target);
      }
    }

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    window.addEventListener("resize", function () {
      requestAnimationFrame(function () { goTo(activeIndex, false); });
    });
  }

  window.addEventListener("yeaplus:locale", function () {
    renderApps(true);
  });

  renderApps(false);

  /* ------------------------------------------------------------------------
     Header state + scroll progress
     ---------------------------------------------------------------------- */
  var header = document.getElementById("header");
  var scrollProgress = document.getElementById("scrollProgress");
  var scrollTicking = false;

  function updateScrollUI() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (scrollProgress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      scrollProgress.style.transform = "scaleX(" + ratio + ")";
    }
    scrollTicking = false;
  }

  window.addEventListener("scroll", function () {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(updateScrollUI);
  }, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------------------- */
  var revealItems = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach(function (el) { observer.observe(el); });
  }
})();
