# 백설 사진공방 홈페이지 (`bs-studio`)

경남 진주·사천 야외·홈 스냅 **백설 사진공방** 공식 홈페이지예요.
HTML을 몰라도 **`data.js` 한 파일**과 **`images/` 폴더**만 손보면 사진·상품·후기를 바꿀 수 있어요.

```
bs-studio/
├── index.html      ← 홈 (대문 · 한 줄 특징 · 포트폴리오 자동 슬라이드 · 진행 중인 이벤트)
├── portfolio.html  ← 포트폴리오 전용 (전체 사진 + 분류 탭 + 크게 보기)
├── products.html   ← 촬영 상품 전용 (상품 5종 + 예약하기)
├── guide.html      ← 이용 안내 & FAQ 전용
├── reviews.html    ← 고객 후기 전용 (후기 남기기 모달 포함)
├── styles.css      ← 색감·글꼴·여백 (맨 위 변수만 바꾸면 분위기 바뀜)
├── app.js          ← 화면 동작 (보통 안 건드려요)
├── data.js         ← ★ 사진·상품·안내·후기·링크를 고치는 곳
├── images/         ← ★ 사진을 넣는 폴더 (브랜드 로고 `logo.png` 포함)
├── sitemap.xml     ← 검색 등록용 페이지 목록 (5개 페이지)
├── favicon.png     ← 탭 아이콘 (로고로 만든 것)
└── .nojekyll       ← GitHub Pages에서 그대로 서빙되게 하는 빈 파일
```

> 5개 HTML 페이지는 상단 메뉴(`포트폴리오 · 촬영 상품 · 이용 안내 · 고객 후기`)와 푸터로 서로 이어져 있어요.
> 사진·상품·안내·후기 내용은 모든 페이지가 `data.js` 하나를 같이 읽어요. HTML 파일은 건드리지 않아도 돼요.

---

## 1. 사진 바꾸기 · 추가하기 (제일 쉬워요)

1. 원하는 사진 파일을 **`images/` 폴더**에 넣어요. (예: `images/couple-meadow.jpg`)
   - 파일 이름은 영어·숫자·`-` 로 짓는 게 안전해요. (한글·공백·특수문자는 피해 주세요)
   - 세로 사진이면 폭 **1000px 안팎**, 가로 사진이면 **1400px 안팎**, 용량은 **300KB 이하**면 충분히 깔끔해요.
2. `data.js`를 열어 **`gallery: [`** 부분에 한 줄 추가해요.

```js
gallery: [
  { src: "images/couple-meadow.jpg", category: "커플", caption: "봄날 오후, 우리의 산책" },
  // ... 기존 사진들 ...
],
```

| 항목 | 설명 |
|---|---|
| `src` | 사진 경로 (`images/파일이름.jpg`) |
| `category` | **`커플`** / **`홈스냅`** / **`개인프로필`** / **`맞춤 스냅`** 중 하나 |
| `caption` | 사진 밑에 나오는 한 줄 설명 (지금은 쓰지 않아 `""`로 둠) |
| `alt` | 화면에는 안 보이는 사진 설명 (검색·화면 읽기용) |
| `objectPosition` | 3:4 썸네일 크롭 기준점 (CSS `object-position` 값, 예: `"15% center"`. 생략하면 `center`) |

- **사진을 빼고 싶을 때**: 그 줄을 통째로 지우거나 맨 앞에 `//`를 붙이면 돼요.
- **큰 배경(히어로) 사진 바꾸기**: `hero: { image: "images/hero.jpg", ... }` 의 파일 경로만 바꿔 주세요.
- **순서 바꾸기**: 목록에서 줄 순서를 바꾸면 화면 순서도 바뀌어요. (`gallery` 줄 순서가 홈 화면 자동 슬라이드와 포트폴리오 페이지 순서에 그대로 반영돼요.)
- **홈 화면 슬라이드**: `gallery` 의 전체 사진이 홈 첫 화면의 가로 필름 스트립에서 천천히 자동으로 흐릅니다. 마우스를 올리거나 잡고 있으면 멈추고, `‹` `›` 버튼·좌우 드래그로 넘길 수 있으며, 사진을 누르면 크게 볼 수 있어요.
- **사진이 아직 없는 분류**는 `galleryPlaceholders` 의 **`"여러분의 추억으로 채워집니다"` 플레이스홀더 카드**가 대신 보여요. 그 분류에 사진을 **한 장이라도 넣으면 플레이스홀더는 자동으로 사라져요.** (플레이스홀더 카드를 누르면 `products.html` 촬영 상품 페이지로 이동해요.)
- 지금 들어 있는 사진은 히어로 대표 사진(`images/hero.jpg`)과 `커플` 3장(`couple-1`~`couple-3`), `홈스냅` 3장(`home-1`~`home-3`), `개인프로필` 6장(`profile-1`~`profile-6`), `맞춤 스냅` 5장(`custom-1`~`custom-5`)으로, 4개 분류 모두 실제 촬영 사진이 들어 있어요.

### 플레이스홀더 카드 문구 (`galleryPlaceholders`)
```js
galleryPlaceholders: {
  "커플": {
    label: "커플 스냅",
    title: "여러분의 추억으로 채워집니다",
    text: "실제 촬영 사진이 준비되는 대로 이 자리에 놓입니다",
    cta: "상품 보기",
  },
  // ... "홈스냅" ...
},
```
| 항목 | 설명 |
|---|---|
| `label` | 카드 위 작은 분류 라벨 (예: `커플 스냅`) |
| `title` | 가운데 큰 문구 (기본 `여러분의 추억으로 채워집니다`) |
| `text` | 아래 작은 문구 (예: `실제 촬영 사진이 준비되는 대로 이 자리에 놓입니다`) |
| `cta` | 카드 아래 링크 문구 (예: `상품 보기`) |

---

## 2. 진행 중인 이벤트 (events)

`data.js`의 **`events: [`** 안에 이벤트가 들어 있어요. 지금은 홈(`index.html`)의 포트폴리오 슬라이드 아래에 2열 카드로 보여요.
카드에는 **이벤트 배너 이미지 · 작은 영문 라벨 · 명조 제목 · 한두 줄 설명 · `자세히 보기 →` 버튼**이 담겨 있어요.
카드(배너·제목·`자세히 보기`)를 누르면 **상세 내용 창(모달)**이 열려요. 배경 클릭 · `×` · `ESC`로 닫혀요.
지금 배너 2종(`event-student.png`, `event-sns.png`, 1200×800)은 인물 사진 없이 홈페이지 톤(미색·먹색·1px 테두리·명조)으로 만든 타이포 이미지예요. 원본 소스는 `work-pixpics/banner-src/banner.html`에 있어요.

```js
{
  id: "student",
  enabled: true,                 // ★ false 로 바꾸면 이 이벤트를 잠깐 숨겨요
  label: "EVENT 01",
  period: "~2027.03.31",         // 화면에는 "EVENT 01 · ~2027.03.31" 로 붙어 보여요
  title: "대학생 · 수험표 · 신학기 특가",
  text: "두 분 중 한 분만 대학생이거나 수험표가 있어도 적용됩니다. ...",
  image: "images/event-student.png",   // images/ 폴더의 이벤트 배너 이미지 (가로 3:2 권장)
  imageAlt: "사진 설명 (화면에는 안 보여요)",
  linkLabel: "자세히 보기",
  linkUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("대학생-수험표-신학기-특가"),
  detail: {                      // ★ 카드를 눌렀을 때 열리는 상세 창 내용
    period: "~2027. 3. 31까지", // 상세 창 위쪽 라벨 옆에 붙는 기간
    facts: [
      { label: "기간", value: "~2027. 3. 31까지" },
      { label: "요금 · 시간", value: "2인 150,000원 · 2시간 (120분)" },
    ],
    notesTitle: "안내 · 유의사항",
    notes: ["SNS 포트폴리오 동의 필수"],
    cta: { label: "예약하기", href: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("대학생-수험표-신학기-특가") },
  },
},
```

| 필드 | 설명 |
|---|---|
| `detail.period` | 상세 창 위쪽 라벨에 붙는 기간 (`EVENT 01 · ~2027. 3. 31까지`) |
| `detail.intro` | 제목 아래 한 줄 소개. 비우면 카드의 `text`를 써요 |
| `detail.facts` | 1px 라인 표에 들어가는 `{ label, value }` 목록 (기간·요금·대상·혜택 등) |
| `detail.notesTitle` | 유의사항 제목. 비우면 `안내 · 유의사항` |
| `detail.notes` | 유의사항 목록. 비워 두면 그 영역이 숨겨져요 |
| `detail.cta` | 상세 창 아래 버튼 `{ label, href }`. `href`가 `products.html` 같은 페이지 주소면 그 페이지로 이동하고, `#guide` 같은 `#` 주소면 상세 창을 닫고 그 위치로 이동해요 |

- 카드에는 항상 `자세히 보기 →`가 붙고, 카드 어디를 눌러도 `detail` 상세 창이 열려요.
- `detail`을 빼면 상세 창 없이 예전처럼 `linkUrl`로 바로 이동해요. `linkUrl`은 **같은 창에서** 이동해요.
- 이벤트를 켜고 끌 때는 `enabled: true/false` 만 바꾸면 돼요. 목록이 비거나 모두 `false` 이면 이벤트 섹션 자체가 숨겨져요.
- 카드 순서는 목록의 줄 순서를 따르고, 이벤트는 지금 2개(대학생 특가 · SNS 포트폴리오 동의 시 수정본 +2장)가 들어 있어요.

---

## 3. 촬영 상품 고치기

`data.js`의 **`products: [`** 안에 상품 5종이 들어 있어요. 가격·시간·제공 내역·링크를 글자만 바꾸면 홈페이지에 바로 반영돼요.

```js
{
  id: "couple",
  name: "커플스냅",
  tag: "야외 · 카페",               // 상품 이름 옆 한 줄 메모 (비우면 안 나와요)
  tagline: "두 사람의 하루를 자연스러운 빛과 표정으로 담습니다.",
  price: "300,000원",
  priceNote: "2시간 · 기본 2인",
  specs: [
    { label: "촬영 시간", value: "2시간 (120분)" },
    { label: "원본", value: "약 300장 전체 제공" },
    { label: "수정본", value: "5장 · SNS 동의 시 +2장 (총 7장)" },
  ],
  points: ["야외·카페 등 장소 상의", "..."],
  bookingUrl: "https://bs-studio.pixpics.io/booking/" + encodeURIComponent("커플스냅"),
},
```

- **`bookingUrl`** 은 그대로 두면 픽스픽스 예약 페이지가 같은 창에서 열려요.
  픽스픽스에서 상품 주소(슬러그)를 바꾼 경우에만 `encodeURIComponent("...")` 안의 이름을 바꿔 주세요.
- 상품을 통째로 빼고 싶을 때는 `{ ... },` 한 덩어리를 지우면 돼요. (쉼표 확인!)
- **이용 안내(FAQ)** 는 `faq: [ ... ]` 에서 질문(`q`)과 답변(`a`)을 고쳐요. 답변에는 `<strong>굵게</strong>`, `<br>` 만 쓸 수 있어요.

---

## 4. 후기 남기기 · 후기 관리

### [후기 남기기] 작성 폼
고객 후기 페이지(`reviews.html`)의 **[후기 남기기]** 버튼을 누르면 바로 후기를 쓸 수 있는 폼이 열려요.

- 입력 항목: **이름·닉네임**(필수) / **촬영 상품**(필수) / **별점 1~5점**(필수) / **후기 내용**(필수)
- **등록하기**를 누르면 새 후기 카드가 후기 목록 맨 앞에 바로 추가되고,
  방문자의 **이 기기 브라우저(`localStorage`)에 `bs_studio_reviews_v1` 키로 저장**돼요. 새로고침해도 그 기기에서는 계속 보여요.
- 지금은 기기 저장만 하므로 **다른 사람의 기기·브라우저에는 아직 보이지 않아요.** 모든 방문자에게 보이게 하려면 아래 “후기 카드 추가” 또는 “외부 연동 자리”를 쓰세요.

### 후기 카드 추가 (모든 방문자에게 보이게)
`data.js`의 **`reviews: [`** 에 한 덩어리 추가:

```js
{
  name: "홍*동",            // 이름은 가운데 글자를 * 처리해 주세요
  product: "커플스냅",
  rating: 5,
  date: "2027.01",
  text: "후기 내용을 여기에 써 주세요.",
  sample: false,            // ★ 실제 후기는 false → "예시 후기" 표시가 사라져요
},
```

> 지금 들어 있는 후기 3개는 **`sample: true`** 라서 카드에 `예시 후기` 표시가 붙어 있어요.
> 실제 후기를 넣기 시작하면 `sample: false` 로 넣고, `reviewsNote` 문구도 원하는 대로 바꿔 주세요.

### 후기 작성 폼 설정 (`data.js`)

| 설정 | 설명 |
|---|---|
| `reviewProducts` | 폼의 “촬영 상품” 선택 목록 (기본: 커플스냅 · 홈스냅 · 개인프로필 · 맞춤 스냅 · 대학생·수험표·신학기 특가) |
| `reviewNotice` | 폼 하단에 보이는 안내 한 줄 |
| `reviewStorageKey` | 이 기기 브라우저에 저장되는 키 이름 (기본 `bs_studio_reviews_v1`) |
| `reviewEndpointUrl` | 추후 외부 후기 저장소(JSON API) 주소. 비워 두면 이 기기 저장만 해요 |
| `reviewSubmitUrl` | 추후 구글폼 · 네이버폼 주소. 넣으면 폼 아래에 “외부 폼으로 남기기” 링크가 열려요 |

### 외부 연동 자리 (추후)
두 주소 모두 기본값이 빈 문자열(`""`)이라, 지금은 아무 외부 요청도 하지 않아요.

- **`reviewEndpointUrl`** — Google Apps Script 웹앱, Firebase, Supabase 함수 같은 **JSON API** 주소.
  - 값을 넣으면 페이지를 열 때 `GET`으로 전체 후기 **JSON 배열**(`[{ name, product, rating, date, text }, ...]`)을 읽어와 기본 후기와 함께 보여 주고,
  - 등록할 때는 `POST`(JSON: `{ name, product, rating, date, text, createdAt }`)로 보내요.
- **`reviewSubmitUrl`** — 구글폼 · 네이버폼처럼 “작성 페이지만” 있는 주소. 값을 넣으면 작성 폼 아래에 **“외부 폼으로 남기기”** 링크가 함께 열려요.
- 예전의 인스타그램 DM 안내 창(`reviewFallback`)은 작성 폼으로 바뀌면서 정리했어요.
- 이 기기에 저장된 후기를 지우려면: 브라우저 개발자 도구 → Application → Local Storage → `bs_studio_reviews_v1` 삭제 (또는 시크릿 창에서 확인).
- 인스타 주소는 `links.instagram`, 예약 메인 주소는 `links.bookingMain`, 픽스픽스 채팅 상담 주소는 `links.chat` 에서 바꿔요. (채팅 상담 버튼은 하단 문의 영역 · 이용 안내 · 푸터 · 모바일 하단 바에 연결돼 있어요.)

---

## 5. 색감·글꼴 바꾸기 (선택)

`styles.css` 맨 위 `:root { ... }` 의 색상 값만 바꾸면 홈페이지 전체 분위기가 바뀌어요.

```css
--paper: #FFFFFF;      /* 순백 인화지 배경 */
--paper-soft: #FAFAFA; /* 섹션 옅은 면 */
--ink: #111111;        /* 먹색 글자 · 버튼 */
--line: #E5E5E5;       /* 1px 헤어라인 */
```

> 디자인 톤: 백설 사진공방 명함(순백 인화지 + 먹색 + 1px 헤어라인 + 검정 원형 로고)의 에디토리얼 모노그래프 스타일. 둥근 모서리·그림자·그라데이션은 쓰지 않아요.

---

## 6. GitHub Pages 로 올리기 (배포)

1. GitHub에 `Beaksul-Jang/bs-studio` 저장소가 있고 Pickle(GitHub 연결)에 공유돼 있으면, 이 폴더에서 `bash deploy.sh` 를 실행하면 커밋·푸시·Pages 활성화를 한 번에 해요. (직접 `git push` 해도 돼요.)
2. 저장소 **Settings → Pages → Build and deployment**
   - Source: `Deploy from a branch`
   - Branch: `main` / `/ (root)` → **Save**
3. 1~2분 뒤 `https://beaksul-jang.github.io/bs-studio/` 로 열려요.
4. 상태 확인 주소: `http://localhost:8000` 같은 로컬 서버에서 `python3 -m http.server 8000` 로 미리볼 수 있어요.
