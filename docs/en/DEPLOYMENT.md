# Deployment

[Back to README](../../README_en.md)

The frontend and backend run on Google Cloud Run (Tokyo, `asia-northeast1`), the database and photo storage on Supabase (Tokyo, `ap-northeast-1`), and AI Chat connects to the Mac mini through Tailscale.

```text
Browser → Cloud Run(Next.js) ─ forwards /api → Cloud Run(Django) → Supabase(DB, photos)
                                               └ Tailscale → Mac mini(mlx_lm.server)
```

The `Dockerfile` and `docker-compose.yml` for local development stay as they are; deployment uses `Dockerfile.prod` in each folder.

## 1. Preparation
- Supabase: create a project → **turn off the Data API** (if left on, tables can be accessed without going through Django) → create a public bucket in Storage → issue S3 access keys → check the Session pooler connection string of the DB
  - Because the bucket is public, anyone who knows the URL can view photos, including those of followers-only posts.
- Tailscale: create an OAuth client with write access to `auth_keys` and the `tag:cloudrun` tag; in the ACL, allow `tag:cloudrun` only to port 8080 of the Mac mini
- Mac mini: `mlx_lm.server --model ./models/qwen3-8b-4bit --host <Mac mini Tailscale IP> --port 8080` (it does not check tokens, so the ACL is what blocks access)
- Google Cloud: a project and billing account, an Artifact Registry repository, Secret Manager

## 2. Backend environment variables
Store secrets (`SECRET_KEY`, `DATABASE_URL`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `TS_OAUTH_SECRET`, `EMAIL_HOST_PASSWORD`, `DJANGO_SUPERUSER_PASSWORD`) in Secret Manager.

| Name | Value |
|---|---|
| `DATABASE_URL` | `postgresql://...pooler.supabase.com:5432/postgres?sslmode=require` |
| `ALLOWED_HOSTS` | The backend's `run.app` host name |
| `CORS_ALLOWED_ORIGINS`, `FRONTEND_URL` | Frontend address (`https://...run.app`) |
| `STORAGE_ENDPOINT_URL` | `https://<project>.storage.supabase.co/storage/v1/s3` |
| `STORAGE_BUCKET` | Bucket name |
| `STORAGE_PUBLIC_DOMAIN` | `<project>.supabase.co/storage/v1/object/public/<bucket>` |
| `AI_CHAT_BASE_URL` | `http://<Mac mini Tailscale IP>:8080` |
| `AI_CHAT_HTTP_PROXY` | `http://localhost:1055` |
| `EMAIL_HOST_USER`, `DEFAULT_FROM_EMAIL` | Sender Gmail address |
| `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_EMAIL` | First admin account |

## 3. Deployment steps
```bash
REGION=asia-northeast1
REPO=$REGION-docker.pkg.dev/<project ID>/<repository>

# Backend image
docker build -f backend/Dockerfile.prod -t $REPO/backend backend
docker push $REPO/backend

# Apply DB schema, cache table, admin account (set variables and secrets with --set-env-vars, --set-secrets)
gcloud run jobs deploy backend-release --image $REPO/backend --region $REGION --command bash --args release.sh
gcloud run jobs execute backend-release --region $REGION --wait

# Backend
gcloud run deploy backend --image $REPO/backend --region $REGION --allow-unauthenticated --max-instances 1 --timeout 300

# Frontend (BACKEND_URL and SERVER_API_URL use the address of the backend deployed above)
docker build -f frontend/Dockerfile.prod --build-arg BACKEND_URL=https://<backend address> -t $REPO/frontend frontend
docker push $REPO/frontend
gcloud run deploy frontend --image $REPO/frontend --region $REGION --allow-unauthenticated --update-env-vars SERVER_API_URL=https://<backend address>/api
```

## 4. Checks after deployment
- Login, photo upload, mail sending, admin site (`<backend address>/admin/`), AI Chat
- **Client IP detection (`NUM_PROXIES`)**: with the default `0`, different users appear to share one IP and therefore share the login (5 per minute) and guest login (10 per minute) limits. Check the actual `X-Forwarded-For` value and adjust it, and also make sure the IP cannot be spoofed by connecting to the backend address directly.
