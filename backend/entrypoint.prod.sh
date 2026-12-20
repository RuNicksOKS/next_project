#!/bin/bash
# Cloud Run 시작 스크립트: Tailscale에 접속한 뒤 웹 서버를 실행
# 마이그레이션은 여기서 하지 않고 release.sh를 Cloud Run Job으로 실행

TAILSCALE_SOCKET=/tmp/tailscaled.sock

if [ -n "$TS_OAUTH_SECRET" ]; then
    # Cloud Run에서는 네트워크 장치를 만들 수 없어 userspace 모드로 실행하고, 로컬 HTTP 프록시로 접속
    tailscaled --tun=userspace-networking --state=mem: --socket="$TAILSCALE_SOCKET" \
        --outbound-http-proxy-listen=localhost:1055 &

    for _ in $(seq 1 50); do
        [ -S "$TAILSCALE_SOCKET" ] && break
        sleep 0.1
    done

    # 접속에 실패해도 웹 서버는 실행함 (AI 채팅만 동작하지 않음)
    tailscale --socket="$TAILSCALE_SOCKET" up --timeout=30s \
        --auth-key="${TS_OAUTH_SECRET}?ephemeral=true&preauthorized=true" \
        --advertise-tags="${TS_TAG:-tag:cloudrun}" \
        || echo "Tailscale connection failed: AI chat is unavailable"
else
    echo "TS_OAUTH_SECRET is not set: skipping Tailscale"
fi

# AI 채팅의 동시 처리 제한이 프로세스 단위이므로 워커는 1개로 두고 스레드로 처리
# 제한 시간은 AI 답변 전체 시간(기본 240초)과 대기 순번(30초)을 고려해 Cloud Run의 제한(300초)에 맞춤
exec gunicorn config.wsgi --bind "0.0.0.0:${PORT:-8080}" --workers 1 --threads 8 --timeout 300
