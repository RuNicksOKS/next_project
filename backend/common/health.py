# 서버 동작 확인용 공통 API
from rest_framework.decorators import api_view
from rest_framework.response import Response


# 백엔드 연결을 확인하는 Hello World API
@api_view(['GET'])
def hello(request):
    """
    Hello World API 엔드포인트
    """
    return Response({
        'message': 'Hello from Django Backend!',
        'status': 'success'
    })


# 서비스 상태를 반환하는 헬스 체크 API
@api_view(['GET'])
def health(request):
    """
    헬스 체크 API 엔드포인트
    """
    return Response({
        'status': 'healthy',
        'service': 'Django Backend',
        'version': '1.0.0'
    })
