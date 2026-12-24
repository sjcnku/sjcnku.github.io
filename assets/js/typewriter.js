/* Typewriter subtitle on the homepages: cycles a few lines under the
   hero title with a blinking caret. The static subtitle stays as the
   no-JS / reduced-motion fallback. */
(function () {
  'use strict';
  var el = document.querySelector('.page-subheading');
  var holder = document.querySelector('[data-typewriter-lines]');
  if (!el || !holder) return;
  var lines;
  try { lines = JSON.parse(holder.getAttribute('data-typewriter-lines')); } catch (e) { return; }
  if (!lines || !lines.length) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  el.textContent = '';
  var text = document.createElement('span');
  var caret = document.createElement('span');
  caret.className = 'typewriter-caret';
  caret.textContent = '|';
  el.appendChild(text);
  el.appendChild(caret);

  var li = 0, ci = 0, deleting = false;
  function tick() {
    var line = lines[li];
    if (!deleting) {
      ci++;
      text.textContent = line.slice(0, ci);
      if (ci === line.length) {
        deleting = true;
        setTimeout(tick, 2600);
        return;
      }
      setTimeout(tick, 90);
    } else {
      ci--;
      text.textContent = line.slice(0, ci);
      if (ci === 0) {
        deleting = false;
        li = (li + 1) % lines.length;
        setTimeout(tick, 450);
        return;
      }
      setTimeout(tick, 38);
    }
  }
  setTimeout(tick, 500);
})();
