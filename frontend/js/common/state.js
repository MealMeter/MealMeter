// state.js — "지금 어떤 상태인지" 보여 주는 화면 부품 + 데이터 불러오기 도우미
//
// 서버에서 데이터를 받아 올 때 화면은 셋 중 하나가 된다.
//   불러오는 중 → 빙글빙글 + 문구
//   오류        → 오류 문구 + [다시 시도] 버튼
//   비어 있음   → "아직 평가가 없어요" 같은 안내
// 페이지마다 따로 만들면 모양이 제각각이니까 여기서 한 번만 만들어 같이 쓴다.
//
// 쓰는 법: "상자(container)"는 내용을 채워 넣을 HTML 요소다.
//   const box = document.getElementById('ranking-content');
//   renderLoading(box, '순위를 불러오는 중이에요')
//   renderError(box, '오류 메시지', 다시시도함수)
//   renderEmpty(box, '아직 평가가 없어요', 추가HTML)
//   errorHtml('오류 메시지')                         → 폼 근처에 넣을 작은 오류 상자 HTML 글자
//   loadData(box, 불러올함수, 성공하면할일, 안내문구) → 위 과정을 알아서 처리해 준다
//
// 낭독기(스크린 리더)는 눈이 불편한 사람을 위해 화면 글자를 소리로 읽어 주는 프로그램이다.
// role="status", role="alert"를 붙이면 내용이 바뀔 때 낭독기가 알아서 읽어 준다.

import { escapeHtml } from './format.js'; // 메시지에 HTML 코드가 섞여도 글자로만 보이게

// "불러오는 중" 화면을 그린다. message를 안 넘기면 기본 문구를 쓴다.
export function renderLoading(container, message) {
  if (!message) {
    message = '불러오는 중이에요…';
  }
  // innerHTML = '...': 상자 안의 내용을 통째로 이 HTML로 바꾼다
  // role="status": 낭독기가 하던 말을 끝낸 뒤 조용히 읽어 준다
  // spinner는 장식이라 aria-hidden="true"로 낭독기가 읽지 않게 한다
  container.innerHTML = `
    <div class="state-box" role="status">
      <span class="state-box__spinner" aria-hidden="true"></span>
      <p>${escapeHtml(message)}</p>
    </div>`;
}

// 오류 화면을 그린다.
//   message: 보여 줄 오류 문구
//   onRetry: [다시 시도]를 누르면 실행할 함수. 안 넘기면 버튼이 안 생긴다
// onRetry처럼 "함수를 값으로 받는 것"을 콜백이라고 한다. 지금 실행하지 않고 나중에(버튼 누를 때) 실행한다.
export function renderError(container, message, onRetry) {
  // 다시 시도 함수가 있을 때만 버튼을 만든다
  // type="button": 폼 안에서 "제출" 버튼으로 동작하지 않게 한다
  let retryButton = '';
  if (onRetry) {
    retryButton = '<button type="button" class="btn btn--secondary state-box__retry">다시 시도</button>';
  }
  // role="alert": 낭독기가 하던 말을 끊고 바로 읽어 주는 중요한 알림
  container.innerHTML = `
    <div class="state-box state-box--error" role="alert">
      <span class="state-box__icon" aria-hidden="true">⚠️</span>
      <p>${escapeHtml(message)}</p>
      ${retryButton}
    </div>`;
  // 방금 만든 버튼을 찾아서 누르면 onRetry가 실행되게 연결한다
  // querySelector('.클래스'): 안에서 그 클래스를 가진 첫 요소 찾기
  // addEventListener('click', 함수): "클릭하면 이 함수를 실행해 줘"라고 등록
  if (onRetry) {
    container.querySelector('.state-box__retry').addEventListener('click', onRetry);
  }
}

// 빈 화면을 그린다. extraHtml에는 아래에 덧붙일 설명이나 버튼 HTML을 넣는다 (없어도 된다)
export function renderEmpty(container, message, extraHtml) {
  if (!extraHtml) {
    extraHtml = '';
  }
  // extraHtml에는 escapeHtml을 쓰지 않는다. 우리가 직접 만든 진짜 HTML이라서
  // escape하면 버튼이 버튼이 아니라 '<button>' 글자로 보인다.
  // (그래서 extraHtml에 사용자가 쓴 글을 그대로 넣으면 안 된다)
  container.innerHTML = `
    <div class="state-box">
      <span class="state-box__icon" aria-hidden="true">🍽️</span>
      <p>${escapeHtml(message)}</p>
      ${extraHtml}
    </div>`;
}

// 폼 안에 넣는 작은 오류 상자의 HTML 글자를 만든다.
// 위 함수들과 달리 상자에 직접 넣지 않고 글자만 돌려준다. 쓰는 쪽에서 원하는 자리에 넣는다.
export function errorHtml(message) {
  return `<div class="state-box state-box--error state-box--inline" role="alert"><span aria-hidden="true">⚠️</span><p>${escapeHtml(message)}</p></div>`;
}

// 서버 데이터 불러오기를 "자동으로 처리"해 주는 함수.
//
// 서버에서 데이터를 받을 때는 매번 똑같은 순서를 밟는다.
//   1) "불러오는 중" 표시
//   2) 서버에 요청
//   3) 성공 → onSuccess(받은 데이터)로 화면을 그린다
//      실패 → 오류 문구 + [다시 시도] 버튼 (누르면 1)부터 다시)
//
//   fetcher: 데이터를 불러오는 함수 (예: getRanking). 괄호 없이 함수 자체를 넘긴다
//   onSuccess: 데이터를 받으면 화면을 그릴 함수 (예: render)
//   예) loadData(box, getRanking, render, '순위를 불러오는 중이에요');
//
// async 함수 안에서는 await(기다리기)를 쓸 수 있다.
export async function loadData(container, fetcher, onSuccess, loadingMessage) {
  renderLoading(container, loadingMessage);

  // 받은 데이터를 담을 변수. try 안에서 넣고 밖에서 쓰려고 미리 만든다
  let data;

  // try { } catch (err) { }: try 안에서 오류가 나면 멈추지 않고 catch로 넘어간다
  try {
    data = await fetcher(); // 서버 답장이 올 때까지 기다린다. 실패하면 catch로 간다
  } catch (err) {
    // 실패: 서버가 준 메시지를 보여 주고 [다시 시도] 버튼을 단다.
    // 버튼을 누르면 loadData를 똑같은 재료로 다시 부른다. (함수가 자기 자신을 부르는 걸 "재귀"라고 한다)
    renderError(container, err.message, function () {
      loadData(container, fetcher, onSuccess, loadingMessage);
    });
    return; // 실패했으니 아래 onSuccess는 실행하면 안 된다
  }

  // 성공했을 때만 여기까지 온다
  onSuccess(data);
}
