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
    var layoutGroup = reader.querySelector('[aria-label="Reading layout"]');
    if (layoutGroup && !layoutGroup.querySelector('[data-layout-mode="continuous"]')) {
      var contBtn = document.createElement("button");
      contBtn.className = "btn";
      contBtn.type = "button";
      contBtn.setAttribute("data-layout-mode", "continuous");
      contBtn.textContent = "Continuous";
      layoutGroup.appendChild(contBtn);
    }
    var modeBtns = reader.querySelectorAll("[data-tr-mode]");
    var layoutBtns = reader.querySelectorAll("[data-layout-mode]");
    var passageRows = reader.querySelectorAll(".passage-row");
    var refSpans = reader.querySelectorAll(".passage-ref span");
    var hasTranslationBtn = !!reader.querySelector('[data-tr-mode="translation"]');
    var lastSource = reader.classList.contains("reader-mode-ai")
      ? "ai"
      : (reader.classList.contains("reader-mode-both") ? "both" : "human");
    var currentMode = reader.classList.contains("reader-greek-only")
      ? "greek"
      : (reader.classList.contains("reader-mode-ai") ? "ai" : "human");
    var currentLayout = "side";

    function syncRefPrefix(isContinuous) {
      refSpans.forEach(function (sp) {
        var orig = sp.getAttribute("data-orig-ref");
        if (orig === null) {
          orig = sp.textContent || "";
          sp.setAttribute("data-orig-ref", orig);
        }
        sp.textContent = isContinuous ? orig.replace(/^#\s*/, "") : orig;
      });
    }
    function syncEmptyTranslationRows(isTranslationOnly, src) {
      passageRows.forEach(function (row) {
        if (!isTranslationOnly) {
          row.classList.remove("tr-empty");
          return;
        }
        var hasVis = src === "human"
          ? !!row.querySelector(".tr-human")
          : (src === "ai" ? !!row.querySelector(".tr-ai") : !!row.querySelector(".tr-block"));
        row.classList.toggle("tr-empty", !hasVis);
      });
    }
    function syncLayoutButtons() {
      layoutBtns.forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-layout-mode") === currentLayout);
      });
    }
    function applyLayout(lay) {
      currentLayout = lay;
      reader.classList.toggle("reader-stacked", lay === "stacked");
      reader.classList.toggle("reader-continuous", lay === "continuous");
      syncRefPrefix(lay === "continuous");
      syncLayoutButtons();
    }
    function setTrMode(mode) {
      currentMode = mode;
      reader.classList.remove(
        "reader-mode-human",
        "reader-mode-ai",
        "reader-mode-both",
        "reader-greek-only",
        "reader-translation-only"
      );
      if (mode === "human") {
        lastSource = "human";
        reader.classList.add("reader-mode-human");
        syncEmptyTranslationRows(false, lastSource);
        if (currentLayout === "continuous") applyLayout("side");
      } else if (mode === "ai") {
        lastSource = "ai";
        reader.classList.add("reader-mode-ai");
        syncEmptyTranslationRows(false, lastSource);
        if (currentLayout === "continuous") applyLayout("side");
      } else if (mode === "both") {
        lastSource = "both";
        reader.classList.add("reader-mode-both");
        syncEmptyTranslationRows(false, lastSource);
        if (currentLayout === "continuous") applyLayout("side");
      } else if (mode === "greek") {
        reader.classList.add("reader-greek-only");
        syncEmptyTranslationRows(false, lastSource);
      } else if (mode === "translation") {
        var effectiveSrc = (currentLayout === "continuous" && lastSource === "both") ? "human" : lastSource;
        reader.classList.add("reader-translation-only");
        reader.classList.add("reader-mode-" + effectiveSrc);
        syncEmptyTranslationRows(true, effectiveSrc);
      } else {
        reader.classList.add("reader-mode-both");
        syncEmptyTranslationRows(false, "both");
      }
      modeBtns.forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-tr-mode") === mode);
      });
    }
    modeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () { setTrMode(btn.getAttribute("data-tr-mode")); });
    });
    layoutBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lay = btn.getAttribute("data-layout-mode") || "side";
        if (lay === "continuous") {
          applyLayout("continuous");
          if (currentMode !== "greek" && currentMode !== "translation") {
            setTrMode(hasTranslationBtn ? "translation" : "greek");
          } else if (currentMode === "translation" && lastSource === "both") {
            setTrMode("translation");
          }
        } else {
          applyLayout(lay);
          if (currentMode === "translation") {
            setTrMode("translation");
          }
        }
      });
    });
  }

  // 3b. Papyri column view toggle (Parallel / Greek Only / Translation Only)
  var papSheet = document.getElementById("papyri-sheet");
  var colViewBtns = document.querySelectorAll("[data-col-view]");
  if (papSheet && colViewBtns.length) {
    colViewBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var v = btn.getAttribute("data-col-view") || "parallel";
        papSheet.classList.remove("reader-greek-only", "reader-translation-only");
        if (v === "greek") papSheet.classList.add("reader-greek-only");
        else if (v === "translation") papSheet.classList.add("reader-translation-only");
        colViewBtns.forEach(function (b) {
          b.classList.toggle("active", b.getAttribute("data-col-view") === v);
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
