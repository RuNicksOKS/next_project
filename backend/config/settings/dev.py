# 개발 환경 설정
from .base import *

# 개발 환경에서만 SECRET_KEY 기본값을 허용
SECRET_KEY = config('SECRET_KEY', default='django-insecure-%&q3o44k!p)l*+h)*j*vnp%rdkq((3)#=j!_43pffjy=6zgt^a')

DEBUG = config('DEBUG', default=True, cast=bool)
