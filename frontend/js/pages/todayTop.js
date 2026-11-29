// todayTop.js — 메인 페이지 아래쪽 "오늘 인기 TOP 3" 상자
//
// 하는 일: 오늘 조식·중식·석식 메뉴를 모아서, 평가가 있는 메뉴 중 별점이 높은 3개를 보여 준다.
// 서버를 직접 부르지 않는다. main.js가 이미 가진 데이터(meals)를 받아서 그리기만 한다.
//
// meals는 이렇게 생겼다:
//   {
//     1: { menus: [ { menuId, name, averageRating, reviewCount }, ... ] },  // 불러오기 성공
//     2: { menus: [...] },
//     3: { error: '석식을 불러오지 못했어요' }                              // 불러오기 실패
//   }
//
// 순위 규칙:
//   1) 평가가 하나도 없는 메뉴는 뺀다
//   2) 같은 이름이 여러 끼니에 나오면 한 번만 넣는다
//   3) 평균 별점이 높은 순 (같으면 평가 수가 많은 순)
//   4) 위에서 3개만

import { escapeHtml } from '../common/format.js'; // 메뉴 이름을 안전하게 HTML에 넣기
import { dishIcon } from '../common/ui.js'; // 메뉴 이름에 맞는 그림 글자 고르기

// 식사 번호: 1 조식, 2 중식, 3 석식. 이 순서대로 메뉴를 모은다
const MEAL_CODES = [1, 2, 3];

// 한 끼니의 메뉴 배열을 꺼낸다.
// 아직 불러오는 중이거나 실패한 끼니는 menus가 없으니까 null을 돌려준다.
function menusOf(meals, code) {
  const meal = meals[code];
  if (meal && meal.menus) return meal.menus;
  return null;
}

// 두 메뉴 중 누가 앞(높은 순위)인지 정한다. sort()가 이 함수를 불러서 줄을 세운다.
// 음수를 돌려주면 a가 앞, 양수를 돌려주면 b가 앞이다.
// "b - a"로 빼면 큰 값이 앞에 온다 (예: a=4.0, b=4.5 → 0.5 → b가 앞)
function compareMenus(a, b) {
  // 별점이 다르면 별점이 높은 쪽이 앞
  if (a.averageRating !== b.averageRating) {
    return b.averageRating - a.averageRating;
  }
  // 별점이 같으면 평가가 많은 쪽이 앞
  return b.reviewCount - a.reviewCount;
}

// 세 끼 메뉴를 모아서 TOP 3를 고른다. (위의 순위 규칙 1~4)
// 돌려주는 배열의 각 칸: { menuId, name, averageRating, reviewCount, code }
// code(식사 번호)는 상세 페이지 링크를 만들 때 쓴다.
function pickTop(meals) {
  const list = []; // 후보 메뉴 목록
  const seenNames = []; // 이미 넣은 이름들 (같은 이름을 두 번 넣지 않으려고)

  for (const code of MEAL_CODES) {
    const menus = menusOf(meals, code);
    // 메뉴가 없는 끼니는 건너뛴다. continue = 이번 차례만 건너뛰고 다음으로
    if (!menus) continue;

    for (const menu of menus) {
      if (menu.reviewCount === 0) continue; // 규칙 1: 평가 없는 메뉴는 뺀다
      if (seenNames.includes(menu.name)) continue; // 규칙 2: 이미 넣은 이름은 뺀다
      seenNames.push(menu.name);
      list.push({
        menuId: menu.menuId,
        name: menu.name,
        averageRating: menu.averageRating,
        reviewCount: menu.reviewCount,
        code: code,
      });
    }
  }

  list.sort(compareMenus); // 규칙 3: 줄 세우기
  return list.slice(0, 3); // 규칙 4: 앞에서 3개만 (slice(0, 3) = 0, 1, 2번째)
}

// TOP 3 목록의 한 줄(li)을 만든다. rank는 1, 2, 3 같은 순위 숫자다.
function itemHtml(menu, rank) {
  // encodeURIComponent: 주소(URL)에 넣어도 안전한 글자로 바꿔 준다
  // aria-hidden="true": 장식이라서 낭독기가 읽지 않게 한다
  return `
    <li class="today-top__item">
      <span class="today-top__rank"><span class="sr-only">순위 </span>${rank}</span>
      <span class="today-top__icon" aria-hidden="true">${dishIcon(menu.name)}</span>
      <a class="today-top__name" href="/menu.html?menuId=${encodeURIComponent(menu.menuId)}&meal=${menu.code}">${escapeHtml(menu.name)}</a>
      <span class="today-top__score"><span aria-hidden="true">★</span> <span class="sr-only">평균 별점 </span><strong>${menu.averageRating.toFixed(1)}</strong></span>
    </li>`;
}

// TOP 3 상자를 그린다. main.js가 부르는 함수라서 export를 붙였다.
export function renderTodayTop(container, meals) {
  // 메뉴를 불러온 끼니가 하나라도 있는지 확인한다 (있으면 loadedAny가 true)
  let loadedAny = false;
  for (const code of MEAL_CODES) {
    if (menusOf(meals, code)) loadedAny = true;
  }
  if (!loadedAny) {
    // 전부 못 불러왔는데 "평가가 없다"고 하면 거짓말이라서 다른 문구를 보여 준다
    container.innerHTML = '<p class="today-top__empty">메뉴를 불러오지 못해서 순위를 보여 줄 수 없어요.</p>';
    return;
  }

  const list = pickTop(meals);
  if (list.length === 0) {
    container.innerHTML = '<p class="today-top__empty">아직 오늘 평가가 없어요. 첫 평가를 남겨 보세요.</p>';
    return;
  }

  // 한 줄씩 HTML을 만들어 이어 붙인다. 배열 번호(i)는 0부터라서 순위는 i + 1
  let items = '';
  for (let i = 0; i < list.length; i += 1) {
    items += itemHtml(list[i], i + 1);
  }
  container.innerHTML = `<ol class="today-top__list">${items}</ol>`;
}
