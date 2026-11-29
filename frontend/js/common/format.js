// format.js — 여러 페이지가 같이 쓰는 "글자 다듬기" 도구
//
//   escapeHtml('<b>안녕</b>')                  → '&lt;b&gt;안녕&lt;/b&gt;'  (HTML 코드가 실행되지 않게)
//   formatDate('2026-10-26')                   → '10월 26일 월요일'
//   formatDateTime('2026-10-26T03:30:00.000Z') → '10월 26일 오후 12:30'

// 글자를 HTML에 넣어도 안전하게 바꾼다. (보안에 아주 중요!)
//
// 왜 필요할까?
//   우리는 `<p>${의견}</p>` 처럼 글자로 HTML을 만들어서 화면에 넣는다.
//   그런데 누가 의견에 <script>나쁜코드</script> 를 적으면, 브라우저가 그걸 "진짜 코드"로 알고 실행해 버린다.
//   그래서 HTML에서 특별한 뜻이 있는 글자 5개를 "모양만 보이는 글자"로 바꿔 준다.
//     &  →  &amp;     <  →  &lt;     >  →  &gt;     "  →  &quot;     '  →  &#39;
//
// 규칙: 사용자가 쓴 글이나 서버에서 온 글(메뉴 이름, 의견 등)을 HTML에 넣을 땐 꼭 이 함수를 거친다.
//   escapeHtml('<script>') → '&lt;script&gt;'
//   escapeHtml(null) → '',  escapeHtml(42) → '42'
export function escapeHtml(text) {
  // 값이 없으면(null, undefined) 빈 글자를 돌려준다. 안 그러면 화면에 'null'이라고 찍힌다
  if (text === null || text === undefined) return '';

  // 숫자가 와도 글자로 바꿔 둔다 (replaceAll은 글자에만 쓸 수 있다)
  let result = String(text);

  // replaceAll('찾을글자', '바꿀글자'): 찾은 글자를 전부 바꾼다.
  // 주의: & 를 꼭 맨 먼저 바꿔야 한다. 나중에 바꾸면 &lt; 의 & 가 또 바뀌어서 &amp;lt; 가 되어 버린다.
  result = result.replaceAll('&', '&amp;');
  result = result.replaceAll('<', '&lt;');
  result = result.replaceAll('>', '&gt;');
  result = result.replaceAll('"', '&quot;');
  result = result.replaceAll("'", '&#39;');
  return result;
}

// 서버 날짜를 읽기 좋은 한국어로 바꾼다.  formatDate('2026-10-26') → '10월 26일 월요일'
export function formatDate(dateText) {
  // '2026-10-26'을 '-' 기준으로 잘라 연·월·일 숫자를 꺼낸다 → ['2026', '10', '26']
  const parts = dateText.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  // new Date('2026-10-26')을 바로 쓰면 시간대 때문에 하루 전 날짜로 보일 수 있다.
  // 그래서 숫자로 나눠서 new Date(연, 월, 일)로 만든다.
  // 주의: 월은 0부터 센다 (0 = 1월, 9 = 10월). 그래서 month - 1 을 넣는다.
  // toLocaleDateString('ko-KR', 옵션)은 한국어 날짜 글자로 바꿔 준다.
  return new Date(year, month - 1, day).toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });
}

// 평가 작성 시각을 한국 시간 글자로 바꾼다.
//   formatDateTime('2026-10-26T03:30:00.000Z') → '10월 26일 오후 12:30'
//   (끝의 Z는 세계 표준시. 한국은 9시간 빨라서 03:30이 12:30이 된다)
export function formatDateTime(isoText) {
  return new Date(isoText).toLocaleString('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit', // 분을 항상 두 자리로 ('05')
  });
}
