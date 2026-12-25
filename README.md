# 🧑‍💻 손재윤 포트폴리오

> 외부 라이브러리 없이 **순수 HTML / CSS / JavaScript**로 만든 반응형 포트폴리오 웹사이트입니다.
> GitHub API로 저장소 목록을 불러오고, 모든 인터랙션을 **이벤트 → 상태 변경 → 렌더링** 흐름으로 구현했습니다.

- **배포 URL:** https://sonjeyun.github.io/portfolio/
- **저장소:** https://github.com/sonjeyun/portfolio



##  시맨틱 태그를 쓰는 이유와 구조를 설계한 기준

**시맨틱(semantic)** 은 "의미가 있는"이라는 뜻입니다.

HTML에는 `<div>`라는 태그가 있는데, 이름표가 없는 **빈 상자**와 같습니다. 모든 걸 `<div>`로 만들면 상자 안에 뭐가 들었는지 열어 봐야 압니다.

시맨틱 태그는 **이름표가 붙은 상자**입니다. `<nav>`라고 쓰면 "여기는 메뉴예요", `<footer>`라고 쓰면 "여기는 맨 아래 꼬리말이에요"라고 태그 이름이 알려 줍니다.

**① 시맨틱 태그를 쓰는 이유: 이름표를 붙이면 좋은 점**
- **코드를 읽는 사람**이 어디가 메뉴고 어디가 본문인지 바로 압니다.
- **화면을 볼 수 없는 사람**이 쓰는 스크린 리더(화면을 소리로 읽어 주는 프로그램)가 "메뉴로 이동", "본문으로 이동"을 할 수 있습니다.
- **검색 엔진**(구글, 네이버)이 페이지에서 중요한 내용이 어디인지 알 수 있습니다.

**② 제가 구조를 설계한 기준:** "이 부분이 페이지에서 **무슨 역할**을 하는가?"

먼저 페이지를 머리말(header), 본문(main), 꼬리말(footer) 세 덩어리로 나누고, 본문은 다시 주제별(section)로 나눴습니다. 그다음 각 부분의 역할에 맞는 이름표를 골랐습니다.

| 태그 | 뜻 | 제 페이지에서 쓴 곳 |
| --- | --- | --- |
| `<header>` | 머리말 | 맨 위의 로고, 메뉴, 테마 버튼 |
| `<nav>` | 길 안내(메뉴) | About, Skills 같은 이동 링크 |
| `<main>` | 본문 | 가운데 핵심 내용 전체 (페이지에 딱 하나) |
| `<section>` | 주제 하나 | About, Skills, Projects, Contact 각각 |
| `<article>` | 혼자서도 뜻이 통하는 글 | 프로젝트 카드 한 장 |
| `<footer>` | 꼬리말 | 맨 아래 저작권, GitHub 링크 |

그 밖에 사진에는 `alt`(사진을 못 볼 때 대신 읽어 주는 설명)를 넣었습니다. 문의 폼에서는 `<label for="email">`과 `<input id="email">`처럼 **같은 이름으로 짝**을 지어서, "이메일" 글자를 눌러도 입력칸이 선택되게 했습니다.
### Flexbox와 Grid의 차이, 그리고 언제 무엇을 선택하는가

둘 다 CSS에서 **화면에 물건(요소)을 어떻게 늘어놓을지** 정하는 방법입니다.

**① Flexbox와 Grid의 차이**

- **Flexbox = 한 줄로 서기**
  사람들이 **한 줄로** 서 있는 모습입니다. 가로 한 줄이나 세로 한 줄로 늘어놓고, 왼쪽 정렬, 가운데 정렬, 양 끝 정렬을 쉽게 할 수 있습니다. 물건의 크기에 맞춰 자리가 정해집니다.
- **Grid = 바둑판(엑셀 표)**
  **가로줄과 세로줄을 먼저 그어 칸을 만들고**, 칸마다 물건을 하나씩 넣는 방식입니다. 칸이 먼저 정해지고 물건이 그 칸에 맞춰 들어갑니다.

| | Flexbox | Grid |
| --- | --- | --- |
| 배치 방향 | 한 방향 (가로 한 줄 또는 세로 한 줄) | 두 방향 (가로줄 + 세로줄) |
| 비유 | 한 줄로 선 사람들 | 바둑판, 엑셀 표 |
| 잘 어울리는 곳 | 메뉴, 버튼 묶음 | 카드 목록, 사진 갤러리 |

**② 언제 무엇을 선택하는가**

- 물건이 **한 줄**로만 놓이면 → **Flexbox**
- 물건이 **여러 줄, 여러 칸**으로 놓이면 → **Grid**

**③ 제 코드에서는 이렇게 선택했습니다**

- **맨 위 메뉴줄(`.nav`) → Flexbox**
  로고, 메뉴, 버튼이 **가로 한 줄**에 놓이므로 Flexbox를 썼습니다. `justify-content: space-between`은 "양 끝으로 벌려 놓아라"라는 뜻이라, 로고는 왼쪽 끝, 버튼은 오른쪽 끝으로 갑니다.

- **프로젝트 카드 목록(`.projects__grid`) → Grid**
  카드는 화면 크기에 따라 1칸, 2칸, 3칸으로 **여러 줄**에 걸쳐 놓여야 하므로 Grid를 썼습니다.
  ```css
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
  ```
  처음 보면 어렵지만, 우리말로 풀면 이렇습니다.
  > "카드 한 칸은 **최소 280px** 이상으로 하고, 화면에 **들어가는 만큼 칸을 만들어**. 남는 공간은 칸끼리 **똑같이 나눠 가져**."

  그래서 휴대폰에서는 1칸, 넓은 모니터에서는 3~4칸으로 **알아서** 바뀝니다. 화면 크기마다 칸 수를 따로 적어 줄 필요가 없습니다. `min(100%, 280px)`은 화면이 280px보다 좁을 때 카드가 화면 밖으로 삐져나가지 않게 막아 줍니다.
- **기술 카드 목록(`.skills__list`) → Grid**
  기술 카드도 여러 칸으로 놓이므로 같은 방식(`repeat(auto-fit, minmax(130px, 1fr))`)을 썼습니다. 반대로 카드 **안쪽**의 아이콘과 글자 정렬은 한 줄 배치라서 Flexbox를 썼습니다.
<br>

## 📸 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| :---: | :---: | :---: |
| <img src="https://github.com/user-attachments/assets/c2823840-001a-4af9-87c4-7babb2afd84a" alt="데스크톱 화면" width="400"> | <img src="https://github.com/user-attachments/assets/b4fb5d03-73ff-4f1f-bb93-b073848877a6" alt="모바일 화면" width="180"> | <img src="https://github.com/user-attachments/assets/cc7bc004-3627-4ed9-864b-7b000f09b5f2" alt="다크 모드 화면" width="400"> |

<br>

## 🛠 사용 기술

| 분류 | 기술 |
| --- | --- |
| 마크업 | HTML5 (시맨틱 태그) |
| 스타일 | CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, transition/animation) |
| 스크립트 | JavaScript ES6+ (const/let, 화살표 함수, 구조분해 할당, 템플릿 리터럴, async/await) |
| Web API | Fetch API, Intersection Observer, localStorage, matchMedia |
| 외부 리소스 | Google Fonts (Noto Sans KR), Font Awesome 6 (아이콘) |
| 배포 | GitHub Pages |

<br>

## 📁 폴더 구조

```
portfolio/
├── index.html          # 메인 페이지
├── css/
│   └── style.css       # 전체 스타일 (변수 → 컴포넌트 → 반응형 순서)
├── js/
│   └── main.js         # 모든 인터랙션 & API 로직
├── images/
│   ├── profile.svg     # 프로필 이미지
│   └── screenshots/    # README용 스크린샷
└── README.md
```

<br>

## ✨ 주요 기능

### 1. 반응형 레이아웃 (모바일 퍼스트)
| 구간 | 기준 | 변화 |
| --- | --- | --- |
| 모바일 | 기본 (~767px) | 햄버거 메뉴, 1열 카드, 세로 About |
| 태블릿 | `min-width: 768px` | 가로 메뉴, 2열 카드, 가로 About |
| 데스크톱 | `min-width: 1024px` | 큰 폰트·여백, 3열 카드 |

- **네비게이션 → Flexbox**: 로고·메뉴·버튼을 한 줄로 정렬하는 1차원 배치
- **Projects 카드 → Grid**: `repeat(auto-fit, minmax(min(100%, 280px), 1fr))`로 미디어 쿼리 없이 열 개수 자동 조절

### 2. 인터랙션
- 햄버거 메뉴 토글 (ESC로 닫기, 링크 클릭 시 자동 닫힘)
- 부드러운 스크롤 (`scrollIntoView({ behavior: 'smooth' })`)
- 스크롤 탑 버튼
- 스크롤 시 헤더 배경 변경
- 다크 모드 (localStorage 저장, 첫 방문 시 OS 설정 따름)
- 스크롤 애니메이션 (Intersection Observer)
- 언어별 프로젝트 필터

### 3. 기준값

| 항목 | 값 | 위치 |
| --- | --- | --- |
| 스크롤 탑 버튼 표시 | **300px** 이상 스크롤 | `CONFIG.SCROLL_TOP_THRESHOLD` |
| 헤더 배경 변경 | **60px** 이상 스크롤 | `CONFIG.HEADER_SCROLL_THRESHOLD` |
| 스크롤 애니메이션 threshold | **0.2** (요소의 20%가 보일 때) | `CONFIG.REVEAL_THRESHOLD` |

> 프로젝트 카드는 개수가 많으면 목록 전체가 화면보다 훨씬 길어져 threshold 0.2를 넘지 못할 수 있으므로,
> Observer 대신 렌더링 시 CSS `@keyframes` 애니메이션으로 나타나게 했습니다.

### 4. GitHub API 연동
- 엔드포인트: `https://api.github.com/users/{아이디}/repos?sort=updated&per_page=100`
- 포크·보관(archived) 저장소는 `filter`로 제외, `map`으로 카드 HTML 변환

| 상태 | UI |
| --- | --- |
| `loading` | 스피너 + "프로젝트를 불러오는 중..." |
| `success` | 카드 리스트 + 언어 필터 |
| `empty` | "표시할 프로젝트가 없습니다." |
| `error` | "프로젝트를 불러올 수 없습니다." + 원인 + **[다시 시도]** 버튼 |

- `403/429` (레이트 리밋): 한도 초과 안내 + 재시도 가능 시각 표시
- `404`: 사용자 없음 안내
- 네트워크 오류: 연결 확인 안내

### 5. 문의 폼 유효성 검사
- 필수값 검증 (이름, 이메일, 메시지)
- 이메일 형식 검증 (정규식)
- 메시지 10자 이상
- 필드를 벗어난 뒤(`focusout`)부터 에러 표시, 이후 입력(`input`)마다 실시간 재검증
- 제출 시 `event.preventDefault()` → 첫 번째 에러 필드로 포커스 이동 / 통과 시 성공 메시지
- ※ 실제 메일 전송은 하지 않습니다 (백엔드 없음)

<br>

## 🔄 상태 → 렌더링 흐름

모든 기능은 같은 패턴으로 작성했습니다.

```
사용자 이벤트  →  상태 변경(setXxx)  →  render 함수가 상태를 보고 DOM 업데이트
```

| # | 이벤트 | 상태 | 화면 변화 |
| --- | --- | --- | --- |
| 1 | 테마 버튼 `click` | `theme: 'light' ↔ 'dark'` | `data-theme` 변경 → CSS 변수 교체 → 전체 색상 변경 |
| 2 | 햄버거 `click` | `isMenuOpen: true ↔ false` | 메뉴·아이콘 `.active` 토글 |
| 3 | 페이지 로드 / 재시도 `click` | `status: loading → success / empty / error` | Projects 섹션 내용 교체 |
| 4 | 필터 버튼 `click` | `filter: 'all' → 'JavaScript' …` | 조건에 맞는 카드만 렌더링 |
| 5 | 폼 `input` / `focusout` / `submit` | `errors`, `touched`, `isSubmitted` | 에러 메시지·빨간 테두리·성공 메시지 표시/숨김 |

```js
// 예: Projects
let projectsState = { status: 'loading', repos: [], filter: 'all', errorMessage: '' };

const setProjectsState = (changes) => {
  projectsState = { ...projectsState, ...changes }; // 상태 변경
  renderProjects();                                 // 화면 업데이트
};
```

이벤트 핸들러는 DOM을 직접 고치지 않고 **상태만 바꾸며**, DOM 변경은 render 함수에서만 일어납니다.
React의 `useState`와 리렌더링이 바로 이 흐름을 자동화한 것입니다.

<br>

## 🚀 실행 방법

1. 저장소 클론
   ```bash
   git clone https://github.com/sonjeyun/portfolio.git
   ```
2. VS Code에서 폴더 열기 → **Live Server** 확장 설치
3. `index.html` 우클릭 → **Open with Live Server**

> GitHub API는 인증 없이 **시간당 60회**로 제한됩니다. 짧은 시간에 반복 새로고침은 피해주세요.

<br>

## 🌐 배포 (GitHub Pages)

1. GitHub에 저장소 생성 후 push
2. 저장소 **Settings → Pages**
3. Source: **Deploy from a branch** → Branch: `main` / `/ (root)` → Save
4. 1~2분 후 `https://{아이디}.github.io/{저장소명}/` 에서 확인
