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
     · 실제 사진(data.js 의 gallery)과
       아직 사진이 없는 분류의 플레이스홀더 카드(data.js 의 galleryPlaceholders)를
       한 화면에 같이 그려요.
     · 플레이스홀더 카드는 라이트박스 대상이 아니고, 누르면 촬영 상품(#products)으로 이동해요.
     ------------------------------------------------------------------ */
  var galleryItems = [];       // data.js 의 gallery (실제 사진)
  var galleryCards = [];       // 화면에 그리는 카드 (사진 카드 + 플레이스홀더 카드)
  var visibleCards = [];       // 현재 탭에서 보이는 카드 index (galleryCards 기준)
  var visiblePhotos = [];      // 현재 탭에서 보이는 사진 카드 index (라이트박스용)
  var activeCategory = "전체";
  var lightboxIndex = 0;
  var lastFocused = null;

  var CATEGORY_ORDER = ["전체", "커플", "홈스냅", "개인프로필", "맞춤 스냅"];
  var PLACEHOLDER_LABELS = {
    "커플": "커플 스냅",
    "홈스냅": "홈 스냅",
    "개인프로필": "개인 프로필",
    "맞춤 스냅": "맞춤 스냅",
  };
  var PLACEHOLDER_DEFAULT = {
    title: "여러분의 추억으로 채워집니다",
    text: "곧 실제 촬영 사진으로 채워질 예정이에요",
    cta: "촬영 상품 보러 가기",
  };
  var PLACEHOLDER_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.2a1.5 1.5 0 0 0 1.3-.7l.6-1a1.5 1.5 0 0 1 1.3-.7h2.2a1.5 1.5 0 0 1 1.3.7l.6 1a1.5 1.5 0 0 0 1.3.7h1.2A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/>' +
    '<circle cx="12" cy="13" r="3.5"/>' +
    "</svg>";

  function buildGalleryCards() {
    galleryItems = (D.gallery || []).filter(function (g) { return g && g.src; });
    galleryCards = galleryItems.map(function (g) {
      return { type: "photo", category: g.category || "", photo: g };
    });

    var placeholders = D.galleryPlaceholders || {};
    var categoriesWithPhotos = {};
    galleryItems.forEach(function (g) {
      if (g.category) categoriesWithPhotos[g.category] = true;
    });

    // 기본 분류 순서 → 그 밖에 설정에 추가된 분류 순서로 플레이스홀더 카드 만들기
    var order = CATEGORY_ORDER.filter(function (c) { return c !== "전체"; });
    Object.keys(placeholders).forEach(function (c) {
      if (order.indexOf(c) === -1) order.push(c);
    });
    order.forEach(function (cat) {
      if (categoriesWithPhotos[cat]) return;   // 사진이 한 장이라도 있으면 플레이스홀더는 숨겨요
      var p = placeholders[cat];
      if (!p) return;
      if (typeof p === "string") p = { title: p };
      galleryCards.push({
        type: "placeholder",
        category: cat,
        label: p.label || PLACEHOLDER_LABELS[cat] || cat,
        title: p.title || PLACEHOLDER_DEFAULT.title,
        text: p.text || PLACEHOLDER_DEFAULT.text,
        cta: p.cta || PLACEHOLDER_DEFAULT.cta,
      });
    });
  }

  function buildPhotoCard(g, i) {
    var btn = el("button", "gallery-item");
    btn.type = "button";
    btn.dataset.category = g.category || "";
    btn.dataset.index = String(i);
    btn.dataset.kind = "photo";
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
      var vi = visiblePhotos.indexOf(i);
      if (vi >= 0) openLightbox(vi);
    });
    return btn;
  }

  function buildPlaceholderCard(card, i) {
    var link = el("a", "gallery-item gallery-placeholder");
    link.href = "#products";
    link.dataset.category = card.category || "";
    link.dataset.index = String(i);
    link.dataset.kind = "placeholder";
    link.setAttribute("aria-label",
      card.label + " 사진 자리. " + card.title + ". " + card.text + ". 누르면 " + card.cta);

    var inner = el("span", "placeholder-inner");
    var icon = el("span", "placeholder-icon");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = PLACEHOLDER_ICON;
    inner.appendChild(icon);

    inner.appendChild(el("span", "placeholder-label", card.label));
    inner.appendChild(el("span", "placeholder-title", card.title));
    inner.appendChild(el("span", "placeholder-text", card.text));

    var cta = el("span", "placeholder-cta");
    cta.appendChild(document.createTextNode(card.cta));
    var arrow = el("span", "placeholder-arrow", "→");
    arrow.setAttribute("aria-hidden", "true");
    cta.appendChild(arrow);
    inner.appendChild(cta);

    link.appendChild(inner);
    return link;
  }

  function renderGallery() {
    buildGalleryCards();
    var tabsBox = $("#galleryTabs");
    var grid = $("#galleryGrid");
    if (!tabsBox || !grid) return;

    // 탭 목록: 카드가 하나라도 있는 분류만 (기본 순서 → 그 밖의 분류)
    var cats = CATEGORY_ORDER.filter(function (c) {
      if (c === "전체") return galleryCards.length > 0;
      return galleryCards.some(function (card) { return card.category === c; });
    });
    galleryCards.forEach(function (card) {
      if (card.category && cats.indexOf(card.category) === -1) cats.push(card.category);
    });
    if (cats.indexOf(activeCategory) === -1) activeCategory = "전체";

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
    galleryCards.forEach(function (card, i) {
      grid.appendChild(card.type === "placeholder"
        ? buildPlaceholderCard(card, i)
        : buildPhotoCard(card.photo, i));
    });

    applyFilter();
  }

  function applyFilter() {
    var grid = $("#galleryGrid");
    var empty = $("#galleryEmpty");
    visibleCards = [];
    visiblePhotos = [];
    $$(".gallery-item", grid).forEach(function (node) {
      var idx = Number(node.dataset.index);
      var card = galleryCards[idx];
      var show = activeCategory === "전체" || (card && card.category === activeCategory);
      node.hidden = !show;
      if (show) {
        visibleCards.push(idx);
        if (card && card.type === "photo") visiblePhotos.push(idx);
      }
    });
    if (grid) {
      grid.classList.toggle("is-single", visibleCards.length === 1);
      grid.dataset.count = String(visibleCards.length);
    }
    if (empty) empty.hidden = visibleCards.length > 0;
  }

  var lightbox;
  function openLightbox(index) {
    lightbox = $("#lightbox");
    if (!lightbox || !visiblePhotos.length) return;
    lightboxIndex = (index + visiblePhotos.length) % visiblePhotos.length;
    lastFocused = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    updateLightbox();
    $("#lightboxClose").focus();
  }
  function updateLightbox() {
    var card = galleryCards[visiblePhotos[lightboxIndex]];
    var g = card && card.photo;
    if (!g) return;
    var img = $("#lightboxImage");
    img.src = g.src;
    img.alt = g.caption || g.category || "백설 사진공방 샘플 사진";
    $("#lightboxCategory").textContent = g.category || "";
    $("#lightboxCaption").textContent = g.caption || "";
    $("#lightboxCount").textContent = (lightboxIndex + 1) + " / " + visiblePhotos.length;
    var multi = visiblePhotos.length > 1;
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
    if (!lightbox || lightbox.hidden || !visiblePhotos.length) return;
    lightboxIndex = (lightboxIndex + dir + visiblePhotos.length) % visiblePhotos.length;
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
     고객 후기 — 기본 후기(data.js) + 이 기기에서 남긴 후기(localStorage)
     ------------------------------------------------------------------ */
  var REVIEW_STORAGE_KEY = D.reviewStorageKey || "bs_studio_reviews_v1";
  var REVIEW_MAX_NAME = 20;
  var REVIEW_MAX_TEXT = 500;
  var reviewProducts = (Array.isArray(D.reviewProducts) && D.reviewProducts.length)
    ? D.reviewProducts.slice()
    : (D.products || []).map(function (p) { return p.name; }).filter(Boolean);
  var localReviews = [];    // 이 기기 브라우저에 저장된 후기 (최신순)
  var remoteReviews = [];   // 외부 저장소(reviewEndpointUrl)에서 읽어 온 후기
  var reviewStatusEl = null;

  function clampRating(v) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) n = 5;
    return Math.max(1, Math.min(5, n));
  }
  function formatReviewMonth(d) {
    return d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0");
  }
  function cleanReview(r) {
    if (!r || typeof r !== "object") return null;
    var name = String(r.name == null ? "" : r.name).trim().slice(0, REVIEW_MAX_NAME);
    var text = String(r.text == null ? "" : r.text).trim().slice(0, REVIEW_MAX_TEXT);
    if (!name || !text) return null;
    return {
      name: name,
      product: String(r.product == null ? "" : r.product).trim().slice(0, 40),
      rating: clampRating(r.rating),
      date: String(r.date == null ? "" : r.date).trim().slice(0, 16),
      text: text,
      createdAt: String(r.createdAt == null ? "" : r.createdAt),
      sample: !!r.sample,
    };
  }
  function loadLocalReviews() {
    try {
      var raw = window.localStorage.getItem(REVIEW_STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.map(function (r) {
        var c = cleanReview(r);
        if (c) { c.local = true; c.sample = false; }
        return c;
      }).filter(Boolean).sort(function (a, b) {
        return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
      });
    } catch (err) {
      return [];
    }
  }
  function saveLocalReviews(list) {
    try {
      window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(list.map(function (r) {
        return { name: r.name, product: r.product, rating: r.rating, date: r.date, text: r.text, createdAt: r.createdAt };
      })));
      return true;
    } catch (err) {
      return false;
    }
  }

  function buildReviewCard(r) {
    var card = el("article", "review-card" + (r.local ? " is-local" : ""));
    if (r.sample) card.appendChild(el("span", "review-sample-badge", "예시 후기"));
    else if (r.local) card.appendChild(el("span", "review-local-badge", "내가 남긴 후기"));

    var rating = clampRating(r.rating);
    var starEl = el("div", "review-stars");
    starEl.appendChild(el("span", "star-filled", "★".repeat(rating)));
    if (rating < 5) starEl.appendChild(el("span", "star-empty", "☆".repeat(5 - rating)));
    starEl.setAttribute("aria-label", "별점 " + rating + "점 (5점 만점)");
    card.appendChild(starEl);

    card.appendChild(el("p", "review-text", "“" + (r.text || "") + "”"));

    var meta = el("div", "review-meta");
    meta.appendChild(el("span", "review-name", r.name || ""));
    if (r.product) meta.appendChild(el("span", "review-product", r.product));
    meta.appendChild(el("span", "review-date", r.date || ""));
    card.appendChild(meta);
    return card;
  }

  function renderReviews() {
    var grid = $("#reviewGrid");
    var note = $("#reviewsNote");
    if (note) note.textContent = D.reviewsNote || "";
    if (!grid) return;
    grid.innerHTML = "";
    localReviews.forEach(function (r) { grid.appendChild(buildReviewCard(r)); });
    remoteReviews.forEach(function (r) { grid.appendChild(buildReviewCard(r)); });
    (D.reviews || []).forEach(function (r) { grid.appendChild(buildReviewCard(r)); });
  }

  function ensureReviewStatus() {
    if (reviewStatusEl) return reviewStatusEl;
    var grid = $("#reviewGrid");
    if (!grid) return null;
    reviewStatusEl = el("p", "review-status");
    reviewStatusEl.id = "reviewStatus";
    reviewStatusEl.setAttribute("role", "status");
    reviewStatusEl.setAttribute("aria-live", "polite");
    grid.parentNode.insertBefore(reviewStatusEl, grid.nextSibling);
    return reviewStatusEl;
  }
  function setReviewStatus(text) {
    var node = ensureReviewStatus();
    if (node) node.textContent = text || "";
  }

  /* 외부 연동 자리 — data.js 의 reviewEndpointUrl 이 비어 있으면 아무 일도 하지 않아요 */
  function loadRemoteReviews() {
    var url = String(D.reviewEndpointUrl || "").trim();
    if (!url || typeof window.fetch !== "function") return;
    window.fetch(url, { headers: { Accept: "application/json" } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!Array.isArray(data)) return;
        remoteReviews = data.map(function (r) {
          var c = cleanReview(r);
          if (c) { c.remote = true; c.local = false; c.sample = false; }
          return c;
        }).filter(Boolean);
        renderReviews();
      })
      .catch(function () { /* 외부 주소가 응답하지 않아도 기본 후기는 그대로 보여요 */ });
  }
  function sendRemoteReview(review) {
    var url = String(D.reviewEndpointUrl || "").trim();
    if (!url || typeof window.fetch !== "function") return;
    try {
      window.fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: review.name, product: review.product, rating: review.rating,
          date: review.date, text: review.text, createdAt: review.createdAt,
        }),
      }).catch(function () { /* 기기 저장은 이미 끝났어요 */ });
    } catch (err) { /* 기기 저장은 이미 끝났어요 */ }
  }

  /* ------------------------------------------------------------------
     후기 남기기 모달 (작성 폼)
     ------------------------------------------------------------------ */
  var reviewModal, modalLastFocus;

  function buildReviewForm() {
    var body = $("#reviewModalBody");
    var actions = $("#reviewModalActions");
    body.innerHTML = "";
    actions.innerHTML = "";

    var form = el("form", "review-form");
    form.id = "reviewForm";
    form.setAttribute("novalidate", "");

    /* 이름 · 닉네임 */
    var nameField = el("div", "review-field");
    var nameLabel = el("label", "review-label");
    nameLabel.setAttribute("for", "reviewName");
    nameLabel.appendChild(document.createTextNode("이름 · 닉네임"));
    nameLabel.appendChild(el("span", "review-req", "필수"));
    var nameInput = el("input", "review-input");
    nameInput.type = "text";
    nameInput.id = "reviewName";
    nameInput.name = "reviewName";
    nameInput.maxLength = REVIEW_MAX_NAME;
    nameInput.autocomplete = "nickname";
    nameInput.placeholder = "예: 김*연 또는 닉네임";
    nameInput.required = true;
    nameInput.setAttribute("aria-describedby", "reviewNameHint");
    var nameHint = el("p", "review-hint", "실제 이름 대신 닉네임을 적어도 괜찮아요.");
    nameHint.id = "reviewNameHint";
    nameField.appendChild(nameLabel);
    nameField.appendChild(nameInput);
    nameField.appendChild(nameHint);
    form.appendChild(nameField);

    /* 촬영 상품 */
    var productField = el("div", "review-field");
    var productLabel = el("label", "review-label");
    productLabel.setAttribute("for", "reviewProduct");
    productLabel.appendChild(document.createTextNode("촬영 상품"));
    productLabel.appendChild(el("span", "review-req", "필수"));
    var productSelect = el("select", "review-select");
    productSelect.id = "reviewProduct";
    productSelect.name = "reviewProduct";
    productSelect.required = true;
    var ph = el("option", null, "상품을 선택해 주세요");
    ph.value = "";
    ph.disabled = true;
    ph.selected = true;
    productSelect.appendChild(ph);
    reviewProducts.forEach(function (p) {
      var o = el("option", null, p);
      o.value = p;
      productSelect.appendChild(o);
    });
    productField.appendChild(productLabel);
    productField.appendChild(productSelect);
    form.appendChild(productField);

    /* 별점 (1~5점) */
    var ratingField = el("fieldset", "review-field review-rating");
    var ratingLegend = el("legend", "review-label");
    ratingLegend.appendChild(document.createTextNode("별점"));
    ratingLegend.appendChild(el("span", "review-req", "필수"));
    ratingField.appendChild(ratingLegend);
    var ratingRow = el("div", "rating-row");
    var ratingInput = el("div", "rating-input");
    ratingInput.setAttribute("role", "radiogroup");
    ratingInput.setAttribute("aria-label", "별점 선택 (1점~5점)");
    for (var v = 5; v >= 1; v--) {
      var rid = "reviewRating" + v;
      var radio = el("input", "rating-input-radio");
      radio.type = "radio";
      radio.id = rid;
      radio.name = "reviewRating";
      radio.value = String(v);
      radio.checked = (v === 5);
      radio.setAttribute("aria-label", v + "점");
      var star = el("label", "rating-input-star");
      star.setAttribute("for", rid);
      star.setAttribute("aria-hidden", "true");
      star.appendChild(el("span", null, "★"));
      ratingInput.appendChild(radio);
      ratingInput.appendChild(star);
    }
    var ratingValue = el("span", "rating-value", "5점");
    ratingValue.id = "reviewRatingValue";
    ratingValue.setAttribute("aria-live", "polite");
    ratingInput.addEventListener("change", function (e) {
      if (e.target && e.target.name === "reviewRating") ratingValue.textContent = e.target.value + "점";
    });
    ratingRow.appendChild(ratingInput);
    ratingRow.appendChild(ratingValue);
    ratingField.appendChild(ratingRow);
    form.appendChild(ratingField);

    /* 후기 내용 */
    var textField = el("div", "review-field");
    var textHead = el("div", "review-label-row");
    var textLabel = el("label", "review-label");
    textLabel.setAttribute("for", "reviewText");
    textLabel.appendChild(document.createTextNode("후기 내용"));
    textLabel.appendChild(el("span", "review-req", "필수"));
    var textCount = el("span", "review-count", "0 / " + REVIEW_MAX_TEXT);
    textHead.appendChild(textLabel);
    textHead.appendChild(textCount);
    var textArea = el("textarea", "review-textarea");
    textArea.id = "reviewText";
    textArea.name = "reviewText";
    textArea.rows = 4;
    textArea.maxLength = REVIEW_MAX_TEXT;
    textArea.required = true;
    textArea.placeholder = "촬영은 어떠셨나요? 좋았던 점을 편하게 적어 주세요.";
    textArea.addEventListener("input", function () {
      textCount.textContent = textArea.value.length + " / " + REVIEW_MAX_TEXT;
    });
    textField.appendChild(textHead);
    textField.appendChild(textArea);
    form.appendChild(textField);

    /* 검증 안내 */
    var errorBox = el("p", "review-error");
    errorBox.id = "reviewError";
    errorBox.setAttribute("role", "alert");
    errorBox.hidden = true;
    form.appendChild(errorBox);

    function clearError() {
      if (!errorBox.hidden) { errorBox.hidden = true; errorBox.textContent = ""; }
    }
    form.addEventListener("input", clearError);
    form.addEventListener("change", clearError);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = nameInput.value.trim().replace(/\s+/g, " ");
      var product = productSelect.value;
      var checked = form.querySelector('input[name="reviewRating"]:checked');
      var rating = clampRating(checked ? checked.value : 5);
      var text = textArea.value.trim();

      function fail(message, focusEl) {
        errorBox.textContent = message;
        errorBox.hidden = false;
        if (focusEl && focusEl.focus) focusEl.focus();
      }
      if (!name) { fail("이름이나 닉네임을 적어 주세요.", nameInput); return; }
      if (!product) { fail("촬영하신 상품을 골라 주세요.", productSelect); return; }
      if (!text) { fail("후기 내용을 적어 주세요.", textArea); return; }
      errorBox.hidden = true;

      var now = new Date();
      var review = {
        name: name,
        product: product,
        rating: rating,
        date: formatReviewMonth(now),
        text: text,
        createdAt: now.toISOString(),
        local: true,
      };
      localReviews.unshift(review);
      var saved = saveLocalReviews(localReviews);
      sendRemoteReview(review);

      closeReviewModal();
      renderReviews();

      var first = $("#reviewGrid .review-card.is-local");
      if (first) {
        first.classList.add("is-new");
        if (first.scrollIntoView) first.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setReviewStatus(saved
        ? "후기가 등록됐어요. 이 기기 브라우저에 저장했어요."
        : "후기를 화면에 올렸어요. 다만 브라우저 저장이 막혀 있어 새로고침하면 사라질 수 있어요.");
    });

    body.appendChild(form);

    /* 모달 하단 버튼 */
    var submit = el("button", "btn btn-primary", "등록하기");
    submit.type = "submit";
    submit.setAttribute("form", "reviewForm");
    actions.appendChild(submit);
    var cancel = el("button", "btn btn-outline", "닫기");
    cancel.type = "button";
    cancel.setAttribute("data-close-modal", "");
    actions.appendChild(cancel);

    /* 외부 폼 주소를 넣었을 때만 보여 주는 보조 링크 */
    var submitUrl = String(D.reviewSubmitUrl || "").trim();
    if (submitUrl) {
      var ext = el("a", "review-external-link", "외부 폼으로 남기기");
      ext.href = submitUrl;
      if (/^https?:/i.test(submitUrl)) { ext.target = "_blank"; ext.rel = "noopener"; }
      actions.appendChild(ext);
    }

    /* 모달 하단 안내 한 줄 */
    actions.appendChild(el("p", "review-form-note",
      D.reviewNotice || "지금 남긴 후기는 이 기기 브라우저에 먼저 저장돼요. 추후 구글·네이버·카카오톡 연동이 열리면 전체 방문자에게도 함께 보여 드려요."));
  }

  function openReviewModal() {
    reviewModal = $("#reviewModal");
    if (!reviewModal) return;
    modalLastFocus = document.activeElement;
    buildReviewForm();
    var card = $(".modal-card", reviewModal);
    if (card) card.scrollTop = 0;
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
  localReviews = loadLocalReviews();
  renderHero();
  renderFeatures();
  renderGallery();
  renderProducts();
  renderFaq();
  ensureReviewStatus();
  renderReviews();
  loadRemoteReviews();
  initChrome();
  initReveal();
  initEvents();
})();
