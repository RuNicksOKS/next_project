## 프로젝트 구조

```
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
│   │   │   │   │   ├── 📁 forgot-password/    # 비밀번호 찾기
│   │   │   │   │   │   ├── 📁 _components/
│   │   │   │   │   │   │   ├── 📄 EmailResetForm.tsx      # 이메일로 찾기
│   │   │   │   │   │   │   ├── 📄 ForgotPasswordForm.tsx  # 찾을 방법 선택
│   │   │   │   │   │   │   └── 📄 PhoneResetForm.tsx      # 핸드폰 번호로 찾기
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   └── 📄 passwordReset.ts  # 계정 조회/재설정 링크 API 호출
│   │   │   │   │   │   ├── 📁 _styles/        # forgot-password.module.scss, _mobile, _tablet, _pc
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   ├── 📁 reset-password/     # 새 비밀번호 설정
│   │   │   │   │   │   ├── 📁 _components/ResetPasswordForm.tsx
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   └── 📄 resetPassword.ts  # 비밀번호 변경 API 호출
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   └── 📄 layout.tsx
│   │   │   │   ├── 📁 (main)/     # 메인 화면
│   │   │   │   │   ├── 📁 feed/               # _components/, _hooks/, _services/, _styles/, _types/, page.tsx
│   │   │   │   │   ├── 📁 profile/            # 개인계정 (로그인 필요)
│   │   │   │   │   │   ├── 📁 _components/
│   │   │   │   │   │   │   ├── 📄 ProfileAvatar.tsx  # 프로필 사진 표시, 변경, 삭제
│   │   │   │   │   │   │   ├── 📄 ProfileHeader.tsx  # 사진, 닉네임, 항목별 수
│   │   │   │   │   │   │   ├── 📄 ProfileNickname.tsx # 닉네임 표시와 편집창
│   │   │   │   │   │   │   ├── 📄 LogoutButton.tsx   # 로그아웃 버튼
│   │   │   │   │   │   │   ├── 📄 ProfilePosts.tsx   # 게시물 영역
│   │   │   │   │   │   │   └── 📄 ProfileView.tsx    # 로그인 확인 후 화면 표시
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   ├── 📄 nickname.ts      # 닉네임 변경 API 호출
│   │   │   │   │   │   │   └── 📄 profileImage.ts  # 프로필 사진 변경/삭제 API 호출
│   │   │   │   │   │   ├── 📁 _styles/        # profile.module.scss, _mobile, _tablet, _pc
│   │   │   │   │   │   └── 📄 page.tsx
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
│   │   │   └── 📄 session.ts      # 로그인 상태 확인, 로그아웃 API 호출
│   │   ├── 📁 types/
│   │   ├── 📁 utils/
│   │   │   └── 📄 nickname.ts     # 닉네임 규칙 (회원가입, 프로필 편집 공용)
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
```