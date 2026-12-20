# API

[README로 돌아가기](../../README_ko.md)

## 엔드포인트
- `GET /api/test/hello/` - Hello World API
- `GET /api/test/health/` - 헬스 체크 API
- `POST /api/test/send_verification_email/` - 가입 인증번호 전송 (`email` / IP당 시간당 5회, 초과 시 429)
- `POST /api/test/signup/` - 회원가입 (`email`, `password`, `confirmPassword`, `username`(이름), `nickname`, `gender`, `birthDate`, `country`, `phone`, `verification_code` / 성공 201, 실패 400)
  - 인증번호는 이 API에서만 확인합니다. 가입에 성공하면 바로 폐기하며, 5번 틀려도 폐기합니다(`code`: `too_many_attempts`). 폐기 후에는 인증번호를 다시 받아야 합니다.
- `POST /api/test/login/` - 로그인 API (`email`, `password` / JSON만 허용 / 성공 200, 불일치 401, 입력 누락 400, JSON이 아니면 415 / IP당 1분에 5회(성공 포함), 초과 시 429)
- `POST /api/test/guest_login/` - 게스트 로그인 (JSON만 허용 / 기존 로그인은 해제 / 성공 200, JSON이 아니면 415 / IP당 1분에 10회, 초과 시 429)
- `GET /api/test/me/` - 로그인 상태와 CSRF 토큰 (`is_guest`, `user`(게스트는 `null`), `csrf_token` / 회원도 게스트도 아니면 401)
- `POST /api/test/logout/` - 로그아웃 (`X-CSRFToken` 헤더 필수 / 성공 200, 비로그인 401, CSRF 검사 실패 403)
- `POST /api/test/profile/image/` - 본인 프로필 사진 변경 (multipart의 `image` / `X-CSRFToken` 헤더 필수 / JPG, PNG, WebP, 15MB 이하 / 성공 200, 실패 400(`code`: `file_required`, `file_too_large`, `invalid_image`), 비로그인 401, CSRF 검사 실패 403)
- `DELETE /api/test/profile/image/` - 본인 프로필 사진 삭제 (`X-CSRFToken` 헤더 필수)
  - 두 요청을 합해 회원당 시간당 20회, 초과 시 429
  - `login`, `me` 응답의 `user.user_code`는 유저코드, `user.profile_image_url`은 사진 주소이며, 사진이 없으면 `null`
- `PATCH /api/test/profile/nickname/` - 본인 닉네임 변경 (JSON `nickname` / `X-CSRFToken` 헤더 필수 / 가입과 같은 규칙, 중복 허용 / 성공 200, 실패 400(`code`: `invalid_nickname`), 비로그인 401, CSRF 검사 실패 403, 회원당 시간당 20회 초과 시 429)
- `POST /api/test/posts/` - 게시글 작성 (multipart의 `content`(최대 2000자), `visibility`(`public` 기본값 / `followers`), `images`(최대 10장) / `X-CSRFToken` 헤더 필수 / 글과 사진 중 하나 이상 필요 / 사진은 JPG, PNG, WebP 장당 15MB 이하, 한 번에 올리는 합계 30MB 이하 / 성공 201, 실패 400(`code`: `empty_post`, `content_too_long`, `too_many_images`, `invalid_visibility`, `file_too_large`, `total_too_large`, `invalid_image`), 비로그인 401, CSRF 검사 실패 403, 회원당 시간당 30회 초과 시 429)
- `PATCH /api/test/posts/<id>/` - 본인 게시글 수정 (multipart의 `content`, `visibility`, `remove_image_ids`(삭제할 사진 번호, 여러 개 가능), `images`(추가할 사진) / 요청에 없는 값은 바꾸지 않음 / `X-CSRFToken` 헤더 필수 / 수정 후 최종 사진 10장 이하, 글과 사진 중 하나 이상 필요 / 성공 200, 실패 400(`code`: 작성과 같은 코드와 `invalid_image_id`), 본인 글이 아니거나 없는 글 404, 비로그인 401, CSRF 검사 실패 403)
- `DELETE /api/test/posts/<id>/` - 본인 게시글 삭제 (`X-CSRFToken` 헤더 필수 / 사진 행과 파일도 함께 삭제 / 본인 글이 아니거나 없는 글 404)
  - 수정과 삭제를 합해 회원당 시간당 60회, 초과 시 429
  - 게시글 응답의 `edited_at`은 마지막 수정 시각이며 수정한 적이 없으면 `null`입니다.
  - 게시글 응답의 `images`는 `[{id, url}]` 형식이며, `id`를 `remove_image_ids`에 담아 사진을 삭제합니다.
- `GET /api/test/feed/?page=1` - 게시판 게시글 목록 (회원 또는 게스트 / 회원에게는 모든 회원의 전체 공개 글, 본인 글, 팔로우하는 회원의 팔로워 공개 글을 게스트에게는 전체 공개 글만, 최신순 12개씩, `has_next` 포함 / 둘 다 아니면 401)
- `GET /api/test/users/<user_code>/profile/` - 회원 프로필 요약 (비로그인 가능 / `user`(id, user_code, nickname, profile_image_url만), `post_count`(조회자에게 공개된 글만), `follower_count`, `following_count`, `is_me`, `is_following` / 없는 회원 404)
- `GET /api/test/users/<user_code>/posts/?page=1` - 회원의 게시글 목록 (비로그인 가능 / 최신순 12개씩, `has_next` 포함 / 없는 회원 404)
  - 공개 규칙: 전체 공개 글은 누구나, 팔로워 공개 글은 작성자 본인과 작성자를 팔로우한 회원만 볼 수 있습니다.
- `POST /api/test/chat/` - AI 채팅 (회원 또는 게스트 / JSON `messages`: `[{role, content}]`, `role`은 `user` 또는 `assistant`, 마지막은 `user` / `X-CSRFToken` 헤더 필수 / 메시지당 4000자 이하, 최대 100개 / 대화는 저장하지 않으며 서버가 최근 20개, 12,000자 이내로 줄여 AI에 전달 / 성공 200(`application/x-ndjson` 스트리밍, 한 줄에 이벤트 하나: `{"type":"delta","text":...}`는 마크다운 답변 조각, `{"type":"done"}`은 끝, `{"type":"error","code":"ai_unavailable"}`은 답변 도중 실패, 빈 줄은 연결 유지 신호), 실패 400(`code`: `invalid_messages`, `message_too_long`), 회원도 게스트도 아니면 401, CSRF 검사 실패 403, 이전 요청 처리 중 409(`chat_in_progress`), 회원당 분당 20회, 게스트는 세션당 분당 5회와 모든 게스트 합산 시간당 60회 초과 시 429, 대기 시간 안에 AI 서버 자리가 나지 않으면(게스트는 대기하지 않음) 503(`ai_busy`), AI 서버에 연결하지 못하면 502(`ai_unavailable`))
  - AI 서버에는 전체 동시 처리 1건(`AI_CHAT_MAX_CONCURRENT`)만 보내고, 나머지는 최대 30초(`AI_CHAT_QUEUE_WAIT_SECONDS`) 기다립니다. 회원당 동시 요청은 1건입니다. 이 제한은 서버 프로세스 단위라 프로세스를 여러 개 띄우면 각각 적용됩니다.
- `POST /api/test/users/<user_code>/follow/` - 팔로우, `DELETE`는 언팔로우 (`X-CSRFToken` 헤더 필수 / 반복 요청은 오류 없이 200, 응답에 `is_following`, `follower_count` / 자기 자신 400(`cannot_follow_self`), 없는 회원 404, 비로그인 401, 회원당 시간당 60회 초과 시 429)
- `POST /api/test/lookup_reset_accounts/` - 번호로 가입 이메일 조회 (`country`, `phone` / 가린 이메일과 5분간 유효한 `selection` 목록, IP당 시간당 10회)
- `POST /api/test/request_password_reset/` - 재설정 링크 전송 (`email` 또는 `selection` 중 하나, IP당 시간당 5회)
  - `email` 방식은 가입 여부와 관계없이 같은 성공 응답을 반환
- `POST /api/test/reset_password/` - 새 비밀번호 설정 (`token`, `new_password`, `confirm_password` / 링크는 1시간 유효, 1회 사용)

가입 인증번호와 재설정 링크는 모든 환경에서 SMTP로 실제 발송합니다. 설정 방법은 [메일 발송 설정](../../README_ko.md#메일-발송-gmail)을 참고하세요.

요청 횟수는 개발 환경에서는 서버 프로세스의 메모리 캐시에, 배포 환경(`prod`)에서는 DB 캐시에 기록됩니다. 프록시를 앞에 두면 `NUM_PROXIES` 설정을 변경해야 합니다([배포 문서](DEPLOYMENT.md) 참고).

## 로그인 유지
- Django 세션(DB 저장)을 사용합니다. 세션 쿠키는 HttpOnly, SameSite=Lax이고, 로그인 시점부터 2주 동안 유지됩니다. 게스트 세션은 하루 동안 유지됩니다. `stg`, `prod`에서는 HTTPS로만 전송합니다.
- 비밀번호를 재설정하면 해당 계정의 기존 로그인은 모두 해제됩니다.
- 로그인이 필요한 API는 `MemberSessionAuthentication`과 `IsAuthenticated`를 지정합니다 (GET 외의 요청에는 CSRF 검사 적용). CSRF를 허용하는 출처는 `CORS_ALLOWED_ORIGINS`와 같습니다.
- 게스트도 쓰는 API(`me`, `feed`, `chat`)는 `MemberOrGuestSessionAuthentication`과 `IsMemberOrGuest`를 지정합니다. 게스트는 인증된 회원으로 취급하지 않으므로 그 외의 로그인 필요 API는 게스트에게 401을 반환합니다.
- 프론트엔드는 `fetch`에 `credentials: "include"`를 지정해야 합니다. 개발 환경에서는 `http://localhost:3000`으로 접속하세요. `127.0.0.1`로 접속하면 API(`localhost:8000`)와 다른 사이트가 되어 로그인이 유지되지 않습니다.

## 유저코드
- 회원마다 가입할 때 서버가 고유한 유저코드(`user_code`)를 한 번만 부여합니다. 헷갈리는 문자(`0`, `O`, `1`, `l`, `I`)를 뺀 영문자와 숫자 10자리 무작위 값이며, DB의 unique 제약으로 중복을 막습니다.
- 요청값으로 지정하거나 수정할 수 없고, 관리자 화면에서는 읽기 전용으로 표시됩니다. 기존 회원은 마이그레이션(`api.0008`)에서 일괄 부여했습니다.
- `login`, `me`와 프로필, 게시글 응답의 회원 정보에 `user_code`가 포함되며, 프로필 주소와 `/api/test/users/<user_code>/...` API가 이 값을 사용합니다.

## Django 관리자
- `GET /admin/` - Django 관리자 인터페이스
  - 기본 계정은 없습니다. [관리자 계정 설정](../../README_ko.md#관리자-계정)을 참고하세요.
