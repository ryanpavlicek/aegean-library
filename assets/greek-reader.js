(async function () {
  "use strict";
  var mount = document.getElementById("greek-reader-mount");
  if (!mount) return;
  var params = new URLSearchParams(window.location.search);
  var slug = (params.get("w") || "").replace(/[^a-z0-9_-]/gi, "");
  var pageNum = Math.max(1, parseInt(params.get("p") || "1", 10) || 1);
  if (!slug) {
    mount.innerHTML = '<h1>Greek Corpus Reader</h1><p class="lead">Select any Greek-only work from the <a href="../works/index.html">Works Directory</a> or use the search bar above.</p>';
    return;
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function authorSlug(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item";
  }
  try {
    var resp = await fetch("../greek-data/" + slug + ".json.gz");
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    var data;
    var buf = await resp.arrayBuffer();
    var bytes = new Uint8Array(buf);
    if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
      if (typeof DecompressionStream !== "function") {
        throw new Error("Your browser does not support native gzip DecompressionStream.");
      }
      var ds = new DecompressionStream("gzip");
      var decompressed = new Blob([bytes]).stream().pipeThrough(ds);
      var txt = await new Response(decompressed).text();
      data = JSON.parse(txt);
    } else {
      data = JSON.parse(new TextDecoder("utf-8").decode(bytes));
    }
    document.title = data.author + ": " + data.title + " — " + document.title.split(" — ").slice(-1)[0];
    var PAGE_SIZE = 100;
    var passages = data.passages || [];
    var totalPages = Math.max(1, Math.ceil(passages.length / PAGE_SIZE));
    if (pageNum > totalPages) pageNum = totalPages;
    var continuousMode = false;
    var resolvedAuthorAnchor = data.author_anchor || authorSlug(data.author);

    function renderPage(p) {
      var start = (p - 1) * PAGE_SIZE;
      var slice = passages.slice(start, start + PAGE_SIZE);
      var rows = slice.map(function (pair) {
        var refText = continuousMode ? esc(pair[0]) : ("# " + esc(pair[0]));
        return (
          '<article class="passage-row">' +
            '<div class="passage-ref"><span>' + refText + '</span></div>' +
            '<div class="greek-text">' + esc(pair[1]) + '</div>' +
          '</article>'
        );
      }).join("");

      var layoutToggle = (
        '<div class="btn-group" role="group" aria-label="Reading layout">' +
          '<button class="btn' + (!continuousMode ? ' active' : '') + '" type="button" data-greek-layout="passages">Passages</button>' +
          '<button class="btn' + (continuousMode ? ' active' : '') + '" type="button" data-greek-layout="continuous">Continuous</button>' +
        '</div>'
      );

      var pager = "";
      if (totalPages > 1) {
        var prevBtn = p > 1 ? '<button class="btn" data-go-page="' + (p - 1) + '">&larr; Previous</button>' : '<span></span>';
        var nextBtn = p < totalPages ? '<button class="btn" data-go-page="' + (p + 1) + '">Next &rarr;</button>' : '<span></span>';
        function shortRef(r) {
          var s = String(r || "");
          return s.length > 20 ? s.slice(0, 18) + "…" : s;
        }
        var opts = "";
        for (var i = 1; i <= totalPages; i++) {
          var s0 = (i - 1) * PAGE_SIZE;
          var e0 = Math.min(passages.length - 1, s0 + PAGE_SIZE - 1);
          opts += '<option value="' + i + '"' + (i === p ? ' selected' : '') + '>Page ' + i + ' (' + esc(shortRef(passages[s0][0])) + '–' + esc(shortRef(passages[e0][0])) + ')</option>';
        }
        pager = (
          '<div class="reader-toolbar">' +
            '<div class="btn-group">' + prevBtn + nextBtn + '</div>' +
            '<label style="font-size:0.85rem;color:var(--ink-muted);max-width:100%;display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap">Section: <select class="btn greek-page-select" style="max-width:min(100%,260px)">' + opts + '</select></label>' +
            layoutToggle +
          '</div>'
        );
      } else {
        pager = '<div class="reader-toolbar"><span></span>' + layoutToggle + '</div>';
      }

      var cats = (data.tags || []).map(function (t) {
        return '<a class="badge badge-tag" href="../categories/' + esc(t.axis) + '/' + esc(t.slug) + '/index.html">' + esc(t.label) + '</a>';
      }).join("");

      var commHtml = "";
      if (data.commentators && data.commentators.length) {
        commHtml = '<h2>Linked Commentators</h2><div class="card-grid">' + data.commentators.map(function (c) {
          var btns = '';
          if (c.linked_url) {
            btns += '<a class="btn" href="../' + esc(c.linked_url) + '">Read Commentary &rarr;</a> ';
          }
          var noteHref = c.commentary_url || (c.notes > 0 ? data.commentary_url : '');
          if (noteHref) {
            btns += '<a class="btn" href="../' + esc(noteHref) + '">Browse ' + (c.notes || 0).toLocaleString() + ' Note' + (c.notes === 1 ? '' : 's') + ' &rarr;</a>';
          }
          return '<div class="card"><div class="card-title"><a href="../commentators/' + esc(c.slug) + '/index.html">' + esc(c.name) + '</a></div><div class="card-sub">' + esc(c.title) + ' (' + esc(c.license) + ')</div>' + (btns ? '<div>' + btns + '</div>' : '') + '</div>';
        }).join("") + '</div>';
      }
      var relHtml = "";
      if (data.relations && data.relations.length) {
        relHtml = '<h2>Related Works</h2><ul>' + data.relations.map(function (r) {
          var lbl = r.url ? '<a href="../' + esc(r.url) + '">' + esc(r.label) + '</a>' : esc(r.label);
          return '<li>' + lbl + ' <span class="card-sub">(' + esc(r.relation) + ': ' + esc(r.reason) + ')</span></li>';
        }).join("") + '</ul>';
      }
      var plHtml = "";
      if (data.pleiades && data.pleiades.length) {
        plHtml = '<h2>Ancient Places (Pleiades Gazetteer, CC BY 3.0)</h2><ul>' + data.pleiades.map(function (pl) {
          return '<li><a href="' + esc(pl.uri) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(pl.title) + '</strong></a> — ' + esc(pl.description) + '</li>';
        }).join("") + '</ul>';
      }
      var paperHtml = "";
      if (data.papers && data.papers.length) {
        paperHtml = '<h2>Open-Access Scholarship</h2><ul>' + data.papers.map(function (pp) {
          var t = pp.url ? '<a href="' + esc(pp.url) + '" target="_blank" rel="noopener noreferrer">' + esc(pp.title) + '</a>' : esc(pp.title);
          return '<li>' + t + ' <span class="card-sub">(' + esc(pp.authors) + ', ' + esc(pp.year) + ' · ' + esc(pp.journal) + ' · ' + esc(pp.license) + ')</span></li>';
        }).join("") + '</ul>';
      }
      var sourceRow = (data.source_key && data.source_key !== data.work_id) ? '<tr><th>Edition Source</th><td><code>' + esc(data.source_key) + '</code></td></tr>' : '';
      var creditRow = (data.license_detail && data.license_detail !== data.license) ? '<tr><th>Greek Edition Credit</th><td>' + esc(data.license_detail) + '</td></tr>' : '';
      var liveRow = data.live_url ? '<tr><th>Interactive</th><td><a href="' + esc(data.live_url) + '" target="_blank" rel="noopener noreferrer">Open in Live Workbench &#8599;</a></td></tr>' : '';
      var rootCls = continuousMode ? "reader-greek-only reader-continuous" : "reader-greek-only";

      mount.innerHTML =
        '<div class="breadcrumbs">' +
          '<a href="../index.html">Home</a> &rsaquo; ' +
          '<a href="../works/index.html">Works</a> &rsaquo; ' +
          '<a href="../authors/index.html#' + esc(resolvedAuthorAnchor) + '">' + esc(data.author) + '</a> &rsaquo; ' +
          '<span>' + esc(data.title) + '</span>' +
        '</div>' +
        '<div class="wiki-article-grid">' +
          '<div id="greek-reader-root" class="' + rootCls + '" style="min-width:0">' +
            '<h1>' + esc(data.author) + ' — <em>' + esc(data.title) + '</em></h1>' +
            '<div class="badge-row">' +
              '<span class="badge">Greek Edition · ' + esc(data.license) + '</span>' +
              '<span class="badge">' + passages.length.toLocaleString() + ' passages · ' + (data.tokens || 0).toLocaleString() + ' tokens</span>' +
            '</div>' +
            pager +
            '<div class="passage-sheet">' + rows + '</div>' +
            (totalPages > 1 ? '<div style="margin-top:14px">' + pager + '</div>' : '') +
            commHtml + relHtml + plHtml + paperHtml +
          '</div>' +
          '<aside class="infobox" aria-label="Work metadata">' +
            '<div class="infobox-head">' +
              '<div class="infobox-title">' + esc(data.title) + '</div>' +
              (data.greek_title ? '<div class="infobox-greek">' + esc(data.greek_title) + '</div>' : '') +
            '</div>' +
            '<table class="infobox-table">' +
              '<tr><th>Author</th><td><a href="../authors/index.html#' + esc(resolvedAuthorAnchor) + '">' + esc(data.author) + '</a></td></tr>' +
              '<tr><th>Catalog ID</th><td><code>' + esc(data.work_id) + '</code></td></tr>' +
              sourceRow +
              '<tr><th>Period</th><td>' + esc(data.period || "Ancient Greek") + '</td></tr>' +
              '<tr><th>Collection</th><td>' + esc(data.collection) + '</td></tr>' +
              '<tr><th>Greek Tokens</th><td>' + (data.tokens || 0).toLocaleString() + '</td></tr>' +
              '<tr><th>Edition License</th><td>' + esc(data.license) + '</td></tr>' +
              creditRow +
              liveRow +
              (cats ? '<tr><th>Categories</th><td><div class="badge-row" style="margin:0">' + cats + '</div></td></tr>' : '') +
            '</table>' +
          '</aside>' +
        '</div>';

      mount.querySelectorAll("[data-greek-layout]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          continuousMode = btn.getAttribute("data-greek-layout") === "continuous";
          renderPage(p);
        });
      });
      mount.querySelectorAll("[data-go-page]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var nextP = parseInt(btn.getAttribute("data-go-page"), 10);
          window.history.replaceState(null, "", "?w=" + encodeURIComponent(slug) + "&p=" + nextP);
          renderPage(nextP);
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
      mount.querySelectorAll(".greek-page-select").forEach(function (sel) {
        sel.addEventListener("change", function () {
          var nextP = parseInt(sel.value, 10);
          window.history.replaceState(null, "", "?w=" + encodeURIComponent(slug) + "&p=" + nextP);
          renderPage(nextP);
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });
    }
    renderPage(pageNum);
  } catch (err) {
    var offlineHint = window.location.protocol === "file:"
      ? "<p>Browsers block fetching compressed <code>.json.gz</code> files over <code>file://</code>. View this edition on GitHub Pages (<code>https://</code>) or run <code>python -m http.server</code> in the downloaded folder.</p>"
      : "";
    mount.innerHTML = '<h1>Unable to load Greek edition</h1><p class="lead">' + esc(err && err.message ? err.message : String(err)) + '</p>' + offlineHint + '<p><a class="btn" href="../works/index.html">&larr; Back to Works Directory</a></p>';
  }
})();
