/* =====================================================================
   백설 사진공방 홈페이지 설정 파일  (data.js)
   ---------------------------------------------------------------------
   홈페이지의 사진 · 상품 · 이용 안내 · 후기는 모두 이 파일에서 고쳐요.
   따옴표(" ")와 쉼표(,)만 지켜 주시면 HTML은 몰라도 괜찮아요.

   ▶ 사진 바꾸기 / 추가하기
     1) 새 사진 파일을 images/ 폴더에 넣어요. (예: images/wedding-01.jpg)
     2) 아래 gallery 목록에 한 줄을 추가해요.
        { src: "images/wedding-01.jpg", category: "커플" },
        · category 는 "커플" / "홈스냅" / "개인프로필" / "맞춤 스냅" 중 하나
        · caption(사진 아래 캡션 문구)은 쓰지 않아요. 비워 두면 표시되지 않아요.
        · alt 는 화면에는 안 보이고 검색·화면 읽기용 사진 설명이에요.
        · objectPosition 은 예전 3:4 썸네일 크롭 기준점이에요. 지금은 사진 원본 비율 그대로 잘림 없이 보여요.
        · 첫 사진(hero)은 맨 위 대표 사진이에요.
        · 아직 사진이 없는 분류는 galleryPlaceholders 의
          "여러분의 추억으로 채워집니다" 카드가 대신 보여요.
          그 분류에 사진을 한 장이라도 넣으면 플레이스홀더는 자동으로 사라져요.
   ▶ 후기 추가하기 → 아래 reviews 목록
     · 실제 후기는 sample: false 로 넣으면 "예시 후기" 표시가 사라져요.
   ===================================================================== */

window.SITE_DATA = {

  /* ---------- 브랜드 · 링크 ---------- */
  brand: {
    name: "백설 사진공방",
    english: "Baeksul Photo Studio",
    photographer: "백설",
    role: "사진작가",
    tagline: "그날의 향기와 온도까지, 당신만의 한 장면을 남겨드립니다",
    area: "경남 진주 · 사천 야외·홈 스냅",
    schedule: "매주 월·화요일 촬영",
  },

  links: {
    bookingMain: "products.html",                            // 공통 예약하기 버튼(헤더·모바일 바·이용 안내·문의·푸터) → 촬영 상품 페이지. 상품 카드의 예약하기(bookingUrl)만 픽스픽스로 이동
    chat: "https://open.kakao.com/o/sZBjHp2i",               // 카카오톡 1:1 오픈채팅 상담
    instagram: "https://www.instagram.com/beaksul_photo/",   // 인스타그램 @beaksul_photo
  },

  /* ---------- 히어로 (맨 위 대표 사진) ---------- */
  hero: {
    image: "images/hero.jpg",
    imageAlt: "초록 들판에 서서 하얀 꽃다발을 두 손으로 쥔 여성의 모습",
    imageCaption: "",   // 캡션 미사용 (빈 문자열이면 대문 사진 아래 캡션을 숨김)
    eyebrow: "백설 작가 · 경남 진주·사천 · 매주 월·화요일 촬영",
    title: "그날의 향기와 온도까지,\n당신만의 한 장면을 남겨드립니다",
    description:
      "경남 진주·사천에서 월·화요일에 촬영하는 백설 사진공방입니다. 사진 한 장을 열어보았을 때 그날의 웃음과 빛, 스쳐 간 바람결까지 다시 떠오르는 장면을 남깁니다.",
    /* 히어로 버튼은 "예약하기" 하나로 통일 — 누르면 촬영 상품 페이지(products.html)로 이동하고,
       각 상품의 예약하기 버튼에서 픽스픽스 예약 페이지로 이어져요. */
    primaryCta: { label: "예약하기", href: "products.html" },
  },

  /* ---------- 히어로 아래 한 줄 특징 (01~04 텍스트 인덱스로 표시) ---------- */
  features: [
    { title: "매주 월·화요일", text: "공휴일 가능, 명절 연휴 휴무" },
    { title: "진주·사천 무료 출장", text: "경남 전역은 출장비 안내" },
    { title: "원본 전체 제공", text: "촬영한 사진을 모두 드립니다" },
    { title: "2주 내 수정본", text: "자연스러운 빛과 표정 그대로" },
  ],

  /* ---------- 포트폴리오 갤러리 ----------
     category: "커플" | "홈스냅" | "개인프로필" | "맞춤 스냅"
     · 실제 촬영 사진을 여기에 한 줄씩 추가해요.
     · caption(사진 아래 캡션 문구)은 쓰지 않아요. 비워 두면 캡션이 표시되지 않아요.
     · alt: 화면에는 안 보이는 사진 설명(검색·화면 읽기용)
     · objectPosition: 예전 3:4 썸네일 크롭 기준점 (지금은 원본 비율 그대로 보여서 쓰지 않아요)
     · 지금은 커플 4장 · 홈스냅 3장 · 개인프로필 24장 · 맞춤 스냅 15장, 실제 촬영 사진 46장이 들어 있어요.
       (hero 배경은 hero.image 에 따로 들어 있어요.)
     · 사진이 아직 없는 분류는 아래 galleryPlaceholders 카드가 대신 보여요. */
  gallery: [
    { src: "images/couple-1.jpg", category: "커플", caption: "", alt: "놀이터 구조물에 기대 이마에 손을 얹고 먼 곳을 바라보는 남성", objectPosition: "62% center" },
    { src: "images/couple-2.jpg", category: "커플", caption: "", alt: "등나무꽃이 드리운 벤치에서 입을 맞추는 커플" },
    { src: "images/couple-3.jpg", category: "커플", caption: "", alt: "놀이터 사다리에 앉아 옆을 바라보는 흰 원피스 여성", objectPosition: "55% center" },
    { src: "images/couple-4.jpg", category: "커플", caption: "", alt: "양귀비와 수레국화가 핀 꽃밭 정자 안에서 손을 잡고 마주 보는 커플" },
    { src: "images/home-1.jpg", category: "홈스냅", caption: "", alt: "밝은 창가에 마주 앉아 만삭인 배에 글씨를 쓰고 지켜보는 세 여성" },
    { src: "images/home-2.jpg", category: "홈스냅", caption: "", alt: "만삭인 배에 붉은 펜으로 연두 하트와 D-27을 쓰고 있는 손 클로즈업" },
    { src: "images/home-3.jpg?v=20261221-1", category: "홈스냅", caption: "", alt: "앞쪽 인물들이 초음파 사진 띠를 들어 올린 사이로 거실 창가에 서서 배를 감싼 만삭의 여성이 보이는 홈스냅 컷" },
    { src: "images/profile-1.jpg", category: "개인프로필", caption: "", alt: "역광이 비치는 정원에서 어깨너머로 돌아보는 여성", objectPosition: "15% center" },
    { src: "images/profile-2.jpg", category: "개인프로필", caption: "", alt: "창가 햇살을 받으며 왼쪽을 바라보는 여성", objectPosition: "35% center" },
    { src: "images/profile-3.jpg", category: "개인프로필", caption: "", alt: "머리카락 사이로 카메라를 응시하는 눈 클로즈업", objectPosition: "40% center" },
    { src: "images/profile-4.jpg", category: "개인프로필", caption: "", alt: "야외 테라스에서 두 손을 포갠 채 위를 올려다보는 여성" },
    { src: "images/profile-5.jpg", category: "개인프로필", caption: "", alt: "창가 빛을 등진 채 옆모습을 보이는 여성", objectPosition: "100% center" },
    { src: "images/profile-6.jpg", category: "개인프로필", caption: "", alt: "어두운 배경 앞에서 카메라를 바라보는 얼굴 클로즈업", objectPosition: "25% center" },
    { src: "images/profile-7.jpg", category: "개인프로필", caption: "", alt: "초록 나무가 우거진 산책길에서 밀짚모자를 쓰고 걸어가는 여성" },
    { src: "images/profile-8.jpg", category: "개인프로필", caption: "", alt: "벤치에 앉아 밀짚모자 양옆을 두 손으로 잡고 위를 바라보는 여성" },
    { src: "images/profile-9.jpg", category: "개인프로필", caption: "", alt: "숲 피크닉 돗자리와 캠핑 의자 옆에 앉아 책을 읽는 여성" },
    { src: "images/profile-10.jpg", category: "개인프로필", caption: "", alt: "체크 돗자리에 누워 손 사이로 햇빛을 받으며 웃는 여성의 얼굴 클로즈업" },
    { src: "images/profile-11.jpg", category: "개인프로필", caption: "", alt: "나무 옆에 앉아 머리를 묶으며 옆을 바라보는 여성" },
    { src: "images/profile-12.jpg", category: "개인프로필", caption: "", alt: "강가 풀밭에 서서 흰 꽃을 쥔 여성의 뒷모습" },
    { src: "images/profile-13.jpg", category: "개인프로필", caption: "", alt: "초록 들판에서 하얀 꽃다발을 두 손으로 쥐고 카메라를 바라보는 여성" },
    { src: "images/profile-14.jpg", category: "개인프로필", caption: "", alt: "잔디에 누워 바구니 옆에서 책을 읽는 여성" },
    { src: "images/profile-15.jpg", category: "개인프로필", caption: "", alt: "피크닉 바구니 옆에서 책장을 넘기며 웃는 여성의 상반신 클로즈업" },
    { src: "images/profile-16.jpg", category: "개인프로필", caption: "", alt: "초록 배경 앞에서 카메라를 바라보는 여성의 정면 클로즈업" },
    { src: "images/profile-17.jpg", category: "개인프로필", caption: "", alt: "돗자리에 앉아 레몬을 양볼에 대고 환하게 웃는 여성" },
    { src: "images/profile-18.jpg", category: "개인프로필", caption: "", alt: "레이스 두건을 쓰고 엎드려 책 위에 턱을 괸 채 카메라를 바라보는 여성" },
    { src: "images/profile-19.jpg", category: "개인프로필", caption: "", alt: "레이스 두건을 쓰고 돗자리에 누워 책을 읽으며 웃는 여성" },
    { src: "images/profile-20.jpg", category: "개인프로필", caption: "", alt: "레이스 두건을 쓰고 흰 토끼 인형을 들고 웃는 여성" },
    { src: "images/profile-21.jpg", category: "개인프로필", caption: "", alt: "메타세쿼이아 가로수길 한가운데에 서서 미소 짓는 여성" },
    { src: "images/profile-22.jpg", category: "개인프로필", caption: "", alt: "가을 단풍이 내려앉은 숲 벤치에 앉아 카메라를 옆에 두고 옆을 바라보는 버건디 자켓 남성" },
    { src: "images/profile-23.jpg", category: "개인프로필", caption: "", alt: "노란 단풍나무를 올려다보며 카메라를 들어 촬영하는 버건디 자켓 남성의 뒷모습" },
    { src: "images/profile-24.jpg", category: "개인프로필", caption: "", alt: "해바라기 밭에서 카메라를 두 손으로 들고 서 있는 남성의 와이드 측면 컷" },
    { src: "images/custom-1.jpg", category: "맞춤 스냅", caption: "", alt: "가을 들판에서 손을 잡고 걸어가는 두 아이의 뒷모습" },
    { src: "images/custom-2.jpg", category: "맞춤 스냅", caption: "", alt: "햇살 내린 오솔길에서 다정하게 선 두 아이" },
    { src: "images/custom-3.jpg", category: "맞춤 스냅", caption: "", alt: "역광 속에서 서로를 꼭 안고 카메라를 바라보는 두 아이" },
    { src: "images/custom-4.jpg", category: "맞춤 스냅", caption: "", alt: "나무가 우거진 오솔길을 아이와 손잡고 걸어가는 엄마의 뒷모습", objectPosition: "45% center" },
    { src: "images/custom-5.jpg", category: "맞춤 스냅", caption: "", alt: "물가에서 나란히 선 여섯 식구(얼굴은 흐림 처리)" },
    { src: "images/custom-6.jpg", category: "맞춤 스냅", caption: "", alt: "물가 바위에 나란히 앉아 셀카를 찍는 두 여성" },
    { src: "images/custom-7.jpg", category: "맞춤 스냅", caption: "", alt: "나무 아래 캠핑 의자와 돗자리에 나란히 앉아 꽃을 든 두 여성" },
    { src: "images/custom-8.jpg", category: "맞춤 스냅", caption: "", alt: "빨간 니트 보넷을 쓴 아기 다섯 명이 둥글게 누워 카메라를 바라보는 단체 부감 컷" },
    { src: "images/custom-9.jpg", category: "맞춤 스냅", caption: "", alt: "크리스마스 트리와 벽난로 앞에 빨간 옷을 입고 나란히 앉은 아기 다섯 명" },
    { src: "images/custom-10.jpg", category: "맞춤 스냅", caption: "", alt: "잔디밭에서 비눗방울을 불며 웃는 여아의 옆모습" },
    { src: "images/custom-11.jpg", category: "맞춤 스냅", caption: "", alt: "잔디밭에서 비눗방울을 쫓아 달려가는 남매" },
    { src: "images/custom-12.jpg", category: "맞춤 스냅", caption: "", alt: "파란 버블건을 높이 들고 환하게 웃는 남아" },
    { src: "images/custom-13.jpg", category: "맞춤 스냅", caption: "", alt: "파란 장난감을 내려다보는 남아의 클로즈업" },
    { src: "images/custom-14.jpg", category: "맞춤 스냅", caption: "", alt: "비눗방울 사이로 뒤돌아보는 남아" },
    { src: "images/custom-15.jpg", category: "맞춤 스냅", caption: "", alt: "잔디밭에 나란히 앉아 비눗방울을 향해 손을 뻗는 엄마와 딸" },
  ],

  /* ---------- 사진이 아직 없는 분류의 플레이스홀더 카드 ----------
     · gallery 에 그 분류의 사진을 한 장이라도 넣으면 플레이스홀더는 자동으로 사라져요.
     · label: 카드 맨 위 작은 분류 라벨
     · title: 가운데 명조 문구 / text: 그 아래 작은 문구
     · cta: 카드 아래 링크 문구 (누르면 촬영 상품 페이지 products.html 로 이동해요)
     · 분류 이름을 키로 써요. (지금은 "홈스냅" 하나만 남아 있어요) */
  galleryPlaceholders: {
    "홈스냅": {
      label: "홈 스냅",
      title: "여러분의 추억으로 채워집니다",
      text: "실제 촬영 사진이 준비되는 대로 이 자리에 놓입니다",
      cta: "상품 보기",
    },
  },

  /* ---------- 진행 중인 이벤트 (촬영 상품 위 카드) ----------
     · enabled: true 이면 홈페이지에 보이고, false 로 바꾸면 잠시 숨겨요.
     · 2개면 2열, 1개만 보이면 사진 왼쪽·글 오른쪽의 가로 카드로 자동 정리돼요.
     · [2026-12-19 보관] 대학생·수험표·신학기 특가는 2027년 2월 1일 재오픈 예정이라
       지금은 enabled: false 로 내려 두었어요. 2월에 true 로만 바꾸면 카드·상세 모달이 바로 살아나요.
       (기간 문구·배너도 2027.02.01 ~ 05.31 기준으로 미리 정비해 두었습니다.)
     · 화면에는 보이는 순서대로 붙는 `EVENT 01` 번호와 period 가 `EVENT 01 · 상시` 처럼 작은 영문 라벨로 보여요. (label 값은 쓰지 않아요)
     · image: images/ 폴더의 실제 촬영 사진 (가로 3:2 비율 권장)
     · 카드를 누르면 상세 창(모달)이 열려요. 상세 창 내용은 각 이벤트의 detail 안에 적어요.
       detail 이 없는 이벤트는 카드 링크(linkUrl)로 바로 이동해요.
     · detail 구성
         period     : 상세 창 위쪽 라벨 옆에 붙는 기간 (예: "~2027. 3. 31까지")
         intro      : 제목 아래 한 줄 소개 (비우면 카드의 text 를 써요)
         facts      : 1px 라인 표에 들어가는 항목들 [{ label, value }, ...]
         notesTitle : 유의사항 제목 (기본 "안내 · 유의사항")
         notes      : 유의사항 목록 (없으면 그 영역을 숨겨요)
         cta        : 아래 버튼 { label, href } — href 가 "#guide" 처럼 #으로 시작하는 페이지 안 주소면
                      상세 창을 닫고 그 위치로 이동하고, "products.html" 같은 페이지 주소면 그 페이지로 이동해요.
     · events 가 비어 있거나 모두 enabled: false 이면 이벤트 섹션 자체가 숨겨져요. */
  events: [
    {
      id: "referral",
      enabled: true,
      label: "EVENT 01",
      period: "상시",
      title: "지인 소개 시 전 상품 10% 할인",
      text: "백설 사진공방에서 촬영하신 지인을 소개해 주시면, 전 상품을 10% 할인해 드립니다. 예약 시 소개자 성함을 적어 주세요.",
      image: "images/event-referral.png",
      imageAlt: "지인 소개 시 전 상품 10% 할인 — ALL PACKAGES · 상시 혜택 타이포 배너",
      linkLabel: "자세히 보기",
      linkUrl: "products.html",
      detail: {
        period: "상시 진행",
        intro: "백설 사진공방에서 촬영하신 지인을 소개해 주시면, 전 상품을 10% 할인해 드립니다.",
        facts: [
          { label: "기간", value: "상시 진행" },
          { label: "적용 대상", value: "커플스냅 · 홈스냅 · 개인프로필 · 맞춤 스냅 전 상품" },
          { label: "할인", value: "상품 금액의 10% 할인 (맞춤 스냅은 확정 견적에서 10% 할인)" },
          { label: "적용 조건", value: "기존에 백설 사진공방에서 촬영하신 지인의 실명 확인 시" },
          { label: "중복 안내", value: "본인·동일 가족 재방문 10% 할인, 대학생·수험표·신학기 특가 등 다른 할인과 중복 적용 불가" },
          { label: "예약 방법", value: "예약 시 사전 설문의 '지인 소개' 항목(또는 채팅)에 소개해 주신 지인 성함을 적어 주세요. 확인 후 할인을 적용해 드립니다" },
        ],
        notesTitle: "안내 · 유의사항",
        notes: [
          "기존 촬영 고객의 실명이 확인된 경우에만 적용됩니다.",
          "재방문 할인·대학생 특가 등 다른 할인과 중복 적용되지 않습니다.",
          "예약 확정 후 청구 금액에 할인을 반영해 드립니다.",
        ],
        cta: {
          label: "촬영 상품 보기",
          href: "products.html",
        },
      },
    },
    {
      id: "student",
      enabled: false,   // 2027.02.01(월) 특가 재오픈 예정 — 2월에 true 로 바꾸면 바로 복구
      badge: "기간 한정",
      tag: "기간 한정 · 2027.02.01 – 05.31",
      label: "EVENT 02",
      period: "2027.02.01 – 05.31",
      title: "대학생 · 수험표 · 신학기 특가",
      text: "두 분 중 한 분만 대학생이거나 수험표가 있어도 적용됩니다. 2인 2시간 150,000원으로 신학기의 한 장면을 담아 드립니다. (기간 한정 · 2027.02.01 – 05.31)",
      image: "images/event-student.png",
      imageAlt: "대학생 · 수험표 · 신학기 특가 — 기간 한정 · 2027.02.01 – 05.31, 2인 2시간 · 150,000원 타이포 배너", 
      linkLabel: "자세히 보기",
      linkUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("대학생-수험표-신학기-특가"),
      detail: {
        period: "기간 한정 · 2027. 2. 1 ~ 5. 31까지",
        facts: [
          { label: "기간", value: "기간 한정 · 2027. 2. 1 ~ 5. 31까지" },
          { label: "요금 · 시간", value: "2인 150,000원 · 2시간 (120분)" },
          { label: "대상", value: "두 분 중 한 분만 대학생(재학·휴학)이거나 수험표 소지자여도 적용" },
          { label: "제공 내역", value: "원본 150~200장 전체 제공 · 수정본 3장 제공 + SNS 동의 시 2장 (총 5장) · 추가 구매 가능" },
        ],
        notesTitle: "안내 · 유의사항",
        notes: [
          "예약 시 사전 설문에 학생증·수험표 첨부 및 촬영 당일 실물 확인(미확인 시 정상가 차액 안내)",
          "SNS 포트폴리오 동의 필수",
          "매주 월·화요일 촬영 · 진주·사천 무료 출장(경남 출장비 별도)",
        ],
        cta: {
          label: "예약하기",
          href: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("대학생-수험표-신학기-특가"),
        },
      },
    },
    {
      id: "sns",
      enabled: true,
      label: "EVENT 03",
      period: "상시",
      title: "SNS 포트폴리오 동의 시 수정본 +2장",
      text: "인스타그램·홈페이지 게시에 동의해 주시면, 모든 상품의 수정본을 2장 더 드립니다.",
      image: "images/event-sns.png",
      imageAlt: "SNS 동의 시 수정본 +2장 — ALL PACKAGES · 상시 혜택 타이포 배너", 
      linkLabel: "자세히 보기",
      linkUrl: "products.html",
      detail: {
        period: "상시 진행",
        facts: [
          { label: "기간", value: "상시 진행" },
          { label: "적용 상품", value: "커플스냅 · 홈스냅 · 개인프로필 · 맞춤 스냅" },
          { label: "혜택", value: "백설 사진공방 인스타그램(@beaksul_photo)·홈페이지 포트폴리오 게시에 동의해 주시면 수정본 2장을 추가로 드립니다" },
          { label: "참여 방법", value: "예약 시 사전 설문 내 'SNS 포트폴리오 동의' 항목에서 동의를 선택해 주세요" },
        ],
        cta: {
          label: "촬영 상품 보기",
          href: "products.html",
        },
      },
    },
  ],

  /* ---------- 촬영 상품 5종 ----------
     ※ 가격·시간·제공 내역은 2026-12-18 픽스픽스 예약 페이지(bs-studio.pixpics.io)에
        실제로 안내되고 있는 값이에요. 픽스픽스에서 상품을 바꾸면 여기도 같이 바꿔 주세요.
     bookingUrl 의 상품 이름이 예약 페이지 주소와 같아야 해요.
     (픽스픽스 슬러그를 바꾸면 여기도 같이 바꿔 주세요.)
     tag: 상품 이름 옆에 작게 붙는 한 줄 메모 (비우면 안 나와요) */
  products: [
    {
      id: "couple",
      name: "커플스냅",
      en: "Couple",
      tag: "커플·우정 2인 · 야외·카페·자택",
      tagline: "서로를 바라보는 시선과 그날의 공기까지, 두 사람만의 장면으로 남깁니다.\n친구와의 우정 촬영, 신혼부부의 자택 촬영도 함께해요.",
      price: "250,000원",
      priceNote: "2시간 · 커플·우정 2인",
      specs: [
        { label: "촬영 시간", value: "2시간 (120분)" },
        { label: "원본", value: "150~200장 전체 제공" },
        { label: "수정본", value: "5장 제공 · SNS 동의 시 +2장 (총 7장) · 추가 구매 가능" },
      ],
      points: ["커플·우정 2인 촬영 가능 (친구끼리 우정 촬영도 커플스냅으로)", "신혼부부의 신혼집·자택 촬영도 가능", "야외·카페·자택 등 장소 상의", "의상 추가·장소 추가 선택 가능", "매주 월·화요일 촬영", "지인 소개 시 10% 할인 (기존 고객 실명 확인 · 다른 할인·특가 중복 불가)"],
      bookingUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("커플스냅"),
    },
    {
      id: "home",
      name: "홈스냅",
      en: "Home",
      tag: "만삭 · 아기 · 자녀 동반 직계가족 전용",
      tagline: "가장 편한 우리 집에서 만삭·아기·자녀 동반 직계가족의 평소 모습을 그대로 담습니다.",
      price: "200,000원",
      priceNote: "90분 · 기본 3인",
      specs: [
        { label: "촬영 시간", value: "90분" },
        { label: "원본", value: "120~180장 전체 제공" },
        { label: "수정본", value: "10장 제공 · SNS 동의 시 +2장 (총 12장) · 추가 구매 가능" },
      ],
      points: ["만삭·아기·자녀 동반 직계가족 전용 (신혼부부·성인 커플·우정은 커플스냅(2인)·맞춤 스냅(3인~))", "고객님 자택에서 촬영", "본인·동일 가족 재방문만 회당 180,000원 (10% 할인)", "지인 소개 시 10% 할인 (기존 고객 실명 확인 · 다른 할인·특가 중복 불가)"],
      bookingUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("홈스냅"),
    },
    {
      id: "profile",
      name: "개인프로필",
      en: "Profile",
      tag: "1인 전용",
      tagline: "오롯이 한 사람에게만 집중하는 90분의 개인 화보입니다.",
      price: "180,000원",
      priceNote: "90분 · 1인 전용",
      specs: [
        { label: "촬영 시간", value: "90분" },
        { label: "원본", value: "100~150장 전체 제공" },
        { label: "수정본", value: "5장 제공 · SNS 동의 시 +2장 (총 7장) · 추가 구매 가능" },
      ],
      points: ["증명사진이 아닌 개인 프로필 화보", "90분 안 가벼운 착장 변경 1~2벌", "작가·브랜드·SNS 프로필에 활용", "지인 소개 시 10% 할인 (기존 고객 실명 확인 · 다른 할인·특가 중복 불가)"],
      bookingUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("개인프로필"),
    },
    {
      id: "custom",
      name: "맞춤 스냅",
      en: "Custom",
      tag: "3인부터 · 졸업 · 우정 · 가족·단체",
      tagline: "우정·졸업·가족·단체까지, 인원과 구성에 맞춰 함께 준비합니다.",
      price: "300,000원~",
      priceNote: "3인부터 · 상담 후 확정 견적 · 120~150분",
      specs: [
        { label: "촬영 시간", value: "120~150분 (3~4인 120분 · 5인부터 150분)" },
        { label: "원본", value: "전체 제공" },
        { label: "수정본", value: "최대 15장 제공 · SNS 동의 시 +2장 · 추가 구매 가능" },
      ],
      points: ["3인부터 시작 · 3인 300,000원 · 4인 350,000원 · 5인부터 400,000원~", "2인 우정·커플 촬영은 커플스냅(250,000원)으로 이용해 주세요", "상담 후 확정 견적서 안내", "지인 소개 시 10% 할인 (기존 고객 실명 확인 · 다른 할인·특가 중복 불가)"],
      bookingUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("맞춤-스냅"),
    },
    {
      id: "student",
      enabled: false,   // 2027.02.01(월) 특가 재오픈 예정 — true 로 바꾸면 상품 목록에 다시 보여요
      name: "대학생·수험표·신학기 특가",
      en: "Special",
      tag: "2027. 2. 1 ~ 5. 31",
      tagline: "대학생·수험표·신학기를 맞는 두 분을 위한 한정 특가입니다.",
      price: "150,000원",
      priceNote: "2시간 · 2인 (커플·친구)",
      specs: [
        { label: "촬영 시간", value: "2시간 (120분)" },
        { label: "원본", value: "150~200장 전체 제공" },
        { label: "수정본", value: "3장 제공 + SNS 동의 시 2장 (총 5장) · 추가 구매 가능" },
      ],
      points: ["두 분 중 한 분만 해당돼도 OK", "학생증·수험표 사전 확인", "SNS 포트폴리오 동의 필수"],
      bookingUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("대학생-수험표-신학기-특가"),
    },
  ],

  productNote:
    "모든 상품은 매주 월·화요일 촬영, 촬영일 기준 최소 2주(14일) 전까지 예약, 진주·사천 무료 출장입니다. 자세한 옵션과 일정은 예약 페이지에서 확인할 수 있습니다.",

  /* ---------- 이용 안내 & FAQ ---------- */
  faq: [
    {
      q: "언제 촬영할 수 있나요?",
      a: "촬영은 <strong>매주 월·화요일</strong>에 진행합니다. 공휴일도 촬영이 가능하지만, 설·추석 같은 <strong>명절 연휴 기간</strong>은 쉽니다. <strong>홈스냅</strong>은 채광이 좋은 <strong>오전 10시~오후 2시 시작</strong>을 추천드려요.",
    },
    {
      q: "예약은 언제까지 해야 하나요?",
      a: "촬영일 기준 <strong>최소 2주(14일) 전까지</strong> 예약을 받습니다. 원하는 날짜가 있으시면 조금 더 여유 있게 신청해 주시면 좋습니다.",
    },
    {
      q: "촬영 지역과 출장비는 어떻게 되나요?",
      a: "<strong>진주·사천은 추가 비용 없이</strong> 촬영합니다.<br>· 인접 지역(하동·산청·의령·함안·고성·남해·통영) <strong>+30,000원</strong><br>· 확장 지역(창원·김해·밀양·거제·양산) <strong>+60,000원</strong><br>· 광역(부산·울산·대구) <strong>+100,000원</strong><br>그 밖의 지역은 예약 전에 편하게 문의해 주세요.",
    },
    {
      q: "의상과 준비물은 어떻게 준비하나요?",
      a: "의상·헤어·메이크업은 직접 준비해 주세요. 커플스냅은 기본 1벌로 진행하고, <strong>의상 추가 1벌 +50,000원</strong> 옵션이 있습니다. 개인프로필은 90분 안에 가벼운 착장 변경(1~2벌)이 무료입니다. 편하게 입고 싶은 옷과 좋아하는 소품을 챙겨 주시면 됩니다. (카페 대관·음료비는 별도입니다.)",
    },
    {
      q: "비가 오면 어떻게 되나요?",
      a: "비 오는 날은 <strong>비 오는 컨셉으로 그대로 진행</strong>하거나, <strong>무상 일정 변경 또는 전액 환불</strong>을 먼저 함께 협의합니다. 실내 대체 촬영은 따로 없습니다.",
    },
    {
      q: "실내 스튜디오 촬영을 원할 때는 어떻게 하나요?",
      a: "백설 사진공방은 <strong>야외·자택 등 출장 촬영</strong>을 전문으로 합니다. 실내 스튜디오에서 촬영을 원하시면 원하는 분위기의 공간을 <strong><u class=\"faq-em\">고객님이 직접 대관</u></strong>해 주세요. 예약 전에 그 스튜디오가 <strong><u class=\"faq-em\">외부작가 촬영·반려동물 동반</u></strong>이 가능한지 꼭 확인해 주시고, 촬영 일정과 주소를 알려 주시면 그곳으로 출장 촬영해 드립니다.<br><strong><u class=\"faq-em\">스튜디오 대관료는 촬영 비용에 포함되지 않습니다(별도).</u></strong>",
    },
    {
      q: "일정 변경과 환불 기준은 어떻게 되나요?",
      a: "<strong>일정 변경</strong>은 촬영일 7일 전까지 <strong>1회 무상</strong>으로 가능합니다.<br><strong>취소·환불</strong>은 촬영일 기준으로<br>· 14일 전까지 <strong>100%</strong><br>· 7일 전까지 <strong>70%</strong><br>· 3일 전까지 <strong>50%</strong><br>· 2일 전부터 당일·노쇼는 <strong>환불 불가</strong>입니다.",
    },
    {
      q: "결제는 어떻게 하고, 현금영수증도 받을 수 있나요?",
      a: "상품마다 결제 방식이 조금 다릅니다. 예약 페이지의 안내에 따라 결제해 주시면 됩니다. 출장비·반려동물 동반 같은 <strong>추가 옵션</strong>은 마지막 결제 화면의 <strong>‘추가 옵션 선택’</strong>을 눌러 고를 수 있습니다.<br><strong>추가 수정본</strong>은 예약 페이지의 추가 옵션이 아니라 촬영 후 <strong>갤러리</strong>에서 상품에 포함된 장수를 넘겨 선택하며, <strong>1장당 10,000원</strong>입니다.<br>현재 <strong>가오픈 기간</strong>이라 현금영수증 발급은 어렵습니다. 정식 오픈 후 발급 가능하도록 준비하겠습니다.",
    },
  ],

  /* ---------- 고객 후기 ----------
     sample: true  → 카드에 "예시 후기" 표시가 붙어요.
     실제 후기를 넣을 때는 sample: false 로 적어 주세요.
     name 은 가운데 글자를 *로 가려서 적어 주세요 (예: 김민수 → 김*수, 이진 → 이*).
     화면에서도 maskName() 으로 한 번 더 가려요.
     image 필드에 사진 주소(예: "images/review-1.jpg")를 넣으면 후기 카드에 사진이 함께 보여요. (비우면 글만) */
  reviews: [
    {
      name: "김*연",
      product: "커플스냅",
      rating: 5,
      date: "2026.12.14",
      text: "예약 전부터 장소를 같이 골라 주셔서 편했어요. 어색하게 웃지 않아도 되는 순간을 많이 남겨 주셨고, 원본 색감이 너무 예뻐서 고르기 힘들 정도였어요.",
      sample: false,
    },
    {
      name: "박*지",
      product: "홈스냅",
      rating: 5,
      date: "2026.12.03",
      text: "아이가 울고 난리여도 평소처럼 놀게 두고 찍어 주셨어요. 집 안이 조금 어수선했는데 그게 오히려 우리 집다워서 마음에 들어요. 사진 받고 가족이 다 같이 울었어요.",
      sample: false,
    },
    {
      name: "이*민",
      product: "개인프로필",
      rating: 5,
      date: "2026.11.21",
      text: "혼자서도 어색하지 않게 포즈를 하나씩 알려 주셔서 90분이 금방 갔어요. 프로필 사진으로 쓰려고 받은 사진인데 개인 기록으로도 정말 소중해요.",
      sample: false,
    },
  ],

  reviewsNote:
    "촬영을 마친 고객님들의 실제 후기로 차례로 채워 가겠습니다.",
};
