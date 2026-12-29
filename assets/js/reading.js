/* Reading experience pack (post pages only):
   floating TOC with active-section highlight, reading-progress ring,
   font-size adjustment (remembered), focus mode, code-block copy
   buttons, image lightbox, and a little confetti when you finish. */
(function () {
  'use strict';

  var tools = document.getElementById('reading-tools');
  var article = document.querySelector('.blog-post');
  if (!tools || !article) return;
  var isZh = tools.getAttribute('data-lang') === 'zh';
  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  var toast = tools.querySelector('[data-reading-toast]');
  var toastTimer = null;
  function showToast(text, holdMs) {
    toast.textContent = text;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('show');
    }, holdMs || 2600);
  }

  /* ---------- Font size ---------- */
  var scale = parseFloat(storageGet('jachin-reading-scale') || '1');
  if (!(scale >= 0.85 && scale <= 1.35)) scale = 1;
  function applyScale() {
    article.style.fontSize = (scale * 100) + '%';
    storageSet('jachin-reading-scale', String(scale));
  }
  applyScale();

  /* ---------- Table of contents ---------- */
  var tocPanel = tools.querySelector('[data-reading-toc]');
  var tocList = tools.querySelector('[data-reading-toc-list]');
  var tocButton = tools.querySelector('[data-reading="toc"]');
  var headings = Array.prototype.slice.call(
    article.querySelectorAll('h2, h3'));
  var tocLinks = [];
  if (headings.length >= 2) {
    headings.forEach(function (h, i) {
      if (!h.id) h.id = 'section-' + (i + 1);
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      a.className = 'reading-toc-link level-' + h.tagName.toLowerCase();
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        h.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth',
                           block: 'start' });
        history.replaceState(null, '', '#' + h.id);
        if (window.innerWidth < 900) toggleToc(false);
      });
      tocList.appendChild(a);
      tocLinks.push({ heading: h, link: a });
    });
  } else if (tocButton) {
    tocButton.hidden = true;
  }
  function toggleToc(open) {
    var willOpen = typeof open === 'boolean' ? open : tocPanel.hidden;
    tocPanel.hidden = !willOpen;
    if (tocButton) tocButton.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }

  /* ---------- Progress ring + active heading + finish confetti ---------- */
  var ring = tools.querySelector('.ring-bar');
  var CIRC = 2 * Math.PI * 15.5;
  if (ring) {
    ring.style.strokeDasharray = CIRC;
    ring.style.strokeDashoffset = CIRC;
  }
  var celebrated = false;
  function confetti() {
    if (reducedMotion) return;
    var colors = ['#22d3ee', '#a78bfa', '#f472b6', '#fbbf24', '#34d399'];
    for (var i = 0; i < 42; i++) {
      var piece = document.createElement('span');
      piece.className = 'reading-confetti';
      piece.textContent = ['✦', '♥', '●'][i % 3];
      piece.style.left = (Math.random() * 100) + 'vw';
      piece.style.color = colors[i % colors.length];
      piece.style.fontSize = (10 + Math.random() * 12) + 'px';
      piece.style.animationDelay = (Math.random() * 0.5) + 's';
      piece.style.animationDuration = (2 + Math.random() * 1.4) + 's';
      document.body.appendChild(piece);
      window.setTimeout(function (el) { el.remove(); }, 4200, piece);
    }
  }
  function onScroll() {
    var rect = article.getBoundingClientRect();
    var total = rect.height - window.innerHeight * 0.6;
    var done = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
    if (ring) ring.style.strokeDashoffset = CIRC * (1 - done);
    if (tocLinks.length) {
      var current = null;
      tocLinks.forEach(function (item) {
        if (item.heading.getBoundingClientRect().top <= 140) current = item;
      });
      tocLinks.forEach(function (item) {
        item.link.classList.toggle('active', item === current);
      });
    }
    if (!celebrated && done >= 0.985 && rect.height > window.innerHeight) {
      celebrated = true;
      confetti();
      showToast(isZh ? '读完啦，撒花 🎉' : 'Finished — confetti for you 🎉', 3400);
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () { onScroll(); ticking = false; });
    }
  }, { passive: true });
  onScroll();

  /* ---------- Toolbar actions ---------- */
  var focusButton = tools.querySelector('[data-reading="focus"]');
  function setFocus(on) {
    document.body.classList.toggle('reading-focus', on);
    if (focusButton) focusButton.setAttribute('aria-pressed', on ? 'true' : 'false');
    var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
    showToast(on ? (isZh ? (touch ? '专注模式：只留正文，再点一次按钮退出' : '专注模式：只留正文，Esc 退出')
                         : (touch ? 'Focus mode: just the words. Tap the button again to exit' : 'Focus mode: just the words. Esc to exit'))
                 : (isZh ? '退出专注模式' : 'Focus mode off'), 2400);
  }
  tools.querySelector('.reading-toolbar').addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-reading]');
    if (!btn) return;
    var action = btn.getAttribute('data-reading');
    if (action === 'toc') toggleToc();
    if (action === 'smaller') { scale = Math.max(0.85, scale - 0.07); applyScale(); }
    if (action === 'bigger') { scale = Math.min(1.35, scale + 0.07); applyScale(); }
    if (action === 'focus') setFocus(!document.body.classList.contains('reading-focus'));
    if (action === 'top') {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  });
  document.addEventListener('pointerdown', function (ev) {
    if (!tocPanel.hidden && !tools.contains(ev.target)) toggleToc(false);
  });

  /* ---------- Code copy buttons ---------- */
  article.querySelectorAll('pre').forEach(function (pre) {
    var wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.textContent = isZh ? '复制' : 'Copy';
    btn.addEventListener('click', function () {
      var code = pre.innerText || pre.textContent || '';
      function done() {
        btn.textContent = isZh ? '已复制 ✓' : 'Copied ✓';
        window.setTimeout(function () {
          btn.textContent = isZh ? '复制' : 'Copy';
        }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done, function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
        ta.remove();
      }
    });
    wrap.appendChild(btn);
  });

  /* ---------- Image lightbox ---------- */
  var lightbox = tools.querySelector('[data-reading-lightbox]');
  var lightboxImg = lightbox.querySelector('img');
  var lightboxCaption = lightbox.querySelector('.reading-lightbox-caption');
  article.querySelectorAll('img').forEach(function (img) {
    img.classList.add('reading-zoomable');
    img.addEventListener('click', function () {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt || '';
      lightboxCaption.textContent = img.alt || '';
      lightbox.hidden = false;
      document.body.classList.add('reading-lightbox-open');
    });
  });
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('reading-lightbox-open');
  }
  lightbox.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (!lightbox.hidden) closeLightbox();
      else if (document.body.classList.contains('reading-focus')) setFocus(false);
      else if (!tocPanel.hidden) toggleToc(false);
    }
  });
})();
