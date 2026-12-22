/* ==========================================================================
   - Digital gallery -  |  app.js
   Hash-routed single page exhibition. One index.html holds every view:
     #home           mosaic hero + chapter index (I — VI · 전체 사진 45)
     #ch-1 … #ch-6   one chapter on its own page (plates + ← / 전체 / → pager)
     #all            contact sheet of all 45 photographs, filterable by chapter
     #ch-N-pNN       deep link to a single plate (used by the lightbox jump)
   The audio element, top bar, footer and lightbox live outside the views,
   so the background music keeps playing across every route change.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.GALLERY_DATA;
  if (!DATA || !Array.isArray(DATA.chapters)) return;

  var doc = document;
  var htmlEl = doc.documentElement;
  var topbar = doc.getElementById('topbar');
  var topbarNav = doc.getElementById('topbar-nav');
  var viewHome = doc.getElementById('view-home');
  var viewChapter = doc.getElementById('view-chapter');
  var viewAll = doc.getElementById('view-all');
  var homeIndexList = doc.getElementById('index-list');
  var homeAllCount = doc.getElementById('index-all-count');
  var allFilterEl = doc.getElementById('all-filter');
  var allMetaEl = doc.getElementById('all-meta');
  var contactGrid = doc.getElementById('contact-grid');

  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function smoothstep(a, b, x) {
    var t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function thumbOf(file) {
    return 'images/thumbs/' + String(file).split('/').pop();
  }

  /* Write a note that may hold line breaks (series notes) as text + <br>. */
  function appendNoteLines(node, text) {
    var lines = String(text || '').split('\n');
    lines.forEach(function (line, i) {
      if (i > 0) node.appendChild(doc.createElement('br'));
      node.appendChild(doc.createTextNode(line));
    });
    return node;
  }

  /* ----------------------------------------------------------------------
     Flatten the catalogue. Consecutive photographs that share a title
     (trimmed, case-insensitive) form a series: only the first plate of the
     run carries the overlay text; following plates show the photograph alone.
     ---------------------------------------------------------------------- */

  var ALL = [];
  var CHAPTER_BY_ID = {};
  var CHAPTER_INDEX = {};

  function titleKey(photo) {
    return String(photo.title || '').trim().toLowerCase();
  }

  DATA.chapters.forEach(function (chapter, ci) {
    CHAPTER_BY_ID[chapter.id] = chapter;
    CHAPTER_INDEX[chapter.id] = ci;
    var photos = chapter.photos;
    var i = 0;
    while (i < photos.length) {
      var key = titleKey(photos[i]);
      var j = i;
      while (j + 1 < photos.length && titleKey(photos[j + 1]) === key) j++;
      var runLen = j - i + 1;
      var seriesNote = null;
      // Two-photo series (징검다리, ch1-01 + ch1-02) read as one work: the first
      // plate carries both notes, one line each. Longer runs (生, 4장) keep the
      // first photograph's own note only.
      if (runLen === 2) {
        var lines = [];
        for (var k = i; k <= j; k++) {
          var n = String(photos[k].note || '').trim();
          if (n && lines.indexOf(n) === -1) lines.push(n);
        }
        if (lines.length > 1) seriesNote = lines.join('\n');
      }
      for (var p = i; p <= j; p++) {
        ALL.push({
          photo: photos[p],
          chapter: chapter,
          chapterIndex: ci,
          index: p,
          roman: chapter.roman,
          global: ALL.length,
          mark: chapter.roman + ' — ' + pad(p + 1),
          seriesStart: p === i,
          seriesLen: runLen,
          seriesNote: p === i ? seriesNote : null,
          silent: runLen > 1 && p > i
        });
      }
      i = j + 1;
    }
  });

  /* ----------------------------------------------------------------------
     Persistent chrome: top bar tabs (I — VI · 전체 (45))
     ---------------------------------------------------------------------- */

  var topbarLinks = [];
  DATA.chapters.forEach(function (chapter) {
    var link = el('a', 'topbar__link', chapter.roman);
    link.href = '#' + chapter.id;
    link.setAttribute('data-route', chapter.id);
    link.setAttribute('aria-label', '챕터 ' + chapter.roman + ' — ' + chapter.title);
    topbarNav.appendChild(link);
    topbarLinks.push(link);
  });
  var allTab = el('a', 'topbar__link topbar__link--all');
  allTab.href = '#all';
  allTab.setAttribute('data-route', 'all');
  allTab.appendChild(doc.createTextNode('전체 ('));
  allTab.appendChild(el('span', 'topbar__allnum', String(ALL.length)));
  allTab.appendChild(doc.createTextNode(')'));
  topbarNav.appendChild(allTab);
  topbarLinks.push(allTab);
  var brandLink = topbar ? topbar.querySelector('.topbar__brand') : null;

  /* ----------------------------------------------------------------------
     #home — chapter index (title, English title, count) + 전체 사진 entry
     ---------------------------------------------------------------------- */

  DATA.chapters.forEach(function (chapter) {
    var li = el('li', 'index__item');
    var a = el('a', 'index__link');
    a.href = '#' + chapter.id;
    a.setAttribute('aria-label', '챕터 ' + chapter.roman + ' — ' + chapter.title + ', ' + chapter.photos.length + '장');
    a.appendChild(el('span', 'index__roman', chapter.roman));
    var body = el('span', 'index__body');
    body.appendChild(el('span', 'index__name', chapter.title));
    body.appendChild(el('span', 'index__en', chapter.en));
    a.appendChild(body);
    var count = el('span', 'index__count');
    count.appendChild(el('span', 'index__countnum', String(chapter.photos.length)));
    count.appendChild(doc.createTextNode(' photographs'));
    a.appendChild(count);
    li.appendChild(a);
    homeIndexList.appendChild(li);
  });
  if (homeAllCount) homeAllCount.textContent = String(ALL.length);

  /* ----------------------------------------------------------------------
     #all — contact sheet of all 45 photographs with chapter filter chips
     ---------------------------------------------------------------------- */

  var allFilterId = 'all';
  var chips = [];

  function addChip(id, label, aria) {
    var b = el('button', 'filter__chip', label);
    b.type = 'button';
    b.setAttribute('data-filter', id);
    b.setAttribute('aria-pressed', id === allFilterId ? 'true' : 'false');
    if (aria) b.setAttribute('aria-label', aria);
    b.addEventListener('click', function () { setAllFilter(id); });
    allFilterEl.appendChild(b);
    chips.push(b);
  }

  addChip('all', '전체', '전체 사진 (' + ALL.length + ')');
  DATA.chapters.forEach(function (chapter) {
    addChip(chapter.id, chapter.roman, '챕터 ' + chapter.roman + ' — ' + chapter.title);
  });

  ALL.forEach(function (item) {
    var li = el('li', 'contact__item');
    li.setAttribute('data-chapter', item.chapter.id);
    var btn = el('button', 'contact__btn');
    btn.type = 'button';
    btn.setAttribute('data-all', String(item.global));
    btn.setAttribute('aria-label', '크게 보기 — ' + item.photo.title + ' (' + item.mark + ')');
    var img = el('img', 'contact__img');
    img.src = thumbOf(item.photo.file);
    img.alt = '';
    if (item.photo.width >= item.photo.height) { img.width = 360; img.height = 240; }
    else { img.width = 240; img.height = 360; }
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    btn.appendChild(img);
    btn.appendChild(el('span', 'contact__mark', item.mark));
    btn.appendChild(el('span', 'contact__name', item.photo.title));
    li.appendChild(btn);
    contactGrid.appendChild(li);
  });

  function setAllFilter(id) {
    allFilterId = id;
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-filter') === id ? 'true' : 'false');
    });
    var items = contactGrid.children;
    for (var i = 0; i < items.length; i++) {
      var ch = items[i].getAttribute('data-chapter');
      items[i].hidden = !(id === 'all' || ch === id);
    }
    if (state.view === 'all') refreshAllViewPhotos();
  }

  function refreshAllViewPhotos() {
    var items = contactGrid.children;
    if (allFilterId === 'all') {
      viewPhotos = ALL.slice();
      for (var i = 0; i < items.length; i++) {
        items[i].firstChild.setAttribute('data-viewindex', String(i));
      }
      if (allMetaEl) allMetaEl.textContent = ALL.length + ' photographs · 01 — ' + pad(ALL.length);
    } else {
      viewPhotos = ALL.filter(function (it) { return it.chapter.id === allFilterId; });
      var k = 0;
      for (var j = 0; j < items.length; j++) {
        if (!items[j].hidden) items[j].firstChild.setAttribute('data-viewindex', String(k++));
      }
      var ch = CHAPTER_BY_ID[allFilterId];
      if (allMetaEl) allMetaEl.textContent = viewPhotos.length + ' photographs · Chapter ' + ch.roman + ' — ' + ch.title;
    }
  }

  /* ----------------------------------------------------------------------
     Shared state
     ---------------------------------------------------------------------- */

  var plates = [];          // plates of the chapter currently on screen
  var viewPhotos = [];      // photographs the lightbox browses in this view
  var state = { view: 'home', chapterId: null };
  var prefetched = {};
  var ticking = false;

  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function prefetch(i) {
    var item = viewPhotos[i];
    if (!item) return;
    var src = item.photo.file;
    if (prefetched[src]) return;
    prefetched[src] = true;
    var pre = new Image();
    pre.src = src;
  }

  var revealObserver = null;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  }

  /* ----------------------------------------------------------------------
     Chapter page builder — only that chapter's photographs are rendered
     ---------------------------------------------------------------------- */

  function pagerLink(cls, href, dir, roman, name) {
    var a = el('a', 'pager__link ' + cls);
    a.href = href;
    a.appendChild(el('span', 'pager__dir', dir));
    var nm = el('span', 'pager__name');
    nm.appendChild(el('span', 'pager__roman', roman));
    nm.appendChild(doc.createTextNode(name));
    a.appendChild(nm);
    return a;
  }

  function pagerDisabled(cls, dir, name) {
    var s = el('span', 'pager__link ' + cls + ' is-disabled');
    s.setAttribute('aria-disabled', 'true');
    s.appendChild(el('span', 'pager__dir', dir));
    s.appendChild(el('span', 'pager__name', name));
    return s;
  }

  function buildChapterView(chapter) {
    var ci = CHAPTER_INDEX[chapter.id];
    viewPhotos = ALL.filter(function (it) { return it.chapter === chapter; });
    plates = [];
    viewChapter.innerHTML = '';

    // Quiet chapter intro screen
    var chapterSec = el('section', 'chapter');
    chapterSec.setAttribute('data-roman', chapter.roman);
    chapterSec.setAttribute('aria-labelledby', chapter.id + '-title');

    var homeLink = el('a', 'chapter__home');
    homeLink.href = '#home';
    homeLink.textContent = '← 홈';
    homeLink.setAttribute('aria-label', '홈으로 돌아가기');
    chapterSec.appendChild(homeLink);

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
    viewChapter.appendChild(chapterSec);

    if (revealObserver) revealObserver.observe(chapterSec);
    else chapterSec.classList.add('is-in');

    // Plates
    chapter.photos.forEach(function (photo, pi) {
      var item = viewPhotos[pi];
      var num = pad(pi + 1);
      var mark = chapter.roman + ' — ' + num;

      var plate = el('section', item.silent ? 'plate plate--silent' : 'plate');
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
      img.loading = pi < 2 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.draggable = false;
      trigger.appendChild(img);
      figure.appendChild(trigger);

      // Series continuation plates stay photograph-only (no overlay text)
      if (!item.silent) {
        var caption = el('figcaption', 'plate__caption');
        caption.appendChild(el('p', 'plate__index', mark));
        caption.appendChild(el('h3', 'plate__title', photo.title));
        var note = el('p', item.seriesNote ? 'plate__note plate__note--series' : 'plate__note');
        appendNoteLines(note, item.seriesNote || photo.note);
        caption.appendChild(note);
        figure.appendChild(caption);
      }

      var plateMark = el('p', 'plate__mark', mark);
      plateMark.setAttribute('aria-hidden', 'true');
      figure.appendChild(plateMark);

      stage.appendChild(figure);
      plate.appendChild(stage);

      plate.setAttribute('data-flat', String(pi));
      plates.push({ el: plate, flatIndex: pi, silent: !!item.silent, prefetched: false });

      viewChapter.appendChild(plate);
    });

    // Pager — ← 이전 챕터 / 전체 사진 / 다음 챕터 →
    var pager = el('nav', 'chapter-pager');
    pager.setAttribute('aria-label', '챕터 이동');
    var prev = DATA.chapters[ci - 1];
    var next = DATA.chapters[ci + 1];

    if (prev) pager.appendChild(pagerLink('pager__prev', '#' + prev.id, '← 이전 챕터', prev.roman, prev.title));
    else pager.appendChild(pagerDisabled('pager__prev', '← 이전 챕터', '첫 챕터'));

    var pagerAll = el('a', 'pager__link pager__all');
    pagerAll.href = '#all';
    pagerAll.appendChild(el('span', 'pager__dir', '전체 사진'));
    pagerAll.appendChild(el('span', 'pager__name', ALL.length + ' photographs'));
    pager.appendChild(pagerAll);

    if (next) pager.appendChild(pagerLink('pager__next', '#' + next.id, '다음 챕터 →', next.roman, next.title));
    else pager.appendChild(pagerDisabled('pager__next', '다음 챕터 →', '마지막 챕터'));

    viewChapter.appendChild(pager);
  }

  /* ----------------------------------------------------------------------
     Scroll-linked blur / darken / caption reveal (chapter plates)
     ---------------------------------------------------------------------- */

  function update() {
    ticking = false;
    var vh = window.innerHeight || doc.documentElement.clientHeight;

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

        // Series continuation: photograph only, so no blur/dim and no caption
        if (item.silent) {
          plateEl.style.setProperty('--t', '0');
          plateEl.style.setProperty('--c', '0');
          continue;
        }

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
     Lightbox — quiet full-view (browses the photographs of the current view)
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
  var lbJump = doc.getElementById('lb-jump');

  var current = -1;
  var lastFocus = null;
  var closeTimer = null;

  function showAt(index) {
    if (!viewPhotos.length) return;
    current = ((index % viewPhotos.length) + viewPhotos.length) % viewPhotos.length;
    var item = viewPhotos[current];
    var num = pad(item.index + 1);

    lbImg.classList.remove('is-loaded');
    lbImg.src = item.photo.file;
    lbImg.alt = item.photo.alt || item.photo.title;
    lbIndex.textContent = item.roman + ' — ' + num;
    lbTitle.textContent = item.photo.title;
    // A two-photo series reads as one work: its first plate's description carries both notes
    lbNote.textContent = item.seriesNote || item.photo.note;
    lbCounter.textContent = pad(current + 1) + ' / ' + viewPhotos.length;

    if (lbJump) {
      if (state.view === 'chapter') {
        lbJump.hidden = true;
      } else {
        lbJump.hidden = false;
        lbJump.href = '#' + item.chapter.id + '-p' + num;
        lbJump.textContent = '챕터 ' + item.roman + '에서 보기 →';
      }
    }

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
    htmlEl.classList.add('is-locked');
    // next frames so the opacity transition actually runs
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
      });
    });
    lbClose.focus();
  }

  function closeLightbox(immediate) {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    htmlEl.classList.remove('is-locked');
    if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
    if (immediate) {
      lightbox.hidden = true;
      lastFocus = null;
      return;
    }
    closeTimer = window.setTimeout(function () {
      lightbox.hidden = true;
      closeTimer = null;
    }, 320);
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { lastFocus.focus(); }
    }
    lastFocus = null;
  }

  doc.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var trigger = target.closest('.plate__trigger');
    if (trigger) {
      var plate = trigger.closest('.plate');
      if (!plate) return;
      var i = Number(plate.getAttribute('data-flat'));
      if (!isNaN(i) && i >= 0) openLightbox(i, trigger);
      return;
    }

    var contactBtn = target.closest('.contact__btn');
    if (contactBtn) {
      var vi = Number(contactBtn.getAttribute('data-viewindex'));
      if (!isNaN(vi) && vi >= 0) openLightbox(vi, contactBtn);
    }
  });

  lbClose.addEventListener('click', function () { closeLightbox(false); });
  lbPrev.addEventListener('click', function () { showAt(current - 1); });
  lbNext.addEventListener('click', function () { showAt(current + 1); });

  doc.addEventListener('keydown', function (event) {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeLightbox(false);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showAt(current - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showAt(current + 1);
    } else if (event.key === 'Tab') {
      var focusables = [lbClose, lbPrev, lbNext];
      if (lbJump && !lbJump.hidden) focusables.push(lbJump);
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
     Hash router — #home (or empty) · #ch-1…#ch-6 · #all · #ch-N-pNN
     ---------------------------------------------------------------------- */

  function parseHash() {
    var h = String(location.hash || '').replace(/^#/, '');
    if (!h || h === 'home' || h === 'hero' || h === 'top') return { view: 'home' };
    if (h === 'all') return { view: 'all' };
    var m = /^ch-(\d+)(?:-p(\d+))?$/.exec(h);
    if (m) {
      var id = 'ch-' + m[1];
      if (CHAPTER_BY_ID[id]) {
        return { view: 'chapter', id: id, plate: m[2] ? parseInt(m[2], 10) : 0 };
      }
    }
    return { view: 'home' };
  }

  function jumpScroll(y) {
    var prev = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = 'auto';
    window.scrollTo(0, y || 0);
    htmlEl.style.scrollBehavior = prev;
  }

  function updateNav(route) {
    topbarLinks.forEach(function (link) {
      var r = link.getAttribute('data-route');
      var active = (route.view === 'chapter' && r === route.id) || (route.view === 'all' && r === 'all');
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (brandLink) {
      if (route.view === 'home') brandLink.setAttribute('aria-current', 'page');
      else brandLink.removeAttribute('aria-current');
    }
  }

  function applyRoute(route) {
    closeLightbox(true);

    if (route.view === 'chapter') {
      state.view = 'chapter';
      state.chapterId = route.id;
      viewHome.hidden = true;
      viewAll.hidden = true;
      viewChapter.hidden = false;
      buildChapterView(CHAPTER_BY_ID[route.id]);
      updateNav(route);
      var target = route.plate ? doc.getElementById(route.id + '-p' + pad(route.plate)) : null;
      if (target) {
        var top = target.getBoundingClientRect().top + (window.pageYOffset || htmlEl.scrollTop || 0);
        jumpScroll(top);
      } else {
        jumpScroll(0);
      }
    } else if (route.view === 'all') {
      state.view = 'all';
      state.chapterId = null;
      plates = [];
      viewChapter.innerHTML = '';
      viewHome.hidden = true;
      viewChapter.hidden = true;
      viewAll.hidden = false;
      updateNav(route);
      refreshAllViewPhotos();
      jumpScroll(0);
    } else {
      state.view = 'home';
      state.chapterId = null;
      plates = [];
      viewPhotos = [];
      viewChapter.innerHTML = '';
      viewChapter.hidden = true;
      viewAll.hidden = true;
      viewHome.hidden = false;
      updateNav(route);
      jumpScroll(0);
    }

    requestUpdate();
    window.requestAnimationFrame(update);
  }

  window.addEventListener('hashchange', function () {
    applyRoute(parseHash());
  });

  // Clicking the tab of the view you are already on simply returns to its top
  if (topbarNav) {
    topbarNav.addEventListener('click', function (event) {
      var link = event.target && event.target.closest ? event.target.closest('.topbar__link') : null;
      if (!link) return;
      if (link.getAttribute('href') === location.hash) {
        event.preventDefault();
        window.scrollTo(0, 0);
      }
    });
  }
  if (brandLink) {
    brandLink.addEventListener('click', function (event) {
      var h = location.hash;
      if (!h || h === '#home') {
        event.preventDefault();
        window.scrollTo(0, 0);
      }
    });
  }

  var footerTop = doc.getElementById('footer-top');
  if (footerTop) {
    footerTop.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo(0, 0);
    });
  }

  var skipLink = doc.querySelector('.skip-link');
  var mainEl = doc.getElementById('gallery');
  if (skipLink && mainEl) {
    skipLink.addEventListener('click', function (event) {
      event.preventDefault();
      mainEl.focus();
      jumpScroll(0);
    });
  }

  /* ----------------------------------------------------------------------
     Background music — Chopin Nocturne Op. 9 No. 1 (CC0 1.0, Musopen)
     The <audio> element sits outside every view, so routing never touches it.
     ---------------------------------------------------------------------- */

  var bgm = doc.getElementById('gallery-bgm');
  var soundBtn = doc.getElementById('sound-toggle');
  var soundLabel = doc.getElementById('sound-label');

  if (bgm && soundBtn && soundLabel) {
    var BGM_VOLUME = 0.55;
    var FADE_IN_MS = 1500;
    var FADE_OUT_MS = 500;
    var bgmMutedByUser = false;      // explicit opt-out: never restarts on its own
    var bgmFadeTimer = null;
    var bgmResumeAfterHidden = false;

    // iOS Safari keeps media-element volume read-only; there the recording plays at
    // the device volume (the master itself is soft, around -22 LUFS).
    var bgmVolumeSettable = (function () {
      try {
        var v = bgm.volume;
        bgm.volume = 0.5;
        var ok = Math.abs(bgm.volume - 0.5) < 0.01;
        bgm.volume = v;
        return ok;
      } catch (e) { return false; }
    })();
    if (bgmVolumeSettable) bgm.volume = 0;

    function setSoundUI(playing) {
      soundBtn.classList.toggle('is-playing', !!playing);
      soundBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      soundBtn.setAttribute('aria-label', playing ? '배경음악 끄기' : '배경음악 켜기');
      soundLabel.textContent = playing ? 'SOUND ON' : 'SOUND OFF';
    }

    function stopBgmFade() {
      if (bgmFadeTimer) { window.clearInterval(bgmFadeTimer); bgmFadeTimer = null; }
    }

    function fadeBgmTo(target, ms, done) {
      stopBgmFade();
      if (!bgmVolumeSettable) {
        if (done) done();
        return;
      }
      var from = bgm.volume;
      var start = Date.now();
      bgmFadeTimer = window.setInterval(function () {
        var k = Math.min(1, (Date.now() - start) / ms);
        var eased = k * k * (3 - 2 * k);
        var v = from + (target - from) * eased;
        try { bgm.volume = Math.max(0, Math.min(1, v)); } catch (e) {}
        if (k >= 1) {
          stopBgmFade();
          if (done) done();
        }
      }, 40);
    }

    function startBgm() {
      if (bgmMutedByUser) return;
      if (!bgm.paused) { setSoundUI(true); return; }
      stopBgmFade();
      if (bgmVolumeSettable) bgm.volume = 0;
      var p = null;
      try { p = bgm.play(); } catch (e) {}
      if (p && typeof p.then === 'function') {
        p.then(function () {
          setSoundUI(true);
          fadeBgmTo(BGM_VOLUME, FADE_IN_MS);
        }).catch(function () {
          // Autoplay blocked (mobile Safari / Chrome): stay quiet until a gesture
          setSoundUI(false);
        });
      } else if (p !== null) {
        setSoundUI(true);
        fadeBgmTo(BGM_VOLUME, FADE_IN_MS);
      }
    }

    function stopBgm() {
      if (bgm.paused) { setSoundUI(false); return; }
      fadeBgmTo(0, FADE_OUT_MS, function () {
        bgm.pause();
        setSoundUI(false);
      });
    }

    bgm.addEventListener('play', function () { setSoundUI(true); });
    bgm.addEventListener('pause', function () { setSoundUI(false); });
    bgm.addEventListener('error', function () { soundBtn.classList.add('is-unavailable'); });

    // First visitor touch / key press (anywhere but the pill) fades the music in
    var GESTURES = ['pointerdown', 'touchstart', 'keydown'];
    function releaseBgmGestures() {
      GESTURES.forEach(function (name) { doc.removeEventListener(name, onBgmGesture, true); });
    }
    function onBgmGesture(event) {
      if (soundBtn.contains(event.target)) return;   // the pill handles its own tap
      if (!bgmMutedByUser && bgm.paused) startBgm();
      releaseBgmGestures();
    }
    GESTURES.forEach(function (name) {
      doc.addEventListener(name, onBgmGesture, { capture: true, passive: true });
    });

    soundBtn.addEventListener('click', function () {
      if (!bgm.paused) {
        bgmMutedByUser = true;
        releaseBgmGestures();
        stopBgm();
      } else {
        bgmMutedByUser = false;
        startBgm();
        releaseBgmGestures();
      }
    });

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        bgmResumeAfterHidden = !bgm.paused;
        if (bgmResumeAfterHidden) {
          stopBgmFade();
          bgm.pause();
        }
      } else if (bgmResumeAfterHidden) {
        bgmResumeAfterHidden = false;
        if (!bgmMutedByUser) startBgm();
      }
    });

    setSoundUI(false);
    startBgm();   // gentle autoplay attempt; falls back to the first-gesture path
  }

  /* ----------------------------------------------------------------------
     Kick off
     ---------------------------------------------------------------------- */

  applyRoute(parseHash());
})();
