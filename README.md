<p align="center">
  <img src="frontend/public/images/logo.svg" alt="Portfolio logo" width="320">
</p>

<p align="center">
  English | <a href="README_ko.md">한국어</a> | <a href="README_ja.md">日本語</a>
</p>

# Portfolio

## Overview
A web service where you can post text and photos, follow other members and chat with an AI. The frontend uses Next.js, the backend Django and the database PostgreSQL. Korean, Japanese and English are supported.

## Service URL
https://frontend-399662011617.asia-northeast1.run.app

## Features
- **Accounts**: sign-up with an email verification code, log in and log out, password recovery (by email, or by looking up the account with a phone number)
- **Guest**: view public posts and use AI Chat without an account
- **Profile**: edit your profile photo and nickname, view other members' profiles
- **Board**: create, edit and delete posts with text and photos (up to 10), choose the audience (everyone / followers)
- **Follow**: follow and unfollow, see followers-only posts
- **AI Chat**: a single conversation window that is not saved, with Markdown replies
- **Languages**: ko, ja, en

The Shorts menu is not implemented yet and is disabled. For detailed behavior, see [Screen behavior](docs/en/FEATURES.md).

## Tech stack
| Category | Technology |
|---|---|
| Frontend | TypeScript 6.0, Next.js 16.4.6 (App Router), React 19.3.1, Sass (SCSS Modules), next-intl 4, react-markdown 10, ESLint 9 |
| Backend | Python 3.12, Django 5.2, Django REST Framework 3.16, Pillow 13, django-cors-headers, Poetry |
| Deployment server and storage | gunicorn, WhiteNoise, django-storages (S3) |
| Database | PostgreSQL 16.2 (development), Supabase (deployment), pgAdmin 8.8 |
| Infrastructure | Docker, Docker Compose, Google Cloud Run, Tailscale |

## Requirements
- Docker, Docker Compose
- Git

Node.js 26 and Python 3.12.2 are included in the Docker images, so you do not need to install them. Sending mail requires a Gmail account, and AI Chat requires a Mac mini running `mlx_lm.server` and Tailscale.

## Installation
1. Get the repository.
   ```bash
   git clone <repository-url>
   cd next_project
   ```
2. Create the 4 environment files. They are not included in Git, so you have to create them yourself. See [Environment variables](#environment-variables) for the values.
   - `.env.db`
   - `.env.pgadmin`
   - `backend/.env.dev` (copy `backend/env.example` and fill it in)
   - `frontend/.env`
3. Build the images. Dependencies are installed at this step.
   ```bash
   docker-compose build
   ```

## Environment variables
The values below are examples. Replace `<...>` with your own values, and never leave real passwords in Git or in documents. After changing a value, recreate the container with `docker-compose up -d <service name>` (a restart alone does not apply it).

### Database (`.env.db`)
```bash
POSTGRES_DB=next_project_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<DB password>
```

### pgAdmin (`.env.pgadmin`)
```bash
PGADMIN_DEFAULT_EMAIL=<login email>
PGADMIN_DEFAULT_PASSWORD=<login password>
```

### Backend (`backend/.env.dev`)
```bash
DEBUG=True
SECRET_KEY=<long random string>
ALLOWED_HOSTS=localhost,127.0.0.1,backend-dev
DATABASE_URL=postgresql://postgres:<DB password>@db-dev:5432/next_project_db
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
FRONTEND_URL=http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `DEBUG` | Debug mode for development |
| `SECRET_KEY` | Django secret key |
| `ALLOWED_HOSTS` | Host names allowed to connect |
| `DATABASE_URL` | Database connection URL |
| `CORS_ALLOWED_ORIGINS` | Frontend origins allowed to call the API |
| `FRONTEND_URL` | Address used in password reset links |

The mail, admin account and AI Chat variables are described below. See [`backend/env.example`](backend/env.example) for the full list, and the [deployment document](docs/en/DEPLOYMENT.md) for deployment variables.

### Frontend (`frontend/.env`)
```bash
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:8000/api
SERVER_API_URL=http://backend-dev:8000/api
NEXT_PUBLIC_APP_NAME=Portfolio
```

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Node.js execution mode |
| `NEXT_PUBLIC_API_URL` | API address called by the browser |
| `NEXT_PUBLIC_APP_NAME` | Service name |
| `SERVER_API_URL` | API address called by the server to check the session before rendering pages |

### Mail (Gmail)
Sign-up verification codes and password reset links are actually sent over SMTP. Turn on 2-Step Verification in your Google account, issue an app password, and enter it in `backend/.env.dev`.

```bash
EMAIL_HOST_USER=<sender Gmail address>
EMAIL_HOST_PASSWORD=<app password>
DEFAULT_FROM_EMAIL=<sender Gmail address>
```

In development, reset links point to `FRONTEND_URL` (default `http://localhost:3000`), so they only open on the development PC. Automated tests do not send real mail.

### Admin account
Enter the three values in `backend/.env.dev`.

```bash
DJANGO_SUPERUSER_USERNAME=<username>
DJANGO_SUPERUSER_EMAIL=<email>
DJANGO_SUPERUSER_PASSWORD=<password>
```

When the container starts, the account is created if no account with the same username exists. If any value is empty, only the server starts, without creating an account. Existing accounts are not changed, so change a password with the command below.

```bash
docker-compose exec backend-dev python manage.py changepassword <username>
```

### AI Chat (Mac mini connection)
Django connects to `mlx_lm.server` on the Mac mini through Tailscale. The Mac mini and the development PC must be on the same Tailscale network.

> **Security warning**: `mlx_lm.server` does not check tokens. Any device that can reach it can use the AI, so use Tailscale ACLs to allow port 8080 only for the devices that need it.

1. Check the Tailscale IP on the Mac mini.
   ```bash
   tailscale ip -4
   ```
2. Run the AI server on that IP. Do not use `0.0.0.0`, which also opens it to other networks such as Wi-Fi.
   ```bash
   export HF_HUB_OFFLINE=1
   mlx_lm.server --model ./models/qwen3-8b-4bit --host <Mac mini Tailscale IP> --port 8080
   ```
3. Enter the values in `backend/.env.dev`. Leave `AI_CHAT_API_TOKEN` and `AI_CHAT_HTTP_PROXY` empty.
   ```bash
   AI_CHAT_BASE_URL=http://<Mac mini Tailscale IP>:8080
   AI_CHAT_API_TOKEN=
   AI_CHAT_MODEL=default_model
   ```
4. Recreate the container with `docker-compose up -d backend-dev`.
5. Check the connection. `200` means it is connected.
   ```bash
   docker-compose exec backend-dev python -c "import urllib.request as r; print(r.urlopen('http://<Mac mini Tailscale IP>:8080/v1/models', timeout=10).status)"
   ```

If `AI_CHAT_BASE_URL` is empty, AI Chat cannot get replies. Replies are streamed. Adjust how long to wait while nothing arrives from the AI server with `AI_CHAT_TIMEOUT` (default 60 seconds), the maximum time for a whole reply with `AI_CHAT_MAX_SECONDS` (default 240 seconds) and the reply length with `AI_CHAT_MAX_TOKENS` (default 1024).

## Running
```bash
docker-compose up -d          # Start everything
docker-compose logs -f        # View logs
docker-compose down           # Stop
```

On startup the backend automatically runs migrations and the development server, and the frontend runs `npm run dev`.

| Service | Address |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000/api |
| Django admin | http://localhost:8000/admin |
| pgAdmin | http://localhost:5050 |

- Open the frontend with `localhost`. With `127.0.0.1` the login is not kept.
- When registering the database in pgAdmin, use host `db-dev`, port `5432` and the values in `.env.db`.

## System architecture
```text
[Development] Browser → Next.js(:3000)
              Browser → Django(:8000) → PostgreSQL
                                        └ Tailscale → Mac mini(mlx_lm.server)

[Deployment]  Browser → Cloud Run(Next.js) ─ forwards /api → Cloud Run(Django) → Supabase(DB, photos)
                                                             └ Tailscale → Mac mini(mlx_lm.server)
```

## Project structure
```text
next_project/
├── backend/              # Django backend
│   ├── apps/             # auth (members), feed (posts, follows), ai_chat (AI Chat)
│   ├── common/           # Common API
│   └── config/           # Settings, top-level URLs
├── frontend/             # Next.js frontend
│   ├── public/           # Static files
│   └── src/              # app (screens), components, api, i18n, styles, validation
├── docs/                 # Detailed documents (ko, en, ja)
└── docker-compose.yml    # Development environment
```

For the full structure, see the [backend README](backend/README.md) and the [frontend README](frontend/README.md) (Korean).

## Testing
```bash
# Backend tests
docker-compose exec backend-dev python manage.py test

# Frontend lint (there are no automated tests)
docker-compose exec frontend-dev npm run lint
```

## Related documents
- [API](docs/en/API.md)
- [Screen behavior](docs/en/FEATURES.md)
- [Development guide](docs/en/DEVELOPMENT.md)
- [Deployment](docs/en/DEPLOYMENT.md)
- [Backend structure](backend/README.md) (Korean)
- [Frontend structure](frontend/README.md) (Korean)
