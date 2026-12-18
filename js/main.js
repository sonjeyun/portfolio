/* ==========================================================================
   main.js

   이 파일의 모든 기능은 같은 패턴을 따른다.

     사용자 이벤트  →  상태(state) 변경  →  render 함수로 화면 업데이트

   - 상태: "지금 화면이 어떤 모습이어야 하는가"를 담은 변수
   - render 함수: 상태만 보고 DOM을 그린다 (상태 외의 것을 보지 않는다)
   - 이벤트 핸들러: DOM을 직접 고치지 않고, 상태를 바꾼 뒤 render를 호출한다

   React의 useState + 렌더링이 바로 이 흐름을 자동화한 것이다.

   목차
   0. 설정값
   1. 다크 모드        (흐름 1: 클릭 → theme 상태 → 전체 스타일)
   2. 햄버거 메뉴      (흐름 2: 클릭 → isMenuOpen 상태 → 메뉴 표시)
   3. 부드러운 스크롤
   4. 스크롤 이벤트    (헤더 배경 / 스크롤 탑 버튼)
   5. 스크롤 애니메이션 (Intersection Observer)
   6. GitHub 프로젝트  (흐름 3: API 호출 → status 상태 → Projects 렌더링)
                       (흐름 4: 필터 클릭 → filter 상태 → 목록 변경)
   7. 문의 폼          (흐름 5: 입력 → 유효성 상태 → 에러 메시지)
   8. 기타 (푸터 연도)
   ========================================================================== */

'use strict';

/* ===== 0. 설정값 ===== */
const CONFIG = {
  GITHUB_USERNAME: 'sonjeyun',    // GitHub 아이디
  SCROLL_TOP_THRESHOLD: 300,      // 이 값(px) 이상 스크롤하면 스크롤 탑 버튼 표시
  HEADER_SCROLL_THRESHOLD: 60,    // 이 값(px) 이상 스크롤하면 헤더 배경 변경
  REVEAL_THRESHOLD: 0.2,          // 요소가 20% 보이면 애니메이션 실행
  THEME_STORAGE_KEY: 'portfolio-theme',
  TABLET_BREAKPOINT: 768,
};

// 사용자가 OS에서 "동작 줄이기"를 켰는지 여부
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

/* ==========================================================================
   1. 다크 모드
   이벤트(click) → 상태(theme) 변경 → localStorage 저장 → render
   ========================================================================== */
const themeToggle = document.querySelector('#theme-toggle');

// localStorage는 시크릿 모드 등에서 에러가 날 수 있어 try/catch로 감싼다
const loadSavedTheme = () => {
  try {
    return localStorage.getItem(CONFIG.THEME_STORAGE_KEY);
  } catch {
    return null;
  }
};

const saveTheme = (value) => {
  try {
    localStorage.setItem(CONFIG.THEME_STORAGE_KEY, value);
  } catch {
    // 저장에 실패해도 테마 전환 자체는 동작하도록 무시
  }
};

// 초기값: 저장된 값 → 없으면 OS 설정 따르기
const getInitialTheme = () => {
  const saved = loadSavedTheme();
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// [상태]
let theme = getInitialTheme();

// [렌더] theme 상태만 보고 화면을 그린다
const renderTheme = () => {
  const isDark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', theme);   // CSS 변수 세트 교체
  themeToggle.innerHTML = isDark
    ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
    : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};

// [상태 변경 함수] 상태 변경 + 저장 + 렌더를 한 곳에서 처리
const setTheme = (nextTheme) => {
  theme = nextTheme;
  saveTheme(theme);
  renderTheme();
};

// [이벤트]
themeToggle.addEventListener('click', () => {
  setTheme(theme === 'dark' ? 'light' : 'dark');
});

renderTheme(); // 첫 화면 그리기

/* ==========================================================================
   2. 햄버거 메뉴
   이벤트(click) → 상태(isMenuOpen) 변경 → render
   ========================================================================== */
const hamburger = document.querySelector('#hamburger');
const navMenu = document.querySelector('#nav-menu');

// [상태]
let isMenuOpen = false;

// [렌더]
const renderMenu = () => {
  // toggle의 두 번째 인자(force): true면 add, false면 remove
  navMenu.classList.toggle('active', isMenuOpen);
  hamburger.classList.toggle('active', isMenuOpen);
  hamburger.setAttribute('aria-expanded', String(isMenuOpen));
  hamburger.setAttribute('aria-label', isMenuOpen ? '메뉴 닫기' : '메뉴 열기');
};

const setMenuOpen = (nextValue) => {
  isMenuOpen = nextValue;
  renderMenu();
};

// [이벤트] 클릭할 때마다 열림 ↔ 닫힘
hamburger.addEventListener('click', () => setMenuOpen(!isMenuOpen));

// ESC 키로 닫기
document.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape' && isMenuOpen) {
    setMenuOpen(false);
    hamburger.focus();
  }
});

// 모바일에서 메뉴를 연 채로 화면을 넓히면 닫기
window.matchMedia(`(min-width: ${CONFIG.TABLET_BREAKPOINT}px)`)
  .addEventListener('change', ({ matches }) => {
    if (matches) setMenuOpen(false);
  });

/* ==========================================================================
   3. 부드러운 스크롤
   href가 "#"으로 시작하는 모든 링크 (네비, 로고, Hero 버튼)
   ========================================================================== */
const anchorLinks = document.querySelectorAll('a[href^="#"]');

anchorLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault(); // 기본 동작(즉시 점프 + URL 변경) 막기
    target.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
    setMenuOpen(false);     // 모바일 메뉴가 열려 있었다면 닫기
  });
});

/* ==========================================================================
   4. 스크롤 이벤트: 헤더 배경 변경 / 스크롤 탑 버튼
   ========================================================================== */
const header = document.querySelector('.header');
const scrollTopBtn = document.querySelector('#scroll-top');

const handleScroll = () => {
  const { scrollY } = window; // 구조분해 할당

  header.classList.toggle('scrolled', scrollY > CONFIG.HEADER_SCROLL_THRESHOLD);
  scrollTopBtn.classList.toggle('visible', scrollY > CONFIG.SCROLL_TOP_THRESHOLD);
};

// passive: true → 스크롤 성능 최적화 (preventDefault를 안 쓴다고 브라우저에 알림)
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll(); // 새로고침 시 중간 위치에서 시작하는 경우 대비

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: scrollBehavior });
});

/* ==========================================================================
   5. 스크롤 애니메이션 (Intersection Observer)
   scroll 이벤트로 매번 위치를 계산하는 대신, 브라우저가
   "요소가 화면에 들어왔다"고 알려주는 API를 사용한다.
   ========================================================================== */
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add('visible');
        observer.unobserve(target); // 한 번 나타나면 더 이상 관찰하지 않음
      });
    },
    { threshold: CONFIG.REVEAL_THRESHOLD }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  // 지원하지 않는 브라우저에서는 그냥 보여주기
  revealElements.forEach((element) => element.classList.add('visible'));
}

/* ==========================================================================
   6. GitHub 프로젝트 (fetch + async/await)
   API 호출 → status 상태 변경(loading → success/empty/error) → render
   필터 클릭 → filter 상태 변경 → render
   ========================================================================== */
const projectsStatus = document.querySelector('#projects-status');
const projectsGrid = document.querySelector('#projects-grid');
const projectsFilter = document.querySelector('#projects-filter');

const GITHUB_API_URL =
  `https://api.github.com/users/${CONFIG.GITHUB_USERNAME}/repos?sort=updated&per_page=100`;

// [상태] status: 'loading' | 'success' | 'empty' | 'error'
let projectsState = {
  status: 'loading',
  repos: [],
  filter: 'all',
  errorMessage: '',
};

// [상태 변경 함수] 기존 상태 + 바뀐 부분만 합쳐서 새 상태를 만들고 렌더
// → React의 setState와 같은 모양
const setProjectsState = (changes) => {
  projectsState = { ...projectsState, ...changes };
  renderProjects();
};

// innerHTML에 외부 데이터를 넣을 때 HTML로 해석되지 않도록 이스케이프 (XSS 방지)
const escapeHTML = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const isSafeUrl = (url) => /^https?:\/\//.test(url ?? '');

const formatDate = (isoString) =>
  new Date(isoString).toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });

// GitHub 응답 객체 → 화면에 필요한 값만 가진 객체
// 구조분해 할당 + 이름 바꾸기 (html_url → url)
const toRepoModel = ({
  name,
  description,
  html_url: url,
  homepage,
  language,
  stargazers_count: stars,
  forks_count: forks,
  pushed_at: updatedAt,
}) => ({ name, description, url, homepage, language, stars, forks, updatedAt });

// 저장소 1개 → 카드 HTML 문자열 (템플릿 리터럴)
const createProjectCard = ({ name, description, url, homepage, language, stars, forks, updatedAt }) => `
  <article class="project-card">
    <h3 class="project-card__title">${escapeHTML(name)}</h3>
    <p class="project-card__desc">${description ? escapeHTML(description) : '설명이 없습니다.'}</p>
    <ul class="project-card__meta">
      ${language ? `<li><i class="fa-solid fa-code" aria-hidden="true"></i>${escapeHTML(language)}</li>` : ''}
      <li><i class="fa-regular fa-star" aria-hidden="true"></i><span class="sr-only">스타 </span>${stars}</li>
      <li><i class="fa-solid fa-code-fork" aria-hidden="true"></i><span class="sr-only">포크 </span>${forks}</li>
      <li><i class="fa-regular fa-clock" aria-hidden="true"></i><span class="sr-only">최근 업데이트 </span>${formatDate(updatedAt)}</li>
    </ul>
    <div class="project-card__links">
      <a class="project-card__link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
        <i class="fa-brands fa-github" aria-hidden="true"></i> 코드 보기
      </a>
      ${isSafeUrl(homepage) ? `
      <a class="project-card__link" href="${escapeHTML(homepage)}" target="_blank" rel="noopener noreferrer">
        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> 데모
      </a>` : ''}
    </div>
  </article>
`;

// 상태 메시지 HTML (로딩 / 에러 / 빈 상태)
const statusTemplates = {
  loading: () => `
    <div class="spinner" aria-hidden="true"></div>
    <p>프로젝트를 불러오는 중...</p>
  `,
  error: (message) => `
    <div class="status--error">
      <i class="fa-solid fa-circle-exclamation status__icon" aria-hidden="true"></i>
      <p class="status__title">프로젝트를 불러올 수 없습니다.</p>
      <p class="status__detail">${escapeHTML(message)}</p>
      <button type="button" class="btn btn--outline" data-action="retry">
        <i class="fa-solid fa-rotate-right" aria-hidden="true"></i> 다시 시도
      </button>
    </div>
  `,
  empty: () => `
    <i class="fa-regular fa-folder-open status__icon" aria-hidden="true"></i>
    <p class="status__title">표시할 프로젝트가 없습니다.</p>
  `,
};

// 필터 버튼 렌더: 저장소에 있는 언어 목록으로 버튼 생성
const renderFilters = () => {
  const { repos, filter } = projectsState;

  // map으로 언어만 뽑고 → filter(Boolean)로 null 제거 → Set으로 중복 제거
  const languages = [...new Set(repos.map(({ language }) => language).filter(Boolean))];

  // 언어가 1개 이하면 필터가 의미 없으므로 숨김
  if (languages.length < 2) {
    projectsFilter.classList.add('is-hidden');
  } else {
    projectsFilter.classList.remove('is-hidden');
  }

  projectsFilter.innerHTML = ['all', ...languages]
    .map((lang) => {
      const isActive = lang === filter;
      return `
        <button type="button" class="filter__btn${isActive ? ' active' : ''}"
                data-filter="${escapeHTML(lang)}" aria-pressed="${isActive}">
          ${lang === 'all' ? '전체' : escapeHTML(lang)}
        </button>`;
    })
    .join('');
};

// [렌더] projectsState만 보고 Projects 섹션 전체를 그린다
const renderProjects = () => {
  const { status, repos, filter, errorMessage } = projectsState;

  // 1) 상태 메시지 영역
  if (status === 'success') {
    projectsStatus.innerHTML = '';
  } else if (status === 'error') {
    projectsStatus.innerHTML = statusTemplates.error(errorMessage);
  } else {
    projectsStatus.innerHTML = statusTemplates[status]();
  }

  // 2) 성공이 아니면 카드와 필터를 비우고 끝
  if (status !== 'success') {
    projectsGrid.innerHTML = '';
    projectsFilter.classList.add('is-hidden');
    return;
  }

  // 3) 성공: 필터 적용 → map으로 카드 HTML 변환 → join으로 합쳐서 한 번에 삽입
  const visibleRepos = filter === 'all'
    ? repos
    : repos.filter(({ language }) => language === filter);

  projectsGrid.innerHTML = visibleRepos.map(createProjectCard).join('');
  renderFilters();
};

// 응답 코드별로 사용자에게 보여줄 메시지 만들기
const getErrorMessage = (response) => {
  const { status, headers } = response;

  // 레이트 리밋: 인증 없이 시간당 60회 제한 → 403 (또는 429)
  if (status === 403 || status === 429) {
    const resetTime = Number(headers.get('x-ratelimit-reset'));
    const resetText = resetTime
      ? ` (${new Date(resetTime * 1000).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} 이후 가능)`
      : '';
    return `GitHub API 요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.${resetText}`;
  }
  if (status === 404) {
    return `GitHub 사용자 "${CONFIG.GITHUB_USERNAME}"를 찾을 수 없습니다.`;
  }
  return `서버 응답 오류 (HTTP ${status})`;
};

// [비동기 데이터 요청]
const fetchRepos = async () => {
  setProjectsState({ status: 'loading', errorMessage: '' });   // 상태 1: 로딩

  try {
    const response = await fetch(GITHUB_API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    // fetch는 404, 403이어도 에러를 던지지 않는다 → ok를 직접 확인해야 함
    if (!response.ok) {
      throw new Error(getErrorMessage(response));
    }

    const data = await response.json();

    // 포크·보관된 저장소는 제외하고, 화면용 모델로 변환
    const repos = data
      .filter(({ fork, archived }) => !fork && !archived)
      .map(toRepoModel);

    setProjectsState({                                          // 상태 2: 성공 또는 빈 상태
      status: repos.length > 0 ? 'success' : 'empty',
      repos,
      filter: 'all',
    });
  } catch (error) {
    // 네트워크 끊김 등은 TypeError로 들어온다
    const message = error instanceof TypeError
      ? '네트워크 연결을 확인해 주세요.'
      : error.message;

    setProjectsState({ status: 'error', errorMessage: message }); // 상태 3: 에러
  }
};

// [이벤트 위임] 다시 시도 버튼은 render 때마다 새로 생기므로,
// 버튼 대신 항상 존재하는 부모(projectsStatus)에 리스너를 한 번만 등록한다.
projectsStatus.addEventListener('click', (event) => {
  if (event.target.closest('[data-action="retry"]')) {
    fetchRepos();
  }
});

// [이벤트 위임] 필터 버튼 클릭 → filter 상태 변경
projectsFilter.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  setProjectsState({ filter: button.dataset.filter });
});

fetchRepos();

/* ==========================================================================
   7. 문의 폼 (유효성 검사)
   input/blur 이벤트 → 유효성 상태(errors, touched) 변경 → 에러 메시지 render
   submit 이벤트 → 전체 검증 → 성공 메시지 render
   ========================================================================== */
const contactForm = document.querySelector('#contact-form');
const formSuccess = document.querySelector('#form-success');
const FIELD_NAMES = ['name', 'email', 'message'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// 필드별 검증 함수: 에러 메시지를 반환, 문제 없으면 빈 문자열
const validators = {
  name: (value) => (value.trim() ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    const trimmed = value.trim();
    if (!trimmed) return '이메일을 입력해 주세요.';
    if (!EMAIL_PATTERN.test(trimmed)) return '올바른 이메일 형식이 아닙니다. (예: name@example.com)';
    return '';
  },
  message: (value) => {
    const trimmed = value.trim();
    if (!trimmed) return '메시지를 입력해 주세요.';
    if (trimmed.length < 10) return `메시지를 10자 이상 입력해 주세요. (현재 ${trimmed.length}자)`;
    return '';
  },
};

const createInitialFormState = () => ({
  errors: { name: '', email: '', message: '' },
  // touched: 사용자가 한 번이라도 건드린 필드만 에러를 보여주기 위함
  // (아직 입력도 안 했는데 빨간 메시지가 뜨면 불친절하므로)
  touched: { name: false, email: false, message: false },
  isSubmitted: false,
});

// [상태]
let formState = createInitialFormState();

const setFormState = (changes) => {
  formState = { ...formState, ...changes };
  renderForm();
};

// [렌더]
const renderForm = () => {
  const { errors, touched, isSubmitted } = formState;

  FIELD_NAMES.forEach((field) => {
    const input = contactForm.elements[field];
    const errorElement = contactForm.querySelector(`#${field}-error`);
    const visibleError = touched[field] ? errors[field] : '';

    errorElement.textContent = visibleError;                 // textContent: 텍스트만 안전하게 변경
    input.classList.toggle('invalid', Boolean(visibleError));
    input.setAttribute('aria-invalid', String(Boolean(visibleError)));
  });

  formSuccess.classList.toggle('visible', isSubmitted);
  formSuccess.textContent = isSubmitted ? '메시지가 전송되었습니다! 빠르게 답변드릴게요. 🙌' : '';
};

const validateField = (field) => validators[field](contactForm.elements[field].value);

// [이벤트] input: 입력할 때마다 해당 필드 재검증
contactForm.addEventListener('input', ({ target }) => {
  const { name: field } = target;
  if (!FIELD_NAMES.includes(field)) return;

  setFormState({
    errors: { ...formState.errors, [field]: validateField(field) },
    isSubmitted: false, // 다시 입력을 시작하면 성공 메시지 숨김
  });
});

// [이벤트] focusout(blur): 필드에서 벗어나면 touched 처리 → 그때부터 에러 표시
// (focusout은 blur와 달리 버블링되어 form 하나에만 등록하면 된다)
contactForm.addEventListener('focusout', ({ target }) => {
  const { name: field } = target;
  if (!FIELD_NAMES.includes(field)) return;

  setFormState({
    touched: { ...formState.touched, [field]: true },
    errors: { ...formState.errors, [field]: validateField(field) },
  });
});

// [이벤트] submit
contactForm.addEventListener('submit', (event) => {
  event.preventDefault(); // 페이지 새로고침(기본 제출 동작) 막기

  // 모든 필드 검증 → { name: '...', email: '', message: '...' }
  const errors = Object.fromEntries(FIELD_NAMES.map((field) => [field, validateField(field)]));
  const firstInvalidField = FIELD_NAMES.find((field) => errors[field]);

  if (firstInvalidField) {
    setFormState({
      errors,
      touched: { name: true, email: true, message: true },
      isSubmitted: false,
    });
    contactForm.elements[firstInvalidField].focus(); // 첫 번째 에러 필드로 이동
    return;
  }

  // 성공: 실제 전송 대신 성공 메시지만 표시 (백엔드 연동은 과제 범위 밖)
  contactForm.reset();
  setFormState({ ...createInitialFormState(), isSubmitted: true });
});

/* ==========================================================================
   8. 기타
   ========================================================================== */
document.querySelector('#year').textContent = new Date().getFullYear();
