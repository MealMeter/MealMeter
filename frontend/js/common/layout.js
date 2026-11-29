// layout.js — 모든 페이지의 위(헤더)·아래(푸터) 공통 틀을 그려 넣는다
//
// 헤더를 HTML 파일마다 복사해 두면 메뉴 하나 바꿀 때 여러 군데를 고쳐야 한다.
// 그래서 헤더와 푸터는 이 파일 하나가 그리고, 각 HTML은 이 파일을 불러오기만 한다.
//   쓰는 법: 모든 HTML에 <script type="module" src="/js/common/layout.js"></script> 한 줄
//   메뉴를 바꾸고 싶으면 아래 NAV_ITEMS만 고치면 된다.
//
// 이 파일이 하는 일:
//   1) 지금 주소(예: '/ranking.html')를 확인한다
//   2) 메뉴 링크를 만들면서, 지금 페이지에 해당하는 링크에 "현재 페이지" 표시를 붙인다
//   3) <body> 맨 앞에 [본문 바로가기 + 헤더]를, 맨 뒤에 [푸터]를 끼워 넣는다
//
// 모양:
//   [로고] MealMeter       오늘의 메뉴 | 인기 순위   ← 헤더
//   (각 페이지 HTML의 원래 내용)
//   MealMeter · 우리 학교 급식 평가                  ← 푸터

// 메뉴 링크 목록.
//   href: 눌렀을 때 갈 주소,  label: 화면에 보일 글자
//   paths: 이 주소들에 있을 때 "현재 페이지"로 표시한다 (메뉴 상세 페이지는 '오늘의 메뉴'에 속한다)
const NAV_ITEMS = [
  { href: '/', label: '오늘의 메뉴', paths: ['/', '/index.html', '/menu.html', '/menu'] },
  { href: '/ranking.html', label: '인기 순위', paths: ['/ranking.html', '/ranking'] },
];

// 로고 그림(SVG). 접시 위에 계기판 바늘이 있는 모양이다.
// 백틱(`)으로 감싼 글자는 여러 줄을 그대로 쓸 수 있다.
// SVG는 코드로 그리는 그림이다. circle은 원, path는 선이고, 색과 두께는 fill, stroke 속성으로 정한다.
// aria-hidden="true"는 장식이라 낭독기가 읽지 않게 한다.
const LOGO_SVG = `
  <svg class="site-logo" aria-hidden="true" viewBox="0 0 34 34">
    <circle cx="17" cy="17" r="16" fill="#D9480F"></circle>
    <circle cx="17" cy="17" r="11.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.5"></circle>
    <path d="M9 21 A8 8 0 0 1 25 21" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"></path>
    <path d="M17 21 L21.5 14.5" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"></path>
    <circle cx="17" cy="21" r="2.2" fill="#FFFFFF"></circle>
  </svg>`;

function renderLayout() {
  // window.location.pathname: 지금 주소에서 도메인 뒤의 경로. 예) '/ranking.html'
  const currentPath = window.location.pathname;

  // 메뉴 링크(li)들을 하나의 글자로 이어 붙인다
  let links = '';
  for (const item of NAV_ITEMS) {
    // 지금 페이지면 aria-current="page"를 붙인다. 낭독기가 "현재 페이지"라고 읽고, CSS도 이걸 보고 강조한다
    let current = '';
    if (item.paths.includes(currentPath)) {
      current = ' aria-current="page"';
    }
    links += `<li><a class="site-header__link" href="${item.href}"${current}>${item.label}</a></li>`;
  }

  // insertAdjacentHTML(위치, HTML글자): 기존 내용을 지우지 않고 HTML을 끼워 넣는다
  //   'afterbegin' = body 안쪽 맨 앞,  'beforeend' = body 안쪽 맨 뒤
  // skip-link: 키보드 사용자가 메뉴를 건너뛰고 본문(id="main")으로 바로 가는 링크
  // nav는 이동 메뉴 묶음이다. aria-label로 이름을 붙여 푸터의 메뉴와 구분한다.
  document.body.insertAdjacentHTML(
    'afterbegin',
    `
    <a class="skip-link" href="#main">본문 바로가기</a>
    <header class="site-header">
      <div class="site-header__inner">
        <a class="site-header__logo" href="/" aria-label="MealMeter 오늘의 메뉴로 가기">
          ${LOGO_SVG}<span aria-hidden="true">MealMeter</span>
        </a>
        <nav class="site-header__nav" aria-label="주요 메뉴">
          <ul class="site-header__list">${links}</ul>
        </nav>
      </div>
    </header>
    `,
  );

  // body 맨 뒤에 푸터를 넣는다
  document.body.insertAdjacentHTML(
    'beforeend',
    `
    <footer class="site-footer">
      <div class="site-footer__inner">
        <p>MealMeter · 우리 학교 급식 평가</p>
      </div>
    </footer>
    `,
  );
}

// 파일이 실행되자마자 한 번 실행한다
renderLayout();
