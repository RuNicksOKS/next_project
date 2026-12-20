# API

[READMEに戻る](../../README_ja.md)

## エンドポイント
- `GET /api/test/hello/` - Hello World API
- `GET /api/test/health/` - ヘルスチェックAPI
- `POST /api/test/send_verification_email/` - 登録用の認証コードを送信（`email` / IPごとに1時間5回まで、超過時は429）
- `POST /api/test/signup/` - 新規登録（`email`、`password`、`confirmPassword`、`username`（氏名）、`nickname`、`gender`、`birthDate`、`country`、`phone`、`verification_code` / 成功201、失敗400）
  - 認証コードはこのAPIでのみ確認します。登録に成功するとすぐに破棄し、5回間違えた場合も破棄します（`code`: `too_many_attempts`）。破棄後は認証コードを再取得する必要があります。
- `POST /api/test/login/` - ログイン（`email`、`password` / JSONのみ / 成功200、不一致401、入力漏れ400、JSON以外は415 / IPごとに1分間5回（成功を含む）、超過時は429）
- `POST /api/test/guest_login/` - ゲストログイン（JSONのみ / 既存のログインは解除 / 成功200、JSON以外は415 / IPごとに1分間10回、超過時は429）
- `GET /api/test/me/` - ログイン状態とCSRFトークン（`is_guest`、`user`（ゲストは`null`）、`csrf_token` / 会員でもゲストでもなければ401）
- `POST /api/test/logout/` - ログアウト（`X-CSRFToken`ヘッダー必須 / 成功200、未ログイン401、CSRF検査の失敗403）
- `POST /api/test/profile/image/` - 本人のプロフィール写真を変更（multipartの`image` / `X-CSRFToken`ヘッダー必須 / JPG、PNG、WebP、15MB以下 / 成功200、失敗400（`code`: `file_required`、`file_too_large`、`invalid_image`）、未ログイン401、CSRF検査の失敗403）
- `DELETE /api/test/profile/image/` - 本人のプロフィール写真を削除（`X-CSRFToken`ヘッダー必須）
  - 2つのリクエストの合計で会員ごとに1時間20回まで、超過時は429
  - `login`、`me`の応答の`user.user_code`はユーザーコード、`user.profile_image_url`は写真のアドレスで、写真がなければ`null`
- `PATCH /api/test/profile/nickname/` - 本人のニックネームを変更（JSONの`nickname` / `X-CSRFToken`ヘッダー必須 / 登録と同じ規則、重複可 / 成功200、失敗400（`code`: `invalid_nickname`）、未ログイン401、CSRF検査の失敗403、会員ごとに1時間20回を超えると429）
- `POST /api/test/posts/` - 投稿の作成（multipartの`content`（最大2000文字）、`visibility`（デフォルトは`public` / `followers`）、`images`（最大10枚） / `X-CSRFToken`ヘッダー必須 / 文章か写真の少なくとも一方が必要 / 写真はJPG、PNG、WebPで1枚15MB以下、一度のアップロードは合計30MB以下 / 成功201、失敗400（`code`: `empty_post`、`content_too_long`、`too_many_images`、`invalid_visibility`、`file_too_large`、`total_too_large`、`invalid_image`）、未ログイン401、CSRF検査の失敗403、会員ごとに1時間30回を超えると429）
- `PATCH /api/test/posts/<id>/` - 本人の投稿を編集（multipartの`content`、`visibility`、`remove_image_ids`（削除する写真の番号、複数可）、`images`（追加する写真） / リクエストにない値は変更しない / `X-CSRFToken`ヘッダー必須 / 編集後の写真は10枚以下、文章か写真の少なくとも一方が必要 / 成功200、失敗400（`code`: 作成と同じコードと`invalid_image_id`）、本人の投稿でないか存在しない投稿は404、未ログイン401、CSRF検査の失敗403）
- `DELETE /api/test/posts/<id>/` - 本人の投稿を削除（`X-CSRFToken`ヘッダー必須 / 写真のレコードとファイルも削除 / 本人の投稿でないか存在しない投稿は404）
  - 編集と削除の合計で会員ごとに1時間60回まで、超過時は429
  - 投稿の応答の`edited_at`は最後の編集日時で、編集したことがなければ`null`です。
  - 投稿の応答の`images`は`[{id, url}]`の形式で、`id`を`remove_image_ids`に指定して写真を削除します。
- `GET /api/test/feed/?page=1` - 掲示板の投稿一覧（会員またはゲスト / 会員には全会員の全体公開の投稿、本人の投稿、フォロー中の会員のフォロワー公開の投稿をゲストには全体公開の投稿のみを新しい順に12件ずつ、`has_next`を含む / どちらでもなければ401）
- `GET /api/test/users/<user_code>/profile/` - 会員プロフィールの概要（未ログインでも可 / `user`（id、user_code、nickname、profile_image_urlのみ）、`post_count`（閲覧者に公開された投稿のみ）、`follower_count`、`following_count`、`is_me`、`is_following` / 存在しない会員は404）
- `GET /api/test/users/<user_code>/posts/?page=1` - 会員の投稿一覧（未ログインでも可 / 新しい順に12件ずつ、`has_next`を含む / 存在しない会員は404）
  - 公開ルール: 全体公開の投稿は誰でも、フォロワー公開の投稿は投稿者本人と投稿者をフォローしている会員のみ閲覧できます。
- `POST /api/test/chat/` - AIチャット（会員またはゲスト / JSONの`messages`: `[{role, content}]`、`role`は`user`か`assistant`で、最後は`user` / `X-CSRFToken`ヘッダー必須 / 1メッセージ4000文字以下、最大100件 / 会話は保存せず、サーバーが直近20件・12,000文字以内に縮めてAIに渡す / 成功200（`application/x-ndjson`のストリーミング、1行に1イベント: `{"type":"delta","text":...}`はMarkdown回答の断片、`{"type":"done"}`は終了、`{"type":"error","code":"ai_unavailable"}`は回答途中の失敗、空行は接続維持の信号）、失敗400（`code`: `invalid_messages`、`message_too_long`）、会員でもゲストでもなければ401、CSRF検査の失敗403、前のリクエストの処理中は409（`chat_in_progress`）、会員ごとに1分間20回、ゲストはセッションごとに1分間5回または全ゲスト合計で1時間60回を超えると429、待ち時間内にAIサーバーの空きが出なければ（ゲストは待たない）503（`ai_busy`）、AIサーバーに接続できなければ502（`ai_unavailable`））
  - AIサーバーには全体で同時に1件（`AI_CHAT_MAX_CONCURRENT`）だけ送り、残りは最大30秒（`AI_CHAT_QUEUE_WAIT_SECONDS`）待ちます。会員ごとの同時リクエストは1件です。この制限はサーバープロセス単位のため、複数のプロセスを起動するとそれぞれに適用されます。
- `POST /api/test/users/<user_code>/follow/` - フォロー、`DELETE`はフォロー解除（`X-CSRFToken`ヘッダー必須 / 繰り返しのリクエストはエラーにせず200、応答に`is_following`、`follower_count` / 自分自身は400（`cannot_follow_self`）、存在しない会員404、未ログイン401、会員ごとに1時間60回を超えると429）
- `POST /api/test/lookup_reset_accounts/` - 電話番号から登録メールアドレスを照会（`country`、`phone` / 一部を伏せたメールアドレスと5分間有効な`selection`の一覧、IPごとに1時間10回）
- `POST /api/test/request_password_reset/` - 再設定リンクを送信（`email`か`selection`のどちらか一方、IPごとに1時間5回）
  - `email`方式は、登録の有無にかかわらず同じ成功応答を返す
- `POST /api/test/reset_password/` - 新しいパスワードを設定（`token`、`new_password`、`confirm_password` / リンクは1時間有効、使用は1回のみ）

登録用の認証コードと再設定リンクは、すべての環境でSMTPにより実際に送信します。設定方法は[メール送信の設定](../../README_ja.md#メール送信-gmail)を参照してください。

リクエスト回数は、開発環境ではサーバープロセスのメモリキャッシュに、本番環境（`prod`）ではDBキャッシュに記録されます。前段にプロキシを置く場合は`NUM_PROXIES`の設定を変更する必要があります（[デプロイ文書](DEPLOYMENT.md)を参照）。

## ログインの維持
- Djangoのセッション（DB保存）を使用します。セッションCookieはHttpOnly、SameSite=Laxで、ログイン時点から2週間維持されます。ゲストセッションは1日維持されます。`stg`、`prod`ではHTTPSでのみ送信します。
- パスワードを再設定すると、そのアカウントの既存のログインはすべて解除されます。
- ログインが必要なAPIには`MemberSessionAuthentication`と`IsAuthenticated`を指定します（GET以外のリクエストにはCSRF検査を適用）。CSRFで許可するオリジンは`CORS_ALLOWED_ORIGINS`と同じです。
- ゲストも使うAPI（`me`、`feed`、`chat`）には`MemberOrGuestSessionAuthentication`と`IsMemberOrGuest`を指定します。ゲストは認証済みの会員として扱わないため、その他のログインが必要なAPIはゲストに401を返します。
- フロントエンドは`fetch`に`credentials: "include"`を指定する必要があります。開発環境では`http://localhost:3000`でアクセスしてください。`127.0.0.1`でアクセスするとAPI（`localhost:8000`）と別のサイトになり、ログインが維持されません。

## ユーザーコード
- 会員ごとに、登録時にサーバーが固有のユーザーコード（`user_code`）を一度だけ付与します。紛らわしい文字（`0`、`O`、`1`、`l`、`I`）を除いた英字と数字の10桁のランダムな値で、DBのunique制約で重複を防ぎます。
- リクエストの値で指定・変更することはできず、管理画面では読み取り専用で表示されます。既存の会員にはマイグレーション（`api.0008`）で一括付与しました。
- `login`、`me`、プロフィール、投稿の応答の会員情報に`user_code`が含まれ、プロフィールのアドレスと`/api/test/users/<user_code>/...`のAPIがこの値を使用します。

## Django管理画面
- `GET /admin/` - Django管理インターフェース
  - 初期アカウントはありません。[管理者アカウントの設定](../../README_ja.md#管理者アカウント)を参照してください。
