# 로그아웃 API
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from ..session import MemberSessionAuthentication


# 코드적 해석: 세션 인증과 CSRF 검사를 통과한 요청의 세션 데이터를 DB에서 삭제하고 쿠키 만료
# 기능적 설명: 현재 브라우저의 로그인 해제 API
@api_view(['POST'])
@authentication_classes([MemberSessionAuthentication])
@permission_classes([IsAuthenticated])
def logout(request):
    request.session.flush()

    return Response({
        'success': True,
        'message': '로그아웃했습니다.'
    }, status=status.HTTP_200_OK)
