/* nechirvanothman.me — small behaviours. The site works without this file; it only adds comfort. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;

  /* ---- Light / dark ---- */
  function theme() {
    return root.getAttribute('data-theme') ||
      (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  d.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    var next = theme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (err) { /* private mode: the choice lasts for this page only */ }
  });

  /* ---- Mobile menu ---- */
  var menuBtn = d.querySelector('[data-menu-toggle]'), nav = d.getElementById('site-nav');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---- Filter chips on listing pages ---- */
  d.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var scope = group.closest('section') || d;
    var list = scope.querySelector('[data-filter-list]');
    var empty = scope.querySelector('[data-filter-empty]');
    if (!list) return;
    group.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (!chip) return;
      group.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      var key = chip.getAttribute('data-key'), value = chip.getAttribute('data-value'), shown = 0;
      list.querySelectorAll('[data-filter-item]').forEach(function (item) {
        var match = !key || item.getAttribute('data-' + key) === value;
        item.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  });

  /* ---- Copy buttons (links, citations) ---- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = d.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      d.body.appendChild(ta); ta.select();
      try { d.execCommand('copy') ? resolve() : reject(); } catch (err) { reject(err); }
      d.body.removeChild(ta);
    });
  }
  d.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy], [data-copy-from]');
    if (!btn) return;
    var text = btn.getAttribute('data-copy');
    if (text === null) {
      var box = btn.closest('.cite-box') || d;
      var src = box.querySelector(btn.getAttribute('data-copy-from'));
      text = src ? src.textContent.replace(/[ \t]+\n/g, '\n').trim() : '';
    }
    var label = btn.querySelector('[data-copy-label]') || btn, original = label.textContent;
    copyText(text).then(function () {
      label.textContent = btn.getAttribute('data-copied') || 'Copied';
      setTimeout(function () { label.textContent = original; }, 1800);
    }).catch(function () { /* clipboard blocked: the text stays selectable on the page */ });
  });

  /* ---- Forms (contact, notify): sent in the background through Formspree ---- */
  d.querySelectorAll('form[data-ajax-form]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var label = button ? button.textContent : '';
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }
      if (status) { status.textContent = ''; status.className = 'form-status'; }
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('Request failed');
          form.reset();
          if (status) { status.textContent = form.getAttribute('data-success') || 'Sent.'; status.classList.add('ok'); }
        })
        .catch(function () {
          if (status) {
            status.textContent = 'The message could not be sent. Please email nechirvanothman@gmail.com instead.';
            status.classList.add('err');
          }
        })
        .then(function () { if (button) { button.disabled = false; button.textContent = label; } });
    });
  });

  /* ---- Articles: table of contents + reading progress ---- */
  var prose = d.querySelector('[data-prose]'), toc = d.querySelector('[data-toc]');
  if (prose) {
    var heads = Array.prototype.slice.call(prose.querySelectorAll('h2'));
    if (toc && heads.length >= 3) {
      var ol = toc.querySelector('ol'), links = [];
      heads.forEach(function (h, i) {
        if (!h.id) h.id = (h.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section') + '-' + (i + 1);
        var li = d.createElement('li'), a = d.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent;
        li.appendChild(a); ol.appendChild(li); links.push(a);
      });
      toc.hidden = false;
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            links.forEach(function (a) { a.removeAttribute('aria-current'); });
            var active = links[heads.indexOf(en.target)];
            if (active) active.setAttribute('aria-current', 'true');
          });
        }, { rootMargin: '-15% 0px -70% 0px' });
        heads.forEach(function (h) { io.observe(h); });
      }
    }
    var bar = d.createElement('div');
    bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
    d.body.appendChild(bar);
    var ticking = false;
    var update = function () {
      var rect = prose.getBoundingClientRect();
      var total = rect.height - window.innerHeight * 0.5;
      var done = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), total);
      bar.style.width = (total > 0 ? (done / total) * 100 : 0) + '%';
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---- Search ---- */
  var dialog = d.getElementById('search-dialog');
  if (dialog && typeof dialog.showModal === 'function') {
    var input = dialog.querySelector('[data-search-input]');
    var results = dialog.querySelector('[data-search-results]');
    var index = null, loading = false;
    var names = { research: 'Research', courses: 'Courses', articles: 'Articles', opinions: 'Opinions' };
    var fold = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ًͯ-ٟ]/g, ''); };
    var hint = function (text) { results.innerHTML = ''; var p = d.createElement('p'); p.className = 'search-hint'; p.textContent = text; results.appendChild(p); };
    var render = function () {
      var q = fold(input.value).trim();
      if (!q) { results.innerHTML = ''; return; }
      if (!index) { hint('Loading…'); return; }
      var words = q.split(/\s+/);
      var hits = index.filter(function (it) { return words.every(function (w) { return it._hay.indexOf(w) !== -1; }); }).slice(0, 12);
      if (!hits.length) { hint('Nothing found for “' + input.value.trim() + '”. Try a shorter word.'); return; }
      results.innerHTML = '';
      hits.forEach(function (it) {
        var a = d.createElement('a'), t = d.createElement('span'), m = d.createElement('span');
        a.className = 'search-result result-' + it.section; a.href = it.url;
        t.className = 'search-result-title'; t.textContent = it.title;
        if (it.lang === 'ar' || it.lang === 'ckb') { t.dir = 'rtl'; t.lang = it.lang; }
        m.className = 'search-result-meta'; m.textContent = (names[it.section] || it.section) + (it.meta ? ', ' + it.meta : '');
        a.appendChild(t); a.appendChild(m); results.appendChild(a);
      });
    };
    var open = function () {
      dialog.showModal(); input.focus(); input.select();
      if (index || loading) return;
      loading = true;
      fetch(input.getAttribute('data-index')).then(function (r) { return r.json(); }).then(function (data) {
        index = data.map(function (it) { it._hay = fold([it.title, it.text, it.tags, it.keywords, it.meta, names[it.section]].join(' ')); return it; });
        render();
      }).catch(function () { hint('Search could not be loaded. Please try again.'); loading = false; });
    };
    d.addEventListener('click', function (e) { if (e.target.closest('[data-search-open]')) open(); });
    d.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (e.key === '/' && !dialog.open && tag !== 'input' && tag !== 'textarea' && tag !== 'select') { e.preventDefault(); open(); }
    });
    input.addEventListener('input', render);
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.querySelector('form').addEventListener('submit', function (e) {
      var first = results.querySelector('a');
      if (d.activeElement === input && first && input.value.trim()) { e.preventDefault(); window.location.href = first.href; }
    });
  }
})();
