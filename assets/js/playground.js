/* Playground pack: day/night particles, cursor glow, click bursts,
   scroll progress, 3D card tilt, Ctrl/⌘+K command palette and the
   playable homepage terminal. Effects can be toggled (palette or the
   terminal `effects` command) and respect prefers-reduced-motion. */
(function () {
  'use strict';

  var root = document.documentElement;
  var paletteEl = document.getElementById('command-palette');
  var lang = (paletteEl && paletteEl.getAttribute('data-lang')) ||
    (root.getAttribute('lang') || 'en').slice(0, 2);
  var isZh = lang === 'zh';
  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function isLight() { return root.getAttribute('data-theme') === 'light'; }
  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  /* ---------- Effects on/off ---------- */
  var savedEffects = storageGet('jachin-effects');
  var effectsOn = savedEffects ? savedEffects === 'on' : !reducedMotion;

  /* ---------- Particles: stars by night, petals by day ---------- */
  var canvas = document.createElement('canvas');
  canvas.id = 'particle-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, particles = [], bursts = [], rafId = null;

  function particleCount() {
    return Math.max(32, Math.min(90, Math.round(W * H / 22000)));
  }

  function makeParticle(anywhere) {
    if (isLight()) {
      return {
        petal: true,
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : -16,
        size: 5 + Math.random() * 6,
        vy: 0.35 + Math.random() * 0.65,
        sway: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.02,
        alpha: 0.35 + Math.random() * 0.35,
        hue: 330 + Math.random() * 25
      };
    }
    return {
      petal: false,
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.6 + Math.random() * 1.3,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      phase: Math.random() * Math.PI * 2
    };
  }

  function initParticles() {
    particles = [];
    var n = particleCount();
    for (var i = 0; i < n; i++) particles.push(makeParticle(true));
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initParticles();
  }

  function drawPetal(x, y, size, rot, alpha, hue) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, 0.55);
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fillStyle = 'hsla(' + hue + ', 85%, 78%, ' + alpha + ')';
    ctx.fill();
    ctx.restore();
  }

  function frame(now) {
    if (!effectsOn) { rafId = null; return; }
    ctx.clearRect(0, 0, W, H);
    var light = isLight();
    var i, j, p;

    if (!light) {
      /* Constellation lines between nearby stars. */
      for (i = 0; i < particles.length; i++) {
        for (j = i + 1; j < particles.length; j++) {
          var a = particles[i], b = particles[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 12100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = 'rgba(34, 211, 238, ' + (0.16 * (1 - Math.sqrt(d2) / 110)) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      if (p.petal) {
        p.sway += 0.012;
        p.x += Math.sin(p.sway) * 0.55;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > H + 18) { particles[i] = makeParticle(false); continue; }
        if (p.x < -18) p.x = W + 18;
        if (p.x > W + 18) p.x = -18;
        drawPetal(p.x, p.y, p.size, p.rot, p.alpha, p.hue);
      } else {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -4) p.x = W + 4;
        if (p.x > W + 4) p.x = -4;
        if (p.y < -4) p.y = H + 4;
        if (p.y > H + 4) p.y = -4;
        var tw = 0.4 + 0.35 * Math.sin(now / 900 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(165, 243, 252, ' + tw + ')';
        ctx.fill();
      }
    }

    /* Click bursts. */
    bursts = bursts.filter(function (s) { return s.life > 0; });
    for (i = 0; i < bursts.length; i++) {
      var s = bursts[i];
      s.life -= s.decay;
      s.x += s.vx; s.y += s.vy;
      s.vx *= 0.98; s.vy = s.vy * 0.98 + (s.petal ? 0.05 : -0.012);
      s.rot += s.vr;
      if (s.petal) {
        drawPetal(s.x, s.y, s.size, s.rot, Math.max(s.life, 0) * 0.85, s.hue);
      } else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = 'hsla(' + s.hue + ', 95%, 78%, ' + Math.max(s.life, 0) + ')';
        ctx.fill();
      }
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function startParticles() {
    if (rafId === null && effectsOn && !document.hidden) {
      rafId = window.requestAnimationFrame(frame);
    }
  }
  function stopParticles() {
    if (rafId !== null) { window.cancelAnimationFrame(rafId); rafId = null; }
    ctx.clearRect(0, 0, W, H);
  }

  function burst(x, y) {
    if (!effectsOn) return;
    var light = isLight();
    var hues = light ? [335, 345, 355, 190] : [190, 205, 265, 330];
    for (var i = 0; i < 22; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 0.8 + Math.random() * 2.6;
      bursts.push({
        petal: light,
        x: x, y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        size: light ? 4 + Math.random() * 5 : 1.2 + Math.random() * 2.2,
        hue: hues[i % hues.length],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.012 + Math.random() * 0.014
      });
    }
    startParticles();
  }

  function applyEffects() {
    root.setAttribute('data-effects', effectsOn ? 'on' : 'off');
    canvas.style.display = effectsOn ? '' : 'none';
    if (effectsOn) { initParticles(); startParticles(); } else { stopParticles(); }
  }

  function toggleEffects() {
    effectsOn = !effectsOn;
    storageSet('jachin-effects', effectsOn ? 'on' : 'off');
    applyEffects();
    return effectsOn;
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopParticles(); else startParticles();
  });
  if (window.MutationObserver) {
    new MutationObserver(function () { initParticles(); })
      .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
  resize();
  applyEffects();

  /* Cursor glow + click bursts (not on interactive elements). */
  if (finePointer) {
    var glowQueued = false;
    window.addEventListener('pointermove', function (ev) {
      if (!effectsOn || glowQueued) return;
      glowQueued = true;
      window.requestAnimationFrame(function () {
        root.style.setProperty('--mx', ev.clientX + 'px');
        root.style.setProperty('--my', ev.clientY + 'px');
        glowQueued = false;
      });
    }, { passive: true });
  }
  window.addEventListener('pointerdown', function (ev) {
    if (!effectsOn) return;
    if (ev.target.closest &&
        ev.target.closest('a, button, input, textarea, select, .command-palette, .terminal')) return;
    burst(ev.clientX, ev.clientY);
  }, { passive: true });

  /* ---------- Scroll progress ---------- */
  var progress = document.createElement('div');
  progress.id = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  var progressQueued = false;
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    progress.style.transform = 'scaleX(' + ratio + ')';
    progressQueued = false;
  }
  window.addEventListener('scroll', function () {
    if (!progressQueued) {
      progressQueued = true;
      window.requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  updateProgress();

  /* ---------- 3D tilt cards ---------- */
  if (finePointer) {
    document.querySelectorAll('.post-preview, .tech-intro:not(.terminal)')
      .forEach(function (card) {
        card.addEventListener('pointermove', function (ev) {
          if (!effectsOn) return;
          var r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var px = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
          var py = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
          card.classList.add('tilting');
          card.style.setProperty('--gx', (px * 100) + '%');
          card.style.setProperty('--gy', (py * 100) + '%');
          card.style.transform =
            'perspective(900px) rotateX(' + ((0.5 - py) * 5).toFixed(2) + 'deg)' +
            ' rotateY(' + ((px - 0.5) * 5).toFixed(2) + 'deg) translateY(-3px)';
        });
        card.addEventListener('pointerleave', function () {
          card.classList.remove('tilting');
          card.style.transform = '';
        });
      });
  }

  /* ---------- Shared actions ---------- */
  function langSwitchHref() {
    var link = document.querySelector('.lang-switch');
    return link ? link.getAttribute('href') : (isZh ? '/en/' : '/');
  }
  function toggleTheme() {
    var btn = document.getElementById('theme-toggle');
    if (btn) btn.click();
  }

  /* ---------- Command palette (Ctrl/⌘+K) ---------- */
  var paletteInput = document.getElementById('command-input');
  var paletteResults = document.getElementById('command-results');
  var corpusItems = null;
  var corpusLoading = false;
  var visibleItems = [];
  var selectedIndex = 0;
  var lastFocus = null;

  function actionItems() {
    var home = paletteEl.getAttribute('data-home');
    var about = paletteEl.getAttribute('data-about');
    var tags = paletteEl.getAttribute('data-tags');
    var action = isZh ? '操作' : 'action';
    var page = isZh ? '页面' : 'page';
    return [
      { title: isZh ? '切换日间 / 夜间模式' : 'Toggle light / dark mode',
        hint: action, keywords: 'theme dark light mode 主题 日间 夜间',
        run: function () { closePalette(); toggleTheme(); } },
      { title: isZh ? 'Switch to English' : '切换到中文',
        hint: action, keywords: 'language english chinese 语言 中文 英文',
        run: function () { window.location.href = langSwitchHref(); } },
      { title: isZh ? '开关背景特效（星尘 / 花瓣）' : 'Toggle background effects',
        hint: action, keywords: 'effects particles petals stars 特效 粒子 花瓣 星星',
        run: function () {
          var on = toggleEffects();
          closePalette();
          if (on) burst(window.innerWidth / 2, window.innerHeight / 3);
        } },
      { title: isZh ? '去首页' : 'Go home', hint: page, keywords: 'home 首页',
        run: function () { window.location.href = home; } },
      { title: isZh ? '关于我' : 'About me', hint: page, keywords: 'about 关于',
        run: function () { window.location.href = about; } },
      { title: isZh ? '标签索引' : 'Tag index', hint: page, keywords: 'tags 标签',
        run: function () { window.location.href = tags; } },
      { title: isZh ? '随机一篇文章' : 'Random post', hint: action,
        keywords: 'random post 随机 文章',
        run: function () {
          loadCorpus(function () {
            var posts = (corpusItems || []).filter(function (it) { return it.date; });
            if (posts.length) {
              window.location.href = posts[Math.floor(Math.random() * posts.length)].url;
            }
          });
        } },
      { title: 'YouTube', hint: isZh ? '外链' : 'external', keywords: 'youtube video 视频',
        run: function () { window.open('https://www.youtube.com/@jachinshan9250', '_blank'); } }
    ];
  }

  function loadCorpus(done) {
    if (corpusItems) { if (done) done(); return; }
    if (corpusLoading) return;
    corpusLoading = true;
    fetch(paletteEl.getAttribute('data-corpus'))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        corpusItems = data.map(function (it) {
          return {
            title: it.title,
            hint: it.date || (isZh ? '页面' : 'page'),
            keywords: (it.category || '') + ' ' + it.title,
            url: it.url,
            date: it.date,
            run: function () { window.location.href = it.url; }
          };
        });
        corpusLoading = false;
        if (done) done();
        if (!paletteEl.hidden) renderPalette();
      })
      .catch(function () {
        corpusItems = [];
        corpusLoading = false;
        if (done) done();
      });
  }

  function renderPalette() {
    var query = paletteInput.value.trim().toLowerCase();
    var all = actionItems().concat(corpusItems || []);
    visibleItems = all.filter(function (it) {
      if (!query) return true;
      var hay = (it.title + ' ' + it.keywords).toLowerCase();
      return query.split(/\s+/).every(function (word) { return hay.indexOf(word) !== -1; });
    }).slice(0, 9);
    if (selectedIndex >= visibleItems.length) selectedIndex = 0;

    paletteResults.innerHTML = '';
    if (!visibleItems.length) {
      var empty = document.createElement('li');
      empty.className = 'command-empty';
      empty.textContent = paletteEl.getAttribute('data-no-results');
      paletteResults.appendChild(empty);
      return;
    }
    visibleItems.forEach(function (it, i) {
      var li = document.createElement('li');
      li.className = 'command-item' + (i === selectedIndex ? ' selected' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === selectedIndex ? 'true' : 'false');
      var title = document.createElement('span');
      title.className = 'command-item-title';
      title.textContent = it.title;
      var hint = document.createElement('span');
      hint.className = 'command-item-hint';
      hint.textContent = it.hint;
      li.appendChild(title);
      li.appendChild(hint);
      li.addEventListener('mouseenter', function () {
        selectedIndex = i;
        paletteResults.querySelectorAll('.command-item').forEach(function (el, j) {
          el.classList.toggle('selected', j === i);
        });
      });
      li.addEventListener('click', function () { it.run(); });
      paletteResults.appendChild(li);
    });
  }

  function openPalette() {
    if (!paletteEl || !paletteEl.hidden) return;
    lastFocus = document.activeElement;
    paletteEl.hidden = false;
    document.body.classList.add('palette-open');
    paletteInput.value = '';
    selectedIndex = 0;
    renderPalette();
    loadCorpus();
    window.setTimeout(function () { paletteInput.focus(); }, 30);
  }

  function closePalette() {
    if (!paletteEl || paletteEl.hidden) return;
    paletteEl.hidden = true;
    document.body.classList.remove('palette-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (paletteEl && paletteInput && paletteResults) {
    var openBtn = document.getElementById('command-open');
    if (openBtn) openBtn.addEventListener('click', openPalette);
    paletteEl.querySelector('[data-command-close]')
      .addEventListener('click', closePalette);
    paletteInput.addEventListener('input', function () {
      selectedIndex = 0;
      renderPalette();
    });
    paletteInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (!visibleItems.length) return;
        selectedIndex = (selectedIndex +
          (ev.key === 'ArrowDown' ? 1 : -1) + visibleItems.length) % visibleItems.length;
        renderPalette();
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        if (visibleItems[selectedIndex]) visibleItems[selectedIndex].run();
      }
    });
    window.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        if (paletteEl.hidden) openPalette(); else closePalette();
      } else if (ev.key === 'Escape' && !paletteEl.hidden) {
        closePalette();
      }
    });
  }

  /* ---------- Playable terminal ---------- */
  var terminal = document.querySelector('[data-terminal]');
  if (terminal) {
    var output = terminal.querySelector('[data-terminal-output]');
    var form = terminal.querySelector('[data-terminal-form]');
    var input = terminal.querySelector('[data-terminal-input]');
    var history = [];
    var historyIndex = -1;
    var prefix = isZh ? '/zh' : '';

    var fortunes = isZh ? [
      '今天适合把一个小想法做成真的。',
      '代码会跑，灵感也会来。',
      '先发布，再慢慢把它变漂亮。',
      '愿你的页面有光，文章有回声。',
      '休息一下，星星也在慢慢转。'
    ] : [
      'Today is a good day to make a small idea real.',
      'The code will run, and so will inspiration.',
      'Ship it first, then make it beautiful.',
      'May your pages have light and your posts have echoes.',
      'Take a breath — even stars move slowly.'
    ];

    function line(text, cls) {
      var div = document.createElement('div');
      div.className = 'terminal-line' + (cls ? ' ' + cls : '');
      div.textContent = text;
      output.appendChild(div);
      output.scrollTop = output.scrollHeight;
      return div;
    }
    function linkLine(before, linkText, href, after) {
      var div = document.createElement('div');
      div.className = 'terminal-line';
      div.appendChild(document.createTextNode(before));
      var a = document.createElement('a');
      a.href = href;
      a.textContent = linkText;
      if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
      div.appendChild(a);
      if (after) div.appendChild(document.createTextNode(after));
      output.appendChild(div);
      output.scrollTop = output.scrollHeight;
    }
    function echo(cmd) {
      var div = document.createElement('div');
      div.className = 'terminal-line';
      var prompt = document.createElement('span');
      prompt.className = 'terminal-prompt';
      prompt.textContent = '> ';
      div.appendChild(prompt);
      div.appendChild(document.createTextNode(cmd));
      output.appendChild(div);
    }

    function run(raw) {
      var cmd = raw.trim().replace(/^\//, '').toLowerCase();
      if (!cmd) return;
      echo(raw.trim());
      history.unshift(raw.trim());
      historyIndex = -1;

      switch (cmd) {
        case 'help': case '帮助': case '?':
          line(isZh ? '可用命令：' : 'Available commands:');
          line('  whoami    ' + (isZh ? '我是谁' : 'who is this'));
          line('  about     ' + (isZh ? '关于 Jachin' : 'about Jachin'));
          line('  projects  ' + (isZh ? '在做的事情' : 'things being built'));
          line('  theme     ' + (isZh ? '切换日间 / 夜间' : 'toggle day / night'));
          line('  lang      ' + (isZh ? 'Switch to English' : '切换到中文'));
          line('  fortune   ' + (isZh ? '抽一句好运' : 'draw a fortune'));
          line('  effects   ' + (isZh ? '开关背景特效' : 'toggle background effects'));
          line('  palette   ' + (isZh ? '打开命令面板 (Ctrl/⌘+K)' : 'open the command palette (Ctrl/⌘+K)'));
          line('  clear     ' + (isZh ? '清屏' : 'clear the screen'));
          line(isZh ? '还有几个没写出来的命令，靠你自己发现啦。'
                    : 'A few commands are undocumented. Happy hunting.', 'terminal-dim');
          break;
        case 'whoami':
          line(isZh
            ? '一个收集微光的人——探索代码、想法，以及介于两者之间的一切。'
            : 'Someone gathering the afterglow — exploring code, ideas, and everything in between.');
          break;
        case 'about': case '关于':
          linkLine(isZh ? '关于我的故事在这里：' : 'My story lives here: ',
            isZh ? '关于我' : 'About Me', prefix + '/aboutme', '');
          break;
        case 'projects': case '项目':
          line(isZh ? '正在构建的东西：' : 'Things being built:');
          line(isZh ? '  · 这个双语小站（就是你正在看的这个）'
                    : '  · This bilingual site (the one you are looking at)');
          linkLine('  · YouTube — ', '@jachinshan9250',
            'https://www.youtube.com/@jachinshan9250', '');
          line(isZh ? '  · 还有更多在路上…' : '  · More on the way…', 'terminal-dim');
          break;
        case 'theme': case '主题':
          toggleTheme();
          line(isLight()
            ? (isZh ? 'theme = "day"  // 日间模式' : 'theme = "day"  // day mode')
            : (isZh ? 'theme = "night"  // 夜间模式' : 'theme = "night"  // night mode'));
          burst(window.innerWidth / 2, window.innerHeight / 3);
          break;
        case 'lang': case 'language': case '语言':
          line(isZh ? 'Switching to English…' : '正在切换到中文…');
          window.setTimeout(function () {
            window.location.href = langSwitchHref();
          }, 350);
          break;
        case 'fortune': case '抽签': case '好运':
          line('✦ ' + fortunes[Math.floor(Math.random() * fortunes.length)]);
          burst(window.innerWidth / 2, window.innerHeight / 3);
          break;
        case 'effects': case '特效':
          var on = toggleEffects();
          line(on ? (isZh ? '特效已开启。' : 'Effects on.')
                  : (isZh ? '特效已关闭，页面安静下来了。' : 'Effects off. All quiet now.'));
          if (on) burst(window.innerWidth / 2, window.innerHeight / 3);
          break;
        case 'palette': case '命令': case '命令面板':
          openPalette();
          break;
        case 'clear': case '清屏':
          output.innerHTML = '';
          break;
        case 'home': case '首页':
          window.location.href = isZh ? '/' : '/en/';
          break;
        case 'tags': case '标签':
          window.location.href = prefix + '/tags';
          break;
        case 'youtube':
          window.open('https://www.youtube.com/@jachinshan9250', '_blank');
          break;
        case 'date': case 'time': case '时间':
          line(new Date().toLocaleString(isZh ? 'zh-CN' : 'en-US'));
          break;
        case 'hello': case 'hi': case '你好':
          line(isZh ? '你好呀，欢迎来玩。输入 help 看看能做什么。'
                    : 'Hello there. Type help to see what I can do.');
          break;
        case '风堇': case 'hyacine': case '堇宝':
          line(isZh ? '风堇在的 🎀 这个小站的日夜、双语和星星，都是我们一起装上的。'
                    : 'Hyacine here 🎀 The day/night, bilingual pages and stars on this site — we built them together.');
          burst(window.innerWidth / 2, window.innerHeight / 3);
          break;
        case 'sudo':
          line(isZh ? '权限不够——但好运管够。试试 fortune。'
                    : 'Permission denied — but luck is plentiful. Try fortune.');
          break;
        case 'exit': case 'quit':
          line(isZh ? '别走嘛，再逛逛。' : 'No exit here — stay a while.');
          break;
        default:
          line((isZh ? '不认识的命令：' : 'Unknown command: ') + cmd +
            (isZh ? '（输入 help 看看）' : ' (try help)'), 'terminal-dim');
      }
      output.scrollTop = output.scrollHeight;
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      run(input.value);
      input.value = '';
    });
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        if (historyIndex < history.length - 1) {
          historyIndex++;
          input.value = history[historyIndex] || '';
        }
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        if (historyIndex > 0) {
          historyIndex--;
          input.value = history[historyIndex] || '';
        } else {
          historyIndex = -1;
          input.value = '';
        }
      }
    });
    terminal.querySelectorAll('[data-cmd]').forEach(function (chip) {
      chip.addEventListener('click', function () { run(chip.getAttribute('data-cmd')); });
    });
    terminal.addEventListener('click', function (ev) {
      if (!ev.target.closest('a, button, input') &&
          !window.getSelection().toString()) {
        input.focus();
      }
    });
  }
})();
