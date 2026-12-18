# 백설 사진공방 홈페이지 (`bs-studio`)

경남 진주·사천 야외·홈 스냅 **백설 사진공방** 공식 홈페이지예요.
HTML을 몰라도 **`data.js` 한 파일**과 **`images/` 폴더**만 손보면 사진·상품·후기를 바꿀 수 있어요.

```
bs-studio/
├── index.html      ← 홈페이지 뼈대 (보통 안 건드려요)
├── styles.css      ← 색감·글꼴·여백 (맨 위 변수만 바꾸면 분위기 바뀜)
├── app.js          ← 화면 동작 (보통 안 건드려요)
├── data.js         ← ★ 사진·상품·안내·후기·링크를 고치는 곳
├── images/         ← ★ 사진을 넣는 폴더 (브랜드 로고 `logo.png` 포함)
├── favicon.png     ← 탭 아이콘 (로고로 만든 것)
└── .nojekyll       ← GitHub Pages에서 그대로 서빙되게 하는 빈 파일
```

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
| `caption` | 사진 밑에 나오는 한 줄 설명 |

- **사진을 빼고 싶을 때**: 그 줄을 통째로 지우거나 맨 앞에 `//`를 붙이면 돼요.
- **큰 배경(히어로) 사진 바꾸기**: `hero: { image: "images/hero.jpg", ... }` 의 파일 경로만 바꿔 주세요.
- **순서 바꾸기**: 목록에서 줄 순서를 바꾸면 화면 순서도 바뀌어요.
- 지금 들어 있는 사진은 분위기용 **샘플 이미지(AI 생성)**예요. 실제 촬영 사진으로 하나씩 교체해 주세요.

---

## 2. 촬영 상품 고치기

`data.js`의 **`products: [`** 안에 상품 5종이 들어 있어요. 가격·시간·제공 내역·링크를 글자만 바꾸면 홈페이지에 바로 반영돼요.

```js
{
  id: "couple",
  name: "커플스냅",
  badge: "가장 많은 선택",          // 카드 위 작은 표시 (비우면 안 나와요)
  tagline: "설레는 두 사람의 하루를...",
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

- **`bookingUrl`** 은 그대로 두면 픽스픽스 예약 페이지로 새 창이 열려요.
  픽스픽스에서 상품 주소(슬러그)를 바꾼 경우에만 `encodeURIComponent("...")` 안의 이름을 바꿔 주세요.
- 상품을 통째로 빼고 싶을 때는 `{ ... },` 한 덩어리를 지우면 돼요. (쉼표 확인!)
- **이용 안내(FAQ)** 는 `faq: [ ... ]` 에서 질문(`q`)과 답변(`a`)을 고쳐요. 답변에는 `<strong>굵게</strong>`, `<br>` 만 쓸 수 있어요.

---

## 3. 후기 남기기 · 후기 관리

### [후기 남기기] 작성 폼
홈페이지의 **[후기 남기기]** 버튼을 누르면 바로 후기를 쓸 수 있는 폼이 열려요.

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
| `reviewSubmitUrl` | 추후 구글폼 · 네이버폼 · 카카오톡 채널 주소. 넣으면 폼 아래에 “외부 폼으로 남기기” 링크가 열려요 |

### 외부 연동 자리 (추후)
두 주소 모두 기본값이 빈 문자열(`""`)이라, 지금은 아무 외부 요청도 하지 않아요.

- **`reviewEndpointUrl`** — Google Apps Script 웹앱, Firebase, Supabase 함수 같은 **JSON API** 주소.
  - 값을 넣으면 페이지를 열 때 `GET`으로 전체 후기 **JSON 배열**(`[{ name, product, rating, date, text }, ...]`)을 읽어와 기본 후기와 함께 보여 주고,
  - 등록할 때는 `POST`(JSON: `{ name, product, rating, date, text, createdAt }`)로 보내요.
- **`reviewSubmitUrl`** — 구글폼 · 네이버폼 · 카카오톡 채널처럼 “작성 페이지만” 있는 주소. 값을 넣으면 작성 폼 아래에 **“외부 폼으로 남기기”** 링크가 함께 열려요.
- 예전의 인스타그램 DM 안내 창(`reviewFallback`)은 작성 폼으로 바뀌면서 정리했어요.
- 이 기기에 저장된 후기를 지우려면: 브라우저 개발자 도구 → Application → Local Storage → `bs_studio_reviews_v1` 삭제 (또는 시크릿 창에서 확인).
- 인스타 주소는 `links.instagram`, 예약 메인 주소는 `links.bookingMain` 에서 바꿔요.

---

## 4. 색감·글꼴 바꾸기 (선택)

`styles.css` 맨 위 `:root { ... }` 의 색상 값만 바꾸면 홈페이지 전체 분위기가 바뀌어요.

```css
--cream: #F7F2EA;   /* 밝은 배경 */
--ink: #2C2621;     /* 글자색 */
--accent: #A85C3A;  /* 포인트 색 (버튼·강조) */
```

---

## 5. GitHub Pages 로 올리기 (배포)

1. GitHub에 `Beaksul-Jang/bs-studio` 저장소가 있고 Pickle(GitHub 연결)에 공유돼 있으면, 이 폴더에서 `bash deploy.sh` 를 실행하면 커밋·푸시·Pages 활성화를 한 번에 해요. (직접 `git push` 해도 돼요.)
2. 저장소 **Settings → Pages → Build and deployment**
   - Source: `Deploy from a branch`
   - Branch: `main` / `/ (root)` → **Save**
3. 1~2분 뒤 `https://beaksul-jang.github.io/bs-studio/` 로 열려요.
4. 상태 확인 주소: `http://localhost:8000` 같은 로컬 서버에서 `python3 -m http.server 8000` 로 미리볼 수 있어요.
