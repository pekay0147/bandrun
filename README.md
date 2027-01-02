# 밴드런 IELTS 타자

IELTS 지문, 어휘, 라이팅 표현으로 타이핑을 연습하고 경쟁하는 웹앱입니다.
주소: https://pekay0147.github.io/bandrun/

- `data.js`, `data-more.js` 리딩 지문 25개와 문제, 라이팅 글 12개, 어휘 300개. 모두 직접 쓴 연습용 글입니다. 새 글은 `data-more.js` 맨 뒤에 붙입니다.
- `app.js` 타이핑, 결과, 기록 화면
- `swim.js` 경주 화면의 움직임과 수영장, `land.js` 달리기와 승마 그림
- `duel.js` 실시간 대결 (Supabase Realtime 채널, DB 저장 없음)
- `cloud.js` 로그인, 기록 동기화, 랭킹
- `config.js` Supabase 주소와 공개용 키. 비우면 로그인과 랭킹이 숨겨집니다. 비밀 키는 넣지 않습니다.
- `supabase/bandrun.sql`, `supabase/classes.sql` DB 구조와 반 랭킹. 이 순서로 적용합니다. 밴드업과 같은 프로젝트를 쓰며 밴드런 것은 이름이 `br_`로 시작합니다.

빌드 과정은 없습니다. 로컬에서는 `python3 -m http.server`로 엽니다.
