#!/bin/bash

# 데이터베이스가 준비될 때까지 대기
echo "Waiting for database..."
while ! nc -z db-dev 5432; do
  sleep 1
done
echo "Database is ready!"

# Django 마이그레이션 실행
echo "Running migrations..."
python manage.py makemigrations
python manage.py migrate

# 슈퍼유저 생성: 계정 정보는 환경 변수에서만 읽음 (항목은 env.example 참고)
# 세 값 중 하나라도 없으면 만들지 않으며, 같은 아이디의 계정이 있으면 변경하지 않음
if [ -z "$DJANGO_SUPERUSER_USERNAME" ] || [ -z "$DJANGO_SUPERUSER_EMAIL" ] || [ -z "$DJANGO_SUPERUSER_PASSWORD" ]; then
    echo "Skipping superuser creation: set DJANGO_SUPERUSER_USERNAME, DJANGO_SUPERUSER_EMAIL and DJANGO_SUPERUSER_PASSWORD"
elif python manage.py shell -c "
import os, sys
from django.contrib.auth import get_user_model
User = get_user_model()
sys.exit(0 if User.objects.filter(username=os.environ['DJANGO_SUPERUSER_USERNAME']).exists() else 1)
"; then
    echo "Superuser already exists"
else
    echo "Creating superuser..."
    # --noinput은 DJANGO_SUPERUSER_* 환경 변수를 읽으므로 비밀번호가 명령 인자에 드러나지 않음
    python manage.py createsuperuser --noinput
fi

# Django 개발 서버 실행
echo "Starting Django development server..."
python manage.py runserver 0.0.0.0:8000
