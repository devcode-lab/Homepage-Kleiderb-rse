/* Kleiderbörse & Laden Bellach – kleine Helfer, ohne Abhängigkeiten */
(function () {
  "use strict";

  /* ---------- Öffnungszeiten (Zeitzone Europe/Zurich) ----------
     Tag: 0 = Sonntag … 6 = Samstag; Zeiten in Minuten seit Mitternacht */
  var HOURS = {
    0: [],
    1: [],
    2: [[540, 690], [840, 1020]],
    3: [[540, 690], [840, 1020]],
    4: [[540, 690], [840, 1020]],
    5: [[540, 690], [840, 1020]],
    6: [[540, 720]]
  };
  var DAY_NAMES = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return (h < 10 ? "0" : "") + h + "." + (m < 10 ? "0" : "") + m;
  }

  function nowInZurich() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Zurich", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
      return { day: day, min: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function nextOpening(day, min) {
    for (var i = 0; i < 8; i++) {
      var d = (day + i) % 7;
      var slots = HOURS[d];
      for (var s = 0; s < slots.length; s++) {
        if (i > 0 || slots[s][0] > min) {
          var when = i === 0 ? "heute" : i === 1 ? "morgen" : DAY_NAMES[d];
          return when + " um " + fmt(slots[s][0]) + " Uhr";
        }
      }
    }
    return "";
  }

  function updateStatus() {
    var dot = document.querySelector("[data-status-dot]");
    var title = document.querySelector("[data-status-title]");
    var text = document.querySelector("[data-status-text]");
    if (!dot || !title || !text) return;

    var now = nowInZurich();
    var slots = HOURS[now.day] || [];
    var state = "closed", closesAt = null;

    for (var i = 0; i < slots.length; i++) {
      if (now.min >= slots[i][0] && now.min < slots[i][1]) { state = "open"; closesAt = slots[i][1]; break; }
    }
    if (state === "closed" && slots.length > 1 && now.min >= slots[0][1] && now.min < slots[slots.length - 1][0]) {
      state = "pause";
    }

    dot.className = "status-dot " + state;
    if (state === "open") {
      title.textContent = "Jetzt geöffnet";
      text.textContent = "Heute bis " + fmt(closesAt) + " Uhr";
    } else if (state === "pause") {
      title.textContent = "Mittagspause";
      text.textContent = "Wieder geöffnet " + nextOpening(now.day, now.min);
    } else {
      title.textContent = "Zurzeit geschlossen";
      text.textContent = "Wir öffnen " + nextOpening(now.day, now.min);
    }

    var row = document.querySelector('.hours tr[data-day="' + now.day + '"]');
    if (row) row.classList.add("is-today");
  }

  updateStatus();
  setInterval(updateStatus, 60 * 1000);

  /* ---------- Header-Schatten beim Scrollen ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile Navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Menü schliessen" : "Menü öffnen");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Menü öffnen");
      }
    });
  }

  /* ---------- Aktiver Navigationspunkt ---------- */
  if ("IntersectionObserver" in window && nav) {
    var links = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var a = links[entry.target.id];
        if (a && entry.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove("is-active"); });
          a.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- Galerie-Lightbox ---------- */
  var dialog = document.querySelector(".lightbox");
  if (dialog && typeof dialog.showModal === "function") {
    var big = dialog.querySelector("img");
    document.querySelectorAll(".gallery button[data-full]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var thumb = btn.querySelector("img");
        big.src = btn.getAttribute("data-full");
        big.alt = thumb ? thumb.alt : "";
        dialog.showModal();
      });
    });
    dialog.querySelector(".lightbox-close").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  } else {
    // Fallback: Bild direkt öffnen
    document.querySelectorAll(".gallery button[data-full]").forEach(function (btn) {
      btn.addEventListener("click", function () { window.open(btn.getAttribute("data-full"), "_blank"); });
    });
  }

  /* ---------- Impressum/Datenschutz aus dem Footer öffnen ---------- */
  document.querySelectorAll("[data-open-details]").forEach(function (a) {
    a.addEventListener("click", function () {
      var target = document.querySelector(a.getAttribute("href"));
      if (target && target.tagName === "DETAILS") target.open = true;
    });
  });

  /* ---------- Jahr ---------- */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
