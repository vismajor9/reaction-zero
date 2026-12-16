# reaction-zero

# REACTION ZERO

5회 반응속도 테스트. 회원가입 없이 이용할 수 있습니다. 첫 방문 시 프로필을 선택하거나 게스트로 시작하세요. 기록과 프로필은 브라우저에 저장합니다.

## GitHub Pages

[게임 열기](https://vismajor9.github.io/reaction-zero/)

Settings → Pages에서 Deploy from a branch를 선택하고 main 브랜치의 /docs 폴더를 지정합니다. 소스 변경 후 npm ci, npm run build 순으로 실행하고 dist의 내용을 docs에 복사합니다. docs/.nojekyll은 유지합니다.

## 출시 범위

Firebase 환경변수를 비워 두세요. 전국 랭킹은 준비 중이며 등록 버튼이 숨겨집니다. 포함된 firestore.rules는 사용자 식별용으로만 검증했고 랭킹을 허용하지 않습니다. 온라인 공개나 실서버 테스트는 하지 않았습니다.

## 엠블럼

Lorc, Delapouite · [Game Icons](https://game-icons.net/) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). 표시 색상은 CSS로 변경합니다. 개별 목록은 public/emblems/data/emblems.json에 있습니다.
