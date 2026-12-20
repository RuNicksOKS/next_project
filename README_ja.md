<p align="center">
  <img src="frontend/public/images/logo.svg" alt="Portfolio ロゴ" width="320">
</p>

<p align="center">
  <a href="README_en.md">English</a> | <a href="README_ko.md">한국어</a> | 日本語
</p>

# Portfolio

## プロジェクト概要
文章と写真を投稿し、他の会員をフォローし、AIと会話できるWebサービスです。フロントエンドはNext.js、バックエンドはDjango、データベースはPostgreSQLを使用し、韓国語・日本語・英語に対応しています。

## サービスURL
https://frontend-399662011617.asia-northeast1.run.app

## 主な機能
- **会員**: メールの認証コードによる新規登録、ログインとログアウト、パスワード再設定（メール、または電話番号でのアカウント照会）
- **ゲスト**: アカウントなしで全体公開の投稿の閲覧とAIチャットの利用
- **プロフィール**: プロフィール写真とニックネームの編集、他の会員のプロフィール閲覧
- **掲示板**: 文章と写真（最大10枚）の投稿・編集・削除、公開範囲（全体 / フォロワー）の選択
- **フォロー**: フォローとフォロー解除、フォロワー公開の投稿の閲覧
- **AIチャット**: 会話を保存しない単一の会話画面、Markdown形式の返信
- **多言語**: ko、ja、en

ショートメニューは未実装のため無効になっています。詳しい動作は[画面ごとの詳細な動作](docs/ja/FEATURES.md)を参照してください。

## 技術スタック
| 区分 | 技術 |
|---|---|
| フロントエンド | TypeScript 6.0、Next.js 16.4.6 (App Router)、React 19.3.1、Sass (SCSS Modules)、next-intl 4、react-markdown 10、ESLint 9 |
| バックエンド | Python 3.12、Django 5.2、Django REST Framework 3.16、Pillow 13、django-cors-headers、Poetry |
| デプロイ用サーバー・ストレージ | gunicorn、WhiteNoise、django-storages (S3) |
| データベース | PostgreSQL 16.2（開発）、Supabase（本番）、pgAdmin 8.8 |
| インフラ | Docker、Docker Compose、Google Cloud Run、Tailscale |

## 実行環境
- Docker、Docker Compose
- Git

Node.js 26とPython 3.12.2はDockerイメージに含まれているため、別途インストールする必要はありません。メール送信にはGmailアカウントが、AIチャットには`mlx_lm.server`を実行するMac miniとTailscaleが必要です。

## インストール方法
1. リポジトリを取得します。
   ```bash
   git clone <repository-url>
   cd next_project
   ```
2. 環境変数ファイルを4つ作成します。Gitには含まれないため、自分で作成する必要があります。値は[環境変数](#環境変数)を参照してください。
   - `.env.db`
   - `.env.pgadmin`
   - `backend/.env.dev`（`backend/env.example`をコピーして作成）
   - `frontend/.env`
3. イメージをビルドします。依存パッケージはこの時点でインストールされます。
   ```bash
   docker-compose build
   ```

## 環境変数
以下の値は例です。`<...>`は自分で決めた値に置き換え、実際のパスワードはGitやドキュメントに残さないでください。値を変更した後は`docker-compose up -d <サービス名>`でコンテナを作り直す必要があります（再起動だけでは反映されません）。

### データベース (`.env.db`)
```bash
POSTGRES_DB=next_project_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<DBパスワード>
```

### pgAdmin (`.env.pgadmin`)
```bash
PGADMIN_DEFAULT_EMAIL=<ログイン用メールアドレス>
PGADMIN_DEFAULT_PASSWORD=<ログインパスワード>
```

### バックエンド (`backend/.env.dev`)
```bash
DEBUG=True
SECRET_KEY=<ランダムな長い文字列>
ALLOWED_HOSTS=localhost,127.0.0.1,backend-dev
DATABASE_URL=postgresql://postgres:<DBパスワード>@db-dev:5432/next_project_db
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
FRONTEND_URL=http://localhost:3000
```

| 変数 | 役割 |
|---|---|
| `DEBUG` | 開発用のデバッグモード |
| `SECRET_KEY` | Djangoの秘密鍵 |
| `ALLOWED_HOSTS` | 接続を許可するホスト名 |
| `DATABASE_URL` | DBの接続先 |
| `CORS_ALLOWED_ORIGINS` | APIリクエストを許可するフロントエンドのアドレス |
| `FRONTEND_URL` | パスワード再設定リンクに使うアドレス |

メール、管理者アカウント、AIチャットの変数は以下で説明します。全項目は[`backend/env.example`](backend/env.example)、本番環境の変数は[デプロイ文書](docs/ja/DEPLOYMENT.md)を参照してください。

### フロントエンド (`frontend/.env`)
```bash
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:8000/api
SERVER_API_URL=http://backend-dev:8000/api
NEXT_PUBLIC_APP_NAME=Portfolio
```

| 変数 | 役割 |
|---|---|
| `NODE_ENV` | Node.jsの実行モード |
| `NEXT_PUBLIC_API_URL` | ブラウザが呼び出すAPIのアドレス |
| `NEXT_PUBLIC_APP_NAME` | サービス名 |
| `SERVER_API_URL` | ページを生成する前にサーバーがセッション確認のために呼び出すAPIのアドレス |

### メール送信 (Gmail)
登録用の認証コードと再設定リンクはSMTPで実際に送信されます。Googleアカウントで2段階認証を有効にしてアプリパスワードを発行し、`backend/.env.dev`に入力します。

```bash
EMAIL_HOST_USER=<送信元のGmailアドレス>
EMAIL_HOST_PASSWORD=<アプリパスワード>
DEFAULT_FROM_EMAIL=<送信元のGmailアドレス>
```

開発環境の再設定リンクは`FRONTEND_URL`（デフォルトは`http://localhost:3000`）を指すため、開発PCでのみ開けます。自動テストは実際のメールを送信しません。

### 管理者アカウント
`backend/.env.dev`に3つの値を入力します。

```bash
DJANGO_SUPERUSER_USERNAME=<ユーザー名>
DJANGO_SUPERUSER_EMAIL=<メールアドレス>
DJANGO_SUPERUSER_PASSWORD=<パスワード>
```

コンテナの起動時に、同じユーザー名のアカウントがなければ作成します。1つでも空の場合は、アカウントを作らずにサーバーだけを起動します。既存のアカウントは変更しないため、パスワードは次のコマンドで変更します。

```bash
docker-compose exec backend-dev python manage.py changepassword <ユーザー名>
```

### AIチャット（Mac miniとの接続）
DjangoがTailscale経由でMac miniの`mlx_lm.server`に接続します。Mac miniと開発PCは同じTailscaleネットワークに参加している必要があります。

> **セキュリティ上の注意**: `mlx_lm.server`はトークンを確認しません。接続できる端末は誰でもAIを利用できるため、TailscaleのACLで8080番ポートを必要な端末だけに許可してください。

1. Mac miniのTailscale IPを確認します。
   ```bash
   tailscale ip -4
   ```
2. そのIPでAIサーバーを起動します。`0.0.0.0`を指定するとWi-Fiなど他のネットワークにも公開されるため、使用しないでください。
   ```bash
   export HF_HUB_OFFLINE=1
   mlx_lm.server --model ./models/qwen3-8b-4bit --host <Mac miniのTailscale IP> --port 8080
   ```
3. `backend/.env.dev`に値を入力します。`AI_CHAT_API_TOKEN`と`AI_CHAT_HTTP_PROXY`は空のままにします。
   ```bash
   AI_CHAT_BASE_URL=http://<Mac miniのTailscale IP>:8080
   AI_CHAT_API_TOKEN=
   AI_CHAT_MODEL=default_model
   ```
4. `docker-compose up -d backend-dev`でコンテナを作り直します。
5. 接続を確認します。`200`が表示されれば接続できています。
   ```bash
   docker-compose exec backend-dev python -c "import urllib.request as r; print(r.urlopen('http://<Mac miniのTailscale IP>:8080/v1/models', timeout=10).status)"
   ```

`AI_CHAT_BASE_URL`が空の場合、AIチャットは返信を受け取れません。返信はストリーミングで表示します。AIサーバーから何も届かないときの待ち時間は`AI_CHAT_TIMEOUT`（デフォルト60秒）、返信全体の最大時間は`AI_CHAT_MAX_SECONDS`（デフォルト240秒）、返信の長さは`AI_CHAT_MAX_TOKENS`（デフォルト1024）で調整します。

## 実行方法
```bash
docker-compose up -d          # すべて起動
docker-compose logs -f        # ログを確認
docker-compose down           # 停止
```

バックエンドは起動時にマイグレーションと開発サーバーを自動で実行し、フロントエンドは`npm run dev`を実行します。

| サービス | アドレス |
|---|---|
| フロントエンド | http://localhost:3000 |
| バックエンドAPI | http://localhost:8000/api |
| Django管理画面 | http://localhost:8000/admin |
| pgAdmin | http://localhost:5050 |

- フロントエンドには`localhost`でアクセスしてください。`127.0.0.1`でアクセスするとログインが維持されません。
- pgAdminでDBを登録するときは、ホスト`db-dev`、ポート`5432`と`.env.db`の値を使用します。

## システム構成
```text
[開発] ブラウザ → Next.js(:3000)
       ブラウザ → Django(:8000) → PostgreSQL
                                 └ Tailscale → Mac mini(mlx_lm.server)

[本番] ブラウザ → Cloud Run(Next.js) ─ /apiを転送 → Cloud Run(Django) → Supabase(DB、写真)
                                                    └ Tailscale → Mac mini(mlx_lm.server)
```

## プロジェクト構成
```text
next_project/
├── backend/              # Djangoバックエンド
│   ├── apps/             # auth(会員)、feed(投稿・フォロー)、ai_chat(AIチャット)
│   ├── common/           # 共通API
│   └── config/           # 設定、最上位URL
├── frontend/             # Next.jsフロントエンド
│   ├── public/           # 静的ファイル
│   └── src/              # app(画面)、components、api、i18n、styles、validation
├── docs/                 # 詳細ドキュメント(ko、en、ja)
└── docker-compose.yml    # 開発環境の構成
```

全体の構成は[バックエンドREADME](backend/README.md)と[フロントエンドREADME](frontend/README.md)（韓国語）を参照してください。

## テスト方法
```bash
# バックエンドのテスト
docker-compose exec backend-dev python manage.py test

# フロントエンドのlint（自動テストはありません）
docker-compose exec frontend-dev npm run lint
```

## 関連ドキュメント
- [API](docs/ja/API.md)
- [画面ごとの詳細な動作](docs/ja/FEATURES.md)
- [開発ガイド](docs/ja/DEVELOPMENT.md)
- [デプロイ](docs/ja/DEPLOYMENT.md)
- [バックエンドの構成](backend/README.md)（韓国語）
- [フロントエンドの構成](frontend/README.md)（韓国語）
