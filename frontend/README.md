## 프로젝트 구조

```
├── 📁 frontend/                   # Next.js 프론트엔드
│   ├── 📁 public/                 # 정적 파일 (fonts/, icons/, images/, *.svg)
│   ├── 📁 src/
│   │   ├── 📁 app/
│   │   │   ├── 📁 [locale]/       # 언어별 라우트 (ko, ja, en)
│   │   │   │   ├── 📁 (auth)/     # 인증 화면
│   │   │   │   │   ├── 📁 _styles/            # auth-common.module.scss, _mobile, _tablet, _pc (회원가입, 비밀번호 찾기/재설정 공용 폼 스타일)
│   │   │   │   │   ├── 📁 (login)/            # 로그인
│   │   │   │   │   │   ├── 📁 _components/LoginForm.tsx
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   ├── 📄 guestLogin.ts  # 게스트 로그인 API 호출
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
│   │   │   │   │   │   ├── 📁 _styles/        # register.module.scss, _mobile, _tablet, _pc (회원가입 전용 스타일)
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
│   │   │   │   │   │   ├── 📁 _styles/        # forgot-password.module.scss, _mobile, _tablet, _pc (계정 선택 목록 전용 스타일)
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   ├── 📁 reset-password/     # 새 비밀번호 설정
│   │   │   │   │   │   ├── 📁 _components/ResetPasswordForm.tsx
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   └── 📄 resetPassword.ts  # 비밀번호 변경 API 호출
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   └── 📄 layout.tsx
│   │   │   │   ├── 📁 (main)/     # 메인 화면
│   │   │   │   │   ├── 📁 _hooks/
│   │   │   │   │   │   └── 📄 useUserPosts.ts       # 회원 게시글 페이지 단위 불러오기 (프로필, 내 게시글 관리 공용)
│   │   │   │   │   ├── 📁 chat/               # AI 채팅 (단일 대화, 응답 한 번에 표시)
│   │   │   │   │   │   ├── 📁 _components/
│   │   │   │   │   │   │   ├── 📄 ChatView.tsx        # 로그인(게스트 포함) 확인, 대화 상태 관리(새로고침하면 초기화), 메시지 전송과 응답 처리
│   │   │   │   │   │   │   ├── 📄 ChatMessageList.tsx # 대화 목록, 응답 대기/오류 표시, 자동 스크롤
│   │   │   │   │   │   │   ├── 📄 ChatMessage.tsx     # 말풍선 한 개 (AI 응답은 마크다운 렌더링)
│   │   │   │   │   │   │   └── 📄 ChatInput.tsx       # 입력창(Enter 전송, Shift+Enter 줄바꿈)과 전송 버튼
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   └── 📄 chat.ts   # 메시지 타입, AI 응답 요청 API 호출
│   │   │   │   │   │   ├── 📁 _styles/      # chat.module.scss, _mobile, _tablet, _pc
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   ├── 📁 feed/               # 게시판 (회원, 게스트)
│   │   │   │   │   │   ├── 📁 _components/
│   │   │   │   │   │   │   ├── 📄 FeedList.tsx      # 로그인(게스트 포함) 확인 후 게시판 표시
│   │   │   │   │   │   │   ├── 📄 FeedTimeline.tsx  # 상단(+ 메뉴, 로고), 게시글 카드 목록, 더 보기
│   │   │   │   │   │   │   ├── 📄 PostComposeDialog.tsx         # 게시글 작성/수정창(글, 사진, 공개 범위)
│   │   │   │   │   │   │   ├── 📄 PostComposeDialog.module.scss # 작성/수정창 스타일
│   │   │   │   │   │   │   ├── 📄 ManagePostsDialog.tsx         # 내 게시글 관리 창(목록, 수정, 삭제)
│   │   │   │   │   │   │   ├── 📄 ManagePostsDialog.module.scss # 관리 창 스타일
│   │   │   │   │   │   │   ├── 📄 PostViewDialog.tsx            # 게시판 카드 모양 그대로 보여주는 게시글 보기 창
│   │   │   │   │   │   │   ├── 📄 PostViewDialog.module.scss    # 보기 창 스타일
│   │   │   │   │   │   │   └── 📄 FeedPostCard.tsx  # 게시글 카드 한 건
│   │   │   │   │   │   ├── 📁 _hooks/
│   │   │   │   │   │   │   └── 📄 useFeedPosts.ts   # 게시판 게시글 페이지 단위 불러오기
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   ├── 📄 feed.ts           # 게시판 목록 API 호출
│   │   │   │   │   │   │   └── 📄 postWrite.ts      # 게시글 작성, 수정, 삭제 API 호출과 입력 검사
│   │   │   │   │   │   ├── 📁 _styles/
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   ├── 📁 profile/            # 개인계정 (로그인 필요)
│   │   │   │   │   │   ├── 📁 _components/
│   │   │   │   │   │   │   ├── 📄 ProfileAvatar.tsx  # 프로필 사진 표시, 변경, 삭제
│   │   │   │   │   │   │   ├── 📄 ProfileHeader.tsx  # 사진, 닉네임, 항목별 수
│   │   │   │   │   │   │   ├── 📄 OwnProfileContent.tsx # 본인 프로필 본문(헤더, 게시글 추가, 목록)
│   │   │   │   │   │   │   ├── 📄 PostDetailDialog.tsx  # 게시글 상세 창(보기 전용)
│   │   │   │   │   │   │   ├── 📄 PublicProfileHeader.tsx # 다른 회원의 프로필 상단
│   │   │   │   │   │   │   ├── 📄 FollowButton.tsx   # 팔로우/언팔로우 버튼
│   │   │   │   │   │   │   ├── 📄 ProfileNickname.tsx # 닉네임 표시와 편집창
│   │   │   │   │   │   │   ├── 📄 LogoutButton.tsx   # 로그아웃 버튼
│   │   │   │   │   │   │   ├── 📄 ProfilePosts.tsx   # 게시물 영역
│   │   │   │   │   │   │   └── 📄 ProfileView.tsx    # 로그인 확인 후 화면 표시
│   │   │   │   │   │   ├── 📁 _hooks/
│   │   │   │   │   │   │   ├── 📄 useProfileSummary.ts # 프로필 요약 불러오기
│   │   │   │   │   │   ├── 📁 _services/
│   │   │   │   │   │   │   ├── 📄 nickname.ts      # 닉네임 변경 API 호출
│   │   │   │   │   │   │   ├── 📄 posts.ts         # 프로필 요약, 팔로우 API 호출
│   │   │   │   │   │   │   └── 📄 profileImage.ts  # 프로필 사진 변경/삭제 API 호출
│   │   │   │   │   │   ├── 📁 [userCode]/     # 다른 회원의 프로필 (/profile/{유저코드})
│   │   │   │   │   │   │   ├── 📁 _components/
│   │   │   │   │   │   │   │   └── 📄 PublicProfileView.tsx # 프로필 요약과 게시글 표시
│   │   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   │   ├── 📁 _styles/        # profile.module.scss, _mobile, _tablet, _pc
│   │   │   │   │   │   └── 📄 page.tsx
│   │   │   │   │   └── 📄 layout.tsx
│   │   │   │   └── 📄 layout.tsx  # 루트 레이아웃
│   │   │   └── 📄 favicon.ico
│   │   ├── 📁 components/         # 공통 컴포넌트
│   │   │   ├── 📁 layout/         # AuthLayout/, MainLayout/, MainNav/(공통 메뉴)
│   │   │   └── 📁 ui/             # Button/, Input/, ImageCarousel/, Logo/
│   │   ├── 📁 i18n/               # 다국어 설정
│   │   │   ├── 📁 locales/        # ko/, ja/, en/ 번역 파일
│   │   │   └── 📄 config.ts, navigation.ts, request.ts, routing.ts
│   │   ├── 📁 styles/             # 전역 스타일, 공용 SCSS (변수, 믹스인, 화면 크기 기준, 인증 폼)
│   │   ├── 📁 api/                # 여러 화면이 함께 쓰는 백엔드 API 호출
│   │   │   ├── 📄 posts.ts        # 게시글 타입, 회원별 게시글 목록 API 호출 (프로필, 게시판 공용)
│   │   │   ├── 📄 serverSession.ts # 회원 전용 페이지와 회원·게스트 페이지의 서버 세션 확인
│   │   │   └── 📄 session.ts      # 로그인 상태 확인, 로그아웃 API 호출
│   │   ├── 📁 hooks/              # 여러 화면이 함께 쓰는 커스텀 훅
│   │   │   └── 📄 useIsGuest.ts   # 게스트 여부 확인 (공통 메뉴, 팔로우 버튼 공용)
│   │   ├── 📁 validation/         # 여러 화면이 함께 쓰는 입력값 검사 규칙
│   │   │   └── 📄 nickname.ts     # 닉네임 규칙 (회원가입, 프로필 편집 공용)
│   │   └── 📄 proxy.ts            # 언어 라우팅 미들웨어
│   ├── 📄 .dockerignore
│   ├── 📄 .env                    # 환경 변수
│   ├── 📄 Dockerfile
│   ├── 📄 Dockerfile.prod         # 배포용 이미지
│   ├── 📄 CLAUDE.md               # 프론트엔드 작업 규칙
│   ├── 📄 eslint.config.mjs
│   ├── 📄 next-env.d.ts
│   ├── 📄 next.config.ts
│   ├── 📄 package-lock.json
│   ├── 📄 package.json
│   ├── 📄 postcss.config.mjs
│   ├── 📄 README.md
│   └── 📄 tsconfig.json
```