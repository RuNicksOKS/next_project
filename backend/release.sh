#!/bin/bash
# 배포할 때 한 번 실행하는 작업 (Cloud Run Job): DB 구조 반영, 캐시 테이블, 관리자 계정
set -e

python manage.py migrate --noinput
python manage.py createcachetable

# 관리자 계정: 세 값이 모두 있고 같은 아이디가 없을 때만 생성
if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_EMAIL" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
    python manage.py shell -c "
import os
from django.contrib.auth import get_user_model
from django.core.management import call_command
User = get_user_model()
if not User.objects.filter(username=os.environ['DJANGO_SUPERUSER_USERNAME']).exists():
    call_command('createsuperuser', interactive=False)
"
fi
