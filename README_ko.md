<p align="center">
  <img src="frontend/public/images/logo.svg" alt="Portfolio 로고" width="320">
</p>

<p align="center">
  <a href="README_en.md">English</a> | 한국어 | <a href="README_ja.md">日本語</a>
</p>

# Portfolio

## 프로젝트 개요
글과 사진을 올리고 다른 회원을 팔로우하며, AI와 대화할 수 있는 웹 서비스입니다. 프론트엔드는 Next.js, 백엔드는 Django, 데이터베이스는 PostgreSQL을 사용하며 한국어, 일본어, 영어를 지원합니다.

## 서비스 URL
https://frontend-399662011617.asia-northeast1.run.app

## 주요 기능
- **회원**: 이메일 인증번호를 이용한 가입, 로그인과 로그아웃, 비밀번호 찾기(이메일, 핸드폰 번호로 계정 조회)
- **게스트**: 계정 없이 전체 공개 게시글 조회와 AI 채팅 사용
- **프로필**: 프로필 사진과 닉네임 편집, 다른 회원의 프로필 보기
- **게시판**: 글과 사진(최대 10장) 작성, 수정, 삭제, 공개 범위(전체 / 팔로워) 선택
- **팔로우**: 팔로우와 언팔로우, 팔로워 공개 글 보기
- **AI 채팅**: 대화를 저장하지 않는 단일 대화창, 마크다운 답변
- **다국어**: ko, ja, en

쇼츠 메뉴는 아직 구현 전이라 비활성 상태입니다. 자세한 동작은 [화면별 상세 동작](docs/ko/FEATURES.md)을 참고하세요.

## 기술 스택
| 구분 | 기술 |
|---|---|
| 프론트엔드 | TypeScript 6.0, Next.js 16.4.6 (App Router), React 19.3.1, Sass (SCSS Modules), next-intl 4, react-markdown 10, ESLint 9 |
| 백엔드 | Python 3.12, Django 5.2, Django REST Framework 3.16, Pillow 13, django-cors-headers, Poetry |
| 배포용 서버, 저장소 | gunicorn, WhiteNoise, django-storages (S3) |
| 데이터베이스 | PostgreSQL 16.2 (개발), Supabase (배포), pgAdmin 8.8 |
| 인프라 | Docker, Docker Compose, Google Cloud Run, Tailscale |

## 실행 환경
- Docker, Docker Compose
- Git

Node.js 26과 Python 3.12.2는 Docker 이미지에 포함되어 있어 따로 설치하지 않습니다. 메일 발송에는 Gmail 계정이, AI 채팅에는 `mlx_lm.server`를 실행하는 Mac mini와 Tailscale이 필요합니다.

## 설치 방법
1. 저장소를 받습니다.
   ```bash
   git clone <repository-url>
   cd next_project
   ```
2. 환경 변수 파일 4개를 만듭니다. Git에 포함되지 않으므로 직접 만들어야 합니다. 값은 [환경변수](#환경변수)를 참고하세요.
   - `.env.db`
   - `.env.pgadmin`
   - `backend/.env.dev` (`backend/env.example`을 복사해 작성)
   - `frontend/.env`
3. 이미지를 빌드합니다. 의존성은 이때 설치됩니다.
   ```bash
   docker-compose build
   ```

## 환경변수
아래 값은 예시입니다. `<...>`는 직접 정한 값으로 바꾸고, 실제 비밀번호는 Git이나 문서에 남기지 않습니다. 값을 바꾼 뒤에는 `docker-compose up -d <서비스 이름>`으로 컨테이너를 다시 만들어야 적용됩니다(재시작만으로는 적용되지 않음).

### 데이터베이스 (`.env.db`)
```bash
POSTGRES_DB=next_project_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<DB 비밀번호>
```

### pgAdmin (`.env.pgadmin`)
```bash
PGADMIN_DEFAULT_EMAIL=<로그인 이메일>
PGADMIN_DEFAULT_PASSWORD=<로그인 비밀번호>
```

### 백엔드 (`backend/.env.dev`)
```bash
DEBUG=True
SECRET_KEY=<임의의 긴 문자열>
ALLOWED_HOSTS=localhost,127.0.0.1,backend-dev
DATABASE_URL=postgresql://postgres:<DB 비밀번호>@db-dev:5432/next_project_db
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
FRONTEND_URL=http://localhost:3000
```

| 변수 | 역할 |
|---|---|
| `DEBUG` | 개발용 디버그 모드 |
| `SECRET_KEY` | Django 비밀 키 |
| `ALLOWED_HOSTS` | 접속을 허용할 호스트 이름 |
| `DATABASE_URL` | DB 연결 주소 |
| `CORS_ALLOWED_ORIGINS` | API 요청을 허용할 프론트엔드 주소 |
| `FRONTEND_URL` | 재설정 링크에 담는 주소 |

메일, 관리자 계정, AI 채팅 변수는 아래에서 설명합니다. 전체 항목은 [`backend/env.example`](backend/env.example), 배포 환경의 변수는 [배포 문서](docs/ko/DEPLOYMENT.md)를 참고하세요.

### 프론트엔드 (`frontend/.env`)
```bash
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:8000/api
SERVER_API_URL=http://backend-dev:8000/api
NEXT_PUBLIC_APP_NAME=Portfolio
```

| 변수 | 역할 |
|---|---|
| `NODE_ENV` | Node.js 실행 모드 |
| `NEXT_PUBLIC_API_URL` | 브라우저가 호출하는 API 주소 |
| `NEXT_PUBLIC_APP_NAME` | 서비스 이름 |
| `SERVER_API_URL` | 화면을 만들기 전에 서버가 세션을 확인하려고 호출하는 API 주소 |

### 메일 발송 (Gmail)
가입 인증번호와 재설정 링크는 SMTP로 실제 발송합니다. Google 계정에서 2단계 인증을 켜고 앱 비밀번호를 발급한 뒤 `backend/.env.dev`에 입력합니다.

```bash
EMAIL_HOST_USER=<보내는 Gmail 주소>
EMAIL_HOST_PASSWORD=<앱 비밀번호>
DEFAULT_FROM_EMAIL=<보내는 Gmail 주소>
```

개발 환경의 재설정 링크는 `FRONTEND_URL`(기본 `http://localhost:3000`)을 가리키므로 개발 PC에서만 열립니다. 자동 테스트는 실제 메일을 보내지 않습니다.

### 관리자 계정
`backend/.env.dev`에 세 값을 입력합니다.

```bash
DJANGO_SUPERUSER_USERNAME=<아이디>
DJANGO_SUPERUSER_EMAIL=<이메일>
DJANGO_SUPERUSER_PASSWORD=<비밀번호>
```

컨테이너를 시작할 때 같은 아이디의 계정이 없으면 생성합니다. 하나라도 비어 있으면 계정 없이 서버만 시작합니다. 이미 있는 계정은 변경하지 않으므로, 비밀번호는 아래 명령으로 바꿉니다.

```bash
docker-compose exec backend-dev python manage.py changepassword <아이디>
```

### AI 채팅 (Mac mini 연결)
Django가 Tailscale로 Mac mini의 `mlx_lm.server`에 접속합니다. Mac mini와 개발 PC가 같은 Tailscale 네트워크에 있어야 합니다.

> **보안 주의**: `mlx_lm.server`는 토큰을 확인하지 않습니다. 접근할 수 있는 기기는 누구나 AI를 사용할 수 있으므로, Tailscale ACL로 8080 포트를 사용할 기기만 허용하세요.

1. Mac mini에서 Tailscale IP를 확인합니다.
   ```bash
   tailscale ip -4
   ```
2. 그 IP로 AI 서버를 실행합니다. `0.0.0.0`은 Wi-Fi 등 다른 네트워크에도 열리므로 사용하지 않습니다.
   ```bash
   export HF_HUB_OFFLINE=1
   mlx_lm.server --model ./models/qwen3-8b-4bit --host <Mac mini Tailscale IP> --port 8080
   ```
3. `backend/.env.dev`에 입력합니다. `AI_CHAT_API_TOKEN`과 `AI_CHAT_HTTP_PROXY`는 비워 둡니다.
   ```bash
   AI_CHAT_BASE_URL=http://<Mac mini Tailscale IP>:8080
   AI_CHAT_API_TOKEN=
   AI_CHAT_MODEL=default_model
   ```
4. `docker-compose up -d backend-dev`로 컨테이너를 다시 만듭니다.
5. 연결을 확인합니다. `200`이 나오면 연결된 것입니다.
   ```bash
   docker-compose exec backend-dev python -c "import urllib.request as r; print(r.urlopen('http://<Mac mini Tailscale IP>:8080/v1/models', timeout=10).status)"
   ```

`AI_CHAT_BASE_URL`이 비어 있으면 AI 채팅은 답변을 받지 못합니다. 답변은 스트리밍으로 표시합니다. AI 서버에서 아무것도 오지 않을 때 기다리는 시간은 `AI_CHAT_TIMEOUT`(기본 60초), 답변 전체의 최대 시간은 `AI_CHAT_MAX_SECONDS`(기본 240초), 답변 길이는 `AI_CHAT_MAX_TOKENS`(기본 1024)로 조정합니다.

## 실행 방법
```bash
docker-compose up -d          # 전체 시작
docker-compose logs -f        # 로그 확인
docker-compose down           # 중지
```

백엔드는 시작할 때 마이그레이션과 개발 서버를 자동으로 실행하고, 프론트엔드는 `npm run dev`를 실행합니다.

| 서비스 | 주소 |
|---|---|
| 프론트엔드 | http://localhost:3000 |
| 백엔드 API | http://localhost:8000/api |
| Django 관리자 | http://localhost:8000/admin |
| pgAdmin | http://localhost:5050 |

- 프론트엔드는 `localhost`로 접속하세요. `127.0.0.1`로 접속하면 로그인이 유지되지 않습니다.
- pgAdmin에서 DB를 등록할 때는 호스트 `db-dev`, 포트 `5432`와 `.env.db`의 값을 사용합니다.

## 시스템 아키텍처
```text
[개발] 브라우저 → Next.js(:3000)
       브라우저 → Django(:8000) → PostgreSQL
                                 └ Tailscale → Mac mini(mlx_lm.server)

[배포] 브라우저 → Cloud Run(Next.js) ─ /api 전달 → Cloud Run(Django) → Supabase(DB, 사진)
                                                    └ Tailscale → Mac mini(mlx_lm.server)
```

## 프로젝트 구조
```text
next_project/
├── backend/              # Django 백엔드
│   ├── apps/             # auth(회원), feed(게시글, 팔로우), ai_chat(AI 채팅)
│   ├── common/           # 공통 API
│   └── config/           # 설정, 최상위 URL
├── frontend/             # Next.js 프론트엔드
│   ├── public/           # 정적 파일
│   └── src/              # app(화면), components, api, i18n, styles, validation
├── docs/                 # 상세 문서 (ko, en, ja)
└── docker-compose.yml    # 개발 환경 구성
```

전체 구조는 [백엔드 README](backend/README.md), [프론트엔드 README](frontend/README.md)를 참고하세요.

## 테스트 방법
```bash
# 백엔드 테스트
docker-compose exec backend-dev python manage.py test

# 프론트엔드 린트 (자동 테스트는 없음)
docker-compose exec frontend-dev npm run lint
```

## 관련 문서
- [API](docs/ko/API.md)
- [화면별 상세 동작](docs/ko/FEATURES.md)
- [개발 가이드](docs/ko/DEVELOPMENT.md)
- [배포](docs/ko/DEPLOYMENT.md)
- [백엔드 구조](backend/README.md)
- [프론트엔드 구조](frontend/README.md)
