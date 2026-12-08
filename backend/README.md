## 프로젝트 구조

```
next_project/
├── 📁 backend/                    # Django 백엔드
│   ├── 📁 apps/                   # 기능별 Django 앱
│   │   ├── 📁 auth/               # 인증 및 회원 관리 (앱 라벨: api)
│   │   │   ├── 📁 migrations/     # 데이터베이스 마이그레이션
│   │   │   ├── 📁 tests/          # test_register.py, test_login.py, test_logout.py, test_forgot_password.py, test_profile_image.py, test_profile_nickname.py
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 admin.py        # 관리자 설정
│   │   │   ├── 📄 apps.py         # 앱 설정
│   │   │   ├── 📄 models.py       # 회원 및 인증 데이터 모델
│   │   │   ├── 📄 session.py      # 로그인 세션 관리, 세션 인증 클래스
│   │   │   ├── 📄 urls.py         # 인증 API 라우팅
│   │   │   ├── 📁 login/          # 로그인
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 로그인 API, 로그인 상태 확인 API
│   │   │   │   ├── 📄 serializers.py  # 구현 전
│   │   │   │   └── 📄 throttles.py    # 로그인 시도 횟수 제한
│   │   │   ├── 📁 register/       # 회원가입
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 회원가입 API
│   │   │   │   ├── 📄 serializers.py  # 가입 입력값 서버 검사
│   │   │   │   ├── 📄 email_verification.py # 가입 인증번호 전송 API
│   │   │   │   └── 📄 throttles.py    # 인증번호 전송 횟수 제한
│   │   │   ├── 📁 forgot_password/ # 비밀번호 찾기 및 재설정
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 번호로 계정 조회, 재설정 링크 전송, 비밀번호 변경 API
│   │   │   │   ├── 📄 serializers.py  # 입력값 검사, 계정 선택값 서명
│   │   │   │   └── 📄 throttles.py    # 요청 횟수 제한
│   │   │   ├── 📁 logout/         # 로그아웃
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   └── 📄 views.py        # 로그아웃 API
│   │   │   └── 📁 profile/        # 프로필
│   │   │       ├── 📄 __init__.py
│   │   │       ├── 📄 views.py        # 프로필 사진 변경/삭제, 닉네임 변경 API
│   │   │       ├── 📄 serializers.py  # 사진 검사와 변환
│   │   │       └── 📄 throttles.py    # 요청 횟수 제한
│   │   ├── 📁 feed/               # 피드 및 게시글 관리 (구현 전)
│   │   │   ├── 📁 migrations/
│   │   │   ├── 📁 tests/          # test_posts.py
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 admin.py
│   │   │   ├── 📄 apps.py
│   │   │   ├── 📄 models.py       # 게시글 데이터 모델
│   │   │   ├── 📄 urls.py         # 피드 API 라우팅
│   │   │   └── 📄 posts.py        # 게시글 작성, 조회, 수정, 삭제
│   │   ├── 📁 ai_chat/            # AI 채팅 (구현 전)
│   │   │   ├── 📁 migrations/
│   │   │   ├── 📁 tests/          # test_conversations.py, test_messages.py
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 admin.py
│   │   │   ├── 📄 apps.py
│   │   │   ├── 📄 models.py       # 대화 및 메시지 데이터 모델
│   │   │   ├── 📄 urls.py         # AI 채팅 API 라우팅
│   │   │   ├── 📄 conversations.py # 대화방 관리
│   │   │   ├── 📄 messages.py     # 메시지 및 AI 응답 처리
│   │   │   └── 📄 providers.py    # AI 모델 API 연동
│   │   └── 📄 __init__.py
│   ├── 📁 common/                 # 여러 앱에서 사용하는 공통 기능
│   │   ├── 📄 __init__.py
│   │   ├── 📄 health.py           # 서버 동작 확인 API (hello, health)
│   │   └── 📄 urls.py             # 공통 API 라우팅
│   ├── 📁 config/                 # Django 프로젝트 설정
│   │   ├── 📁 settings/
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 base.py         # 공통 설정
│   │   │   ├── 📄 dev.py          # 개발 환경 설정
│   │   │   ├── 📄 stg.py          # 스테이징 환경 설정
│   │   │   └── 📄 prod.py         # 운영 환경 설정
│   │   ├── 📄 __init__.py
│   │   ├── 📄 urls.py             # 최상위 API 라우팅
│   │   ├── 📄 asgi.py             # ASGI 서버 진입점
│   │   └── 📄 wsgi.py             # WSGI 서버 진입점
│   ├── 📁 media/                  # 업로드 파일 (실행 중 생성, Git과 이미지에서 제외)
│   ├── 📄 .dockerignore
│   ├── 📄 .env.dev                # 개발 환경 변수
│   ├── 📄 Dockerfile
│   ├── 📄 entrypoint.sh           # 컨테이너 시작 스크립트
│   ├── 📄 .env.stg                # 미사용 (빈 파일)
│   ├── 📄 env.example             # 환경 변수 예시 (값 없이 항목과 설명)
│   ├── 📄 manage.py
│   └── 📄 pyproject.toml          # Python 의존성 관리
```