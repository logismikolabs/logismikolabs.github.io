/* Progressive enhancements for writing posts: reading progress, table of contents, benchmark explorer. */
(function () {
  var article = document.querySelector('article');
  if (!article) return;

  /* Reading progress bar */
  var bar = document.createElement('div');
  bar.className = 'reading-progress';
  bar.setAttribute('aria-hidden', 'true');
  var inner = document.createElement('span');
  bar.appendChild(inner);
  document.body.insertBefore(bar, document.body.firstChild);
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, (window.scrollY || doc.scrollTop) / max)) : 0;
    inner.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  var raf = false;
  window.addEventListener('scroll', function () {
    if (raf) return;
    raf = true;
    window.requestAnimationFrame(function () { raf = false; updateProgress(); });
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* Table of contents from h2 headings */
  var container = article.querySelector('.container');
  var headings = container ? Array.prototype.slice.call(container.querySelectorAll('h2')) : [];
  if (container && headings.length >= 3) {
    var items = headings.map(function (h, i) {
      if (!h.id) h.id = 'section-' + (i + 1);
      return { id: h.id, text: h.textContent.trim() };
    });

    function buildList() {
      var ol = document.createElement('ol');
      items.forEach(function (item) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + item.id;
        a.textContent = item.text;
        a.dataset.target = item.id;
        li.appendChild(a);
        ol.appendChild(li);
      });
      return ol;
    }

    var toc = document.createElement('nav');
    toc.className = 'toc';
    toc.setAttribute('aria-label', 'On this page');
    var label = document.createElement('p');
    label.className = 'toc-label';
    label.textContent = 'On this page';
    toc.appendChild(label);
    toc.appendChild(buildList());
    document.body.appendChild(toc);

    var inline = document.createElement('details');
    inline.className = 'toc-inline';
    var summary = document.createElement('summary');
    summary.textContent = 'Contents';
    inline.appendChild(summary);
    inline.appendChild(buildList());
    container.insertBefore(inline, headings[0]);

    /* Scroll spy */
    var links = document.querySelectorAll('.toc a, .toc-inline a');
    function setCurrent(id) {
      links.forEach(function (a) {
        if (a.dataset.target === id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    if ('IntersectionObserver' in window) {
      var visible = {};
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
        for (var i = 0; i < items.length; i++) {
          if (visible[items[i].id]) { setCurrent(items[i].id); return; }
        }
      }, { rootMargin: '-90px 0px -65% 0px', threshold: 0 });
      headings.forEach(function (h) { observer.observe(h); });
    }
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        if (inline.open) inline.open = false;
      });
    });
  }

  /* Interactive benchmark explorer from data tables */
  function parseNumber(text) {
    var clean = text.replace(/,/g, '').trim();
    // Only whole numeric measurements like "6.39 s", "246 ms/page", "8.76 MB", or "0".
    if (!/^-?\d+(?:\.\d+)?\s*(?:[a-zA-Z%]+(?:\/[a-zA-Z]+)?)?$/.test(clean)) return null;
    var m = clean.match(/^(-?\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : null;
  }
  var tables = container ? Array.prototype.slice.call(container.querySelectorAll('.table-wrap table')) : [];
  tables.forEach(function (table, tableIndex) {
    var headCells = Array.prototype.slice.call(table.querySelectorAll('thead th'));
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
    if (headCells.length < 2 || rows.length < 2) return;
    var headers = headCells.map(function (th) { return th.textContent.trim(); });
    var matrix = rows.map(function (tr) {
      return Array.prototype.slice.call(tr.querySelectorAll('td')).map(function (td) { return td.textContent.trim(); });
    });
    var numericCols = [];
    for (var c = 1; c < headers.length; c++) {
      var values = matrix.map(function (r) { return parseNumber(r[c] || ''); });
      var distinct = {};
      values.forEach(function (v) { if (v !== null) distinct[v] = true; });
      if (values.every(function (v) { return v !== null; }) && Object.keys(distinct).length > 1) numericCols.push(c);
    }
    if (!numericCols.length) return;

    var staticChart = container.querySelector('.bench-static[data-table="' + tableIndex + '"]');
    var explorer = document.createElement('div');
    explorer.className = 'bench-explorer';
    var tablist = document.createElement('div');
    tablist.className = 'bench-tabs';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', 'Compare table metrics');
    var panel = document.createElement('ul');
    panel.className = 'bench-bars';
    panel.id = 'bench-panel-' + tableIndex;
    panel.setAttribute('role', 'tabpanel');

    function render(col) {
      var values = matrix.map(function (r) { return parseNumber(r[col]); });
      var max = Math.max.apply(null, values.map(function (v) { return Math.abs(v); })) || 1;
      panel.innerHTML = '';
      panel.setAttribute('aria-label', headers[col]);
      rows.forEach(function (tr, i) {
        var name = matrix[i][0] || ('Row ' + (i + 1));
        var raw = matrix[i][col];
        var li = document.createElement('li');
        li.className = 'bench-bar-row';
        var spanName = document.createElement('span');
        spanName.textContent = name;
        var strong = document.createElement('strong');
        strong.textContent = raw;
        var track = document.createElement('div');
        track.className = 'bench-bar-track';
        var fill = document.createElement('span');
        fill.style.width = Math.max(4, Math.round(Math.abs(values[i]) / max * 100)) + '%';
        track.appendChild(fill);
        li.appendChild(spanName);
        li.appendChild(strong);
        li.appendChild(track);
        panel.appendChild(li);
      });
    }

    var buttons = [];
    numericCols.forEach(function (col, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = headers[col];
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      btn.setAttribute('aria-controls', panel.id);
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.setAttribute('aria-selected', 'false'); });
        btn.setAttribute('aria-selected', 'true');
        render(col);
      });
      btn.addEventListener('keydown', function (e) {
        var i = buttons.indexOf(btn);
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = buttons[(i + 1) % buttons.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = buttons[(i - 1 + buttons.length) % buttons.length];
        if (e.key === 'Home') next = buttons[0];
        if (e.key === 'End') next = buttons[buttons.length - 1];
        if (next) { e.preventDefault(); next.focus(); next.click(); }
      });
      tablist.appendChild(btn);
      buttons.push(btn);
    });

    explorer.appendChild(tablist);
    explorer.appendChild(panel);
    render(numericCols[0]);

    var wrap = table.closest('.table-wrap');
    if (staticChart) staticChart.parentNode.removeChild(staticChart);
    if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(explorer, wrap);
  });
})();
