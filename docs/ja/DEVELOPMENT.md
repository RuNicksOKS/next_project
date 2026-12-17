# 開発ガイド

[READMEに戻る](../../README_ja.md)

## 新しいAPIエンドポイントの追加
1. ビュー関数を追加
   - `auth`: `backend/apps/auth/<機能>/views.py`（例: `login/views.py`）
   - その他のアプリ: `backend/apps/<アプリ>/`に機能ごとのファイルを作成して追加
2. `backend/apps/<アプリ>/urls.py`にURLパターンを追加
3. 必要に応じて`backend/apps/<アプリ>/models.py`にモデルを追加
4. マイグレーションを実行（バックエンドコンテナ内）: `python manage.py makemigrations && python manage.py migrate`
   - `auth`アプリのラベルは`api`のため、アプリを指定するときは`makemigrations api`のように使用

## 環境ごとの設定
`DJANGO_SETTINGS_MODULE`環境変数で設定を選択します。
- `config.settings.dev`: 開発（`manage.py`のデフォルト）
- `config.settings.stg`: ステージング（`SECRET_KEY`必須）
- `config.settings.prod`: 本番（`wsgi.py`、`asgi.py`のデフォルト、`SECRET_KEY`必須）

## 新しいページの追加
1. `frontend/src/app/[locale]/(auth)/`または`(main)/`の下に新しいフォルダを作成
2. `page.tsx`ファイルを作成
3. 必要に応じて`layout.tsx`ファイルを作成
4. 画面専用のファイルは`_components`、`_services`、`_styles`フォルダに配置（フォルダ構成のルールは`frontend/CLAUDE.md`を参照）

## スタイリング
- SCSS CSS Modulesを使用（`<名前>.module.scss`と`_mobile`、`_tablet`、`_pc`）
- グローバルスタイルは`frontend/src/styles/globals.scss`で定義
