// ranking.js — 인기 순위 페이지(ranking.html)
//
// 하는 일: 서버에서 순위를 받아서 화면에 보여 준다.
// 정렬은 서버가 이미 해서 보내 주니까, 여기서는 받은 순서대로 그리기만 한다.
//
// 순서:
//   1) "불러오는 중" 표시
//   2) getRanking()으로 서버에서 순위 받기
//   3) 성공하면 render()로 그리고, 실패하면 오류 문구와 [다시 시도] 버튼을 보여 준다
//      (2)~3)은 state.js의 loadData가 대신 해 준다)
//
// 화면 모양:
//   넓은 화면 → 표(table),  좁은 화면 → 카드 목록(ol)
//   둘 다 그려 두고, CSS가 화면 크기를 보고 한쪽만 보여 준다.

import { getRanking } from '../api/index.js'; // 서버에서 순위 받아 오기
import { HYGIENE_FIELD } from '../api/reviewFields.js'; // '위생' 태그인지 구분할 때 쓴다
import { escapeHtml } from '../common/format.js'; // 메뉴 이름을 안전하게 HTML에 넣기
import { loadData, renderEmpty } from '../common/state.js'; // 불러오기 처리, 빈 화면
import { linkButtonHtml, tagBadgeHtml } from '../common/ui.js'; // 버튼 링크, 태그 배지

// 순위를 그려 넣을 상자 (ranking.html의 <div id="ranking-content">)
const contentBox = document.getElementById('ranking-content');

// 아래 함수들이 받는 item은 서버가 준 "순위 한 줄"이다. 이렇게 생겼다:
// { rank: 1, name: '닭갈비', averageRating: 4.5, reviewCount: 3,
//   topTags: [ { category: '간', value: '짜다' } ] }

// 가장 많이 선택된 태그들을 배지 목록으로 만든다.
function tagsHtml(item) {
  // 태그가 없으면 안내 글자만 보여 준다
  if (item.topTags.length === 0) {
    return '<span class="ranking-page__none">태그 없음</span>';
  }
  let badges = '';
  for (const tag of item.topTags) {
    // 항목 이름이 '위생'이면 true → 빨간 경고 배지로 보여 준다
    const isHygiene = tag.category === HYGIENE_FIELD.label;
    badges += `<li>${tagBadgeHtml(tag.category, tag.value, isHygiene)}</li>`;
  }
  return `<ul class="ranking-page__tags" aria-label="가장 많이 선택된 태그">${badges}</ul>`;
}

// 순위 숫자 동그라미를 만든다. 1~3위는 'is-top' 클래스를 붙여 색을 진하게 한다.
function rankHtml(item) {
  let topClass = '';
  if (item.rank <= 3) {
    topClass = ' is-top';
  }
  // sr-only 글자는 화면에는 안 보이고, 시각장애인용 낭독기만 읽는다 ("순위 1")
  return `<span class="ranking-page__rank${topClass}"><span class="sr-only">순위 </span>${item.rank}</span>`;
}

// "★ 4.5" 같은 평균 별점을 만든다. toFixed(1)은 소수 첫째 자리까지 보여 준다.
function scoreHtml(item) {
  return `<span class="ranking-page__star" aria-hidden="true">★</span> <span class="sr-only">평균 별점 </span><strong>${item.averageRating.toFixed(1)}</strong>`;
}

// 넓은 화면용: 표의 한 줄(tr)을 만든다. td는 칸, th는 제목 칸이다.
function rowHtml(item) {
  return `
    <tr>
      <td>${rankHtml(item)}</td>
      <th scope="row" class="ranking-table__name">${escapeHtml(item.name)}</th>
      <td class="ranking-table__nowrap">${scoreHtml(item)}</td>
      <td class="ranking-table__nowrap ranking-page__count">${item.reviewCount}개</td>
      <td>${tagsHtml(item)}</td>
    </tr>`;
}

// 좁은 화면용: 카드 한 칸(li)을 만든다.
function cardHtml(item) {
  return `
    <li class="ranking-list__item">
      ${rankHtml(item)}
      <div class="ranking-list__body">
        <p class="ranking-list__name">${escapeHtml(item.name)}</p>
        <p class="ranking-page__count">${scoreHtml(item)} · 평가 ${item.reviewCount}개</p>
        ${tagsHtml(item)}
      </div>
    </li>`;
}

// 받은 순위 목록(items)을 화면에 그린다. loadData가 성공하면 불러 준다.
function render(items) {
  // 순위가 하나도 없으면 빈 화면과 "평가하러 가기" 버튼을 보여 주고 끝낸다
  if (items.length === 0) {
    const extra = `<p class="small">평가가 하나도 쌓이지 않아서 순위를 매길 수 없어요. 오늘의 메뉴를 먼저 평가해 볼까요?</p>
       ${linkButtonHtml('/', '오늘의 메뉴 평가하러 가기')}`;
    renderEmpty(contentBox, '아직 순위가 없어요', extra);
    return;
  }

  // 표의 줄들(rows)과 카드들(cards)을 한 번에 만든다
  let rows = '';
  let cards = '';
  for (const item of items) {
    rows += rowHtml(item);
    cards += cardHtml(item);
  }

  // 표와 카드 목록을 상자에 넣는다 (innerHTML = 상자 안의 HTML을 통째로 바꾼다)
  // caption은 표 제목, thead는 맨 윗줄, tbody는 내용 줄들이다
  contentBox.innerHTML = `
    <div class="ranking-table__wrap">
      <table class="ranking-table">
        <caption class="sr-only">메뉴 인기 순위, 평균 별점 높은 순</caption>
        <thead>
          <tr>
            <th scope="col">순위</th>
            <th scope="col">메뉴 이름</th>
            <th scope="col">평균 별점</th>
            <th scope="col">평가 수</th>
            <th scope="col">가장 많이 선택된 태그</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <ol class="ranking-list" aria-label="메뉴 인기 순위, 평균 별점 높은 순">${cards}</ol>`;
}

// ▶ 시작: 파일이 실행되면 이 줄이 돈다.
// getRanking, render 뒤에 괄호가 없는 건 "함수 자체"를 넘기기 때문이다.
// (괄호를 붙이면 그 자리에서 바로 실행돼 버린다. loadData가 알맞은 때 실행해 준다)
loadData(contentBox, getRanking, render, '순위를 불러오는 중이에요');
