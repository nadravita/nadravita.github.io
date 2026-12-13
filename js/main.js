/* Site behaviour: language toggle, mobile menu, active-section highlight, reveal-on-scroll. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- Language ---------- */
  var STORAGE_KEY = "nadra-site-lang";
  var EN = window.I18N_EN || {};
  var ID = {}; // filled from the Indonesian text already in the HTML

  var textEls = Array.prototype.slice.call(document.querySelectorAll("[data-i18n]"));
  var attrEls = Array.prototype.slice.call(document.querySelectorAll("[data-i18n-attr]"));

  function parseAttrSpec(spec) {
    // "alt:img.hero; title:lang.id" -> [["alt","img.hero"],["title","lang.id"]]
    return spec.split(";").map(function (pair) {
      var i = pair.indexOf(":");
      return [pair.slice(0, i).trim(), pair.slice(i + 1).trim()];
    }).filter(function (p) { return p[0] && p[1]; });
  }

  textEls.forEach(function (el) {
    var key = el.getAttribute("data-i18n");
    if (!(key in ID)) ID[key] = el.tagName === "TITLE" ? el.textContent.trim() : el.innerHTML.trim();
  });
  attrEls.forEach(function (el) {
    parseAttrSpec(el.getAttribute("data-i18n-attr")).forEach(function (p) {
      if (!(p[1] in ID)) ID[p[1]] = el.getAttribute(p[0]) || "";
    });
  });

  function storedLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function storeLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage blocked: ignore */ }
  }

  function applyLang(lang) {
    var dict = lang === "en" ? EN : ID;
    textEls.forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var value = dict[key];
      if (value == null) { value = ID[key]; }
      if (el.tagName === "TITLE") el.textContent = value; else el.innerHTML = value;
    });
    attrEls.forEach(function (el) {
      parseAttrSpec(el.getAttribute("data-i18n-attr")).forEach(function (p) {
        var value = dict[p[1]];
        if (value == null) value = ID[p[1]];
        el.setAttribute(p[0], value);
      });
    });
    root.setAttribute("lang", lang);
    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", lang === "en" ? "en_US" : "id_ID");
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang-btn") === lang));
    });
  }

  function setLang(lang) {
    if (lang !== "en") lang = "id";
    applyLang(lang);
    storeLang(lang);
  }

  var params = new URLSearchParams(window.location.search);
  var initial = params.get("lang") || storedLang() || "id";
  applyLang(initial === "en" ? "en" : "id");

  document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang-btn")); });
  });

  // Exposed for checking translations from the browser console.
  window.siteI18n = { ID: ID, EN: EN, setLang: setLang };

  /* ---------- Mobile menu ---------- */
  var header = document.querySelector(".site-header");
  var menuBtn = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");

  function closeMenu(focusButton) {
    if (!header.classList.contains("menu-open")) return;
    header.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
    if (focusButton) menuBtn.focus();
  }
  menuBtn.addEventListener("click", function () {
    var open = !header.classList.contains("menu-open");
    header.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) { var first = nav.querySelector("a"); if (first) first.focus(); }
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) closeMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu(true);
  });
  document.addEventListener("click", function (e) {
    if (!header.contains(e.target)) closeMenu(false);
  });
  window.matchMedia("(min-width: 1100px)").addEventListener("change", function (mq) {
    if (mq.matches) closeMenu(false);
  });

  /* ---------- Header shadow on scroll ---------- */
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Active section in nav ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  // Sections that are not in the nav map to the nearest nav entry.
  var alias = { pengalaman: "pendidikan", pengajaran: "pengabdian" };
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = alias[entry.target.id] || entry.target.id;
        navLinks.forEach(function (a) {
          if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll (skipped when reduced motion is preferred) ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    root.classList.add("motion");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
