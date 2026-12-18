# 배포

[README로 돌아가기](../../README_ko.md)

Google Cloud Run(도쿄, `asia-northeast1`)에 프론트엔드와 백엔드를 올리고, DB와 사진 저장은 Supabase(도쿄, `ap-northeast-1`), AI 채팅은 Tailscale로 Mac mini에 접속합니다.

```text
브라우저 → Cloud Run(Next.js) ─ /api 전달 → Cloud Run(Django) → Supabase(DB, 사진)
                                              └ Tailscale → Mac mini(mlx_lm.server)
```

로컬 개발용 `Dockerfile`, `docker-compose.yml`은 그대로이며, 배포에는 각 폴더의 `Dockerfile.prod`를 사용합니다.

## 1. 준비
- Supabase: 프로젝트 생성 → **Data API 끄기**(켜 두면 Django를 거치지 않고 테이블에 접근할 수 있음) → Storage에 공개 버킷 생성 → S3 접속 키 발급 → DB의 Session pooler 연결 문자열 확인
  - 공개 버킷이므로 팔로워 공개 글의 사진도 주소를 아는 사람은 볼 수 있습니다.
- Tailscale: `auth_keys` 쓰기 권한과 `tag:cloudrun` 태그의 OAuth 클라이언트 생성, ACL에서 `tag:cloudrun`은 Mac mini의 8080 포트만 허용
- Mac mini: `mlx_lm.server --model ./models/qwen3-8b-4bit --host <Mac mini Tailscale IP> --port 8080` (토큰 확인이 없으므로 ACL이 접근을 막는 수단)
- Google Cloud: 프로젝트와 결제 계정, Artifact Registry 저장소, Secret Manager

## 2. 백엔드 환경 변수
비밀값(`SECRET_KEY`, `DATABASE_URL`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`, `TS_OAUTH_SECRET`, `EMAIL_HOST_PASSWORD`, `DJANGO_SUPERUSER_PASSWORD`)은 Secret Manager에 저장합니다.

| 이름 | 값 |
|---|---|
| `DATABASE_URL` | `postgresql://...pooler.supabase.com:5432/postgres?sslmode=require` |
| `ALLOWED_HOSTS` | 백엔드의 `run.app` 호스트 이름 |
| `CORS_ALLOWED_ORIGINS`, `FRONTEND_URL` | 프론트엔드 주소 (`https://...run.app`) |
| `STORAGE_ENDPOINT_URL` | `https://<프로젝트>.storage.supabase.co/storage/v1/s3` |
| `STORAGE_BUCKET` | 버킷 이름 |
| `STORAGE_PUBLIC_DOMAIN` | `<프로젝트>.supabase.co/storage/v1/object/public/<버킷>` |
| `AI_CHAT_BASE_URL` | `http://<Mac mini Tailscale IP>:8080` |
| `AI_CHAT_HTTP_PROXY` | `http://localhost:1055` |
| `EMAIL_HOST_USER`, `DEFAULT_FROM_EMAIL` | 보내는 Gmail 주소 |
| `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_EMAIL` | 최초 관리자 계정 |

## 3. 배포 순서
```bash
REGION=asia-northeast1
REPO=$REGION-docker.pkg.dev/<프로젝트 ID>/<저장소>

# 백엔드 이미지
docker build -f backend/Dockerfile.prod -t $REPO/backend backend
docker push $REPO/backend

# DB 구조 반영, 캐시 테이블, 관리자 계정 (환경 변수와 비밀값은 --set-env-vars, --set-secrets로 지정)
gcloud run jobs deploy backend-release --image $REPO/backend --region $REGION --command bash --args release.sh
gcloud run jobs execute backend-release --region $REGION --wait

# 백엔드
gcloud run deploy backend --image $REPO/backend --region $REGION --allow-unauthenticated --max-instances 1 --timeout 300

# 프론트엔드 (BACKEND_URL, SERVER_API_URL에는 위에서 배포한 백엔드 주소 사용)
docker build -f frontend/Dockerfile.prod --build-arg BACKEND_URL=https://<백엔드 주소> -t $REPO/frontend frontend
docker push $REPO/frontend
gcloud run deploy frontend --image $REPO/frontend --region $REGION --allow-unauthenticated --update-env-vars SERVER_API_URL=https://<백엔드 주소>/api
```

## 4. 배포 후 확인
- 로그인, 사진 업로드, 메일 발송, 관리자 화면(`<백엔드 주소>/admin/`), AI 채팅
- **접속 IP 판단(`NUM_PROXIES`)**: 기본값 `0`에서는 여러 사용자가 같은 IP로 보여 로그인(분당 5회)과 게스트 로그인(분당 10회) 횟수 제한을 함께 씁니다. 실제 `X-Forwarded-For` 값을 확인해 조정해야 하며, 백엔드 주소로 직접 접속해 IP를 속일 수 없는지도 확인해야 합니다.
