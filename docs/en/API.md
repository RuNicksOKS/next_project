# API

[Back to README](../../README_en.md)

## Endpoints
- `GET /api/test/hello/` - Hello World API
- `GET /api/test/health/` - Health check API
- `POST /api/test/send_verification_email/` - Send a sign-up verification code (`email` / 5 per hour per IP, 429 when exceeded)
- `POST /api/test/signup/` - Sign up (`email`, `password`, `confirmPassword`, `username` (name), `nickname`, `gender`, `birthDate`, `country`, `phone`, `verification_code` / 201 on success, 400 on failure)
  - The verification code is checked only by this API. It is discarded as soon as sign-up succeeds, and also after 5 wrong attempts (`code`: `too_many_attempts`). Once discarded, a new code must be requested.
- `POST /api/test/login/` - Log in (`email`, `password` / JSON only / 200 on success, 401 on mismatch, 400 on missing input, 415 if not JSON / 5 per minute per IP including successes, 429 when exceeded)
- `POST /api/test/guest_login/` - Guest login (JSON only / ends any existing login / 200 on success, 415 if not JSON / 10 per minute per IP, 429 when exceeded)
- `GET /api/test/me/` - Login state and CSRF token (`is_guest`, `user` (`null` for guests), `csrf_token` / 401 if neither a member nor a guest)
- `POST /api/test/logout/` - Log out (`X-CSRFToken` header required / 200 on success, 401 if not logged in, 403 if the CSRF check fails)
- `POST /api/test/profile/image/` - Change your profile photo (multipart `image` / `X-CSRFToken` header required / JPG, PNG, WebP, up to 15MB / 200 on success, 400 on failure (`code`: `file_required`, `file_too_large`, `invalid_image`), 401 if not logged in, 403 if the CSRF check fails)
- `DELETE /api/test/profile/image/` - Delete your profile photo (`X-CSRFToken` header required)
  - 20 per hour per member for both requests combined, 429 when exceeded
  - In `login` and `me` responses, `user.user_code` is the user code and `user.profile_image_url` is the photo URL, or `null` if there is no photo
- `PATCH /api/test/profile/nickname/` - Change your nickname (JSON `nickname` / `X-CSRFToken` header required / same rules as sign-up, duplicates allowed / 200 on success, 400 on failure (`code`: `invalid_nickname`), 401 if not logged in, 403 if the CSRF check fails, 429 above 20 per hour per member)
- `POST /api/test/posts/` - Create a post (multipart `content` (up to 2000 characters), `visibility` (`public` by default / `followers`), `images` (up to 10) / `X-CSRFToken` header required / at least text or a photo required / photos are JPG, PNG, WebP, up to 15MB each and 30MB in total per upload / 201 on success, 400 on failure (`code`: `empty_post`, `content_too_long`, `too_many_images`, `invalid_visibility`, `file_too_large`, `total_too_large`, `invalid_image`), 401 if not logged in, 403 if the CSRF check fails, 429 above 30 per hour per member)
- `PATCH /api/test/posts/<id>/` - Edit your post (multipart `content`, `visibility`, `remove_image_ids` (IDs of photos to delete, multiple allowed), `images` (photos to add) / values not in the request are unchanged / `X-CSRFToken` header required / up to 10 photos after editing, at least text or a photo required / 200 on success, 400 on failure (`code`: same as creation, plus `invalid_image_id`), 404 if the post is not yours or does not exist, 401 if not logged in, 403 if the CSRF check fails)
- `DELETE /api/test/posts/<id>/` - Delete your post (`X-CSRFToken` header required / photo rows and files are deleted too / 404 if the post is not yours or does not exist)
  - 60 per hour per member for edits and deletions combined, 429 when exceeded
  - `edited_at` in a post response is the last edit time, or `null` if never edited.
  - `images` in a post response has the form `[{id, url}]`; put an `id` in `remove_image_ids` to delete that photo.
- `GET /api/test/feed/?page=1` - Board post list (member or guest / members get all members' public posts, your own posts and followers-only posts of members you follow, guests get public posts only, newest first, 12 per page, includes `has_next` / 401 if neither)
- `GET /api/test/users/<user_code>/profile/` - Member profile summary (no login needed / `user` (only id, user_code, nickname, profile_image_url), `post_count` (only posts visible to the viewer), `follower_count`, `following_count`, `is_me`, `is_following` / 404 for an unknown member)
- `GET /api/test/users/<user_code>/posts/?page=1` - A member's posts (no login needed / newest first, 12 per page, includes `has_next` / 404 for an unknown member)
  - Visibility rule: public posts are visible to anyone; followers-only posts only to the author and members who follow the author.
- `POST /api/test/chat/` - AI Chat (member or guest / JSON `messages`: `[{role, content}]`, `role` is `user` or `assistant`, the last one is `user` / `X-CSRFToken` header required / up to 4000 characters per message, up to 100 messages / the conversation is not saved, and the server trims it to the latest 20 messages within 12,000 characters before sending it to the AI / 200 on success (streamed as `application/x-ndjson`, one event per line: `{"type":"delta","text":...}` is a piece of the Markdown answer, `{"type":"done"}` the end, `{"type":"error","code":"ai_unavailable"}` a failure during the answer; blank lines keep the connection alive), 400 on failure (`code`: `invalid_messages`, `message_too_long`), 401 if neither a member nor a guest, 403 if the CSRF check fails, 409 while a previous request is being processed (`chat_in_progress`), 429 above 20 per minute per member, or for guests above 5 per minute per session or 60 per hour for all guests combined, 503 if no AI server slot opens within the wait time (guests do not wait) (`ai_busy`), 502 if the AI server cannot be reached (`ai_unavailable`))
  - Only 1 request at a time is sent to the AI server overall (`AI_CHAT_MAX_CONCURRENT`); others wait up to 30 seconds (`AI_CHAT_QUEUE_WAIT_SECONDS`). Each member can have 1 request at a time. These limits are per server process, so with multiple processes each applies its own.
- `POST /api/test/users/<user_code>/follow/` - Follow; `DELETE` unfollows (`X-CSRFToken` header required / repeated requests return 200 without error, response has `is_following`, `follower_count` / 400 for yourself (`cannot_follow_self`), 404 for an unknown member, 401 if not logged in, 429 above 60 per hour per member)
- `POST /api/test/lookup_reset_accounts/` - Look up sign-up emails by phone number (`country`, `phone` / list of masked emails and `selection` values valid for 5 minutes, 10 per hour per IP)
- `POST /api/test/request_password_reset/` - Send a reset link (either `email` or `selection`, 5 per hour per IP)
  - With `email`, the same success response is returned whether or not the account exists
- `POST /api/test/reset_password/` - Set a new password (`token`, `new_password`, `confirm_password` / the link is valid for 1 hour and can be used once)

Sign-up verification codes and reset links are actually sent over SMTP in every environment. See [mail settings](../../README_en.md#mail-gmail) for setup.

Request counts are stored in the server process memory cache in development, and in the DB cache in deployment (`prod`). If a proxy is placed in front, change the `NUM_PROXIES` setting (see the [deployment document](DEPLOYMENT.md)).

## Staying logged in
- Django sessions (stored in the DB) are used. The session cookie is HttpOnly and SameSite=Lax, and lasts 2 weeks from login. A guest session lasts one day. In `stg` and `prod` it is sent only over HTTPS.
- Resetting a password logs out all existing sessions of that account.
- APIs that require login specify `MemberSessionAuthentication` and `IsAuthenticated` (the CSRF check applies to non-GET requests). The origins allowed for CSRF are the same as `CORS_ALLOWED_ORIGINS`.
- APIs that guests also use (`me`, `feed`, `chat`) specify `MemberOrGuestSessionAuthentication` and `IsMemberOrGuest`. A guest is not treated as an authenticated member, so the other APIs that require login return 401 to guests.
- The frontend must set `credentials: "include"` on `fetch`. In development, use `http://localhost:3000`. With `127.0.0.1` it becomes a different site from the API (`localhost:8000`) and the login is not kept.

## User code
- When a member signs up, the server assigns a unique user code (`user_code`) once. It is a random 10-character value of letters and digits without the confusing characters (`0`, `O`, `1`, `l`, `I`), and a DB unique constraint prevents duplicates.
- It cannot be set or changed through requests, and is read-only in the admin site. Existing members received one in bulk through a migration (`api.0008`).
- `user_code` is included in member information in `login`, `me`, profile and post responses, and is used by profile URLs and the `/api/test/users/<user_code>/...` APIs.

## Django admin
- `GET /admin/` - Django admin interface
  - There is no default account. See [admin account setup](../../README_en.md#admin-account).
