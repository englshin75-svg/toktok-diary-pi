# 🥧 톡톡 그림일기 — Pi Network SDK 테스트판 (Pi App Studio 준비본)

`톡톡 그림일기` v2.5.1 단일 HTML(원본: `0-voice-picture-diary-web-v2.5.1.html`, SHA-256 `d9edd88a…5715`, 원본 무수정)에
**Pi Network SDK(v2.0)** 연동과 **세계 공용 공유 문구(Web Share)** 를 넣은 Pi App Studio 등록·시험용 빌드입니다.
`NC Ally Web`(`ncallyweb9509.pinet.com`)과 같은 `Use External AI (FREE)` 방식으로 올리기 전 단계입니다.

> 아직 GitHub push · Pi App Studio 발행은 하지 않았습니다. 이 폴더만 완성된 상태입니다.

## 파일

| 파일 | 설명 |
|---|---|
| `index.html` | 앱 전체 (HTML+CSS+JS 단일 파일, 1,656,284 bytes) — 원본 + Pi SDK + 공유 문구 |
| `logo-1024.png` | 앱 로고 1024×1024 (원본 `downloads/toktok-diary-pi-logo-1024.png` 복사, 1,235,758 bytes) |
| `preview-screen1.png` | 390×844 @2x — 1화면(말하기) 미리보기 |
| `preview-screen2.png` | 390×844 @2x — 2화면(만들기, 예시 문장 입력 상태) 미리보기 |
| `preview-screen3-share.png` | (참고) 3화면 완성 — **💬 가족에게 공유** 버튼 확인 |
| `preview-share-fallback.png` | (참고) 공유 창이 없을 때 PNG 자동 저장 + 안내 모달 |
| `preview-settings-pi.png` | (참고) 설정·저장 화면의 Pi Network 연결 카드 (일반 브라우저 상태) |

## 원본에서 바뀐 것

1. **Pi Network SDK (선택 · 일반 브라우저 무영향)**
   - `<script src="https://sdk.minepi.com/pi-sdk.js"></script>` 추가, CSP는 NC Ally Web과 같은 형식
     (`script-src 'self' 'unsafe-inline' https://sdk.minepi.com`, `connect-src`에 `socialchain.app`·App Studio 백엔드·OpenAI·`https:`).
   - 본문 끝에 독립 `<script>` 블록으로 Pi 헬퍼 추가 (`window.TokTokPi`).
   - **Pi Browser 감지**: `PiBrowser/x.y.z` UA, 또는 Pi 호스트(`*.pinet.com` / `*.minepi.com`) referrer / ancestor origin.
     `window.Pi`는 일반 브라우저에도 존재하므로 그것으로는 감지하지 않습니다 (Pi 커뮤니티 검증 사항).
   - **일반 브라우저(Chrome·Samsung Internet·Brave 등)**: `Pi.init()`도 `Pi.authenticate()`도 부르지 않음 →
     SDK가 내는 `postMessage` origin 경고조차 없음. 설정 카드에 "일반 브라우저 · Pi Browser에서 열면 Pi Network로 연결돼요"만 표시하고 로그인 버튼은 숨김.
   - **Pi Browser 안**: 페이지를 열면 `Pi.init({ version: "2.0", sandbox: false })` → `Pi.authenticate(["username"], onIncompletePaymentFound)`
     (NC Ally Web과 같은 방식, 페이지 열 때 자동 시도) → `accessToken`을 App Studio `/pi/auth/v1/login`으로 POST → `sessionToken`은 **메모리에만** 보관.
     사용자 정보(`uid`·`username`)는 App Studio 로그인 응답에서만 사용.
   - `PI_AUTH_TIMEOUT_MS = 180000` (3분) — NC Ally Web에서 12초 타임아웃이 인증을 끊었던 문제를 피하기 위함.
   - 실패 사유는 `window.TokTokPi.lastError`와 설정 카드의 작은 오류 줄에 표시.
   - `PI_AUTH_LOGIN_URL = https://backend.appstudio-u7cm9zhmha0ruwv8.piappengine.com/pi/auth/v1/login`
     (NC Ally Web과 동일한 App Studio 백엔드 호스트. 새 앱의 App Studio 화면이 다른 호스트를 보여 주면 이 상수 한 줄만 교체).
   - Pi 연결 카드는 **설정·저장** 화면 맨 아래(안전 안내 위)에만 있으며 1·2화면은 전혀 건드리지 않음.

2. **공유 문구 세계화 (`카톡` → `가족에게 공유`)**
   - 3화면 버튼: `💬 카톡으로 보내기` → **`💬 가족에게 공유`**
   - 상세 모달 버튼: `💬 카톡용 그림 편지 보내기 (PNG)` → **`💬 가족에게 그림 편지 공유 (PNG)`**
   - PNG 저장 안내 모달: 제목 `💬 가족에게 그림 편지 보내기`, 안내 1번 `카카오톡·WhatsApp·LINE 등 가족과 쓰는 메신저에서 대화방을 열어요.`
   - 토스트·복사 안내·설정의 안전 안내 목록도 `카카오톡·WhatsApp·LINE·문자(iMessage)·메신저` 표현으로 정리.
   - 기존 `navigator.share({ files, title, text })` 와 PNG 저장/글 복사 폴백은 그대로 유지(기능 변경 없음).
     모바일 OS 공유 창이 한국에서는 카카오톡, 해외에서는 WhatsApp·LINE·Telegram·iMessage·저장 등을 자동으로 보여 줍니다.

3. **그대로 둔 것**
   - UI·일러스트·마스코트·3단계 흐름·로직·문구 대부분 그대로.
   - IndexedDB `toktok_diary_db_v1`, localStorage `vpd_web_settings_v1` · `vpd_web_seed_hidden_v1` · `vpd_web_diaries_v1` · `vpd_web_draft_v1` 키 변경 없음.
   - 내장 글꼴(학교안심 그림일기)·샘플 삽화·도장 이미지 그대로 (외부 CDN 없음).

## 보안 스캔 결과 (수정 전 원본 기준)

- 하드코딩된 API 키·토큰·비밀번호·개인정보(이메일·전화번호) **없음** (0건).
- `eval` · `document.write` · `new Function` · 외부 `<link>`/`<script src>`(원본) · `<iframe>` 없음.
- 원본의 외부 통신은 선택 기능인 OpenAI 이미지 API(`https://api.openai.com/v1/images/generations`) 하나뿐이며,
  사용자가 `?setup=1` 설정에서 직접 넣은 키를 그 기기 localStorage에만 저장해 호출. 키가 없으면 내장 스케치로 동작.
- 추가된 외부 요청: Pi SDK(`sdk.minepi.com/pi-sdk.js`, `socialchain.app`) 및 App Studio 로그인(`/pi/auth/v1/login`)뿐.
- Pi `sessionToken`/`accessToken`은 저장소(localStorage·sessionStorage·쿠키)에 기록하지 않음.

## Pi App Studio 준비물 — validation token

App Studio가 이 앱의 정확한 토큰을 주면 아래 둘 중 하나(또는 둘 다)에 넣으면 됩니다.

1. `index.html` `<head>` 주석 처리된 부분의 `content="PASTE_PI_APP_STUDIO_VALIDATION_TOKEN"`을 실제 토큰으로 바꾸고 주석 표시(`<!--` / `-->`)를 제거.
2. 같은 문자열을 **개행 없이** `pi-app-validation.txt` 파일로 저장해 `index.html` 옆에 둠 (NC Ally Web이 쓴 방식).

> NC Ally Web의 토큰(`piappstudio-Nq7Tw…`)은 이 앱의 토큰이 아니므로 재사용하지 않았습니다. 발행 흐름에서 받은 토큰을 넣어야 합니다.

## 검증 (실행한 것)

- JS 문법: 인라인 스크립트 3개 추출 후 `node --check` → 모두 통과 (본문 앱 스크립트는 공유 문구 6곳 외 변경 없음).
- 렌더: Playwright Chromium headless, 390×844(@2x), `http://127.0.0.1` 로컬 서버(실제 https와 같은 보안 컨텍스트).
  - 1화면·2화면·3화면·설정 모두 표시, 가로 넘침 없음(`scrollWidth 390`), 학교안심 그림일기 폰트 로드, 보이는 이미지 깨짐 없음.
  - `pageerror` 0건, console error 0건, 실패한 요청 0건 (SDK 자체 `SDKMessaging instantiated…` log 1줄만).
  - 3화면 **💬 가족에게 공유** 버튼 → `navigator.share` 없는 환경에서 PNG(`톡톡그림일기-편지-2026-12-27.png`) 자동 저장 + 안내 모달 확인.
  - 일반 브라우저에서 로그인 시도 시: `Pi Browser에서만 Pi 로그인을 할 수 있어요`만 표시(대기·오류 없음).
  - Pi Browser UA(`PiBrowser/1.17.1`) 컨텍스트: `inPiBrowser=true`, `Pi.init` 성공, 자동 로그인 시도로 `Pi 연결 중… (최대 3분)` 표시 확인 (실제 Pi 호스트가 없어 허용 응답은 실기기에서 확인 필요).
  - IndexedDB 이름 `toktok_diary_db_v1` 확인, 저장소에 Pi 관련 키 없음.

## 다음 단계 (아직 안 함)

1. GitHub 공개 저장소 생성(예: `toktok-diary-pi`) → `index.html`·`logo-1024.png`(·`pi-app-validation.txt`) push → Pages 켜기.
2. Pi App Studio → `Use External AI (FREE)` → 앱 이름·카테고리·로고 등록 → 앱 링크 입력 → Verify My App.
3. 받은 validation token을 위 1/2번 방식으로 넣고 재배포.
4. Pi Browser(폰) 또는 Pi Desktop에서 열어 `Pi.authenticate` 허용 → 설정·저장 카드에서 `Pi Network 연결됨 · @아이디` 확인.
