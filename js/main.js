/* El Kraken site: language menu, remembered language, local time format. No external libraries. */
(function () {
  "use strict";
  var STORE_KEY = "kraken-lang";
  var ALIASES = { no: "nb", nn: "nb", iw: "he", fil: "tl", "in": "id" };
  var body = document.body;
  var current = body.getAttribute("data-lang") || "en";

  function store(code) { try { localStorage.setItem(STORE_KEY, code); } catch (e) {} }
  function saved() { try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; } }

  // Every language link knows its language; remember the visitor's choice.
  var links = document.querySelectorAll("a[data-lang]");
  var byLang = {};
  links.forEach(function (a) {
    byLang[a.getAttribute("data-lang")] = a.getAttribute("href");
    a.addEventListener("click", function () { store(a.getAttribute("data-lang")); });
  });

  // On the English pages only: if the visitor never picked a language,
  // send them once to the page in their browser's language.
  if (current === "en" && !saved()) {
    var prefs = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < prefs.length; i++) {
      var base = String(prefs[i]).toLowerCase().split("-")[0];
      base = ALIASES[base] || base;
      if (base === "en") break;
      if (byLang[base]) { store(base); location.replace(byLang[base] + location.hash); return; }
    }
  }
  store(current);

  // Language dropdown
  var btn = document.querySelector(".lang-btn");
  var menu = document.getElementById("lang-menu");
  if (btn && menu) {
    var close = function () { menu.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (ev) { if (!menu.contains(ev.target)) close(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { close(); btn.focus(); } });
  }

  // Opening hours in the visitor's own time format (8 AM, 08:00, etc.)
  var lang = document.documentElement.lang || "en";
  function fmt(h) {
    try { return new Date(2026, 0, 5, h, 0, 0).toLocaleTimeString(lang, { hour: "numeric", minute: "2-digit" }); }
    catch (e) { return h + ":00"; }
  }
  document.querySelectorAll("[data-hours]").forEach(function (td) {
    var p = td.getAttribute("data-hours").split("-");
    td.textContent = fmt(+p[0]) + " – " + fmt(+p[1]);
  });

  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
