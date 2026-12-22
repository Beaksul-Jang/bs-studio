/* ==========================================================================
   - Digital gallery -  |  app.js
   Renders chapters/plates from gallery-data.js, drives the scroll-linked
   blur + caption transition, the top-bar chapter nav, and the lightbox.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.GALLERY_DATA;
  if (!DATA || !Array.isArray(DATA.chapters)) return;

  var doc = document;
  var root = doc.getElementById('exhibition');
  var heroNav = doc.getElementById('hero-nav');
  var topbarNav = doc.getElementById('topbar-nav');
  var topbar = doc.getElementById('topbar');
  var hero = doc.getElementById('hero');

  var flat = [];             // all 47 photos, in exhibition order
  var chapterSections = [];
  var topLinks = [];
  var plates = [];            // { el, flatIndex }

  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /* ----------------------------------------------------------------------
     Build the exhibition from data
     ---------------------------------------------------------------------- */

  DATA.chapters.forEach(function (chapter) {
    // Hero chapter nav link
    var navLink = el('a', 'hero__navlink');
    navLink.href = '#' + chapter.id;
    navLink.appendChild(el('span', 'hero__navnum', chapter.roman));
    navLink.appendChild(el('span', 'hero__navtitle', chapter.title));
    heroNav.appendChild(navLink);

    // Top-bar chapter link
    var topLink = el('a', 'topbar__link', chapter.roman);
    topLink.href = '#' + chapter.id;
    topLink.setAttribute('data-target', chapter.id);
    topLink.setAttribute('aria-label', 'Chapter ' + chapter.roman + ' — ' + chapter.title);
    topbarNav.appendChild(topLink);
    topLinks.push(topLink);

    // Quiet chapter intro screen
    var chapterSec = el('section', 'chapter');
    chapterSec.id = chapter.id;
    chapterSec.setAttribute('data-roman', chapter.roman);
    chapterSec.setAttribute('aria-labelledby', chapter.id + '-title');

    var inner = el('div', 'chapter__inner');
    var eyebrow = el('p', 'chapter__eyebrow');
    eyebrow.appendChild(doc.createTextNode('Chapter '));
    eyebrow.appendChild(el('span', 'chapter__roman', chapter.roman));

    var title = el('h2', 'chapter__title', chapter.title);
    title.id = chapter.id + '-title';

    var en = el('p', 'chapter__en', chapter.en);

    var rule = el('span', 'chapter__rule');
    rule.setAttribute('aria-hidden', 'true');

    var lead = el('p', 'chapter__lead', chapter.lead);

    var count = chapter.photos.length;
    var meta = el('p', 'chapter__meta', count + ' photographs · 01 — ' + pad(count));

    inner.appendChild(eyebrow);
    inner.appendChild(title);
    inner.appendChild(en);
    inner.appendChild(rule);
    inner.appendChild(lead);
    inner.appendChild(meta);
    chapterSec.appendChild(inner);
    root.appendChild(chapterSec);
    chapterSections.push(chapterSec);

    // Plates
    chapter.photos.forEach(function (photo, pi) {
      var num = pad(pi + 1);
      var mark = chapter.roman + ' — ' + num;

      var plate = el('section', 'plate');
      plate.id = chapter.id + '-p' + num;
      plate.setAttribute('data-chapter', chapter.id);
      plate.setAttribute('data-index', String(pi + 1));

      var stage = el('div', 'plate__stage');
      var figure = el('figure', 'plate__figure');

      var trigger = el('button', 'plate__trigger');
      trigger.type = 'button';
      trigger.setAttribute('aria-label', '크게 보기 — ' + photo.title + ' (' + mark + ')');

      var img = el('img', 'plate__img');
      img.src = photo.file;
      img.alt = photo.alt || photo.title;
      img.width = photo.width;
      img.height = photo.height;
      img.loading = flat.length < 3 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      trigger.appendChild(img);

      var caption = el('figcaption', 'plate__caption');
      caption.appendChild(el('p', 'plate__index', mark));
      caption.appendChild(el('h3', 'plate__title', photo.title));
      caption.appendChild(el('p', 'plate__note', photo.note));

      var plateMark = el('p', 'plate__mark', mark);
      plateMark.setAttribute('aria-hidden', 'true');

      figure.appendChild(trigger);
      figure.appendChild(caption);
      figure.appendChild(plateMark);
      stage.appendChild(figure);
      plate.appendChild(stage);

      var flatIndex = flat.length;
      plate.setAttribute('data-flat', String(flatIndex));
      flat.push({ photo: photo, chapter: chapter, index: pi, roman: chapter.roman, el: plate });
      plates.push({ el: plate, flatIndex: flatIndex, prefetched: false });

      root.appendChild(plate);
    });
  });

  /* ----------------------------------------------------------------------
     Scroll-linked blur / darken / caption reveal
     ---------------------------------------------------------------------- */

  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var ticking = false;
  var prefetched = {};

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function smoothstep(a, b, x) {
    var t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function prefetch(index) {
    var item = flat[index];
    if (!item || prefetched[item.photo.file]) return;
    prefetched[item.photo.file] = true;
    var pre = new Image();
    pre.src = item.photo.file;
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight || doc.documentElement.clientHeight;
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;

    if (!reduced.matches) {
      for (var i = 0; i < plates.length; i++) {
        var item = plates[i];
        var plateEl = item.el;
        var rect = plateEl.getBoundingClientRect();

        // Only paint plates that are near the viewport
        var near = rect.bottom > -vh * 0.4 && rect.top < vh * 1.6;
        if (plateEl.classList.contains('is-near') !== near) {
          plateEl.classList.toggle('is-near', near);
        }
        if (!near) continue;

        var travel = plateEl.offsetHeight - vh;
        var p = travel > 0 ? clamp01(-rect.top / travel) : 0;

        // 0.00 – 0.30  photograph breathes, crisp
        // 0.30 – 0.72  blur up to 16px, brightness down to 40%, slight push-in
        // 0.42 – 0.70  caption fades up over the darkened photograph
        // 0.72 – 1.00  caption dwell, then the stage scrolls away
        var t = smoothstep(0.30, 0.72, p);
        var c = smoothstep(0.42, 0.70, p);

        plateEl.style.setProperty('--t', t.toFixed(3));
        plateEl.style.setProperty('--c', c.toFixed(3));

        if (p > 0.02 && !item.prefetched) {
          item.prefetched = true;
          prefetch(item.flatIndex + 1);
        }
      }
    }

    // Top bar: appears once the hero has been left behind
    if (hero && topbar) {
      var heroH = hero.offsetHeight || vh;
      topbar.classList.toggle('is-visible', y > heroH * 0.72);
    }

    // Highlight the current chapter in the top bar
    var activeId = null;
    for (var k = 0; k < chapterSections.length; k++) {
      var top = chapterSections[k].getBoundingClientRect().top;
      if (top <= vh * 0.5) activeId = chapterSections[k].id;
    }
    for (var j = 0; j < topLinks.length; j++) {
      if (topLinks[j].getAttribute('data-target') === activeId) {
        topLinks[j].setAttribute('aria-current', 'true');
      } else {
        topLinks[j].removeAttribute('aria-current');
      }
    }
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  window.addEventListener('orientationchange', requestUpdate, { passive: true });
  window.addEventListener('load', requestUpdate);
  if (reduced.addEventListener) reduced.addEventListener('change', requestUpdate);
  else if (reduced.addListener) reduced.addListener(requestUpdate);

  /* ----------------------------------------------------------------------
     Chapter reveal (quiet fade-up as each intro screen enters)
     ---------------------------------------------------------------------- */

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    chapterSections.forEach(function (section) { io.observe(section); });
  } else {
    chapterSections.forEach(function (section) { section.classList.add('is-in'); });
  }

  /* ----------------------------------------------------------------------
     Lightbox — quiet full-view
     ---------------------------------------------------------------------- */

  var lightbox = doc.getElementById('lightbox');
  var lbStage = doc.getElementById('lb-stage');
  var lbImg = doc.getElementById('lb-img');
  var lbIndex = doc.getElementById('lb-index');
  var lbTitle = doc.getElementById('lb-title');
  var lbNote = doc.getElementById('lb-note');
  var lbCounter = doc.getElementById('lb-counter');
  var lbClose = doc.getElementById('lb-close');
  var lbPrev = doc.getElementById('lb-prev');
  var lbNext = doc.getElementById('lb-next');

  var current = -1;
  var lastFocus = null;
  var closeTimer = null;

  function showAt(index) {
    if (!flat.length) return;
    current = ((index % flat.length) + flat.length) % flat.length;
    var item = flat[current];
    var num = pad(item.index + 1);

    lbImg.classList.remove('is-loaded');
    lbImg.src = item.photo.file;
    lbImg.alt = item.photo.alt || item.photo.title;
    lbIndex.textContent = item.roman + ' — ' + num;
    lbTitle.textContent = item.photo.title;
    lbNote.textContent = item.photo.note;
    lbCounter.textContent = pad(current + 1) + ' / ' + flat.length;

    // Warm the neighbours for snappy arrow / swipe browsing
    prefetch(current + 1);
    if (current - 1 >= 0) prefetch(current - 1);
  }

  lbImg.addEventListener('load', function () {
    lbImg.classList.add('is-loaded');
  });

  function openLightbox(index, trigger) {
    lastFocus = trigger || doc.activeElement;
    if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
    showAt(index);
    lightbox.hidden = false;
    doc.documentElement.classList.add('is-locked');
    // next frames so the opacity transition actually runs
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
      });
    });
    lbClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    doc.documentElement.classList.remove('is-locked');
    closeTimer = window.setTimeout(function () {
      lightbox.hidden = true;
      closeTimer = null;
    }, 320);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  root.addEventListener('click', function (event) {
    var target = event.target;
    var trigger = target && target.closest ? target.closest('.plate__trigger') : null;
    if (!trigger) return;
    var plate = trigger.closest('.plate');
    if (!plate) return;
    var i = Number(plate.getAttribute('data-flat'));
    if (!isNaN(i) && i >= 0) openLightbox(i, trigger);
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', function () { showAt(current - 1); });
  lbNext.addEventListener('click', function () { showAt(current + 1); });

  doc.addEventListener('keydown', function (event) {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showAt(current - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showAt(current + 1);
    } else if (event.key === 'Tab') {
      var focusables = [lbClose, lbPrev, lbNext];
      var idx = focusables.indexOf(doc.activeElement);
      if (idx === -1) {
        event.preventDefault();
        focusables[0].focus();
      } else if (event.shiftKey && idx === 0) {
        event.preventDefault();
        focusables[focusables.length - 1].focus();
      } else if (!event.shiftKey && idx === focusables.length - 1) {
        event.preventDefault();
        focusables[0].focus();
      }
    }
  });

  // Simple horizontal swipe inside the lightbox
  var touchX = 0, touchY = 0, touchT = 0;
  lbStage.addEventListener('touchstart', function (event) {
    var t = event.changedTouches[0];
    touchX = t.clientX;
    touchY = t.clientY;
    touchT = Date.now();
  }, { passive: true });
  lbStage.addEventListener('touchend', function (event) {
    var t = event.changedTouches[0];
    var dx = t.clientX - touchX;
    var dy = t.clientY - touchY;
    if (Date.now() - touchT < 600 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      showAt(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  /* ----------------------------------------------------------------------
     Kick off
     ---------------------------------------------------------------------- */

  update();
  window.requestAnimationFrame(update);
})();
