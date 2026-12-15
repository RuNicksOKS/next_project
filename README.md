## 현재 프론트엔드 폴더 구조

> `node_modules/`, `.next/`, `tsconfig.tsbuildinfo` 같은 설치·빌드 산출물은 제외했습니다.

# Next Project

Next.js 프론트엔드와 Django 백엔드, PostgreSQL 데이터베이스를 사용하는 풀스택 웹 애플리케이션입니다.


## 기술 스택

### 프론트엔드
- **Next.js 16.4.6** (App Router) - React 프레임워크
- **React 19.3.1** - UI 라이브러리
- **TypeScript 6.0** - 타입 안전성
- **Sass (SCSS) 1.108** - CSS Modules 기반 스타일링
- **next-intl 4.16** - 다국어 (ko, ja, en)
- **react-markdown 10.1** - AI 채팅 응답의 마크다운(목록, 코드블록 등) 표시
- **ESLint 9** - 코드 품질 관리
- **Node.js 26** - 실행 환경 (Docker 이미지 기준)

### 백엔드
- **Python 3.12** - 실행 환경
- **Django 5.2** - Python 웹 프레임워크
- **Django REST Framework 3.16** - API 개발
- **Poetry** - Python 의존성 관리
- **psycopg2-binary** - PostgreSQL 어댑터
- **Pillow 13** - 프로필 사진 이미지 처리
- **django-cors-headers** - CORS 허용 출처 설정

### 데이터베이스
- **PostgreSQL 16.2** - 관계형 데이터베이스
- **pgAdmin 8.8** - 데이터베이스 관리 도구

### 인프라
- **Docker & Docker Compose** - 컨테이너화
- **Multi-stage Docker builds** - 최적화된 이미지 빌드

## 빠른 시작

### 사전 요구사항
- Docker & Docker Compose
- Git

### 설치 및 실행

1. **저장소 클론**
   ```bash
   git clone <repository-url>
   cd next_project
   ```

2. **환경 변수 설정**
   ```bash
   # 각 환경 변수 파일이 이미 설정되어 있습니다
   # 필요에 따라 값들을 수정하세요
   ```

3. **Docker Compose로 전체 스택 실행**
   ```bash
   docker-compose up --build
   ```

4. **서비스 접속**
   - **프론트엔드**: http://localhost:3000
   - **백엔드 API**: http://localhost:8000
   - **Django 관리자**: http://localhost:8000/admin
   - **pgAdmin**: http://localhost:5050

## 개발 환경 설정

### 백엔드 개발

1. **백엔드 컨테이너 접속**
   ```bash
   docker-compose exec backend-dev bash
   ```

2. **Django 명령어 실행**
   ```bash
   # 마이그레이션
   python manage.py makemigrations
   python manage.py migrate
   
   # 슈퍼유저 생성
   python manage.py createsuperuser
   
   # 개발 서버 실행
   python manage.py runserver 0.0.0.0:8000
   ```

### 프론트엔드 개발

1. **프론트엔드 컨테이너 접속**
   ```bash
   docker-compose exec frontend-dev bash
   ```

2. **개발 명령어**
   ```bash
   # 의존성 설치
   npm install
   
   # 개발 서버 실행
   npm run dev
   
   # 빌드
   npm run build
   
   # 린트 검사
   npm run lint
   ```

## API 엔드포인트

### 기본 API
- `GET /api/test/hello/` - Hello World API
- `GET /api/test/health/` - 헬스 체크 API
- `POST /api/test/send_verification_email/` - 가입 인증번호 전송 (`email` / IP당 시간당 5회, 초과 시 429)
- `POST /api/test/signup/` - 회원가입 (`email`, `password`, `confirmPassword`, `username`(이름), `nickname`, `gender`, `birthDate`, `country`, `phone`, `verification_code` / 성공 201, 실패 400)
  - 인증번호는 이 API에서만 확인합니다. 가입에 성공하면 바로 폐기하며, 5번 틀려도 폐기합니다(`code`: `too_many_attempts`). 폐기 후에는 인증번호를 다시 받아야 합니다.
- `POST /api/test/login/` - 로그인 API (`email`, `password` / JSON만 허용 / 성공 200, 불일치 401, 입력 누락 400, JSON이 아니면 415 / IP당 1분에 5회(성공 포함), 초과 시 429)
- `GET /api/test/me/` - 로그인한 본인 정보와 CSRF 토큰 (`user`, `csrf_token` / 비로그인 401)
- `POST /api/test/logout/` - 로그아웃 (`X-CSRFToken` 헤더 필수 / 성공 200, 비로그인 401, CSRF 검사 실패 403)
- `POST /api/test/profile/image/` - 본인 프로필 사진 변경 (multipart의 `image` / `X-CSRFToken` 헤더 필수 / JPG, PNG, WebP, 15MB 이하 / 성공 200, 실패 400(`code`: `file_required`, `file_too_large`, `invalid_image`), 비로그인 401, CSRF 검사 실패 403)
- `DELETE /api/test/profile/image/` - 본인 프로필 사진 삭제 (`X-CSRFToken` 헤더 필수)
  - 두 요청을 합해 회원당 시간당 20회, 초과 시 429
  - `login`, `me` 응답의 `user.user_code`는 유저코드, `user.profile_image_url`은 사진 주소이며, 사진이 없으면 `null`
- `PATCH /api/test/profile/nickname/` - 본인 닉네임 변경 (JSON `nickname` / `X-CSRFToken` 헤더 필수 / 가입과 같은 규칙, 중복 허용 / 성공 200, 실패 400(`code`: `invalid_nickname`), 비로그인 401, CSRF 검사 실패 403, 회원당 시간당 20회 초과 시 429)
- `POST /api/test/posts/` - 게시글 작성 (multipart의 `content`(최대 2000자), `visibility`(`public` 기본값 / `followers`), `images`(최대 10장) / `X-CSRFToken` 헤더 필수 / 글과 사진 중 하나 이상 필요 / 사진은 JPG, PNG, WebP 장당 15MB 이하 / 성공 201, 실패 400(`code`: `empty_post`, `content_too_long`, `too_many_images`, `invalid_visibility`, `file_too_large`, `invalid_image`), 비로그인 401, CSRF 검사 실패 403, 회원당 시간당 30회 초과 시 429)
- `PATCH /api/test/posts/<id>/` - 본인 게시글 수정 (multipart의 `content`, `visibility`, `remove_image_ids`(삭제할 사진 번호, 여러 개 가능), `images`(추가할 사진) / 요청에 없는 값은 바꾸지 않음 / `X-CSRFToken` 헤더 필수 / 수정 후 최종 사진 10장 이하, 글과 사진 중 하나 이상 필요 / 성공 200, 실패 400(`code`: 작성과 같은 코드와 `invalid_image_id`), 본인 글이 아니거나 없는 글 404, 비로그인 401, CSRF 검사 실패 403)
- `DELETE /api/test/posts/<id>/` - 본인 게시글 삭제 (`X-CSRFToken` 헤더 필수 / 사진 행과 파일도 함께 삭제 / 본인 글이 아니거나 없는 글 404)
  - 수정과 삭제를 합해 회원당 시간당 60회, 초과 시 429
  - 게시글 응답의 `edited_at`은 마지막 수정 시각이며 수정한 적이 없으면 `null`입니다.
  - 게시글 응답의 `images`는 `[{id, url}]` 형식이며, `id`를 `remove_image_ids`에 담아 사진을 삭제합니다.
- `GET /api/test/feed/?page=1` - 게시판 게시글 목록 (로그인 필요 / 모든 회원의 전체 공개 글, 본인 글, 팔로우하는 회원의 팔로워 공개 글을 최신순 12개씩, `has_next` 포함 / 비로그인 401)
- `GET /api/test/users/<user_code>/profile/` - 회원 프로필 요약 (비로그인 가능 / `user`(id, user_code, nickname, profile_image_url만), `post_count`(조회자에게 공개된 글만), `follower_count`, `following_count`, `is_me`, `is_following` / 없는 회원 404)
- `GET /api/test/users/<user_code>/posts/?page=1` - 회원의 게시글 목록 (비로그인 가능 / 최신순 12개씩, `has_next` 포함 / 없는 회원 404)
  - 공개 규칙: 전체 공개 글은 누구나, 팔로워 공개 글은 작성자 본인과 작성자를 팔로우한 회원만 볼 수 있습니다.
- `POST /api/test/chat/` - AI 채팅 (JSON `messages`: `[{role, content}]`, `role`은 `user` 또는 `assistant`, 마지막은 `user` / `X-CSRFToken` 헤더 필수 / 메시지당 4000자 이하, 최대 100개 / 대화는 저장하지 않으며 서버가 최근 20개, 12,000자 이내로 줄여 AI에 전달 / 성공 200(`reply`: 마크다운 형식의 답변), 실패 400(`code`: `invalid_messages`, `message_too_long`), 비로그인 401, CSRF 검사 실패 403, 이전 요청 처리 중 409(`chat_in_progress`), 회원당 분당 20회 초과 시 429, 대기 시간 안에 AI 서버 자리가 나지 않으면 503(`ai_busy`), AI 서버에서 답변을 받지 못하면 502(`ai_unavailable`))
  - AI 서버에는 전체 동시 처리 1건(`AI_CHAT_MAX_CONCURRENT`)만 보내고, 나머지는 최대 30초(`AI_CHAT_QUEUE_WAIT_SECONDS`) 기다립니다. 회원당 동시 요청은 1건입니다. 이 제한은 서버 프로세스 단위라 프로세스를 여러 개 띄우면 각각 적용됩니다.
- `POST /api/test/users/<user_code>/follow/` - 팔로우, `DELETE`는 언팔로우 (`X-CSRFToken` 헤더 필수 / 반복 요청은 오류 없이 200, 응답에 `is_following`, `follower_count` / 자기 자신 400(`cannot_follow_self`), 없는 회원 404, 비로그인 401, 회원당 시간당 60회 초과 시 429)
- `POST /api/test/lookup_reset_accounts/` - 번호로 가입 이메일 조회 (`country`, `phone` / 가린 이메일과 5분간 유효한 `selection` 목록, IP당 시간당 10회)
- `POST /api/test/request_password_reset/` - 재설정 링크 전송 (`email` 또는 `selection` 중 하나, IP당 시간당 5회)
  - `email` 방식은 가입 여부와 관계없이 같은 성공 응답을 반환
- `POST /api/test/reset_password/` - 새 비밀번호 설정 (`token`, `new_password`, `confirm_password` / 링크는 1시간 유효, 1회 사용)

가입 인증번호와 재설정 링크는 모든 환경에서 SMTP로 실제 발송합니다. 설정 방법은 아래 [메일 발송 설정](#메일-발송-설정-gmail)을 참고하세요.

요청 횟수는 서버 프로세스의 메모리 캐시에 기록됩니다. 운영에서 프로세스를 여러 개 실행하면 공유 캐시를 설정해야 하고, 프록시(nginx)를 두면 `NUM_PROXIES` 설정을 변경해야 합니다.

### 로그인 유지
- Django 세션(DB 저장)을 사용합니다. 세션 쿠키는 HttpOnly, SameSite=Lax이고, 로그인 시점부터 2주 동안 유지됩니다. `stg`, `prod`에서는 HTTPS로만 전송합니다.
- 비밀번호를 재설정하면 해당 계정의 기존 로그인은 모두 해제됩니다.
- 로그인이 필요한 API는 `MemberSessionAuthentication`과 `IsAuthenticated`를 지정합니다 (GET 외의 요청에는 CSRF 검사 적용). CSRF를 허용하는 출처는 `CORS_ALLOWED_ORIGINS`와 같습니다.
- 프론트엔드는 `fetch`에 `credentials: "include"`를 지정해야 합니다. 개발 환경에서는 `http://localhost:3000`으로 접속하세요. `127.0.0.1`로 접속하면 API(`localhost:8000`)와 다른 사이트가 되어 로그인이 유지되지 않습니다.

### 유저코드
- 회원마다 가입할 때 서버가 고유한 유저코드(`user_code`)를 한 번만 부여합니다. 헷갈리는 문자(`0`, `O`, `1`, `l`, `I`)를 뺀 영문자와 숫자 10자리 무작위 값이며, DB의 unique 제약으로 중복을 막습니다.
- 요청값으로 지정하거나 수정할 수 없고, 관리자 화면에서는 읽기 전용으로 표시됩니다. 기존 회원은 마이그레이션(`api.0008`)에서 일괄 부여했습니다.
- `login`, `me`와 프로필, 게시글 응답의 회원 정보에 `user_code`가 포함되며, 프로필 주소와 `/api/test/users/<user_code>/...` API가 이 값을 사용합니다.

### 프로필 사진
- 개인계정 화면의 원형 이미지를 누르면 "편집", "삭제" 메뉴가 나옵니다(모바일은 화면 아래에 표시하며, 어두운 배경을 누르면 닫힘). 삭제는 확인창을 거칩니다. 사진이 없으면 흐릿한 사람 모양을 표시하고 "편집"만 나옵니다.
- 서버가 가운데를 정사각형으로 잘라 최대 512×512 WebP로 저장하며, 촬영 위치 등 원본의 부가 정보는 남기지 않습니다. 가로×세로가 5천만 화소를 넘는 사진은 거부합니다.
- DB에는 상대 경로만, 파일은 `backend/media/profile/`에 저장합니다. DB 백업에는 사진이 포함되지 않습니다. 사진을 바꾸거나 삭제하면 이전 파일도 지웁니다. 관리자 화면에서 계정을 삭제할 때는 파일이 남습니다.
- 사진 파일은 로그인 없이도 주소를 아는 사람이 볼 수 있습니다.
- Django가 파일을 제공하는 것은 `DEBUG=True`일 때뿐입니다. 배포 전에 S3 같은 저장소(`STORAGES` 설정) 또는 웹 서버의 `/media/` 제공 설정이 필요합니다.
- Pillow가 추가되었으므로 기존 환경은 `docker-compose build backend-dev` 후 `docker-compose up -d backend-dev`를 실행합니다.

### 닉네임 편집
- 개인계정 화면의 닉네임 옆 연필 아이콘을 누르면 편집창이 나옵니다. 회원가입과 같은 규칙으로, 2~20자의 글자, 숫자, 밑줄(_)과 글자 사이 띄어쓰기 한 칸을 사용할 수 있습니다(전각 공백은 일반 공백으로 바꾸고, 앞뒤 공백은 자동 제거). 모바일에서 긴 닉네임은 `…`로 줄여 표시합니다.

### 화면 이동
- 로그인에 성공하면 개인계정 화면 `/{언어}/profile`로 이동합니다.
- 비로그인 상태로 개인계정 화면에 들어오면 로그인 화면으로, 로그인 상태로 로그인 화면에 들어오면 개인계정 화면으로 이동합니다.
- 다른 회원의 프로필은 `/{언어}/profile/{유저코드}`입니다(닉네임은 중복될 수 있어 유저코드를 사용). 회원 번호나 형식이 틀린 코드는 404입니다. 로그인하지 않아도 볼 수 있고, 본인 번호이면 `/{언어}/profile`로 이동합니다.

### 게시판
- 게시판(`/{언어}/feed`)은 모든 회원의 전체 공개 글, 내 글, 내가 팔로우하는 회원의 팔로워 공개 글을 최신순으로 카드 형태로 보여줍니다. 12개씩 불러오고 "더 보기"로 이어서 불러옵니다.
- 카드의 작성자를 누르면 그 회원의 프로필로 이동하며, 내 글이면 내 프로필로 이동합니다. 사진이 여러 장이면 좌우로 드래그(터치 스와이프, 마우스 드래그)해 넘겨 보며, 스크롤바 대신 사진 개수만큼의 동그란 표시로 현재 위치를 알려 줍니다. 같은 사진 넘김(`ImageCarousel`)을 피드 게시글 보기와 프로필 게시글 상세에도 씁니다.
- 상단 왼쪽의 `+` 버튼을 누르면 "새 글 작성"과 "내 게시글 관리" 메뉴가 열립니다(바깥을 누르거나 Esc로 닫음). 새 글 작성에 성공하거나 관리 창에서 수정·삭제하면 게시판을 처음부터 다시 불러옵니다.
- "내 게시글 관리" 창은 내가 쓴 글을 공개 범위와 관계없이 모두 보여주고, 글의 썸네일·요약 부분을 누르면 게시판에 올라온 모양 그대로 보여주는 창이 열립니다. 글마다 "수정", "삭제"(확인창을 거침)도 할 수 있습니다. 수정 창에서는 글, 공개 범위를 바꾸고 기존 사진을 빼거나 새 사진을 추가할 수 있습니다(최종 10장까지, 사진 순서 변경은 없음). 제목 문구는 없고 정가운데에 로고가 표시되며, 로고는 `frontend/public/images/logo.svg`를 교체하면 바뀝니다(현재는 임시 자리표시 이미지).
- 비로그인 상태로 들어오면 로그인 화면으로 이동합니다.

### 게시글과 팔로우
- 게시판의 `+` 버튼으로 글과 사진(최대 10장)을 올립니다(프로필 화면에서는 작성, 수정, 삭제를 하지 않음). 글만, 사진만, 둘 다 가능하며 공개 범위(전체 공개 / 팔로워에게만 공개)를 선택합니다.
- 게시물 격자의 칸을 누르면 사진 전체와 글을 볼 수 있는 상세 창이 열립니다. 12개씩 불러오고 "더 보기"로 이어서 불러옵니다.
- 사진은 서버가 긴 변 최대 1440px(비율 유지) WebP로 변환해 `backend/media/posts/`에 저장하며, 촬영 위치 등 부가 정보는 남기지 않습니다. 사진 파일은 로그인 없이도 주소를 아는 사람이 볼 수 있으므로 팔로워 공개 글의 사진 주소가 유출되면 열람될 수 있습니다.
- 다른 회원의 프로필에서 팔로우/언팔로우할 수 있고, 팔로우하면 그 회원의 팔로워 공개 글이 보입니다.
- 프로필에서 게시물 칸을 누르면 사진 전체와 글을 보는 상세 창이 열리며, 프로필에서는 게시글을 수정하거나 삭제할 수 없습니다(게시판의 "내 게시글 관리"에서 함).
- 사진을 빼거나 게시글을 삭제하면 저장소의 사진 파일도 함께 지우며, 본인 글이 아니면 존재 여부를 알 수 없도록 404로 응답합니다.
- 수정에 성공하면 수정 시각(`edited_at`)을 기록하고(같은 값으로 저장해도 기록), 수정한 글은 프로필 상세 창, 게시판 카드, 내 게시글 관리 창의 날짜·시간 아래에 "수정됨"을 표시합니다. 수정 이력(이전 내용)은 남기지 않습니다.
- 로그인 후 화면의 공통 메뉴(`components/layout/MainNav`)는 게시판(`/{언어}/feed`), 쇼츠, AI챗, 프로필 순서입니다. 모바일은 하단, 태블릿·PC는 왼쪽에 표시합니다.
- 쇼츠는 페이지를 만들기 전이라 메뉴가 비활성 상태입니다.
- AI챗(`/{언어}/chat`)은 로그인한 회원이 쓰는 단일 대화창입니다. Enter로 전송, Shift+Enter로 줄바꿈하며, AI 응답은 한 번에 표시하고 마크다운(목록, 코드블록 등)으로 렌더링합니다. 비로그인이면 로그인 화면으로 이동합니다.
  - 대화 내용은 화면에만 있고 서버에 저장하지 않습니다. 페이지를 떠나거나 새로고침하면 초기화되며, 메시지를 보낼 때마다 현재 대화 전체를 함께 보냅니다(서버는 최근 20개, 12,000자 이내로 줄여 AI에 전달). 이후 기억 기능을 추가할 예정입니다.
  - 연결 구조: 프론트엔드 → Django(`POST /api/test/chat/`) → Mac mini의 프록시(토큰 확인) → `mlx_lm.server`(Qwen3-8B 4bit). 브라우저는 AI 서버에 직접 접속하지 않습니다.
  - 화면의 오류 안내: 요청 횟수 초과(429), 이전 답변 작성 중(409), 사용자가 많음(503), 그 외 실패(502, 연결 오류 등)
- 로그아웃 버튼은 개인계정 화면 오른쪽 상단에 있습니다.

### Django 관리자
- `GET /admin/` - Django 관리자 인터페이스
  - 기본 계정은 없습니다. 아래 [관리자 계정 설정](#관리자-계정-설정)을 참고하세요.

### 관리자 계정 설정
1. `backend/.env.dev`에 아래 세 값을 직접 정해 입력합니다. 실제 비밀번호는 Git이나 문서에 남기지 않습니다.
   ```bash
   DJANGO_SUPERUSER_USERNAME=
   DJANGO_SUPERUSER_EMAIL=
   DJANGO_SUPERUSER_PASSWORD=
   ```
2. `docker-compose up -d backend-dev`로 컨테이너를 다시 만듭니다.

컨테이너를 시작할 때 같은 아이디의 계정이 없으면 생성합니다. 세 값 중 하나라도 비어 있으면 계정을 만들지 않고 서버만 시작합니다. 이미 있는 계정은 변경하지 않으므로, 비밀번호는 아래 명령으로 바꿉니다.

```bash
docker-compose exec backend-dev python manage.py changepassword <아이디>
```

## 데이터베이스 관리

### pgAdmin 접속
- **URL**: http://localhost:5050
- **이메일**: admin@admin.com
- **비밀번호**: admin123

### 데이터베이스 연결 정보
- **호스트**: db-dev
- **포트**: 5432
- **데이터베이스**: next_project_db
- **사용자**: postgres
- **비밀번호**: postgres123

## 환경 변수

### 데이터베이스 (.env.db)
```bash
POSTGRES_DB=next_project_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres123
```

### pgAdmin (.env.pgadmin)
```bash
PGADMIN_DEFAULT_EMAIL=admin@admin.com
PGADMIN_DEFAULT_PASSWORD=admin123
```

### 백엔드 (backend/.env)
```bash
DEBUG=1
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://postgres:postgres123@db-dev:5432/next_project_db
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### 메일 발송 설정 (Gmail)
1. Google 계정에서 2단계 인증을 켜고 앱 비밀번호를 발급합니다.
2. `backend/.env.dev`에 아래 값을 입력합니다 (전체 항목은 `backend/env.example` 참고). 실제 비밀번호는 Git에 올리지 않습니다.
   ```bash
   EMAIL_HOST_USER=보내는계정@gmail.com
   EMAIL_HOST_PASSWORD=앱_비밀번호
   DEFAULT_FROM_EMAIL=보내는계정@gmail.com
   ```
3. `docker-compose up -d backend-dev`로 컨테이너를 다시 만듭니다 (재시작만으로는 적용되지 않음).

재설정 링크의 주소는 `FRONTEND_URL`(기본 `http://localhost:3000`)이므로 개발 PC에서만 열립니다. 자동 테스트(`manage.py test`)는 실제 메일을 보내지 않습니다.

### AI 채팅 설정 (Mac mini AI 서버 연결)
인터넷이 없는 Mac mini에서 `mlx_lm.server`를 실행하고, Django가 내부망으로 접속합니다. 서버에는 인증이 없으므로 앞단에 토큰을 확인하는 프록시를 둡니다.

1. Mac mini에서 AI 서버를 자기 자신(`127.0.0.1`)에서만 받도록 실행합니다.
   ```bash
   export HF_HUB_OFFLINE=1
   mlx_lm.server --model ./models/qwen3-8b-4bit --host 127.0.0.1 --port 8080
   ```
2. 저장소의 `ai_server/proxy.py`를 Mac mini로 옮겨(USB, `scp` 등) 프록시를 실행합니다. 표준 라이브러리만 사용하므로 별도 설치가 필요 없습니다.
   ```bash
   export AI_PROXY_TOKEN=$(openssl rand -hex 32)   # 이 값을 기록해 두었다가 Django의 AI_CHAT_API_TOKEN에 같은 값으로 입력
   echo "$AI_PROXY_TOKEN"
   python3 proxy.py --host 0.0.0.0 --port 8081
   ```
   - 토큰이 맞는 요청 중 `POST /v1/chat/completions`, `GET /v1/models`만 `127.0.0.1:8080`(AI 서버)으로 전달하고, 그 밖의 경로는 404, 토큰이 틀리면 401입니다. 요청은 1MB, 응답은 8MB까지입니다.
   - 토큰은 실행 명령에 적지 않고 환경 변수(`AI_PROXY_TOKEN`, 16자 이상)로만 받습니다. 없거나 짧으면 실행되지 않습니다.
   - 옵션: `--host`(기본 `0.0.0.0`, Wi-Fi IP를 지정하면 그 주소에서만 접속을 받음), `--port`(기본 8081), `--upstream`(기본 `http://127.0.0.1:8080`), `--upstream-timeout`(기본 180초)
   - 테스트: `cd ai_server && python3 -m unittest`
   - Mac mini의 IP는 `ipconfig getifaddr <Wi-Fi 인터페이스>`로 확인합니다(인터페이스 이름은 `networksetup -listallhardwareports`). 공유기에서 이 IP를 고정하세요.
3. `backend/.env.dev`에 아래 값을 입력합니다 (전체 항목은 `backend/env.example` 참고). 토큰은 Git에 올리지 않습니다.
   ```bash
   AI_CHAT_BASE_URL=http://<Mac mini 내부망 IP>:8081
   AI_CHAT_API_TOKEN=프록시에_설정한_토큰
   AI_CHAT_MODEL=default_model
   ```
4. `docker-compose up -d backend-dev`로 컨테이너를 다시 만듭니다 (재시작만으로는 적용되지 않음).
5. Django 컨테이너 안에서 연결을 확인합니다.
   ```bash
   docker exec backend-container-dev python -c "import urllib.request as r; q=r.Request('http://<Mac mini 내부망 IP>:8081/v1/models', headers={'Authorization':'Bearer 토큰'}); print(r.urlopen(q, timeout=10).status)"
   ```
- `AI_CHAT_BASE_URL`이 비어 있으면 AI 채팅은 항상 "답변을 받지 못했습니다"로 응답합니다.
- 응답 대기 최대 시간 `AI_CHAT_TIMEOUT`(기본 120초), 최대 답변 길이 `AI_CHAT_MAX_TOKENS`(기본 1024)로 조정합니다.

### 프론트엔드 (frontend/.env)
```bash
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_APP_NAME=Next Project
```

## Docker 명령어

### 기본 명령어
```bash
# 전체 스택 시작
docker-compose up

# 백그라운드에서 시작
docker-compose up -d

# 특정 서비스만 시작
docker-compose up db-dev

# 전체 스택 중지
docker-compose down

# 볼륨까지 삭제
docker-compose down -v

# 모든 컨테이너 강제 종료
docker kill $(docker ps -q)

# 이미지 재빌드
docker-compose up --build

# 로그 확인
docker-compose logs -f [service-name]
```

### 개발용 명령어
```bash
# 백엔드 컨테이너 접속
docker-compose exec backend-dev bash

# 프론트엔드 컨테이너 접속
docker-compose exec frontend-dev bash

# 데이터베이스 컨테이너 접속
docker-compose exec db-dev psql -U postgres -d next_project_db
```

## 테스트

### 백엔드 테스트
```bash
docker-compose exec backend-dev python manage.py test
```

### 프론트엔드 테스트
```bash
docker-compose exec frontend-dev npm test
```

## 개발 가이드

### 새로운 API 엔드포인트 추가
1. 뷰 함수 추가
   - `auth`: `backend/apps/auth/<기능>/views.py` (예: `login/views.py`)
   - 그 외 앱: `backend/apps/<앱>/`에 기능별 파일을 만들어 추가 
2. `backend/apps/<앱>/urls.py`에 URL 패턴 추가
3. 필요시 `backend/apps/<앱>/models.py`에 모델 추가
4. 마이그레이션 실행: `python manage.py makemigrations && python manage.py migrate`
   - `auth` 앱은 라벨이 `api`이므로 앱을 지정할 때 `makemigrations api`처럼 사용

### 환경별 설정
`DJANGO_SETTINGS_MODULE` 환경 변수로 설정을 선택합니다.
- `config.settings.dev`: 개발 (`manage.py` 기본값)
- `config.settings.stg`: 스테이징 (`SECRET_KEY` 필수)
- `config.settings.prod`: 운영 (`wsgi.py`, `asgi.py` 기본값, `SECRET_KEY` 필수)

### 새로운 페이지 추가
1. `frontend/src/app/[locale]/(auth)/` 또는 `(main)/` 아래에 새 폴더 생성
2. `page.tsx` 파일 생성
3. 필요시 `layout.tsx` 파일 생성
4. 화면 전용 파일은 `_components`, `_services`, `_styles` 폴더에 둠 (폴더 구성 규칙은 `frontend/CLAUDE.md` 참고)

### 스타일링
- SCSS CSS Modules 사용 (`<이름>.module.scss`와 `_mobile`, `_tablet`, `_pc`)
- 전역 스타일은 `frontend/src/styles/globals.scss`에서 정의

## 보안 고려사항

- 환경 변수 파일들이 Docker 이미지에 포함되지 않음
- `.env` 파일들이 `.gitignore`에 포함됨
- `.dockerignore`로 민감한 파일 제외
- CORS 설정으로 프론트엔드 도메인만 허용

## 배포

### 프로덕션 환경 변수 설정
1. 각 `.env` 파일의 값들을 프로덕션용으로 변경
2. `SECRET_KEY`를 안전한 값으로 변경
3. `DEBUG=False`로 설정
4. 데이터베이스 연결 정보 업데이트

### Docker 이미지 빌드
```bash
# 프로덕션 이미지 빌드
docker-compose -f docker-compose.prod.yml build
```