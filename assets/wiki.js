(function () {
  "use strict";

  // 1. Theme toggle (persisted in localStorage)
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("aegean_wiki_theme"); } catch (_) {}
  if (saved === "dark" || saved === "light") {
    root.setAttribute("data-theme", saved);
  }
  var themeBtn = document.getElementById("theme-toggle");
  function syncThemeLabel() {
    if (!themeBtn) return;
    var dark = root.getAttribute("data-theme") === "dark";
    themeBtn.textContent = dark ? "Light" : "Dark";
    themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
  }
  syncThemeLabel();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("aegean_wiki_theme", next); } catch (_) {}
      syncThemeLabel();
    });
  }

  // 2. Offline-safe instant search (uses window.AEGEAN_SEARCH_INDEX loaded from assets/search-index.js)
  var input = document.getElementById("wiki-search-input");
  var panel = document.getElementById("wiki-search-results");
  var prefix = root.getAttribute("data-root-prefix") || "";
  if (input && panel) {
    function renderHits(query) {
      var q = (query || "").trim().toLowerCase();
      if (!q) {
        panel.classList.remove("open");
        panel.innerHTML = "";
        return;
      }
      var idx = window.AEGEAN_SEARCH_INDEX || [];
      var terms = q.split(/\s+/).filter(Boolean);
      var matches = [];
      for (var i = 0; i < idx.length; i++) {
        var row = idx[i];
        var hay = (row.t + " " + row.s + " " + (row.k || "")).toLowerCase();
        var ok = true;
        for (var j = 0; j < terms.length; j++) {
          if (hay.indexOf(terms[j]) === -1) { ok = false; break; }
        }
        if (ok) {
          matches.push(row);
          if (matches.length >= 18) break;
        }
      }
      if (!matches.length) {
        panel.innerHTML = '<div class="search-item"><div class="search-item-meta">No matching works, authors, commentators, or categories.</div></div>';
      } else {
        panel.innerHTML = matches.map(function (m) {
          return (
            '<a class="search-item" href="' + prefix + m.u + '">' +
              '<div class="search-item-title">' + escapeHtml(m.t) + '</div>' +
              '<div class="search-item-meta">' + escapeHtml(m.s) + '</div>' +
            '</a>'
          );
        }).join("");
      }
      panel.classList.add("open");
    }
    input.addEventListener("input", function () { renderHits(input.value); });
    input.addEventListener("focus", function () { if (input.value.trim()) renderHits(input.value); });
    document.addEventListener("click", function (ev) {
      if (!panel.contains(ev.target) && ev.target !== input) panel.classList.remove("open");
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "/" && document.activeElement !== input &&
          !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) {
        ev.preventDefault();
        input.focus();
      } else if (ev.key === "Escape") {
        panel.classList.remove("open");
      }
    });
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }

  // 3. Reader layout & translation toggles
  var reader = document.getElementById("reader-root");
  if (reader) {
    var modeBtns = reader.querySelectorAll("[data-tr-mode]");
    var layoutBtns = reader.querySelectorAll("[data-layout-mode]");
    function setTrMode(mode) {
      reader.classList.remove("reader-mode-human", "reader-mode-ai", "reader-mode-both", "reader-greek-only");
      if (mode === "human") reader.classList.add("reader-mode-human");
      else if (mode === "ai") reader.classList.add("reader-mode-ai");
      else if (mode === "greek") reader.classList.add("reader-greek-only");
      else reader.classList.add("reader-mode-both");
      modeBtns.forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-tr-mode") === mode);
      });
    }
    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () { setTrMode(btn.getAttribute("data-tr-mode")); });
    });
    layoutBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lay = btn.getAttribute("data-layout-mode");
        reader.classList.toggle("reader-stacked", lay === "stacked");
        layoutBtns.forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-layout-mode") === lay);
        });
      });
    });
  }

  // 4. Filterable directory tables (Works / Authors / Papyri)
  var filterInput = document.getElementById("dir-filter-input");
  var filterPills = document.querySelectorAll("[data-dir-filter]");
  var rows = document.querySelectorAll("[data-filter-row]");
  if (rows.length && (filterInput || filterPills.length)) {
    var activeTag = "all";
    function applyFilter() {
      var q = filterInput ? filterInput.value.trim().toLowerCase() : "";
      rows.forEach(function (r) {
        var hay = (r.getAttribute("data-search") || "").toLowerCase();
        var flags = (r.getAttribute("data-flags") || "").split(" ");
        var tagOk = activeTag === "all" || flags.indexOf(activeTag) !== -1;
        var qOk = !q || hay.indexOf(q) !== -1;
        r.style.display = (tagOk && qOk) ? "" : "none";
      });
    }
    if (filterInput) filterInput.addEventListener("input", applyFilter);
    filterPills.forEach(function (p) {
      p.addEventListener("click", function () {
        activeTag = p.getAttribute("data-dir-filter") || "all";
        filterPills.forEach(function (x) { x.classList.toggle("active", x === p); });
        applyFilter();
      });
    });
  }
})();
