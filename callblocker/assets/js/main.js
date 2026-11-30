/* ==========================================================================
   YEA+ Call Blocker — interactions
   ========================================================================== */

(function () {
  "use strict";

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  const t = function (key, vars) { return window.YEA ? window.YEA.t(key, vars) : key; };
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const staticPreview = /(?:\?|&)static(?:=1)?(?:&|$)/.test(window.location.search);
  if (staticPreview) document.documentElement.classList.add("static-preview");

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 2600);
  }

  /* ---------------- header ---------------- */
  const header = $("#header");
  const progress = $("#scrollProgress");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- mobile menu ---------------- */
  const menuBtn = $("#menuBtn");
  const mobileNav = $("#mobileNav");
  function setMenu(open) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    mobileNav.classList.toggle("is-open", open);
  }
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileNav).forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
  }

  /* ---------------- language menus ---------------- */
  function closeLangMenus(except) {
    $$("[data-lang-menu]").forEach(function (wrap) {
      if (wrap === except) return;
      wrap.classList.remove("is-open");
      const btn = $("button[aria-haspopup]", wrap);
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }
  $$("[data-lang-menu]").forEach(function (wrap) {
    const btn = $("button[aria-haspopup]", wrap);
    if (!btn) return;
    btn.addEventListener("click", function (event) {
      event.stopPropagation();
      const open = !wrap.classList.contains("is-open");
      closeLangMenus(wrap);
      wrap.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("[data-lang]", wrap).forEach(function (option) {
      option.addEventListener("click", function () {
        if (window.YEA) window.YEA.setLang(option.getAttribute("data-lang"));
        closeLangMenus();
      });
    });
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest("[data-lang-menu]")) closeLangMenus();
    if (header && !header.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    closeLangMenus();
    setMenu(false);
  });

  /* ---------------- site theme ---------------- */
  const THEME_KEY = "yea-callblocker-theme";
  const themeToggle = $("#themeToggle");
  const themeMeta = $('meta[name="theme-color"]');
  function setTheme(mode, persist) {
    document.documentElement.setAttribute("data-theme", mode);
    if (themeMeta) themeMeta.setAttribute("content", mode === "light" ? "#f2f7f1" : "#070b09");
    if (persist) {
      try { localStorage.setItem(THEME_KEY, mode); } catch (e) { /* ignore */ }
    }
  }
  let savedTheme = "dark";
  try { savedTheme = localStorage.getItem(THEME_KEY) || "dark"; } catch (e) { /* ignore */ }
  try {
    const themeParam = new URLSearchParams(location.search).get("theme");
    if (themeParam === "light" || themeParam === "dark") savedTheme = themeParam;
  } catch (e) { /* ignore */ }
  setTheme(savedTheme === "light" ? "light" : "dark", false);
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      setTheme(next, true);
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  const revealEls = $$(".reveal");
  function inInitialView(el) {
    const rect = el.getBoundingClientRect();
    return rect.top < window.innerHeight * 1.08 && rect.bottom > -80;
  }
  revealEls.forEach(function (el) {
    if (inInitialView(el)) el.classList.add("is-visible");
  });
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------- phone palette preview ---------------- */
  const phone = $("#phone");
  const phoneScreen = phone ? $(".phone-screen", phone) : null;
  const themeCards = $$(".theme-card");
  const PALETTE_MAP = {
    "--p-bg": "--t-bg",
    "--p-surface": "--t-surface",
    "--p-text": "--t-text",
    "--p-muted": "--t-muted",
    "--p-primary": "--t-primary",
    "--p-on-primary": "--t-on-primary",
    "--p-accent": "--t-accent"
  };
  function applyPalette(card) {
    if (!phoneScreen || !card) return;
    const styles = getComputedStyle(card);
    Object.keys(PALETTE_MAP).forEach(function (phoneVar) {
      const value = styles.getPropertyValue(PALETTE_MAP[phoneVar]).trim();
      if (value) phoneScreen.style.setProperty(phoneVar, value);
    });
    const text = styles.getPropertyValue("--t-text").trim();
    const surface = styles.getPropertyValue("--t-surface").trim();
    if (text) {
      phoneScreen.style.setProperty("--p-border", "color-mix(in srgb, " + text + " 16%, transparent)");
      phoneScreen.style.setProperty("--p-surface-2", "color-mix(in srgb, " + text + " 8%, " + surface + ")");
    }
  }
  function activateThemeCard(card) {
    themeCards.forEach(function (c) {
      c.classList.toggle("is-active", c === card);
      c.setAttribute("aria-pressed", c === card ? "true" : "false");
    });
    applyPalette(card);
  }
  themeCards.forEach(function (card) {
    card.addEventListener("click", function () {
      activateThemeCard(card);
      const name = $(".tc-meta b", card);
      toast(t("themes.applied", { name: name ? name.textContent : "" }));
    });
  });
  const defaultCard = themeCards.filter(function (c) { return c.getAttribute("data-theme-name") === "midnight"; })[0];
  if (defaultCard) activateThemeCard(defaultCard);

  /* ---------------- simulator ---------------- */
  const simForm = $("#simForm");
  if (simForm) {
    const numberInput = $("#simNumber");
    const nameInput = $("#simName");
    const unknownInput = $("#simUnknown");
    const privateInput = $("#simPrivate");
    const protectionBtn = $("#simProtection");
    const protectionLabel = $("#simProtectionLabel");
    const resultBox = $("#simResult");
    const verdictEl = $("#simVerdict");
    const reasonEl = $("#simReason");
    const traceEl = $("#simTrace");
    const iconUse = $("#simIcon use");
    const runBtn = $("#simRun");
    const randomBtn = $("#simRandom");
    let protectionOn = true;
    let lastSim = null;

    const DEMO = {
      allow: [
        { kind: "number", value: "+1 415 555 0117" },
        { kind: "prefix", value: "+44 20 7946" }
      ],
      numbers: ["+1 800 555 0199"],
      prefixes: ["+234"],
      lists: [{ entries: ["+1 202*", "+44 20*"] }]
    };

    const SAMPLES = [
      { number: "+1 (415) 555-0117", name: "Mom", unknown: false, private: false },
      { number: "+1 (917) 555-0104", name: "", unknown: true, private: false },
      { number: "+1 (800) 555-0199", name: "Warranty", unknown: false, private: false },
      { number: "+234 802 555 0110", name: "", unknown: true, private: false },
      { number: "+44 20 7946 0018", name: "", unknown: true, private: false },
      { number: "", name: "Private caller", unknown: true, private: true }
    ];
    let sampleIndex = -1;

    function digits(value) { return String(value || "").replace(/\D/g, ""); }
    function isNumberMatch(input, rule) {
      const a = digits(input);
      const b = digits(rule);
      return !!b && a === b;
    }
    function isPrefixMatch(input, rule) {
      const a = digits(input);
      const b = digits(rule);
      return !!b && a.indexOf(b) === 0;
    }
    function listMatches(input, entry) {
      if (/\*$/.test(entry)) return isPrefixMatch(input, entry);
      return isNumberMatch(input, entry);
    }

    function decide(input) {
      const trace = [];
      const allowHit = DEMO.allow.filter(function (entry) {
        return entry.kind === "prefix" ? isPrefixMatch(input.number, entry.value) : isNumberMatch(input.number, entry.value);
      })[0];

      function push(key, state, valueKey) {
        trace.push({ key: key, state: state, val: valueKey || null });
      }
      function skipRest(keys) {
        keys.forEach(function (key) { push(key, "skip"); });
      }
      function finish(verdict, reasonKey) {
        push("trace.result", verdict === "blocked" ? "block" : "match", verdict === "blocked" ? "trace.tv.block" : "trace.tv.allow");
        return { verdict: verdict, reasonKey: reasonKey, trace: trace, input: input };
      }
      const restKeys = ["trace.paused", "trace.private", "trace.unknown", "trace.rules", "trace.lists"];

      if (allowHit) {
        push("trace.allowlist", "match", "trace.tv.allow");
        skipRest(restKeys);
        return finish("allowed", "reason.allowlist");
      }
      push("trace.allowlist", "pass", "trace.tv.pass");

      if (!protectionOn) {
        push("trace.paused", "match", "trace.tv.allow");
        skipRest(["trace.private", "trace.unknown", "trace.rules", "trace.lists"]);
        return finish("allowed", "reason.paused");
      }
      push("trace.paused", "pass", "trace.tv.pass");

      if (input.private) {
        push("trace.private", "block", "trace.tv.block");
        skipRest(["trace.unknown", "trace.rules", "trace.lists"]);
        return finish("blocked", "reason.private");
      }
      push("trace.private", "pass", "trace.tv.pass");

      if (input.unknown) {
        push("trace.unknown", "block", "trace.tv.block");
        skipRest(["trace.rules", "trace.lists"]);
        return finish("blocked", "reason.unknown");
      }
      push("trace.unknown", "pass", "trace.tv.pass");

      const numberHit = DEMO.numbers.filter(function (n) { return isNumberMatch(input.number, n); })[0];
      if (numberHit) {
        push("trace.rules", "block", "trace.tv.block");
        skipRest(["trace.lists"]);
        return finish("blocked", "reason.number");
      }
      const prefixHit = DEMO.prefixes.filter(function (p) { return isPrefixMatch(input.number, p); })[0];
      if (prefixHit) {
        push("trace.rules", "block", "trace.tv.block");
        skipRest(["trace.lists"]);
        return finish("blocked", "reason.prefix");
      }
      push("trace.rules", "pass", "trace.tv.pass");

      let listHit = null;
      DEMO.lists.forEach(function (list) {
        list.entries.forEach(function (entry) {
          if (!listHit && listMatches(input.number, entry)) listHit = entry;
        });
      });
      if (listHit) {
        push("trace.lists", "block", "trace.tv.block");
        return finish("blocked", "reason.list");
      }
      push("trace.lists", "pass", "trace.tv.pass");

      return finish("allowed", "reason.none");
    }

    function renderResult(sim, animate) {
      resultBox.setAttribute("data-state", sim.verdict);
      verdictEl.textContent = t(sim.verdict === "blocked" ? "sim.blocked" : "sim.allowed");
      reasonEl.textContent = t(sim.reasonKey);
      if (iconUse) iconUse.setAttribute("href", sim.verdict === "blocked" ? "#i-phone-off" : "#i-shield-check");
      traceEl.hidden = false;
      traceEl.textContent = "";
      sim.trace.forEach(function (item) {
        const li = document.createElement("li");
        li.setAttribute("data-s", item.state);
        const dot = document.createElement("span");
        dot.className = "trace-dot";
        const label = document.createElement("span");
        label.textContent = t(item.key);
        li.appendChild(dot);
        li.appendChild(label);
        if (item.val) {
          const val = document.createElement("span");
          val.className = "trace-val";
          val.textContent = t(item.val);
          li.appendChild(val);
        }
        traceEl.appendChild(li);
      });
      if (animate !== false) {
        resultBox.classList.remove("is-fresh");
        void resultBox.offsetWidth;
        resultBox.classList.add("is-fresh");
      }
    }

    function readInput() {
      let number = numberInput ? numberInput.value.trim() : "";
      let isPrivate = !!(privateInput && privateInput.checked);
      if (!number && !isPrivate) {
        isPrivate = true;
        if (privateInput) privateInput.checked = true;
      }
      return {
        number: number,
        name: nameInput ? nameInput.value.trim() : "",
        unknown: !!(unknownInput && unknownInput.checked),
        private: isPrivate
      };
    }

    function runSim(animate) {
      const input = readInput();
      lastSim = decide(input);
      renderResult(lastSim, animate);
      return lastSim;
    }

    function updateProtectionLabel() {
      if (!protectionLabel) return;
      protectionLabel.textContent = t(protectionOn ? "sim.protectionOn" : "sim.protectionOff");
    }

    simForm.addEventListener("submit", function (event) {
      event.preventDefault();
      runSim(true);
    });

    if (protectionBtn) {
      protectionBtn.addEventListener("click", function () {
        protectionOn = !protectionOn;
        protectionBtn.classList.toggle("is-on", protectionOn);
        protectionBtn.setAttribute("aria-checked", protectionOn ? "true" : "false");
        updateProtectionLabel();
        runSim(true);
      });
    }

    if (randomBtn) {
      randomBtn.addEventListener("click", function () {
        sampleIndex = (sampleIndex + 1) % SAMPLES.length;
        const sample = SAMPLES[sampleIndex];
        if (numberInput) numberInput.value = sample.number;
        if (nameInput) nameInput.value = sample.name;
        if (unknownInput) unknownInput.checked = sample.unknown;
        if (privateInput) privateInput.checked = sample.private;
        runSim(true);
      });
    }

    updateProtectionLabel();

    window.addEventListener("yea:lang", function () {
      updateProtectionLabel();
      if (lastSim) renderResult(lastSim, false);
    });

    if (!reduceMotion && "IntersectionObserver" in window) {
      const simSection = $("#simulator");
      if (simSection) {
        const simObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            simObserver.disconnect();
            if (!lastSim) setTimeout(function () { runSim(true); }, 420);
          });
        }, { threshold: 0.25 });
        simObserver.observe(simSection);
      }
    } else {
      runSim(false);
    }
  }

  /* ---------------- copy email ---------------- */
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const value = window.YEA ? window.YEA.SITE.email : "";
      if (!value) return;
      function done() { toast(t("common.copied")); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        const area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ }
        document.body.removeChild(area);
      }
    });
  });

  /* ---------------- policy table of contents ---------------- */
  const tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const sections = tocLinks.map(function (link) {
      const id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    }).filter(Boolean);
    const tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
    sections.forEach(function (section) { tocObserver.observe(section); });
  }
})();
