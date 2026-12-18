## 프로젝트 구조

```
next_project/
├── 📁 backend/                    # Django 백엔드
│   ├── 📁 apps/                   # 기능별 Django 앱
│   │   ├── 📁 auth/               # 인증 및 회원 관리 (앱 라벨: api)
│   │   │   ├── 📁 migrations/     # 데이터베이스 마이그레이션
│   │   │   ├── 📁 tests/          # test_register.py, test_login.py, test_guest_login.py, test_logout.py, test_forgot_password.py, test_profile_image.py, test_profile_nickname.py, test_user_code.py
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 admin.py        # 관리자 설정
│   │   │   ├── 📄 apps.py         # 앱 설정
│   │   │   ├── 📄 models.py       # 회원 및 인증 데이터 모델
│   │   │   ├── 📄 payloads.py     # 로그인, 프로필 응답이 함께 쓰는 회원 정보 데이터 구성
│   │   │   ├── 📄 session.py      # 로그인과 게스트 세션 관리, 세션 인증 클래스와 권한
│   │   │   ├── 📄 urls.py         # 인증 API 라우팅
│   │   │   ├── 📄 validators.py   # 회원가입, 비밀번호 찾기, 프로필이 함께 쓰는 입력값 검사 규칙
│   │   │   ├── 📁 login/          # 로그인, 게스트 로그인, 로그아웃
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 로그인 API, 게스트 로그인 API, 로그인 상태 확인 API, 로그아웃 API
│   │   │   │   └── 📄 throttles.py    # 로그인 시도와 게스트 로그인 횟수 제한
│   │   │   ├── 📁 register/       # 회원가입
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 회원가입 API, 가입 인증번호 전송 API
│   │   │   │   ├── 📄 serializers.py  # 가입 전용 입력값 검사 (생년월일, 성별, 가입 요청 전체)
│   │   │   │   └── 📄 throttles.py    # 인증번호 전송 횟수 제한
│   │   │   ├── 📁 forgot_password/ # 비밀번호 찾기 및 재설정
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 번호로 계정 조회, 재설정 링크 전송, 비밀번호 변경 API
│   │   │   │   ├── 📄 serializers.py  # 입력값 검사, 계정 선택값 서명
│   │   │   │   └── 📄 throttles.py    # 요청 횟수 제한
│   │   │   └── 📁 profile/        # 프로필
│   │   │       ├── 📄 __init__.py
│   │   │       ├── 📄 views.py        # 프로필 사진 변경/삭제, 닉네임 변경 API
│   │   │       ├── 📄 serializers.py  # 사진 검사와 변환
│   │   │       └── 📄 throttles.py    # 요청 횟수 제한
│   │   ├── 📁 feed/               # 피드, 게시글, 팔로우
│   │   │   ├── 📁 migrations/
│   │   │   ├── 📁 posts/          # 게시글 작성, 회원별 목록
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 게시글 작성, 회원별 게시글 목록 API
│   │   │   │   ├── 📄 serializers.py  # 글, 공개 범위, 사진 검사와 사진 변환
│   │   │   │   └── 📄 throttles.py    # 작성 횟수 제한
│   │   │   ├── 📁 follows/        # 팔로우
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   ├── 📄 views.py        # 팔로우, 언팔로우 API
│   │   │   │   └── 📄 throttles.py    # 요청 횟수 제한
│   │   │   ├── 📁 profile/        # 다른 회원의 프로필 요약
│   │   │   │   ├── 📄 __init__.py
│   │   │   │   └── 📄 views.py        # 프로필 요약(게시글, 팔로워, 팔로잉 수) API
│   │   │   ├── 📁 tests/          # test_posts.py, test_follows.py
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 admin.py
│   │   │   ├── 📄 apps.py
│   │   │   ├── 📄 models.py       # Follow, Post(공개 규칙 visible_to 포함), PostImage 모델
│   │   │   ├── 📄 payloads.py     # 응답용 데이터 구성 (공개 회원 정보, 게시글)
│   │   │   └── 📄 urls.py         # 피드 API 라우팅
│   │   ├── 📁 ai_chat/            # AI 채팅
│   │   │   ├── 📁 chat/           # 채팅 API
│   │   │   │   ├── 📄 views.py        # AI 채팅 API (대화 내용을 받아 답변 반환)
│   │   │   │   ├── 📄 serializers.py  # 대화 내용 검사와 길이 줄이기
│   │   │   │   └── 📄 throttles.py    # 요청 횟수 제한
│   │   │   ├── 📁 migrations/
│   │   │   ├── 📁 tests/          # test_chat.py
│   │   │   ├── 📄 __init__.py
│   │   │   ├── 📄 admin.py
│   │   │   ├── 📄 apps.py
│   │   │   ├── 📄 concurrency.py  # AI 서버 동시 처리 제어 (전체 동시 수, 회원별 1건)
│   │   │   ├── 📄 llm.py          # Mac mini AI 서버(OpenAI 호환 API) 호출
│   │   │   ├── 📄 models.py       # 대화 및 메시지 데이터 모델 (아직 구현 전)
│   │   │   └── 📄 urls.py         # AI 채팅 API 라우팅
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
│   ├── 📄 Dockerfile              # 개발용 이미지
│   ├── 📄 Dockerfile.prod         # 배포용 이미지
│   ├── 📄 entrypoint.sh           # 컨테이너 시작 스크립트
│   ├── 📄 entrypoint.prod.sh      # 배포 컨테이너 시작 스크립트 (Tailscale 접속, gunicorn 실행)
│   ├── 📄 release.sh              # 배포 시 1회 작업 (마이그레이션, 캐시 테이블, 관리자 계정)
│   ├── 📄 CLAUDE.md               # 백엔드 작업 규칙
│   ├── 📄 README.md
│   ├── 📄 .env.stg                # 미사용 (빈 파일)
│   ├── 📄 env.example             # 환경 변수 예시 (값 없이 항목과 설명)
│   ├── 📄 manage.py
│   └── 📄 pyproject.toml          # Python 의존성 관리
```