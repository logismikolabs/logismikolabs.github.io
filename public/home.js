(function () {
  // Hero cursor glow (fine pointers only)
  var showcase = document.getElementById('hero-showcase');
  var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (showcase && finePointer && !reduced) {
    var active = false;
    showcase.addEventListener('pointerenter', function () { active = true; showcase.classList.add('is-active'); });
    showcase.addEventListener('pointerleave', function () { active = false; showcase.classList.remove('is-active'); });
    showcase.addEventListener('pointermove', function (e) {
      if (!active) return;
      var r = showcase.getBoundingClientRect();
      showcase.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      showcase.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  // Project brief builder
  var form = document.getElementById('brief-form');
  if (form) {
    var fields = {
      what: document.getElementById('brief-what'),
      stage: document.getElementById('brief-stage'),
      timeline: document.getElementById('brief-timeline'),
      budget: document.getElementById('brief-budget'),
      email: document.getElementById('brief-email')
    };
    var preview = document.getElementById('brief-preview');
    var previewText = document.getElementById('brief-preview-text');
    var sendLink = document.getElementById('brief-send');
    var copyBtn = document.getElementById('brief-copy');
    var statusEl = document.getElementById('brief-status');
    var emailAddr = 'logismikolabs@gmail.com';
    var draftKey = 'logismiko-brief-draft-v1';
    var draftNote = document.getElementById('brief-draft-note');
    var clearBtn = document.getElementById('brief-clear');
    var storage = null;
    try {
      var probe = 'logismiko-brief-probe';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      storage = window.localStorage;
    } catch (err) { storage = null; }

    function readDraft() {
      if (!storage) return null;
      try {
        var raw = storage.getItem(draftKey);
        if (!raw) return null;
        var data = JSON.parse(raw);
        return data && typeof data === 'object' ? data : null;
      } catch (err) { return null; }
    }
    function draftHasContent(data) {
      if (!data) return false;
      return Object.keys(fields).some(function (key) {
        return typeof data[key] === 'string' && data[key].trim() !== '';
      });
    }
    function saveDraft() {
      if (!storage) return;
      var data = {};
      var any = false;
      Object.keys(fields).forEach(function (key) {
        var value = fields[key].value;
        data[key] = value;
        if (typeof value === 'string' && value.trim() !== '') any = true;
      });
      try {
        if (any) storage.setItem(draftKey, JSON.stringify(data));
        else storage.removeItem(draftKey);
      } catch (err) { /* storage full or blocked: the form still works without saving */ }
      if (clearBtn) clearBtn.hidden = !any;
    }

    // Prefill from a Services page CTA (?service=…), unless a saved draft exists
    var serviceNames = {
      'ai-engineering': 'AI engineering',
      'web-development': 'Web application development',
      'mobile-development': 'Mobile application development',
      'consulting': 'Product engineering & consulting'
    };
    var prefilledService = null;
    try {
      var serviceParam = new URLSearchParams(window.location.search).get('service');
      if (serviceParam && serviceNames[serviceParam]) prefilledService = serviceNames[serviceParam];
    } catch (err) { prefilledService = null; }

    var storedDraft = readDraft();
    if (draftHasContent(storedDraft)) {
      Object.keys(fields).forEach(function (key) {
        if (typeof storedDraft[key] === 'string') fields[key].value = storedDraft[key];
      });
      if (draftNote) draftNote.hidden = false;
      if (clearBtn) clearBtn.hidden = false;
    } else if (prefilledService) {
      fields.what.value = 'Service: ' + prefilledService + ' — ';
      if (sendLink) sendLink.href = 'mailto:' + emailAddr + '?subject=' + encodeURIComponent(prefilledService + ' enquiry');
    }

    function setError(key, message) {
      var input = fields[key];
      var err = document.getElementById('brief-' + key + '-error');
      if (message) { input.setAttribute('aria-invalid', 'true'); } else { input.removeAttribute('aria-invalid'); }
      if (err) err.textContent = message || '';
    }
    function validate() {
      var ok = true;
      var what = fields.what.value.trim();
      if (what.length < 10) { setError('what', 'Tell us a little more (at least 10 characters).'); ok = false; } else { setError('what', ''); }
      if (!fields.stage.value) { setError('stage', 'Pick a stage.'); ok = false; } else { setError('stage', ''); }
      if (!fields.timeline.value) { setError('timeline', 'Pick a timeline.'); ok = false; } else { setError('timeline', ''); }
      var email = fields.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('email', 'Enter a valid email address.'); ok = false; } else { setError('email', ''); }
      return ok;
    }
    function compose() {
      var lines = [
        'Project brief',
        '',
        'What we are building: ' + fields.what.value.trim(),
        'Current stage: ' + fields.stage.value,
        'Target timeline: ' + fields.timeline.value
      ];
      var budget = fields.budget.value.trim();
      if (budget) lines.push('Rough budget: ' + budget);
      lines.push('Reply email: ' + fields.email.value.trim());
      return lines.join('\n');
    }
    function subjectFor() {
      var first = fields.what.value.trim().split(/\r?\n/)[0].slice(0, 60);
      return 'Project brief: ' + first;
    }

    Object.keys(fields).forEach(function (key) {
      fields[key].addEventListener('input', function () {
        if (fields[key].getAttribute('aria-invalid') === 'true') validate();
        saveDraft();
      });
      fields[key].addEventListener('change', function () {
        if (fields[key].getAttribute('aria-invalid') === 'true') validate();
        saveDraft();
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        Object.keys(fields).forEach(function (key) {
          fields[key].value = '';
          setError(key, '');
        });
        try { if (storage) storage.removeItem(draftKey); } catch (err) { /* ignore */ }
        if (draftNote) draftNote.hidden = true;
        preview.hidden = true; copyBtn.hidden = true; sendLink.hidden = true;
        statusEl.textContent = 'Draft cleared.';
        clearBtn.hidden = true;
        fields.what.focus();
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        statusEl.textContent = 'Please fix the highlighted fields.';
        preview.hidden = true; copyBtn.hidden = true; sendLink.hidden = true;
        return;
      }
      var text = compose();
      previewText.textContent = text;
      preview.hidden = false;
      copyBtn.hidden = false;
      sendLink.hidden = false;
      sendLink.href = 'mailto:' + emailAddr + '?subject=' + encodeURIComponent(subjectFor()) + '&body=' + encodeURIComponent(text);
      copyBtn.textContent = 'Copy brief';
      statusEl.textContent = 'Brief ready. Copy it, or open it in your email app.';
    });

    copyBtn.addEventListener('click', function () {
      var text = previewText.textContent;
      function done() { copyBtn.textContent = 'Copied'; statusEl.textContent = 'Brief copied to clipboard.'; }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { statusEl.textContent = 'Copy not available; select the text above instead.'; }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
    });
  }
})();
