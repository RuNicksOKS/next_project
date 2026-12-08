## 현재 프론트엔드 폴더 구조

> `node_modules/`, `.next/`, `tsconfig.tsbuildinfo` 같은 설치·빌드 산출물은 제외했습니다.

# Next Project

Next.js 프론트엔드와 Django 백엔드, PostgreSQL 데이터베이스를 사용하는 풀스택 웹 애플리케이션입니다.


## 기술 스택

### 프론트엔드
- **Next.js 15.5.2** - React 프레임워크
- **React 19.1.0** - UI 라이브러리
- **TypeScript** - 타입 안전성
- **Tailwind CSS 4** - CSS 프레임워크
- **ESLint** - 코드 품질 관리

### 백엔드
- **Django 5.2.6** - Python 웹 프레임워크
- **Django REST Framework 3.16.1** - API 개발
- **Poetry** - Python 의존성 관리
- **psycopg2-binary** - PostgreSQL 어댑터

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
  - `login`, `me` 응답의 `user.profile_image_url`은 사진 주소이며, 사진이 없으면 `null`
- `PATCH /api/test/profile/nickname/` - 본인 닉네임 변경 (JSON `nickname` / `X-CSRFToken` 헤더 필수 / 가입과 같은 규칙, 중복 허용 / 성공 200, 실패 400(`code`: `invalid_nickname`), 비로그인 401, CSRF 검사 실패 403, 회원당 시간당 20회 초과 시 429)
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
- 게시물, 팔로우 기능은 구현 전이라 항목별 수는 0으로 표시됩니다.
- 로그인 후 화면의 공통 메뉴(`components/layout/MainNav`)는 게시판(`/{언어}/feed`), 쇼츠, AI챗, 프로필 순서입니다. 모바일은 하단, 태블릿·PC는 왼쪽에 표시합니다.
- 쇼츠와 AI챗은 페이지를 만들기 전이라 메뉴가 비활성 상태입니다.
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
   - 그 외 앱: `backend/apps/<앱>/`의 기능별 파일 (예: `feed/posts.py`)
2. `backend/apps/<앱>/urls.py`에 URL 패턴 추가
   - `feed`, `ai_chat`은 첫 API를 추가할 때 `backend/config/urls.py`에도 연결
3. 필요시 `backend/apps/<앱>/models.py`에 모델 추가
4. 마이그레이션 실행: `python manage.py makemigrations && python manage.py migrate`
   - `auth` 앱은 라벨이 `api`이므로 앱을 지정할 때 `makemigrations api`처럼 사용

### 환경별 설정
`DJANGO_SETTINGS_MODULE` 환경 변수로 설정을 선택합니다.
- `config.settings.dev`: 개발 (`manage.py` 기본값)
- `config.settings.stg`: 스테이징 (`SECRET_KEY` 필수)
- `config.settings.prod`: 운영 (`wsgi.py`, `asgi.py` 기본값, `SECRET_KEY` 필수)

### 새로운 페이지 추가
1. `frontend/src/app/` 디렉토리에 새 폴더 생성
2. `page.tsx` 파일 생성
3. 필요시 `layout.tsx` 파일 생성

### 스타일링
- Tailwind CSS 클래스 사용
- `frontend/src/app/globals.css`에서 전역 스타일 정의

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