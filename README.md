## 현재 프론트엔드 폴더 구조

> `node_modules/`, `.next/`, `tsconfig.tsbuildinfo` 같은 설치·빌드 산출물은 제외했습니다.

# Next Project

Next.js 프론트엔드와 Django 백엔드, PostgreSQL 데이터베이스를 사용하는 풀스택 웹 애플리케이션입니다.

## 프로젝트 구조

```
next_project/
├── 📁 backend/                    # Django 백엔드
│   ├── 📁 api/                    # API 앱
│   │   ├── 📁 migrations/         # 데이터베이스 마이그레이션
│   │   ├── 📄 __init__.py
│   │   ├── 📄 admin.py            # Django 관리자 설정
│   │   ├── 📄 apps.py             # 미사용 (빈 파일)
│   │   ├── 📄 models.py           # 데이터 모델
│   │   ├── 📄 tests.py            # 미사용 (빈 파일)
│   │   ├── 📄 urls.py             # API URL 라우팅
│   │   ├── 📄 validators.py       # 회원가입 입력값 서버 검사
│   │   └── 📄 views.py            # API 뷰
│   ├── 📁 config/                 # Django 프로젝트 설정 (__init__, settings, urls, wsgi, asgi는 미사용 빈 파일)
│   ├── 📄 .dockerignore
│   ├── 📄 .env.dev                # 개발 환경 변수
│   ├── 📄 Dockerfile
│   ├── 📄 entrypoint.sh           # 컨테이너 시작 스크립트
│   ├── 📄 .env.stg                # 미사용 (빈 파일)
│   ├── 📄 env.example             # 미사용 (빈 파일)
│   ├── 📄 manage.py
│   └── 📄 pyproject.toml          # Python 의존성 관리
├── 📁 frontend/                   # Next.js 프론트엔드
│   ├── 📁 public/                 # 정적 파일 (fonts/, icons/, images/, *.svg)
│   ├── 📁 src/
│   │   ├── 📁 app/
│   │   │   ├── 📁 [locale]/       # 언어별 라우트 (ko, ja, en)
│   │   │   │   ├── 📁 (auth)/     # 인증 화면
│   │   │   │   │   ├── 📁 (login)/            # 로그인
│   │   │   │   │   │   ├── 📁 _components/LoginForm.tsx
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   └── 📄 login.ts  # 로그인 API 호출
│   │   │   │   │   │   ├── 📁 _styles/        # login.module.scss, _mobile, _tablet, _pc
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   ├── 📁 login-success/
│   │   │   │   │   │   └── 📄 page.tsx        # 로그인 성공
│   │   │   │   │   ├── 📁 register/           # 회원가입
│   │   │   │   │   │   ├── 📁 _components/
│   │   │   │   │   │   │   ├── 📄 BirthDateField.tsx  # 생년월일 선택칸
│   │   │   │   │   │   │   ├── 📄 RegisterForm.tsx
│   │   │   │   │   │   │   └── 📄 VerifyEmailForm.tsx # 이메일 인증번호 입력
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   └── 📄 emailVerification.ts  # 인증번호 전송/회원가입 API 호출
│   │   │   │   │   │   ├── 📁 _styles/        # register.module.scss, _mobile, _tablet, _pc
│   │   │   │   │   │   ├── 📁 _utils/
│   │   │   │   │   │   │   ├── 📄 countries.ts   # 국가와 국가번호 목록
│   │   │   │   │   │   │   └── 📄 validation.ts  # 입력값 검사 규칙
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   ├── 📁 forgot-password/    # 비밀번호 찾기 (_components/, _styles/, page.tsx)
│   │   │   │   │   └── 📄 layout.tsx
│   │   │   │   ├── 📁 (main)/     # 메인 화면
│   │   │   │   │   ├── 📁 feed/               # _components/, _hooks/, _services/, _styles/, _types/, page.tsx
│   │   │   │   │   └── 📄 layout.tsx
│   │   │   │   └── 📄 layout.tsx  # 루트 레이아웃
│   │   │   └── 📄 favicon.ico
│   │   ├── 📁 components/         # 공통 컴포넌트
│   │   │   ├── 📁 layout/         # AuthLayout/, MainLayout/
│   │   │   └── 📁 ui/             # Button/, Input/
│   │   ├── 📁 i18n/               # 다국어 설정
│   │   │   ├── 📁 locales/        # ko/, ja/, en/ 번역 파일
│   │   │   └── 📄 config.ts, navigation.ts, request.ts, routing.ts
│   │   ├── 📁 styles/             # 전역 스타일 (SCSS)
│   │   ├── 📁 hooks/
│   │   ├── 📁 lib/
│   │   ├── 📁 services/
│   │   ├── 📁 types/
│   │   ├── 📁 utils/
│   │   └── 📄 proxy.ts            # 언어 라우팅 미들웨어
│   ├── 📄 .dockerignore
│   ├── 📄 .env                    # 환경 변수
│   ├── 📄 Dockerfile
│   ├── 📄 eslint.config.mjs
│   ├── 📄 next-env.d.ts
│   ├── 📄 next.config.ts
│   ├── 📄 package-lock.json
│   ├── 📄 package.json
│   ├── 📄 postcss.config.mjs
│   ├── 📄 README.md
│   └── 📄 tsconfig.json
├── 📄 .dockerignore
├── 📄 .env.db                     # DB 환경 변수
├── 📄 .env.pgadmin                # pgAdmin 환경 변수
├── 📄 .gitignore
├── 📄 CLAUDE.md                   # 작업 규칙
├── 📄 docker-compose.yml
├── 📄 portainer-manager.sh
├── 📄 PROJECT_STRUCTURE_GUIDE.txt
├── 📄 vscode_git_push             # SSH 키
├── 📄 vscode_git_push.pub         # SSH 공개 키
└── 📄 README.md                   # 프로젝트 README (현재 파일)
```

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
- `POST /api/test/send_verification_email/` - 가입 인증번호 전송 (`email`)
- `POST /api/test/signup/` - 회원가입 (`email`, `password`, `confirmPassword`, `username`(이름), `nickname`, `gender`, `birthDate`, `country`, `phone`, `verification_code` / 성공 201, 실패 400)
- `POST /api/test/login/` - 로그인 API (`email`, `password` / 성공 200, 불일치 401, 입력 누락 400)

### Django 관리자
- `GET /admin/` - Django 관리자 인터페이스
  - 기본 계정: `admin` / `admin123`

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
1. `backend/api/views.py`에 뷰 함수 추가
2. `backend/api/urls.py`에 URL 패턴 추가
3. 필요시 `backend/api/models.py`에 모델 추가
4. 마이그레이션 실행: `python manage.py makemigrations && python manage.py migrate`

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