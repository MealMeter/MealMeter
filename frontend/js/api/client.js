// client.js — 우리 서버(MealMeter-BE)에 요청을 보내는 창구 (딱 하나)
//
// 화면 코드는 서버에 직접 말을 걸지 않고 이 파일의 request()에게만 부탁한다.
// request()는 요청을 보내고, 답을 받아 오고, 문제가 생기면 사용자가 알아볼 한국어 한 줄로 알려 준다.
//
//   request('/api/ranking')                   → 서버에서 데이터를 가져온다 (GET)
//   request('/api/reviews', 'POST', 평가객체) → 서버에 새 평가를 보낸다 (POST)
//
// request() 한 번이 하는 일:
//   1) 요청 설정을 만든다
//   2) 서버에 요청을 보낸다        → 연결이 아예 안 되면 "인터넷 연결을 확인해 주세요" 오류
//   3) 서버의 답(JSON)을 읽는다    → 못 읽으면 broken = true 로 표시
//   4) 서버가 "실패"라고 답했으면  → 서버가 적어 준 이유(message)로 오류
//   5) 성공인데 답이 깨졌으면      → "서버 응답을 읽지 못했어요" 오류
//   6) 다 괜찮으면 받은 데이터를 돌려준다
//
// 약속: 서버는 실패하면 { "message": "한 줄 오류 메시지" } 모양으로 답한다. (명세서 5장)
//       그래서 화면은 이 message를 그대로 보여 주면 된다.
//
// 용어:
//   JSON: 서버와 주고받는 데이터 글자 형식. 예) {"name":"닭갈비","rating":5}
//   상태 코드: 답에 붙은 숫자. 200번대는 성공, 400번대는 요청이 잘못됨, 500번대는 서버 문제

// 서버가 이유를 안 알려 줬을 때 보여 줄 기본 오류 문구
const DEFAULT_ERROR = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';

// 서버에 요청을 보내고 답을 객체로 돌려준다.
//   path: 서버 주소의 뒷부분. 예) '/api/ranking'
//   method: 'POST'(새로 만들기), 'PATCH'(고치기). 안 넘기면 GET(가져오기)
//   data: 서버에 보낼 객체. 보낼 게 없으면 안 넘긴다
//   성공하면 서버가 보낸 데이터를 돌려주고, 실패하면 Error를 던진다(throw).
//   부른 쪽에서 catch로 받아서 err.message를 화면에 보여 준다.
//
// async 함수는 안에서 await(답이 올 때까지 기다리기)를 쓸 수 있다.
export async function request(path, method, data) {
  // 1단계: 요청 설정 만들기
  // 'Content-Type': 'application/json'은 "보내는 내용은 JSON이에요"라고 서버에 알려 주는 것이다
  const settings = {
    headers: { 'Content-Type': 'application/json' },
  };
  // method를 넘겼을 때만 적는다. 안 적으면 알아서 GET으로 간다
  if (method) {
    settings.method = method;
  }
  // 보낼 데이터가 있으면 body에 담는다. 객체는 그대로 못 보내서 JSON 글자로 바꾼다
  // JSON.stringify({ rating: 5 }) → '{"rating":5}'
  if (data) {
    settings.body = JSON.stringify(data);
  }

  // 2단계: 서버에 보내기
  // response는 try 안에서 받지만 밖에서도 써야 해서 미리 만들어 둔다
  let response;
  // try { A } catch { B }: A를 하다가 오류가 나면 멈추지 않고 B로 넘어간다
  try {
    // fetch(주소, 설정): 브라우저의 "서버에 요청 보내기" 함수
    response = await fetch(path, settings);
  } catch (err) {
    // fetch 자체가 실패 = 답을 아예 못 받음 = 인터넷이 끊겼거나 서버가 꺼져 있다
    // throw new Error('글자'): 오류를 던진다. 함수가 여기서 끝나고 부른 쪽 catch로 간다
    throw new Error('서버에 연결하지 못했어요. 인터넷 연결을 확인해 주세요.');
  }

  // 3단계: 답 내용 읽기
  // body: 답을 객체로 바꾼 것,  broken: 답이 JSON이 아니라서 못 읽었는지 표시 (처음엔 false)
  let body = null;
  let broken = false;
  try {
    body = await response.json(); // 답 글자를 객체로 바꾼다
  } catch (err) {
    // 바로 오류를 던지지 않고 표시만 해 둔다 (실패 응답이면 아래에서 기본 문구로 알려 주려고)
    broken = true;
  }

  // 4단계: 서버가 "실패"라고 답했는지 확인
  // response.ok는 상태 코드가 200~299(성공)면 true다. 앞의 !는 참/거짓을 뒤집는다.
  if (!response.ok) {
    // 답을 읽었고 그 안에 message(이유)가 있으면 그대로 보여 준다 (&&는 "모두 참이면")
    if (!broken && body && body.message) {
      throw new Error(body.message);
    }
    throw new Error(DEFAULT_ERROR);
  }

  // 5단계: 성공했는데 답이 깨진 경우
  // 그냥 넘어가면 화면이 "불러오는 중…"에서 멈출 수 있어서 오류로 알린다
  if (broken) {
    throw new Error('서버 응답을 읽지 못했어요. 잠시 후 다시 시도해 주세요.');
  }

  // 6단계: 모두 통과! 받은 데이터를 돌려준다
  return body;
}
