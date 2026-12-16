# AllTools
한국어 생활·업무·결혼 편의 도구 개발용 MVP. index.html을 브라우저에서 열면 실행됩니다. 회원가입, 외부 API, 광고, 결제, 추적 기능은 없습니다. 축의금 장부는 메모리에만 저장되며 새로고침 시 삭제됩니다. CSV로 직접 백업하세요.

## 개발 방향
AGENTS.md의 지침을 따릅니다. 공개 저장소에는 개인정보, 인증정보, 실제 고객 자료를 등록하지 않습니다. 현재는 개발 및 검증 단계이며 상업 운영은 시작하지 않았습니다.

## 로컬 검증과 정적 빌드

저장소 전체를 내려받아 index.html을 열면 기존 통합 화면을 사용할 수 있습니다. core.js와 app.js, CSV 두 개를 같은 폴더에 두세요. 도구별 고정 주소와 한국어 예시는 빌드할 때 생성됩니다. 개별 페이지는 새 탭에서 열리며 장부 내용은 탭 간 공유되지 않습니다. 근무 기록표의 종료 시각이 더 이르면 다음 날로 해석합니다. 두 CSV는 가상 데이터가 담긴 수동 작성용 예시입니다.

Node 24와 Python 3.12 가상 환경에서 다음 명령을 실행합니다. 시스템에 chromium 또는 google-chrome이 설치되어 있으면 브라우저 설치 단계는 생략할 수 있습니다.

```sh
node --test
node build.js
python -m pip install playwright==1.51.0
python -m playwright install --with-deps chromium
python tests/browser.py dist
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

http://127.0.0.1:8000/ 에서 확인하세요. PR 검사는 공개 저장소의 GitHub Actions 표준 Linux 러너를 사용하며 배포 단계가 없습니다. 비공개 전환 전 무료 사용량과 과금 설정을 다시 확인하세요.

## 공개 배포 전 확인 사항

- [GitHub Pages 이용 제한](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)에 따르면 온라인 사업 운영, 전자상거래, 상업 거래나 상업용 SaaS 제공이 주목적인 사이트는 무료 호스팅 대상에서 제외됩니다. 상업 운영용으로 채택하지 않습니다.
- 공개 호스팅은 소유자 승인 전까지 보류합니다. 후보 서비스의 상업 이용 허용 범위, 무료 한도와 초과 과금 차단, 접속 로그 보관 정책을 확인하세요. 광고·결제·추적에는 별도 승인이 필요합니다.
- 승인 후 깨끗한 체크아웃에서 위 검사를 통과한 dist 폴더만 정적 웹 루트로 지정하세요. HTTPS에서 첫 화면, 여섯 링크의 직접 접속 및 새로고침, 두 CSV 다운로드를 확인합니다. 문제가 있으면 직전 승인 버전의 dist로 복구합니다.
- 실제 주소가 정해진 뒤 대표 URL과 사이트맵을 설정합니다. 새 계산기 개발 전에는 사용자 수요와 경쟁 도구를 조사합니다.
