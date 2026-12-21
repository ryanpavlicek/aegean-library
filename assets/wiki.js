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

  // 3. Reader layout, text-view & translation-source toggles (independent axes)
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
    var sourceBtns = Array.prototype.slice.call(
      reader.querySelectorAll('[data-tr-mode="human"], [data-tr-mode="both"], [data-tr-mode="ai"]')
    );
    var filterBtns = Array.prototype.slice.call(
      reader.querySelectorAll('[data-tr-mode="greek"], [data-tr-mode="translation"]')
    );
    var layoutBtns = Array.prototype.slice.call(reader.querySelectorAll("[data-layout-mode]"));
    var passageRows = reader.querySelectorAll(".passage-row");
    var refSpans = reader.querySelectorAll(".passage-ref span");
    var aiBanner = reader.querySelector(".ai-banner");
    var hasSourceBtns = sourceBtns.length > 0;
    var hasTranslationBtn = !!reader.querySelector('[data-tr-mode="translation"]');
    var hasHumanBtn = !!reader.querySelector('[data-tr-mode="human"]');
    var hasAiBtn = !!reader.querySelector('[data-tr-mode="ai"]');

    // Insert a subtle visual hairline separator between Source and Filter pills if grouped together
    if (sourceBtns.length > 0 && filterBtns.length > 0) {
      var firstFilter = filterBtns[0];
      if (
        firstFilter.parentElement === sourceBtns[0].parentElement &&
        !(firstFilter.previousElementSibling && firstFilter.previousElementSibling.classList.contains("reader-toolbar-sep"))
      ) {
        var sep = document.createElement("span");
        sep.className = "reader-toolbar-sep";
        sep.setAttribute("aria-hidden", "true");
        firstFilter.parentElement.insertBefore(sep, firstFilter);
      }
    }

    var activeSource = reader.classList.contains("reader-mode-ai")
      ? "ai"
      : (reader.classList.contains("reader-mode-both")
          ? "both"
          : (hasHumanBtn ? "human" : (hasAiBtn ? "ai" : "")));
    var textFilter = reader.classList.contains("reader-greek-only")
      ? "greek"
      : (reader.classList.contains("reader-translation-only") ? "translation" : "parallel");
    var currentLayout = reader.classList.contains("reader-continuous")
      ? "continuous"
      : (reader.classList.contains("reader-stacked") ? "stacked" : "side");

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
    function renderReaderState() {
      // Continuous mode displays one clean stream; if Compare was active, step cleanly to Human
      if (currentLayout === "continuous" && textFilter === "translation" && activeSource === "both") {
        activeSource = hasHumanBtn ? "human" : "ai";
      }
      reader.classList.remove(
        "reader-mode-human",
        "reader-mode-ai",
        "reader-mode-both",
        "reader-greek-only",
        "reader-translation-only",
        "reader-stacked",
        "reader-continuous"
      );
      if (activeSource) {
        reader.classList.add("reader-mode-" + activeSource);
      }
      if (textFilter === "greek") {
        reader.classList.add("reader-greek-only");
      } else if (textFilter === "translation") {
        reader.classList.add("reader-translation-only");
      }
      if (currentLayout === "stacked") {
        reader.classList.add("reader-stacked");
      } else if (currentLayout === "continuous") {
        reader.classList.add("reader-continuous");
      }

      syncRefPrefix(currentLayout === "continuous");
      syncEmptyTranslationRows(textFilter === "translation", activeSource || "human");

      // Exploratory AI Draft Notice is ONLY shown when AI translation text is actually on screen
      if (aiBanner) {
        var aiVisible = textFilter !== "greek" && (activeSource === "ai" || activeSource === "both");
        aiBanner.hidden = !aiVisible;
      }

      // Source button stays visibly active across Greek Only, Translation Only, and Continuous
      sourceBtns.forEach(function (b) {
        var isAct = b.getAttribute("data-tr-mode") === activeSource;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-pressed", isAct ? "true" : "false");
      });
      filterBtns.forEach(function (b) {
        var isAct = b.getAttribute("data-tr-mode") === textFilter;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-pressed", isAct ? "true" : "false");
      });
      layoutBtns.forEach(function (b) {
        var isAct = b.getAttribute("data-layout-mode") === currentLayout;
        b.classList.toggle("active", isAct);
        b.setAttribute("aria-pressed", isAct ? "true" : "false");
      });
    }

    sourceBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-tr-mode") || "human";
        activeSource = src;
        // Dual-translation Compare does not merge into Continuous stream
        if (src === "both" && currentLayout === "continuous") {
          currentLayout = "side";
        }
        // Clicking a translation source from Greek Only brings back English:
        // stay in a clean Continuous stream if Continuous is active, else Greek + English
        if (textFilter === "greek") {
          textFilter = currentLayout === "continuous" ? "translation" : "parallel";
        }
        renderReaderState();
      });
    });

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-tr-mode") || "greek";
        if (mode === "greek") {
          if (textFilter === "greek" && hasSourceBtns && currentLayout !== "continuous") {
            textFilter = "parallel";
          } else {
            textFilter = "greek";
          }
        } else if (mode === "translation") {
          if (textFilter === "translation" && currentLayout !== "continuous") {
            textFilter = "parallel";
          } else {
            textFilter = "translation";
          }
        }
        renderReaderState();
      });
    });

    layoutBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lay = btn.getAttribute("data-layout-mode") || "side";
        var wasContinuous = currentLayout === "continuous";
        currentLayout = lay;
        if (lay === "continuous") {
          if (textFilter === "parallel") {
            textFilter = hasTranslationBtn ? "translation" : "greek";
          }
        } else if (wasContinuous && hasSourceBtns) {
          // Returning from Continuous to Side-by-Side / Stacked restores Greek + English view
          textFilter = "parallel";
        }
        renderReaderState();
      });
    });

    // Apply initial state immediately so .ai-banner hidden property matches default mode
    renderReaderState();
  }
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a.ai-report-link") : null;
    if (!a) return;
    var row = a.closest(".passage-row");
    if (!row) return;
    var wid = a.getAttribute("data-report-work") || "";
    var ref = a.getAttribute("data-report-ref") || "";
    var grcEl = row.querySelector(".greek-text");
    var aiEl = row.querySelector(".tr-ai .en-text");
    var grc = grcEl ? grcEl.textContent.trim().slice(0, 500) : "";
    var ai = aiEl ? aiEl.textContent.trim().slice(0, 500) : "";
    var body = [
      "**Work ID:** `" + wid + "`",
      "**Reference:** `" + ref + "`",
      "**Greek:** " + grc,
      "**AI Draft:** " + ai,
      "",
      "### Reported issue",
      "(Describe the mistranslation or suggest a correction below.)",
    ].join("\n");
    var url = new URL(a.href);
    url.searchParams.set("body", body);
    a.href = url.toString();
  });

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
