# デプロイ

[READMEに戻る](../../README_ja.md)

フロントエンドとバックエンドはGoogle Cloud Run（東京、`asia-northeast1`）に、DBと写真の保存はSupabase（東京、`ap-northeast-1`）に置き、AIチャットはTailscale経由でMac miniに接続します。

```text
ブラウザ → Cloud Run(Next.js) ─ /apiを転送 → Cloud Run(Django) → Supabase(DB、写真)
                                              └ Tailscale → Mac mini(mlx_lm.server)
```

ローカル開発用の`Dockerfile`、`docker-compose.yml`はそのままで、デプロイには各フォルダの`Dockerfile.prod`を使用します。

## 1. 準備
- Supabase: プロジェクトを作成 → **Data APIを無効化**（有効のままだとDjangoを経由せずにテーブルへアクセスできる） → Storageに公開バケットを作成 → S3アクセスキーを発行 → DBのSession pooler接続文字列を確認
  - 公開バケットのため、フォロワー公開の投稿の写真も、アドレスを知っていれば閲覧できます。
- Tailscale: `auth_keys`の書き込み権限と`tag:cloudrun`タグを持つOAuthクライアントを作成し、ACLで`tag:cloudrun`にはMac miniの8080番ポートのみを許可
- Mac mini: `mlx_lm.server --model ./models/qwen3-8b-4bit --host <Mac miniのTailscale IP> --port 8080`（トークンを確認しないため、ACLがアクセスを防ぐ手段）
- Google Cloud: プロジェクトと請求先アカウント、Artifact Registryリポジトリ、Secret Manager

## 2. バックエンドの環境変数
秘密情報（`SECRET_KEY`、`DATABASE_URL`、`STORAGE_ACCESS_KEY`、`STORAGE_SECRET_KEY`、`TS_OAUTH_SECRET`、`EMAIL_HOST_PASSWORD`、`DJANGO_SUPERUSER_PASSWORD`）はSecret Managerに保存します。

| 名前 | 値 |
|---|---|
| `DATABASE_URL` | `postgresql://...pooler.supabase.com:5432/postgres?sslmode=require` |
| `ALLOWED_HOSTS` | バックエンドの`run.app`ホスト名 |
| `CORS_ALLOWED_ORIGINS`、`FRONTEND_URL` | フロントエンドのアドレス（`https://...run.app`） |
| `STORAGE_ENDPOINT_URL` | `https://<プロジェクト>.storage.supabase.co/storage/v1/s3` |
| `STORAGE_BUCKET` | バケット名 |
| `STORAGE_PUBLIC_DOMAIN` | `<プロジェクト>.supabase.co/storage/v1/object/public/<バケット>` |
| `AI_CHAT_BASE_URL` | `http://<Mac miniのTailscale IP>:8080` |
| `AI_CHAT_HTTP_PROXY` | `http://localhost:1055` |
| `EMAIL_HOST_USER`、`DEFAULT_FROM_EMAIL` | 送信元のGmailアドレス |
| `DJANGO_SUPERUSER_USERNAME`、`DJANGO_SUPERUSER_EMAIL` | 最初の管理者アカウント |

## 3. デプロイ手順
```bash
REGION=asia-northeast1
REPO=$REGION-docker.pkg.dev/<プロジェクトID>/<リポジトリ>

# バックエンドのイメージ
docker build -f backend/Dockerfile.prod -t $REPO/backend backend
docker push $REPO/backend

# DB構造の反映、キャッシュテーブル、管理者アカウント（環境変数と秘密情報は--set-env-vars、--set-secretsで指定）
gcloud run jobs deploy backend-release --image $REPO/backend --region $REGION --command bash --args release.sh
gcloud run jobs execute backend-release --region $REGION --wait

# バックエンド
gcloud run deploy backend --image $REPO/backend --region $REGION --allow-unauthenticated --max-instances 1 --timeout 300

# フロントエンド（BACKEND_URLとSERVER_API_URLには上でデプロイしたバックエンドのアドレスを使用）
docker build -f frontend/Dockerfile.prod --build-arg BACKEND_URL=https://<バックエンドのアドレス> -t $REPO/frontend frontend
docker push $REPO/frontend
gcloud run deploy frontend --image $REPO/frontend --region $REGION --allow-unauthenticated --update-env-vars SERVER_API_URL=https://<バックエンドのアドレス>/api
```

## 4. デプロイ後の確認
- ログイン、写真のアップロード、メール送信、管理画面（`<バックエンドのアドレス>/admin/`）、AIチャット
- **接続元IPの判定（`NUM_PROXIES`）**: デフォルトの`0`では複数のユーザーが同じIPに見えるため、ログイン（1分間5回）とゲストログイン（1分間10回）の回数制限を共有します。実際の`X-Forwarded-For`の値を確認して調整し、バックエンドのアドレスへ直接アクセスしてIPを偽装できないことも確認してください。
