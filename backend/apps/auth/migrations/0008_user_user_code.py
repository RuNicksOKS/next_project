import secrets
import string

from django.db import migrations, models

# apps/auth/models.py의 USER_CODE_ALPHABET, USER_CODE_LENGTH와 같은 값
# 마이그레이션은 이후 모델이 바뀌어도 같게 동작해야 하므로 모델 코드를 import하지 않고 값을 복사해 둠
ALPHABET = ''.join(char for char in string.ascii_letters + string.digits if char not in '0O1lI')
CODE_LENGTH = 10


def assign_user_codes(apps, schema_editor):
    """기능적 설명: 이미 가입한 회원 전원에게 고유 유저코드를 부여한다.

    코드적 해석: 코드가 없는 회원을 하나씩 조회해, 이미 쓰인 코드와 겹치지 않는 무작위 코드를 만들어 저장한다.
    이미 부여된 코드는 메모리 집합에 모아 두고 중복 여부를 확인한다.

    Args:
        apps: 마이그레이션 시점의 모델 목록.
        schema_editor: DB 스키마 편집기(사용하지 않음).
    """
    User = apps.get_model('api', 'User')
    used_codes = set(User.objects.exclude(user_code='').values_list('user_code', flat=True))

    for user in User.objects.filter(user_code=''):
        code = ''.join(secrets.choice(ALPHABET) for _ in range(CODE_LENGTH))
        while code in used_codes:
            code = ''.join(secrets.choice(ALPHABET) for _ in range(CODE_LENGTH))
        used_codes.add(code)
        User.objects.filter(pk=user.pk).update(user_code=code)


class Migration(migrations.Migration):
    """기능적 설명: 회원에게 고유 유저코드 항목을 추가한다.

    코드적 해석: 빈 값을 허용하는 항목을 먼저 추가하고(1), 기존 회원에게 코드를 부여한 뒤(2),
    unique 제약이 있는 필수 항목으로 바꾼다(3). 되돌릴 때는 코드 부여 단계는 아무것도 하지 않는다.
    """

    dependencies = [
        ('api', '0007_user_profile_image'),
    ]

    operations = [
        migrations.AddField(
            model_name='user',
            name='user_code',
            field=models.CharField(default='', editable=False, max_length=10),
            preserve_default=False,
        ),
        migrations.RunPython(assign_user_codes, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='user',
            name='user_code',
            field=models.CharField(editable=False, max_length=10, unique=True),
        ),
    ]
