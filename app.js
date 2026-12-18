/* =====================================================================
   백설 사진공방 홈페이지 동작 (app.js)
   내용은 대부분 data.js 에서 읽어와요. 여기는 화면을 그려 주는 역할만 해요.
   ===================================================================== */
(function () {
  "use strict";

  var D = window.SITE_DATA;
  if (!D) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
     작은 도우미: 안전하게 글자 넣기
     ------------------------------------------------------------------ */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ------------------------------------------------------------------
     링크 연결 (data.js 의 links 값으로)
     ------------------------------------------------------------------ */
  function bindLink(selector, url) {
    $$(selector).forEach(function (a) {
      if (!url) return;
      a.setAttribute("href", url);
      if (/^https?:/i.test(url)) {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener");
      }
    });
  }
  bindLink("#navBookingLink", D.links.bookingMain);
  bindLink("#heroSecondary", D.links.bookingMain);
  bindLink("#guideBookingLink", D.links.bookingMain);
  bindLink("#footerBookingLink", D.links.bookingMain);
  bindLink("#mobileBookingLink", D.links.bookingMain);
  bindLink("#guideInstaLink", D.links.instagram);
  bindLink("#footerInstaLink", D.links.instagram);

  /* ------------------------------------------------------------------
     히어로
     ------------------------------------------------------------------ */
  function renderHero() {
    var h = D.hero || {};
    var img = $("#heroImage");
    if (img && h.image) { img.src = h.image; img.alt = h.imageAlt || ""; }
    var hb = $("#heroBrand"); if (hb) hb.textContent = (D.brand && D.brand.name) || "";
    var eb = $("#heroEyebrow"); if (eb) eb.textContent = h.eyebrow || "";
    var t = $("#heroTitle"); if (t) t.textContent = h.title || "";
    var d = $("#heroDesc"); if (d) d.textContent = h.description || "";
    var p = $("#heroPrimary");
    if (p && h.primaryCta) { p.textContent = h.primaryCta.label; p.setAttribute("href", h.primaryCta.href); }
    var s = $("#heroSecondary");
    if (s && h.secondaryCta) {
      s.textContent = h.secondaryCta.label;
      s.setAttribute("href", h.secondaryCta.href);
      if (/^https?:/i.test(h.secondaryCta.href)) { s.setAttribute("target", "_blank"); s.setAttribute("rel", "noopener"); }
    }
  }

  /* ------------------------------------------------------------------
     한 줄 특징
     ------------------------------------------------------------------ */
  var ICONS = {
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    frame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5-8 8"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1z"/></svg>'
  };
  function renderFeatures() {
    var list = $("#featureList");
    if (!list) return;
    (D.features || []).forEach(function (f) {
      var li = el("li", "feature-item");
      var ic = el("span", "feature-icon");
      ic.innerHTML = ICONS[f.icon] || ICONS.heart;
      ic.setAttribute("aria-hidden", "true");
      var box = el("div", "feature-text-wrap");
      box.appendChild(el("p", "feature-title", f.title));
      box.appendChild(el("p", "feature-text", f.text));
      li.appendChild(ic);
      li.appendChild(box);
      list.appendChild(li);
    });
  }

  /* ------------------------------------------------------------------
     포트폴리오 갤러리 + 라이트박스
     ------------------------------------------------------------------ */
  var galleryItems = [];       // data.js 의 gallery
  var visibleItems = [];       // 현재 탭에서 보이는 사진
  var activeCategory = "전체";
  var lightboxIndex = 0;
  var lastFocused = null;

  var CATEGORY_ORDER = ["전체", "커플", "홈스냅", "개인프로필", "맞춤 스냅"];

  function renderGallery() {
    galleryItems = (D.gallery || []).filter(function (g) { return g && g.src; });
    var tabsBox = $("#galleryTabs");
    var grid = $("#galleryGrid");
    if (!tabsBox || !grid) return;

    // 탭 목록: 기본 순서 + 데이터에 있는 기타 분류
    var cats = CATEGORY_ORDER.filter(function (c) { return c === "전체" || galleryItems.some(function (g) { return g.category === c; }); });
    galleryItems.forEach(function (g) { if (g.category && cats.indexOf(g.category) === -1) cats.push(g.category); });

    tabsBox.innerHTML = "";
    cats.forEach(function (cat) {
      var b = el("button", "gallery-tab" + (cat === activeCategory ? " is-active" : ""), cat);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", cat === activeCategory ? "true" : "false");
      b.dataset.category = cat;
      b.addEventListener("click", function () {
        activeCategory = cat;
        $$(".gallery-tab", tabsBox).forEach(function (t) {
          var on = t.dataset.category === cat;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        applyFilter();
      });
      tabsBox.appendChild(b);
    });

    grid.innerHTML = "";
    galleryItems.forEach(function (g, i) {
      var btn = el("button", "gallery-item");
      btn.type = "button";
      btn.dataset.category = g.category || "";
      btn.dataset.index = String(i);
      btn.setAttribute("aria-label", (g.caption || g.category || "사진") + " 크게 보기");
      var img = el("img");
      img.src = g.src;
      img.alt = g.caption || g.category || "백설 사진공방 샘플 사진";
      img.loading = "lazy";
      img.decoding = "async";
      btn.appendChild(img);
      var cap = el("span", "gallery-caption");
      cap.appendChild(el("span", "gallery-cat", g.category || ""));
      cap.appendChild(el("span", "gallery-cap-text", g.caption || ""));
      btn.appendChild(cap);
      btn.addEventListener("click", function () {
        var vi = visibleItems.indexOf(i);
        if (vi >= 0) openLightbox(vi);
      });
      grid.appendChild(btn);
    });

    applyFilter();
  }

  function applyFilter() {
    var grid = $("#galleryGrid");
    var empty = $("#galleryEmpty");
    visibleItems = [];
    $$(".gallery-item", grid).forEach(function (btn) {
      var idx = Number(btn.dataset.index);
      var show = activeCategory === "전체" || btn.dataset.category === activeCategory;
      btn.hidden = !show;
      if (show) visibleItems.push(idx);
    });
    if (empty) empty.hidden = visibleItems.length > 0;
  }

  var lightbox;
  function openLightbox(index) {
    lightbox = $("#lightbox");
    if (!lightbox || !visibleItems.length) return;
    lightboxIndex = (index + visibleItems.length) % visibleItems.length;
    lastFocused = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    updateLightbox();
    $("#lightboxClose").focus();
  }
  function updateLightbox() {
    var g = galleryItems[visibleItems[lightboxIndex]];
    if (!g) return;
    var img = $("#lightboxImage");
    img.src = g.src;
    img.alt = g.caption || g.category || "백설 사진공방 샘플 사진";
    $("#lightboxCategory").textContent = g.category || "";
    $("#lightboxCaption").textContent = g.caption || "";
    $("#lightboxCount").textContent = (lightboxIndex + 1) + " / " + visibleItems.length;
    var multi = visibleItems.length > 1;
    $("#lightboxPrev").hidden = !multi;
    $("#lightboxNext").hidden = !multi;
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }
  function stepLightbox(dir) {
    if (!lightbox || lightbox.hidden) return;
    lightboxIndex = (lightboxIndex + dir + visibleItems.length) % visibleItems.length;
    updateLightbox();
  }

  /* ------------------------------------------------------------------
     촬영 상품 카드
     ------------------------------------------------------------------ */
  function renderProducts() {
    var grid = $("#productGrid");
    if (!grid) return;
    (D.products || []).forEach(function (p) {
      var card = el("article", "product-card");
      card.dataset.id = p.id || "";

      var top = el("div", "product-top");
      top.appendChild(el("span", "product-badge", p.badge || ""));
      top.appendChild(el("span", "product-en", p.en || ""));
      card.appendChild(top);

      card.appendChild(el("h3", "product-name", p.name || ""));
      card.appendChild(el("p", "product-tagline", p.tagline || ""));

      var price = el("div", "product-price");
      price.appendChild(el("span", "product-price-value", p.price || ""));
      price.appendChild(el("span", "product-price-note", p.priceNote || ""));
      card.appendChild(price);

      var dl = el("dl", "product-specs");
      (p.specs || []).forEach(function (s) {
        var row = el("div", "product-spec");
        row.appendChild(el("dt", null, s.label));
        row.appendChild(el("dd", null, s.value));
        dl.appendChild(row);
      });
      card.appendChild(dl);

      var ul = el("ul", "product-points");
      (p.points || []).forEach(function (pt) { ul.appendChild(el("li", null, pt)); });
      card.appendChild(ul);

      var a = el("a", "btn btn-primary product-cta");
      if (/^https?:/i.test(p.bookingUrl || "")) { a.href = p.bookingUrl; a.target = "_blank"; a.rel = "noopener"; }
      else { a.href = "#"; }
      a.setAttribute("aria-label", p.name + " 예약하기 (새 창)");
      a.appendChild(document.createTextNode("예약하기"));
      var arrow = el("span", "arrow", "→");
      arrow.setAttribute("aria-hidden", "true");
      a.appendChild(arrow);
      card.appendChild(a);

      grid.appendChild(card);
    });

    var note = $("#productNote");
    if (note) note.textContent = D.productNote || "";
  }

  /* ------------------------------------------------------------------
     이용 안내 & FAQ (아코디언)
     ------------------------------------------------------------------ */
  function renderFaq() {
    var box = $("#faqList");
    if (!box) return;
    (D.faq || []).forEach(function (item, i) {
      var wrap = el("div", "faq-item");
      var qId = "faq-q-" + i, pId = "faq-a-" + i;

      var btn = el("button", "faq-q");
      btn.type = "button";
      btn.id = qId;
      btn.setAttribute("aria-expanded", "false");
      btn.setAttribute("aria-controls", pId);

      var qt = el("span", "faq-q-text");
      var mark = el("span", "faq-q-mark", "Q" + (i + 1));
      mark.setAttribute("aria-hidden", "true");
      qt.appendChild(mark);
      qt.appendChild(el("span", null, item.q));
      btn.appendChild(qt);

      var icon = el("span", "faq-icon");
      icon.setAttribute("aria-hidden", "true");
      btn.appendChild(icon);

      var panel = el("div", "faq-panel");
      panel.id = pId;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", qId);
      var inner = el("div", "faq-panel-inner");
      var ans = el("div", "faq-a");
      ans.innerHTML = item.a || "";   // data.js 에 직접 쓴 안내 문구 (신뢰된 내용)
      inner.appendChild(ans);
      panel.appendChild(inner);

      btn.addEventListener("click", function () {
        var isOpen = wrap.classList.contains("is-open");
        wrap.classList.toggle("is-open", !isOpen);
        btn.setAttribute("aria-expanded", !isOpen ? "true" : "false");
      });

      wrap.appendChild(btn);
      wrap.appendChild(panel);
      box.appendChild(wrap);
    });
  }

  /* ------------------------------------------------------------------
     고객 후기
     ------------------------------------------------------------------ */
  function renderReviews() {
    var grid = $("#reviewGrid");
    var note = $("#reviewsNote");
    if (note) note.textContent = D.reviewsNote || "";
    if (!grid) return;
    (D.reviews || []).forEach(function (r) {
      var card = el("article", "review-card");
      if (r.sample) card.appendChild(el("span", "review-sample-badge", "예시 후기"));

      var stars = "★★★★★".slice(0, Math.max(1, Math.min(5, Number(r.rating) || 5)));
      var starEl = el("div", "review-stars", stars);
      starEl.setAttribute("aria-label", "별점 " + (Number(r.rating) || 5) + "점");
      card.appendChild(starEl);

      card.appendChild(el("p", "review-text", "“" + (r.text || "") + "”"));

      var meta = el("div", "review-meta");
      meta.appendChild(el("span", "review-name", r.name || ""));
      meta.appendChild(el("span", "review-product", r.product || ""));
      meta.appendChild(el("span", "review-date", r.date || ""));
      card.appendChild(meta);

      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------
     후기 남기기 모달
     ------------------------------------------------------------------ */
  var reviewModal, modalLastFocus;
  function openReviewModal() {
    reviewModal = $("#reviewModal");
    if (!reviewModal) return;
    modalLastFocus = document.activeElement;

    var body = $("#reviewModalBody");
    var actions = $("#reviewModalActions");
    body.innerHTML = "";
    actions.innerHTML = "";

    var url = (D.reviewSubmitUrl || "").trim();
    if (url) {
      body.innerHTML = "<p><strong>촬영을 마치신 고객님이에요?</strong> 아래 버튼을 눌러 후기를 남겨 주세요. 정성껏 확인한 뒤 홈페이지에 올려 드릴게요.</p>";
      var go = el("a", "btn btn-primary", "후기 작성하러 가기");
      go.href = url;
      if (/^https?:/i.test(url)) { go.target = "_blank"; go.rel = "noopener"; }
      actions.appendChild(go);
    } else {
      var fb = D.reviewFallback || {};
      body.innerHTML =
        "<p><strong>아직 온라인 후기 접수처를 준비하고 있어요.</strong></p>" +
        "<p>" + esc(fb.text || "촬영을 마치신 고객님은 인스타그램 DM으로 후기를 보내 주세요. 정성껏 확인한 뒤 홈페이지에 올려 드릴게요.") + "</p>";
      if (fb.url) {
        var dm = el("a", "btn btn-primary", fb.label || "인스타그램 DM으로 보내기");
        dm.href = fb.url;
        dm.target = "_blank"; dm.rel = "noopener";
        actions.appendChild(dm);
      }
    }
    var close = el("button", "btn btn-outline", "닫기");
    close.type = "button";
    close.setAttribute("data-close-modal", "");
    actions.appendChild(close);

    reviewModal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#reviewModalClose").focus();
  }
  function closeReviewModal() {
    if (!reviewModal || reviewModal.hidden) return;
    reviewModal.hidden = true;
    document.body.style.overflow = "";
    if (modalLastFocus && modalLastFocus.focus) modalLastFocus.focus();
  }

  /* ------------------------------------------------------------------
     헤더 · 모바일 메뉴 · 하단 바
     ------------------------------------------------------------------ */
  function initChrome() {
    var header = $("#siteHeader");
    var toggle = $("#menuToggle");
    var nav = $("#siteNav");
    var mobileBar = $("#mobileBar");

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("scrolled", y > 40);
      if (mobileBar) mobileBar.classList.toggle("is-visible", y > window.innerHeight * 0.85);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function closeMenu() {
      if (!nav || !toggle) return;
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "메뉴 열기");
    }
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = !nav.classList.contains("is-open");
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
      });
      $$("a", nav).forEach(function (a) { a.addEventListener("click", closeMenu); });
      document.addEventListener("click", function (e) {
        if (!nav.classList.contains("is-open")) return;
        if (nav.contains(e.target) || toggle.contains(e.target)) return;
        closeMenu();
      });
    }
  }

  /* ------------------------------------------------------------------
     스크롤 등장 효과
     ------------------------------------------------------------------ */
  function initReveal() {
    var items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ------------------------------------------------------------------
     이벤트 연결
     ------------------------------------------------------------------ */
  function initEvents() {
    var lb = $("#lightbox");
    if (lb) {
      $("#lightboxClose").addEventListener("click", closeLightbox);
      $("#lightboxPrev").addEventListener("click", function () { stepLightbox(-1); });
      $("#lightboxNext").addEventListener("click", function () { stepLightbox(1); });
      lb.addEventListener("click", function (e) {
        if (e.target === lb) closeLightbox();
      });
    }

    $("#reviewOpenBtn").addEventListener("click", openReviewModal);
    var modal = $("#reviewModal");
    if (modal) {
      $("#reviewModalClose").addEventListener("click", closeReviewModal);
      modal.addEventListener("click", function (e) {
        if (e.target.closest("[data-close-modal]")) closeReviewModal();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeLightbox();
        closeReviewModal();
        var nav = $("#siteNav"), toggle = $("#menuToggle");
        if (nav && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      }
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  /* ------------------------------------------------------------------
     시작
     ------------------------------------------------------------------ */
  renderHero();
  renderFeatures();
  renderGallery();
  renderProducts();
  renderFaq();
  renderReviews();
  initChrome();
  initReveal();
  initEvents();
})();
