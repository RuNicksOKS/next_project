# 개발 가이드

[README로 돌아가기](../../README_ko.md)

## 새로운 API 엔드포인트 추가
1. 뷰 함수 추가
   - `auth`: `backend/apps/auth/<기능>/views.py` (예: `login/views.py`)
   - 그 외 앱: `backend/apps/<앱>/`에 기능별 파일을 만들어 추가 
2. `backend/apps/<앱>/urls.py`에 URL 패턴 추가
3. 필요시 `backend/apps/<앱>/models.py`에 모델 추가
4. 마이그레이션 실행(백엔드 컨테이너 안): `python manage.py makemigrations && python manage.py migrate`
   - `auth` 앱은 라벨이 `api`이므로 앱을 지정할 때 `makemigrations api`처럼 사용

## 환경별 설정
`DJANGO_SETTINGS_MODULE` 환경 변수로 설정을 선택합니다.
- `config.settings.dev`: 개발 (`manage.py` 기본값)
- `config.settings.stg`: 스테이징 (`SECRET_KEY` 필수)
- `config.settings.prod`: 운영 (`wsgi.py`, `asgi.py` 기본값, `SECRET_KEY` 필수)

## 새로운 페이지 추가
1. `frontend/src/app/[locale]/(auth)/` 또는 `(main)/` 아래에 새 폴더 생성
2. `page.tsx` 파일 생성
3. 필요시 `layout.tsx` 파일 생성
4. 화면 전용 파일은 `_components`, `_services`, `_styles` 폴더에 둠 (폴더 구성 규칙은 `frontend/CLAUDE.md` 참고)

## 스타일링
- SCSS CSS Modules 사용 (`<이름>.module.scss`와 `_mobile`, `_tablet`, `_pc`)
- 전역 스타일은 `frontend/src/styles/globals.scss`에서 정의
