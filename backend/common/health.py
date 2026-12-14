# 서버 동작 확인용 공통 API
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def hello(request):
    """기능적 설명: 프론트엔드가 백엔드와 연결되는지 확인하는 Hello World API.

    코드적 해석: GET 요청을 받으면 인사 문구와 성공 상태를 담은 JSON 응답을 바로 반환한다.

    Args:
        request: 들어온 HTTP 요청.

    Returns:
        message와 status를 담은 JSON 응답.
    """
    return Response({
        'message': 'Hello from Django Backend!',
        'status': 'success'
    })


@api_view(['GET'])
def health(request):
    """기능적 설명: 서비스가 정상 동작 중인지 알려주는 헬스 체크 API.

    코드적 해석: GET 요청을 받으면 상태(healthy), 서비스 이름, 버전을 담은 JSON 응답을 반환한다.
    DB 같은 외부 구성요소는 확인하지 않고 서버가 요청에 응답하는지만 보여준다.

    Args:
        request: 들어온 HTTP 요청.

    Returns:
        status, service, version을 담은 JSON 응답.
    """
    return Response({
        'status': 'healthy',
        'service': 'Django Backend',
        'version': '1.0.0'
    })
