// reviewFields.js — 평가에 쓰는 "정해진 값" 모음
//
// "간은 짜다/적당/싱겁다 중에 고른다", "의견은 100자까지" 같은 규칙을 여러 파일에 따로 적으면
// 하나가 바뀔 때 전부 찾아서 고쳐야 하고, 하나라도 빠뜨리면 버그가 난다.
// 그래서 규칙은 여기 한 곳에만 적고 다른 파일이 가져다 쓴다. (명세서 3장 기능 2, 4장)
//
// 주의: 서버(MealMeter-BE의 app/rules.py)에도 같은 규칙이 있다.
//       여기를 바꾸면 서버도 같이 바꿔야 한다. (안 그러면 서버가 "그런 값은 없어요"라고 거절한다)
//
// key와 label의 차이
//   key: 서버로 보낼 때 쓰는 영어 이름표 (예: 'saltiness')
//   label: 화면에 보여 주는 한국어 이름 (예: '간')

// 태그 항목 4개. 평가할 때 각 항목에서 하나를 고르거나, 안 골라도 된다 (안 고르면 null로 보낸다)
// export const는 바뀌지 않는 값을 다른 파일에서 import해서 쓸 수 있게 내보낸다.
// 예) TAG_FIELDS[0].label → '간',  TAG_FIELDS[0].options[1] → '적당'
// options의 글자는 서버에도 그대로 보낸다.
export const TAG_FIELDS = [
  { key: 'saltiness', label: '간', options: ['짜다', '적당', '싱겁다'] },
  { key: 'portion', label: '양', options: ['많다', '적당', '적다'] },
  { key: 'temperature', label: '온도', options: ['뜨겁다', '적당', '차갑다'] },
  { key: 'texture', label: '식감', options: ['무름', '적당', '딱딱'] },
];

// 위생 태그. "이물질이 나왔다" 같은 신고에 가까워서 다른 태그와 따로 다룬다.
// 화면에서는 빨간 경고 모양으로 보여 주고, 목록에서도 "문제 있음"이면 경고 배지를 붙인다.
export const HYGIENE_FIELD = { key: 'hygiene', label: '위생', options: ['문제 있음', '없음'] };
// "문제 있음" 글자를 여러 곳에서 비교하니까 상수로 만들어 둔다 (오타 방지)
export const HYGIENE_PROBLEM = '문제 있음';

// 자유 의견 최대 글자 수 (명세서 제안값. 팀 회의에서 바뀌면 여기만 고친다)
// 의견 입력창의 최대 길이와 "12 / 100자" 표시에 같이 쓴다
export const COMMENT_MAX_LENGTH = 100;

// 식사 번호 → 이름. 번호는 나이스 급식 API의 식사코드와 같다
// MEAL_TYPES[2] → '중식'.  없는 번호는 undefined라서 "올바른 식사 번호인지" 검사할 때도 쓴다
export const MEAL_TYPES = { 1: '조식', 2: '중식', 3: '석식' };
// 식사를 따로 정하지 않았을 때 쓰는 기본값 (2 = 중식)
export const DEFAULT_MEAL_CODE = 2;

// 별점마다 붙는 말. RATING_LABELS[4] → '좋아요'
// 화면에만 쓰고 서버로는 안 보내서 서버 app/rules.py에는 없다.
// 배열은 0번 칸부터 시작하는데 별점은 1~5점이라, 0번 칸은 빈 글자('')로 채워 자리를 맞췄다.
// 덕분에 RATING_LABELS[별점]으로 바로 꺼낼 수 있다.
export const RATING_LABELS = ['', '별로예요', '아쉬워요', '보통이에요', '좋아요', '최고예요'];
