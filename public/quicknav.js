/* Site-wide quick navigation: header trigger, Ctrl/Cmd+K, grouped destinations. */

/* Print preparation: open closed disclosure blocks while printing, then restore them. */
(function () {
  var opened = null;
  function expand() {
    if (opened) return;
    opened = [];
    var closed = document.querySelectorAll('details:not([open])');
    Array.prototype.forEach.call(closed, function (item) {
      item.open = true;
      opened.push(item);
    });
  }
  function restore() {
    if (!opened) return;
    opened.forEach(function (item) { item.open = false; });
    opened = null;
  }
  window.addEventListener('beforeprint', expand);
  window.addEventListener('afterprint', restore);
  if (window.matchMedia) {
    var mq = window.matchMedia('print');
    var onChange = function (e) { if (e.matches) expand(); else restore(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
})();

(function () {
  var trigger = document.querySelector('[data-qnav-trigger]');
  if (!trigger) return;

  var groups = [
    {
      label: 'Work',
      items: [
        { title: 'All studio projects', url: '/projects/', keys: 'work projects index' },
        { title: 'Mobile Engineering Standards', url: '/projects/mobile-engineering-standards/', keys: 'mobile standards android ios ci size budgets' },
        { title: 'Web Design System', url: '/projects/web-design-system/', keys: 'web design system components custom elements tokens' },
        { title: 'screencap', url: '/projects/screencap/', keys: 'visual qa screenshots capture playwright benchmark' },
        { title: 'screencheck', url: '/projects/screencheck/', keys: 'visual qa heuristics pixel diff vision llm' },
        { title: 'pngtool', url: '/projects/pngtool/', keys: 'png diff image tiling node zero dependencies' },
        { title: 'promptcheck', url: '/projects/promptcheck/', keys: 'ai llm prompts evaluation regression budgets' },
        { title: 'a11ycheck', url: '/projects/a11ycheck/', keys: 'accessibility wcag checks playwright ci' },
        { title: 'visualqa-mcp', url: '/projects/visualqa-mcp/', keys: 'mcp agent visual qa server tools' },
        { title: 'contractcheck', url: '/projects/contractcheck/', keys: 'api openapi contracts har spec drift' },
        { title: 'ci-audit', url: '/projects/ci-audit/', keys: 'ci cd github actions workflows security audit' },
        { title: 'localecheck', url: '/projects/localecheck/', keys: 'localisation translations pseudo locale i18n' },
        { title: 'tokencheck', url: '/projects/tokencheck/', keys: 'design tokens contrast wcag custom properties' }
      ]
    },
    {
      label: 'Services',
      items: [
        { title: 'AI engineering', url: '/services/#ai-engineering', keys: 'ai llm rag agents' },
        { title: 'Web application development', url: '/services/#web-development', keys: 'web apps saas apis frontend' },
        { title: 'Mobile application development', url: '/services/#mobile-development', keys: 'mobile ios android cross platform' },
        { title: 'Product engineering and consulting', url: '/services/#consulting', keys: 'consulting architecture review spec' }
      ]
    },
    {
      label: 'Writing',
      items: [
        { title: 'All writing notes', url: '/writing/', keys: 'writing notes index blog engineering' },
        { title: '26 pages in 7.69 seconds', url: '/writing/26-pages-in-7-69-seconds.html', keys: 'screencap benchmark visual qa playwright capture speed mobile' },
        { title: 'Budgets a store delivery size can actually meet', url: '/writing/mobile-budgets.html', keys: 'mobile budgets size store delivery' },
        { title: 'Same seed, same candles', url: '/writing/deterministic-market-data.html', keys: 'deterministic market data seed benchmarks' },
        { title: 'Flutter vs Expo vs Capacitor: how we choose a cross-platform stack', url: '/writing/flutter-vs-expo-vs-capacitor.html', keys: 'mobile flutter expo capacitor stack choice' },
        { title: 'Why is my app 40 MB? What actually ships in an Android AAB and an iOS IPA', url: '/writing/why-is-my-app-40mb.html', keys: 'mobile app size android ios aab ipa' },
        { title: 'Google Play and App Store rejection reasons, and the fix for each', url: '/writing/app-store-rejection-reasons.html', keys: 'mobile store review google play app store rejection' },
        { title: 'Cold start budgets: what 2.5 s looks like on a budget phone', url: '/writing/cold-start-budgets.html', keys: 'mobile cold start performance android ios' },
        { title: 'Over-the-air updates that fit a size budget', url: '/writing/ota-updates-that-fit-a-budget.html', keys: 'mobile ota updates size budget capacitor' },
        { title: 'Deep links that survive production', url: '/writing/deep-links-that-survive-production.html', keys: 'mobile deep links android ios universal links' },
        { title: 'Battery and data budgets: the mobile costs after cold start', url: '/writing/battery-and-data-budgets.html', keys: 'mobile battery data performance' },
        { title: 'What a store re-review costs your launch', url: '/writing/what-a-store-re-review-costs.html', keys: 'mobile store review launch timeline' },
        { title: 'Visual regression testing with Playwright and GitHub Actions', url: '/writing/playwright-visual-regression.html', keys: 'visual qa playwright github actions ci' },
        { title: 'Tuning pixel diff thresholds so CI stays green', url: '/writing/pixel-diff-thresholds.html', keys: 'visual qa pixel diff thresholds ci' },
        { title: 'Catching layout bugs before launch with screencheck', url: '/writing/visual-qa-with-screencheck.html', keys: 'visual qa screencheck layout heuristics' },
        { title: 'Zero-dependency PNG diffing and tiling in Node.js', url: '/writing/zero-dependency-png-diffing.html', keys: 'visual qa png diff tiling node' },
        { title: 'Flaky screenshots: fonts, animations, and viewport drift', url: '/writing/flaky-screenshots.html', keys: 'visual qa flaky screenshots fonts animations' },
        { title: 'Testing dark mode and theming visually', url: '/writing/visual-testing-dark-mode.html', keys: 'visual qa dark mode theme testing' },
        { title: 'RAG in production: chunking, retrieval, and cost per answer', url: '/writing/rag-in-production.html', keys: 'ai rag retrieval chunking cost' },
        { title: 'How to evaluate an AI feature before shipping it', url: '/writing/evaluating-ai-features.html', keys: 'ai evaluation features testing' },
        { title: 'AI agent architecture: tools, guardrails, and the human in the loop', url: '/writing/ai-agent-architecture.html', keys: 'ai agents guardrails architecture' },
        { title: 'Guarding the cost of an LLM feature over time', url: '/writing/guarding-llm-cost.html', keys: 'ai llm cost budgets' },
        { title: 'From prototype to prompt pipeline', url: '/writing/prompt-pipeline.html', keys: 'ai prompts pipeline' },
        { title: 'An architecture review checklist for a growing codebase', url: '/writing/architecture-review-checklist.html', keys: 'consulting architecture review checklist' },
        { title: 'How to scope an MVP before hiring a development studio', url: '/writing/scope-an-mvp.html', keys: 'consulting mvp scope hiring' },
        { title: 'What belongs in a technical spec', url: '/writing/technical-spec.html', keys: 'consulting spec technical' },
        { title: 'A launch checklist for the month after an MVP ships', url: '/writing/post-launch-checklist.html', keys: 'consulting launch checklist mvp' },
        { title: 'How to read a studio\u2019s estimate', url: '/writing/reading-a-studio-estimate.html', keys: 'consulting estimate pricing' },
        { title: '180 components, zero dependencies: a framework-free design system', url: '/writing/web-design-system-zero-dependencies.html', keys: 'web design system components zero dependencies' },
        { title: 'Security headers, measured: what production sites miss most', url: '/writing/security-headers-measured.html', keys: 'web security headers csp hsts headerscheck' },
        { title: 'Performance budgets in CI with headless Chromium', url: '/writing/vitalscheck-performance-budgets.html', keys: 'web performance core web vitals ci vitalscheck' },
        { title: 'Catching API contract drift from real browser traffic', url: '/writing/api-contract-drift.html', keys: 'web openapi api testing contractcheck drift' },
        { title: 'Design tokens that stay honest', url: '/writing/design-tokens-that-stay-honest.html', keys: 'web design tokens contrast tokencheck' },
        { title: 'Localisation QA before you enter a new market', url: '/writing/localisation-qa.html', keys: 'web localisation i18n localecheck' },
        { title: 'Accessibility gates that don\u2019t lie: baselines, ignores, and manual checks', url: '/writing/accessibility-gates.html', keys: 'web accessibility wcag a11ycheck baseline' },
        { title: 'Tool design for coding agents: lessons from two MCP servers', url: '/writing/tool-design-for-coding-agents.html', keys: 'ai mcp agents tool design visualqa auditkit' },
        { title: 'An LLM-as-judge gate you can actually trust', url: '/writing/llm-as-judge-gate.html', keys: 'ai llm evaluation judge calibration promptcheck' },
        { title: 'The release-readiness audit we run before launch', url: '/writing/release-readiness-audit.html', keys: 'consulting launch audit release readiness' },
        { title: 'CI supply chain hardening without slowing the team', url: '/writing/ci-supply-chain-hardening.html', keys: 'consulting github actions supply chain ci-audit' }
      ]
    },
    {
      label: 'Writing topics',
      items: [
        { title: 'Mobile engineering notes', url: '/writing/topics/mobile/', keys: 'topics mobile engineering notes hub' },
        { title: 'Visual QA notes', url: '/writing/topics/visual-qa/', keys: 'topics visual qa notes hub' },
        { title: 'AI engineering notes', url: '/writing/topics/ai/', keys: 'topics ai engineering notes hub' },
        { title: 'Consulting notes', url: '/writing/topics/consulting/', keys: 'topics consulting product notes hub' },
        { title: 'Web engineering notes', url: '/writing/topics/web/', keys: 'topics web engineering notes hub' }
      ]
    },
    {
      label: 'FAQ',
      items: [
        { title: 'All FAQ questions', url: '/faq/', keys: 'faq questions answers' },
        { title: 'Working with us', url: '/faq/#working-with-us', keys: 'faq clients projects start' },
        { title: 'Process and scope', url: '/faq/#process-and-scope', keys: 'faq scope changes pricing timeline' },
        { title: 'After launch', url: '/faq/#after-launch', keys: 'faq ownership ip nda quality' }
      ]
    },
    {
      label: 'Contact',
      items: [
        { title: 'Contact and project brief', url: '/#contact', keys: 'contact email brief start project enquiry' }
      ]
    },
    {
      label: 'Tool docs',
      items: [
        { title: 'Mobile Engineering Standards docs', url: 'https://logismikolabs.com/mobile-engineering-standards/', keys: 'docs mobile standards' },
        { title: 'Web Design System docs', url: 'https://logismikolabs.com/web-design-system/', keys: 'docs web design system' },
        { title: 'screencap docs', url: 'https://logismikolabs.com/screencap/', keys: 'docs visual qa screencap' },
        { title: 'screencheck docs', url: 'https://logismikolabs.com/screencheck/', keys: 'docs visual qa screencheck' },
        { title: 'pngtool docs', url: 'https://logismikolabs.com/pngtool/', keys: 'docs image pngtool' },
        { title: 'promptcheck docs', url: 'https://logismikolabs.com/promptcheck/', keys: 'docs ai promptcheck' },
        { title: 'a11ycheck docs', url: 'https://logismikolabs.com/a11ycheck/', keys: 'docs accessibility a11ycheck' },
        { title: 'visualqa-mcp docs', url: 'https://logismikolabs.com/visualqa-mcp/', keys: 'docs mcp visual qa' },
        { title: 'contractcheck docs', url: 'https://logismikolabs.com/contractcheck/', keys: 'docs api contractcheck' },
        { title: 'ci-audit docs', url: 'https://logismikolabs.com/ci-audit/', keys: 'docs ci audit' },
        { title: 'localecheck docs', url: 'https://logismikolabs.com/localecheck/', keys: 'docs localisation localecheck' },
        { title: 'tokencheck docs', url: 'https://logismikolabs.com/tokencheck/', keys: 'docs design tokens contrast tokencheck' }
      ]
    }
  ];

  trigger.hidden = false;
  var kbd = trigger.querySelector('.qnav-kbd');
  if (kbd) {
    var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || '');
    kbd.textContent = isMac ? '\u2318K' : 'Ctrl K';
  }

  var overlay = document.createElement('div');
  overlay.className = 'qnav-overlay';
  overlay.hidden = true;
  overlay.innerHTML =
    '<div class="qnav-dialog" role="dialog" aria-modal="true" aria-label="Quick navigation">' +
      '<div class="qnav-head">' +
        '<div class="qnav-search">' +
          '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13.2 13.2 17 17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
          '<input class="qnav-input" id="qnav-input" type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="qnav-list" aria-label="Search destinations" placeholder="Search projects, services, and notes" autocomplete="off" spellcheck="false" />' +
        '</div>' +
        '<button type="button" class="qnav-close" aria-label="Close quick navigation">' +
          '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="qnav-list" id="qnav-list" role="listbox" aria-label="Destinations"></div>' +
      '<p class="qnav-status visually-hidden" role="status" aria-live="polite"></p>' +
      '<p class="qnav-foot" aria-hidden="true">\u2191\u2193 to move \u00b7 Enter to open \u00b7 Esc to close</p>' +
    '</div>';
  document.body.appendChild(overlay);

  var dialog = overlay.querySelector('.qnav-dialog');
  var list = overlay.querySelector('.qnav-list');
  var input = overlay.querySelector('.qnav-input');
  var closeBtn = overlay.querySelector('.qnav-close');
  var statusEl = overlay.querySelector('.qnav-status');

  var options = [];
  var active = -1;
  var isOpen = false;
  var lastFocus = null;

  function matches(item, terms, groupLabel) {
    if (!terms.length) return true;
    var haystack = (item.title + ' ' + (item.keys || '') + ' ' + groupLabel).toLowerCase();
    for (var i = 0; i < terms.length; i++) {
      if (haystack.indexOf(terms[i]) === -1) return false;
    }
    return true;
  }

  function setActive(index) {
    if (!options.length) {
      active = -1;
      input.removeAttribute('aria-activedescendant');
      return;
    }
    if (index < 0) index = options.length - 1;
    if (index >= options.length) index = 0;
    active = index;
    options.forEach(function (opt, i) {
      opt.el.setAttribute('aria-selected', i === active ? 'true' : 'false');
    });
    var current = options[active].el;
    input.setAttribute('aria-activedescendant', current.id);
    if (current.scrollIntoView) current.scrollIntoView({ block: 'nearest' });
  }

  function render(query) {
    var raw = String(query || '').trim();
    var terms = raw ? raw.toLowerCase().split(/\s+/) : [];
    list.innerHTML = '';
    options = [];
    active = -1;
    input.removeAttribute('aria-activedescendant');

    groups.forEach(function (group, gi) {
      var matched = group.items.filter(function (item) {
        return matches(item, terms, group.label);
      });
      if (!matched.length) return;
      var groupEl = document.createElement('div');
      groupEl.className = 'qnav-group';
      groupEl.setAttribute('role', 'group');
      var labelId = 'qnav-group-' + gi;
      groupEl.setAttribute('aria-labelledby', labelId);
      var label = document.createElement('div');
      label.className = 'qnav-group-label';
      label.id = labelId;
      label.textContent = group.label;
      groupEl.appendChild(label);
      matched.forEach(function (item) {
        var opt = document.createElement('div');
        opt.className = 'qnav-opt';
        opt.id = 'qnav-opt-' + options.length;
        opt.setAttribute('role', 'option');
        opt.setAttribute('aria-selected', 'false');
        opt.textContent = item.title;
        opt.addEventListener('click', function () { go(item.url); });
        opt.addEventListener('mousemove', function () {
          for (var k = 0; k < options.length; k++) {
            if (options[k].el === opt) {
              if (k !== active) setActive(k);
              break;
            }
          }
        });
        groupEl.appendChild(opt);
        options.push({ el: opt, url: item.url });
      });
      list.appendChild(groupEl);
    });

    if (!options.length) {
      var empty = document.createElement('p');
      empty.className = 'qnav-empty';
      empty.textContent = raw ? 'No destinations match \u201c' + raw + '\u201d.' : 'No destinations available.';
      list.appendChild(empty);
    } else {
      setActive(0);
    }
    statusEl.textContent = options.length
      ? options.length + (options.length === 1 ? ' result' : ' results')
      : 'No results';
  }

  function go(url) {
    window.location.href = url;
  }

  function openDialog() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    input.value = '';
    render('');
    input.focus();
  }

  function closeDialog() {
    if (!isOpen) return;
    isOpen = false;
    overlay.hidden = true;
    var target = lastFocus && lastFocus !== document.body && typeof lastFocus.focus === 'function'
      ? lastFocus
      : trigger;
    if (target && target.focus) target.focus();
  }

  trigger.addEventListener('click', function (e) {
    e.preventDefault();
    openDialog();
  });
  closeBtn.addEventListener('click', closeDialog);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeDialog();
  });
  input.addEventListener('input', function () { render(input.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') {
      if (!options.length) return;
      e.preventDefault();
      setActive(active + 1);
    } else if (e.key === 'ArrowUp') {
      if (!options.length) return;
      e.preventDefault();
      setActive(active - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0 && options[active]) go(options[active].url);
    }
  });
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDialog();
      return;
    }
    if (e.key !== 'Tab') return;
    var current = document.activeElement;
    if (e.shiftKey) {
      if (current === input || !dialog.contains(current)) {
        e.preventDefault();
        closeBtn.focus();
      }
    } else if (current === closeBtn || !dialog.contains(current)) {
      e.preventDefault();
      input.focus();
    }
  });
  document.addEventListener('keydown', function (e) {
    var key = e.key ? e.key.toLowerCase() : '';
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && key === 'k') {
      e.preventDefault();
      if (isOpen) closeDialog(); else openDialog();
      return;
    }
    if (e.key === 'Escape' && isOpen) closeDialog();
  });
})();
