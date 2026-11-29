// ui.js — 여러 페이지에서 같이 쓰는 작은 화면 부품(별점, 태그 배지, 버튼)
//
// 여기 함수들은 화면에 직접 그리지 않고 "HTML 글자"만 만들어 돌려준다.
// 쓰는 쪽에서 그 글자를 자기 HTML 사이에 끼워 넣는다.
//   예) `<li>${tagBadgeHtml('간', '짜다')}</li>`
// 스타일은 css/base.css의 "3) 공통 UI 부품"에 있다.
//
// 쓰는 법:
//   starRatingHtml(4.2)                        → ★★★★☆ 4.2
//   starRatingHtml(5, false)                   → ★★★★★ (숫자 없이)
//   tagBadgeHtml('간', '적당')                 → [간 · 적당]
//   tagBadgeHtml('위생', '문제 있음', true)    → 빨간 경고 배지
//   linkButtonHtml('/', '홈으로')              → 버튼 모양 링크
//   linkButtonHtml('/', '홈으로', 'secondary') → 모양 바꾸기 ('primary' | 'secondary' | 'danger')
//   dishIcon('소고기무국')                     → '🍲'

// 사용자가 쓴 글이 HTML 코드로 실행되지 않게 막아 주는 함수 (format.js 참고)
import { escapeHtml } from './format.js';

// 읽기 전용 별점(★★★★☆ 4.2)을 만든다.
//   value: 0~5 숫자 (소수도 된다. 반올림해서 별 개수를 정한다)
//   showValue: false를 넘기면 옆에 숫자를 안 보여 준다
export function starRatingHtml(value, showValue) {
  // 1) 점수를 0~5 사이로 맞춘다. Number()로 숫자로 바꾸고, 숫자가 아니면(NaN) 0으로 한다
  let score = Number(value);
  if (Number.isNaN(score) || score < 0) score = 0;
  if (score > 5) score = 5;

  // 2) 꽉 찬 별 개수 (반올림: 4.2 → 4)
  const filled = Math.round(score);

  // 3) 별 5개를 만든다. i가 0~4까지 5번 돌면서, filled보다 작으면 꽉 찬 별(★), 아니면 빈 별(☆)
  let stars = '';
  for (let i = 0; i < 5; i += 1) {
    if (i < filled) {
      stars += '<span class="star-rating__star is-filled">★</span>';
    } else {
      stars += '<span class="star-rating__star">☆</span>';
    }
  }

  // 4) 옆에 붙일 숫자 (showValue가 false가 아닐 때만). toFixed(1)은 소수 첫째 자리까지
  let valueHtml = '';
  if (showValue !== false) {
    valueHtml = `<strong class="star-rating__value" aria-hidden="true">${score.toFixed(1)}</strong>`;
  }

  // 5) 합쳐서 돌려준다. aria-label은 낭독기가 "5점 만점에 4.2점"이라고 한 번에 읽게 해 준다
  return `
    <span class="star-rating" role="img" aria-label="5점 만점에 ${score.toFixed(1)}점">
      <span class="star-rating__stars" aria-hidden="true">${stars}</span>
      ${valueHtml}
    </span>`;
}

// 태그 배지([간 · 적당])를 만든다.
//   category: 항목 이름 (예: '간'),  value: 고른 값 (예: '적당')
//   warning: true면 빨간 경고 배지 (위생 문제 같은 경우)
// 색만으로 구분하지 않으려고 항상 글자를 같이 보여 주고, 경고에는 '!'도 붙인다.
export function tagBadgeHtml(category, value, warning) {
  if (warning) {
    return `<span class="tag-badge tag-badge--warning"><span aria-hidden="true">!</span>${escapeHtml(category)} ${escapeHtml(value)}</span>`;
  }
  return `<span class="tag-badge">${escapeHtml(category)} · ${escapeHtml(value)}</span>`;
}

// 버튼처럼 생긴 링크(<a>)를 만든다. 다른 페이지로 "이동"하는 건 링크가 맞아서 <button>이 아니다.
//   href: 눌렀을 때 갈 주소
//   label: 버튼에 보이는 글자
//   variant: 모양 ('primary' 기본 | 'secondary' | 'danger')
//   ariaLabel: 낭독기가 대신 읽을 이름. "평가하기" 버튼이 여러 개일 때 "닭갈비 평가하기"처럼 구분하려고 쓴다 (없어도 된다)
export function linkButtonHtml(href, label, variant, ariaLabel) {
  if (!variant) {
    variant = 'primary';
  }
  let aria = '';
  if (ariaLabel) {
    aria = ` aria-label="${escapeHtml(ariaLabel)}"`;
  }
  return `<a class="btn btn--${variant}" href="${escapeHtml(href)}"${aria}>${escapeHtml(label)}</a>`;
}

// 메뉴 이름에 어떤 글자가 들어 있으면 어떤 그림을 붙일지 정한 표.
// 위에서부터 검사해서 "처음 맞는 것"을 쓰니까 순서가 중요하다.
//   예) "딸기요구르트"는 딸기(디저트)와 요구르트(음료) 둘 다 맞지만, 음료 줄이 위에 있어서 🥛가 된다.
// pattern은 정규식이다:  |  는 "또는",  $  는 "글자의 끝"
//   /우유|주스/ → '우유' 또는 '주스'가 들어 있으면 맞음
//   /국$/ → '국'으로 끝나는 이름만 맞음 (미역국 O, 국수 X)
const DISH_ICONS = [
  { pattern: /우유|주스|요구르트|요거트|에이드|음료|라떼/, icon: '🥛' }, // 음료
  { pattern: /푸딩|케이크|과일|사과|배$|귤|수박|딸기|바나나|아이스|빵|쿠키|브레드|떡$/, icon: '🍮' }, // 디저트·과일
  { pattern: /김치|깍두기|섞박지|단무지|피클/, icon: '🥬' }, // 김치·절임
  { pattern: /국$|탕$|찌개|국밥|스프|수프/, icon: '🍲' }, // 국물
  { pattern: /면|국수|우동|짜장|짬뽕|파스타|스파게티/, icon: '🍜' }, // 면
  { pattern: /밥|라이스|덮밥|죽/, icon: '🍚' }, // 밥
  { pattern: /샐러드|나물|무침|쌈/, icon: '🥗' }, // 채소 반찬
  { pattern: /까스|가스|튀김|너겟|가라아게|강정|치킨|전$/, icon: '🍗' }, // 튀김
  { pattern: /볶음|구이|불고기|갈비|제육|고기|스테이크|조림|찜/, icon: '🍖' }, // 고기·볶음
];

// 메뉴 이름에 어울리는 장식용 그림 글자를 고른다.
//   dishIcon('소고기무국') → '🍲',  dishIcon('요상한메뉴') → '🍽️' (아무것도 안 맞으면 기본 접시)
export function dishIcon(name) {
  for (const item of DISH_ICONS) {
    // test(글자): 글자가 패턴에 맞으면 true
    if (item.pattern.test(name)) {
      return item.icon; // 처음 맞는 걸 찾으면 바로 돌려주고 끝
    }
  }
  return '🍽️';
}
