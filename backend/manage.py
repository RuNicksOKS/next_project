#!/usr/bin/env python
"""Django's command-line utility for administrative tasks."""
import os
import sys


def main():
    """기능적 설명: 서버 실행, 마이그레이션 등 Django 관리 명령어를 실행하는 진입 함수.

    코드적 해석: 설정 모듈이 지정되지 않았으면 개발 설정(config.settings.dev)을 기본값으로 지정한다.
    Django의 명령어 실행 함수를 불러와 터미널에서 입력한 인자(sys.argv)를 넘겨 실행하며,
    Django가 설치되지 않았으면 안내 문구와 함께 ImportError를 발생시킨다.

    Raises:
        ImportError: Django를 불러올 수 없을 때.
    """
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.dev')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
