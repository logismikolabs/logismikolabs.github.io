/* Progressive enhancements for writing posts: reading progress, table of contents, benchmark explorer, copy as Markdown, section anchor links. */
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
  headings.forEach(function (h, i) {
    if (!h.id) h.id = 'section-' + (i + 1);
  });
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

    var tocInline = document.createElement('details');
    tocInline.className = 'toc-inline';
    var summary = document.createElement('summary');
    summary.textContent = 'Contents';
    tocInline.appendChild(summary);
    tocInline.appendChild(buildList());
    container.insertBefore(tocInline, headings[0]);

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
        if (tocInline.open) tocInline.open = false;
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

  /* Copy as Markdown */
  var meta = container ? container.querySelector('.meta') : null;
  if (container && meta) {
    function escapeText(text) {
      return String(text).replace(/([\\`*_{}\[\]])/g, '\\$1');
    }
    function collapse(text) {
      return String(text).replace(/\s+/g, ' ');
    }
    function absoluteUrl(href) {
      if (!href) return '';
      if (/^(#|mailto:|tel:|data:)/i.test(href)) return href;
      try { return new URL(href, window.location.href).href; } catch (err) { return href; }
    }
    function wrapInline(marker, text) {
      var m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m[2]) return text;
      return m[1] + marker + m[2] + marker + m[3];
    }
    function inlineCode(text) {
      var t = collapse(text).trim();
      if (!t) return '';
      var ticks = '`';
      while (t.indexOf(ticks) !== -1) ticks += '`';
      var pad = /^`|`$/.test(t) ? ' ' : '';
      return ticks + pad + t + pad + ticks;
    }
    function inline(node) {
      var out = '';
      var kids = node.childNodes;
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i];
        if (c.nodeType === 3) { out += escapeText(collapse(c.nodeValue)); continue; }
        if (c.nodeType !== 1) continue;
        var tag = c.tagName.toLowerCase();
        if (tag === 'br') { out += '  \n'; continue; }
        if (tag === 'strong' || tag === 'b') { out += wrapInline('**', inline(c)); continue; }
        if (tag === 'em' || tag === 'i') { out += wrapInline('*', inline(c)); continue; }
        if (tag === 'code') { out += inlineCode(c.textContent); continue; }
        if (tag === 'a' && c.classList && c.classList.contains('heading-anchor')) continue;
        if (tag === 'a') {
          var href = absoluteUrl(c.getAttribute('href') || '');
          var label = inline(c).trim();
          if (!href) { out += label; continue; }
          href = href.replace(/\(/g, '%28').replace(/\)/g, '%29');
          out += '[' + (label || escapeText(href)) + '](' + href + ')';
          continue;
        }
        if (tag === 'img') {
          var src = absoluteUrl(c.getAttribute('src') || '');
          if (src) out += '![' + escapeText(collapse(c.getAttribute('alt') || '')) + '](' + src + ')';
          continue;
        }
        out += inline(c);
      }
      return out;
    }
    function quote(text) {
      return text.split('\n').map(function (line) { return line ? '> ' + line : '>'; }).join('\n');
    }
    function listBlock(el, depth) {
      var ordered = el.tagName.toLowerCase() === 'ol';
      var pad = new Array(depth + 1).join('  ');
      var lines = [];
      var items = Array.prototype.filter.call(el.children, function (c) {
        return c.tagName.toLowerCase() === 'li';
      });
      items.forEach(function (li, i) {
        var marker = ordered ? (i + 1) + '. ' : '- ';
        var text = '';
        var nested = [];
        Array.prototype.forEach.call(li.childNodes, function (c) {
          if (c.nodeType === 3) text += escapeText(collapse(c.nodeValue));
          else if (c.nodeType === 1) {
            var t = c.tagName.toLowerCase();
            if (t === 'ul' || t === 'ol') nested.push(c);
            else if (t === 'p') text += inline(c).trim();
            else text += inline(c);
          }
        });
        lines.push(pad + marker + text.trim());
        nested.forEach(function (nl) { lines.push(listBlock(nl, depth + 1)); });
      });
      return lines.join('\n');
    }
    function cellText(cell) {
      return inline(cell).trim().replace(/\|/g, '\\|').replace(/\n/g, ' ');
    }
    function rowCells(tr) {
      return Array.prototype.map.call(tr.children, cellText);
    }
    function tableBlock(table) {
      var headTrs = Array.prototype.slice.call(table.querySelectorAll('thead tr'));
      var bodyTrs = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
      var header = null;
      var rows = [];
      if (headTrs.length) {
        header = rowCells(headTrs[0]);
        headTrs.slice(1).forEach(function (tr) { rows.push(rowCells(tr)); });
      } else if (bodyTrs.length) {
        header = rowCells(bodyTrs.shift());
      }
      bodyTrs.forEach(function (tr) { rows.push(rowCells(tr)); });
      if (!header || !header.length) return '';
      var cols = header.length;
      function line(cells) {
        var out = [];
        for (var i = 0; i < cols; i++) out.push(cells[i] || '');
        return '| ' + out.join(' | ') + ' |';
      }
      var lines = [line(header), '| ' + header.map(function () { return '---'; }).join(' | ') + ' |'];
      rows.forEach(function (r) { lines.push(line(r)); });
      return lines.join('\n');
    }
    function isSkipped(el) {
      return el.classList && (el.classList.contains('toc-inline') || el.classList.contains('bench-explorer') || el.classList.contains('post-meta-row'));
    }
    function blocks(node) {
      var parts = [];
      var kids = node.childNodes;
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i];
        if (c.nodeType !== 1) continue;
        if (isSkipped(c) || c.tagName.toLowerCase() === 'summary') continue;
        var md = block(c);
        if (md) parts.push(md);
      }
      return parts.join('\n\n');
    }
    function block(el) {
      var tag = el.tagName.toLowerCase();
      if (tag === 'h1' || tag === 'script' || tag === 'style' || tag === 'noscript') return '';
      if (el.classList.contains('meta') || el.classList.contains('post-context')) return '';
      if (/^h[2-6]$/.test(tag)) {
        var text = inline(el).trim();
        return text ? new Array(parseInt(tag.charAt(1), 10) + 1).join('#') + ' ' + text : '';
      }
      if (tag === 'p') return inline(el).trim();
      if (tag === 'ul' || tag === 'ol') return listBlock(el, 0);
      if (tag === 'pre') {
        var code = el.querySelector('code');
        var raw = (code || el).textContent.replace(/^\n+/, '').replace(/\n+$/, '');
        var fence = '```';
        (raw.match(/`+/g) || []).forEach(function (run) {
          if (run.length >= fence.length) fence = new Array(run.length + 2).join('`');
        });
        return fence + '\n' + raw + '\n' + fence;
      }
      if (tag === 'table') return tableBlock(el);
      if (tag === 'details') {
        var parts = [];
        var summary = el.querySelector('summary');
        if (summary) {
          var label = inline(summary).trim();
          if (label) parts.push('**' + label + '**');
        }
        var inner = blocks(el);
        if (inner) parts.push(inner);
        return parts.join('\n\n');
      }
      if (tag === 'blockquote') {
        var quoted = blocks(el) || inline(el).trim();
        return quoted ? quote(quoted) : '';
      }
      if (tag === 'hr') return '---';
      if (tag === 'div' || tag === 'aside' || tag === 'figure' || tag === 'section') {
        var wrapped = blocks(el);
        if (wrapped) return wrapped;
        return inline(el).trim();
      }
      var nested = blocks(el);
      if (nested) return nested;
      return inline(el).trim();
    }
    function buildMarkdown() {
      var titleEl = article.querySelector('h1');
      var title = titleEl ? collapse(titleEl.textContent).trim() : collapse(document.title).trim();
      var descMeta = document.querySelector('meta[name="description"]');
      var desc = descMeta ? collapse(descMeta.getAttribute('content') || '').trim() : '';
      var contextEl = container.querySelector('.post-context');
      var contextText = contextEl ? collapse(contextEl.textContent).trim() : '';
      var metaText = collapse(meta.textContent).trim();
      var infoLine = [contextText, metaText].filter(Boolean).join(' · ');
      var parts = [];
      if (title) parts.push('# ' + escapeText(title));
      if (desc) parts.push('> ' + escapeText(desc));
      if (infoLine) parts.push('*' + escapeText(infoLine) + '*');
      var body = blocks(container);
      if (body) parts.push(body);
      return parts.join('\n\n') + '\n';
    }

    var metaRow = document.createElement('div');
    metaRow.className = 'post-meta-row';
    meta.parentNode.insertBefore(metaRow, meta);
    metaRow.appendChild(meta);

    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-md';
    copyBtn.textContent = 'Copy as Markdown';

    var status = document.createElement('p');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    metaRow.appendChild(copyBtn);
    metaRow.appendChild(status);

    var resetTimer = null;
    function announce(message) {
      status.textContent = '';
      window.setTimeout(function () { status.textContent = message; }, 60);
    }

    copyBtn.addEventListener('click', function () {
      var md = buildMarkdown();
      function done() {
        copyBtn.textContent = 'Copied';
        copyBtn.dataset.state = 'copied';
        announce('Copied as Markdown to clipboard.');
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          copyBtn.textContent = 'Copy as Markdown';
          delete copyBtn.dataset.state;
        }, 1800);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = md;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        if (ok) done();
        else announce('Copy not available in this browser.');
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(md).then(done, fallback);
      } else {
        fallback();
      }
    });
  }

  /* Section anchor links on h2 headings */
  if (container && headings.length) {
    var anchorStatus = document.createElement('p');
    anchorStatus.className = 'visually-hidden';
    anchorStatus.setAttribute('role', 'status');
    anchorStatus.setAttribute('aria-live', 'polite');
    container.appendChild(anchorStatus);

    function announceAnchor(message) {
      anchorStatus.textContent = '';
      window.setTimeout(function () { anchorStatus.textContent = message; }, 60);
    }

    headings.forEach(function (h) {
      if (!h.id) return;
      var sectionLabel = h.textContent.replace(/\s+/g, ' ').trim();
      var link = document.createElement('a');
      link.className = 'heading-anchor';
      link.href = '#' + h.id;
      link.setAttribute('aria-label', 'Copy link to section: ' + sectionLabel);
      link.innerHTML =
        '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
          '<path class="heading-anchor-link" d="M6.4 9.6a3.2 3.2 0 0 0 4.5 0l1.9-1.9a3.2 3.2 0 0 0-4.5-4.5L7.1 4.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
          '<path class="heading-anchor-link" d="M9.6 6.4a3.2 3.2 0 0 0-4.5 0L3.2 8.3a3.2 3.2 0 0 0 4.5 4.5l1.2-1.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
          '<path class="heading-anchor-check" d="M3.5 8.5 6.6 11.6 12.5 5.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>';
      h.appendChild(link);

      var resetTimer = null;
      link.addEventListener('click', function () {
        var url = window.location.href.split('#')[0] + '#' + h.id;
        function done() {
          link.dataset.state = 'copied';
          announceAnchor('Section link copied to clipboard.');
          if (resetTimer) window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(function () { delete link.dataset.state; }, 1800);
        }
        function fallback() {
          var ta = document.createElement('textarea');
          ta.value = url;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = false;
          try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
          document.body.removeChild(ta);
          if (ok) done();
          else announceAnchor('Copy not available in this browser.');
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done, fallback);
        } else {
          fallback();
        }
      });
    });
  }
})();
