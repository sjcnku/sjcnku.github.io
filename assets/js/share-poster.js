/* Share poster: draws a 1080x1350 poster on a canvas in the visitor's
   browser (brand, title, quote, date, QR code), then offers native
   share / download / copy-link / platform intents. QR library is
   lazy-loaded from jsDelivr only when a poster is requested. */
(function () {
  'use strict';
  var root = document.querySelector('[data-share-poster]');
  if (!root) return;
  var lang = root.getAttribute('data-lang') || 'en';
  var isZh = lang === 'zh';
  var title = root.getAttribute('data-title') || '';
  var quote = root.getAttribute('data-quote') || '';
  var date = root.getAttribute('data-date') || '';
  var tags = (root.getAttribute('data-tags') || '').split(',').filter(Boolean);
  var excerpt = root.getAttribute('data-excerpt') || '';
  var url = root.getAttribute('data-url') || window.location.href;
  var modal = root.querySelector('[data-share-modal]');
  var img = root.querySelector('[data-share-img]');
  var blob = null;
  var qrReady = null;

  function loadQr() {
    if (window.qrcode) return Promise.resolve();
    if (!qrReady) {
      qrReady = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js';
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }
    return qrReady;
  }

  function wrapText(ctx, text, maxWidth) {
    var lines = [], line = '';
    var tokens = isZh ? text.split('') : text.split(/(\s+)/);
    tokens.forEach(function (tok) {
      var test = line + tok;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line.trim());
        line = tok.trim() ? tok : '';
      } else {
        line = test;
      }
    });
    if (line.trim()) lines.push(line.trim());
    return lines;
  }

  function sparkle(ctx, cx, cy, r, color) {
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = Math.PI / 4 * i;
      var rad = i % 2 === 0 ? r : r * 0.32;
      var x = cx + rad * Math.cos(ang), y = cy + rad * Math.sin(ang);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawPoster() {
    var W = 1080, H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var font = '"PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';
    var ink = dark ? '#e6edf3' : '#16202e';
    var dim = dark ? 'rgba(230,237,243,0.74)' : 'rgba(22,32,46,0.70)';
    var accent = dark ? '#67e8f9' : '#0e7490';

    // background
    var bg = ctx.createLinearGradient(0, 0, W, H);
    if (dark) { bg.addColorStop(0, '#05070d'); bg.addColorStop(0.55, '#0a0f1e'); bg.addColorStop(1, '#1e1b4b'); }
    else { bg.addColorStop(0, '#f4f7fb'); bg.addColorStop(0.55, '#eef4fb'); bg.addColorStop(1, '#fdf2f8'); }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    function blobGlow(x, y, r, color) {
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    blobGlow(160, 120, 500, dark ? 'rgba(34,211,238,0.30)' : 'rgba(34,211,238,0.24)');
    blobGlow(960, 260, 460, dark ? 'rgba(249,168,212,0.26)' : 'rgba(249,168,212,0.32)');
    blobGlow(540, 1080, 520, dark ? 'rgba(167,139,250,0.22)' : 'rgba(167,139,250,0.18)');

    // stars / petals
    var seed = 42;
    function rand() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    for (var i = 0; i < 110; i++) {
      var x = rand() * W, y = rand() * H, r = 1.5 + rand() * 3.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = dark ? 'rgba(165,243,252,' + (0.25 + rand() * 0.65) + ')'
                           : 'rgba(244,114,182,' + (0.15 + rand() * 0.4) + ')';
      ctx.fill();
    }
    sparkle(ctx, 920, 150, 32, dark ? '#f9a8d4' : '#db2777');
    sparkle(ctx, 140, 330, 21, dark ? '#67e8f9' : '#0e7490');
    sparkle(ctx, 880, 560, 18, dark ? '#a78bfa' : '#7c3aed');

    // frame
    var frame = ctx.createLinearGradient(0, 0, W, H);
    frame.addColorStop(0, '#22d3ee'); frame.addColorStop(0.55, '#a78bfa'); frame.addColorStop(1, '#f9a8d4');
    ctx.strokeStyle = frame;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(36, 36, W - 72, H - 72, 36);
    ctx.stroke();

    // brand row with mini horizon logo
    ctx.save();
    ctx.beginPath(); ctx.arc(140, 150, 44, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#0a0f1e'; ctx.fillRect(96, 106, 88, 88);
    ctx.fillStyle = '#fde0ab';
    ctx.beginPath(); ctx.arc(140, 164, 26, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#081426'; ctx.fillRect(96, 164, 88, 30);
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(104, 166); ctx.lineTo(176, 166); ctx.stroke();
    sparkle(ctx, 166, 128, 9, '#f9a8d4');
    ctx.restore();
    ctx.strokeStyle = dark ? 'rgba(103,232,249,0.7)' : 'rgba(14,116,144,0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(140, 150, 44, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = '600 32px ui-monospace,monospace';
    ctx.fillText('A F T E R G L O W', 216, 142);
    ctx.fillStyle = ink;
    ctx.font = '900 52px ' + font;
    ctx.fillText(isZh ? '微光' : 'Afterglow', 216, 204);

    // gradient title
    var titleGrad = ctx.createLinearGradient(96, 0, W - 96, 0);
    if (dark) { titleGrad.addColorStop(0, '#e6edf3'); titleGrad.addColorStop(0.55, '#67e8f9'); titleGrad.addColorStop(1, '#f9a8d4'); }
    else { titleGrad.addColorStop(0, '#16202e'); titleGrad.addColorStop(0.55, '#0e7490'); titleGrad.addColorStop(1, '#db2777'); }
    ctx.fillStyle = titleGrad;
    ctx.font = '900 104px ' + font;
    var titleLines = wrapText(ctx, title, W - 192).slice(0, 3);
    var ty = 400;
    titleLines.forEach(function (line) { ctx.fillText(line, 96, ty); ty += 130; });

    // quote with accent bar
    var qy = ty + 30;
    if (quote) {
      ctx.font = '46px ' + font;
      var quoteLines = wrapText(ctx, quote, W - 260).slice(0, 3);
      var barGrad = ctx.createLinearGradient(0, qy - 44, 0, qy + quoteLines.length * 68);
      barGrad.addColorStop(0, '#22d3ee'); barGrad.addColorStop(1, '#f9a8d4');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(96, qy - 46, 8, quoteLines.length * 68 + 16, 4);
      ctx.fill();
      ctx.fillStyle = ink;
      quoteLines.forEach(function (line) { ctx.fillText(line, 140, qy); qy += 68; });
      qy += 26;
    }

    // excerpt
    if (excerpt && excerpt !== quote) {
      ctx.fillStyle = dim;
      ctx.font = '38px ' + font;
      wrapText(ctx, excerpt, W - 192).slice(0, 3).forEach(function (line) {
        ctx.fillText(line, 96, qy); qy += 58;
      });
      qy += 18;
    }

    // tag chips
    if (tags.length) {
      ctx.font = '600 30px ' + font;
      var cx = 96;
      tags.slice(0, 4).forEach(function (tag) {
        var label = '# ' + tag;
        var w = ctx.measureText(label).width + 44;
        if (cx + w > W - 96) return;
        ctx.strokeStyle = dark ? 'rgba(103,232,249,0.55)' : 'rgba(14,116,144,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(cx, qy - 38, w, 52, 26); ctx.stroke();
        ctx.fillStyle = accent;
        ctx.fillText(label, cx + 22, qy);
        cx += w + 16;
      });
    }

    // horizon scene at the bottom
    var horizonY = H - 300;
    blobGlow(430, horizonY, 340, dark ? 'rgba(249,168,212,0.35)' : 'rgba(249,168,212,0.30)');
    ctx.fillStyle = dark ? '#fde0ab' : '#fbbf24';
    ctx.beginPath(); ctx.arc(430, horizonY, 120, Math.PI, 0); ctx.fill();
    ctx.fillStyle = dark ? 'rgba(8,20,38,0.92)' : 'rgba(219,234,254,0.85)';
    ctx.fillRect(36, horizonY, W - 72, H - 36 - horizonY);
    ctx.lineCap = 'round';
    [['#22d3ee', 0], ['#a78bfa', 16], ['#f9a8d4', 32]].forEach(function (pair) {
      ctx.strokeStyle = pair[0];
      ctx.lineWidth = 5;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(110, horizonY + 4 + pair[1]);
      ctx.lineTo(750, horizonY + 4 + pair[1]);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
    sparkle(ctx, 180, horizonY - 150, 20, dark ? '#f9a8d4' : '#db2777');
    sparkle(ctx, 700, horizonY - 110, 15, dark ? '#67e8f9' : '#0e7490');

    ctx.fillStyle = dim;
    ctx.font = '34px ui-monospace,monospace';
    ctx.fillText(date, 96, H - 110);
    ctx.fillStyle = ink;
    ctx.font = '700 36px ui-monospace,monospace';
    ctx.fillText('sjcnku.github.io', 96, H - 58);

    // QR code bottom-right on a white card
    try {
      var qr = window.qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      var count = qr.getModuleCount();
      var size = 220, cell = size / count, qx = W - 96 - size, qy2 = H - 96 - size;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(qx - 18, qy2 - 18, size + 36, size + 36, 22);
      ctx.fill();
      ctx.fillStyle = '#0a0f1e';
      for (var row = 0; row < count; row++) {
        for (var col = 0; col < count; col++) {
          if (qr.isDark(row, col)) ctx.fillRect(qx + col * cell, qy2 + row * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    } catch (e) { /* poster still works without QR */ }

    return canvas;
  }

  function open() {
    loadQr().catch(function () {}).then(function () {
      var canvas = drawPoster();
      canvas.toBlob(function (b) {
        blob = b;
        img.src = URL.createObjectURL(b);
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
      }, 'image/png');
    });
  }
  function close() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  root.querySelector('[data-share-open]').addEventListener('click', open);
  root.querySelectorAll('[data-share-close]').forEach(function (el) {
    el.addEventListener('click', close);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) close();
  });

  var shareText = title + (isZh ? ' · 微光' : ' · Afterglow');
  root.querySelector('[data-share-x]').href =
    'https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText) + '&url=' + encodeURIComponent(url);
  root.querySelector('[data-share-weibo]').href =
    'https://service.weibo.com/share/share.php?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(shareText);
  root.querySelector('[data-share-telegram]').href =
    'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(shareText);

  root.querySelector('[data-share-download]').addEventListener('click', function () {
    if (!blob) return;
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'afterglow-' + (date || 'poster') + '.png';
    a.click();
  });
  root.querySelector('[data-share-copy]').addEventListener('click', function (e) {
    var btn = e.currentTarget;
    var done = function () {
      var old = btn.textContent;
      btn.textContent = isZh ? '已复制 ✓' : 'Copied ✓';
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done);
  });
  var nativeBtn = root.querySelector('[data-share-native]');
  if (!(navigator.share)) nativeBtn.hidden = true;
  nativeBtn.addEventListener('click', function () {
    if (!blob) return;
    var file = new File([blob], 'afterglow-poster.png', { type: 'image/png' });
    var data = { title: shareText, text: shareText, url: url };
    if (navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
    navigator.share(data).catch(function () {});
  });
})();
