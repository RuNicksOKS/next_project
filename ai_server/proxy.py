# Mac mini AI 서버(mlx_lm.server) 앞단 프록시
# AI 서버는 인증이 없고 자기 자신(127.0.0.1)에서만 접속을 받도록 실행한다.
# 이 프록시가 내부망에서 요청을 받아, 토큰이 맞는 요청 중 허용한 두 경로만 AI 서버로 전달한다.
# 표준 라이브러리만 사용하므로 별도 설치 없이 Mac mini의 Python으로 실행할 수 있다.
#
# 실행: AI_PROXY_TOKEN=<토큰> python3 proxy.py --host 0.0.0.0 --port 8081
import argparse
import hmac
import json
import logging
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib import error, request
from urllib.parse import urlsplit

logger = logging.getLogger('ai_proxy')

TOKEN_ENV_NAME = 'AI_PROXY_TOKEN'
# 추측하기 쉬운 짧은 토큰으로 실행되는 일을 막기 위한 최소 길이
MIN_TOKEN_LENGTH = 16

DEFAULT_HOST = '0.0.0.0'
DEFAULT_PORT = 8081
DEFAULT_UPSTREAM = 'http://127.0.0.1:8080'
# AI 서버 응답을 기다리는 최대 시간(초). Django의 대기 시간(기본 120초)보다 길게 둠
DEFAULT_UPSTREAM_TIMEOUT = 180
# 클라이언트가 요청을 천천히 보내며 연결을 붙잡고 있는 일을 막기 위한 읽기 제한 시간(초)
CLIENT_TIMEOUT_SECONDS = 30

# 전달을 허용하는 (메서드, 경로) 목록. 이 밖의 요청은 모두 404
ALLOWED_ROUTES = frozenset({
    ('POST', '/v1/chat/completions'),
    ('GET', '/v1/models'),
})

# 비정상적으로 큰 요청과 응답이 메모리를 다 쓰지 않도록 하는 상한(바이트)
MAX_REQUEST_BYTES = 1024 * 1024
MAX_RESPONSE_BYTES = 8 * 1024 * 1024

# 시스템에 설정된 HTTP 프록시를 거치지 않고 AI 서버에 직접 접속하는 요청 도구
_DIRECT_OPENER = request.build_opener(request.ProxyHandler({}))


class ProxyHandler(BaseHTTPRequestHandler):
    """기능적 설명: 요청 하나를 검사하고 AI 서버로 전달하는 처리기.

    코드적 해석: 요청이 들어오면 토큰, 경로와 메서드, 요청 크기를 차례로 검사한다. 모두 통과하면 AI 서버에 같은 내용을 보내고
    받은 응답을 그대로 돌려준다. 토큰 검사를 가장 먼저 하므로 토큰이 없는 쪽은 어떤 경로가 있는지도 알 수 없다.
    """

    timeout = CLIENT_TIMEOUT_SECONDS
    server_version = 'AiProxy'
    sys_version = ''

    def do_GET(self):
        """기능적 설명: 모든 메서드의 요청을 하나의 처리 흐름으로 보낸다.

        코드적 해석: GET을 포함한 모든 메서드가 이 함수(또는 같은 함수를 가리키는 이름)로 들어와 _handle을 실행한다.
        허용 여부는 _handle이 메서드와 경로를 함께 보고 판단한다.
        """
        self._handle()

    do_POST = do_PUT = do_PATCH = do_DELETE = do_HEAD = do_OPTIONS = do_GET

    def log_message(self, format, *args):
        """기능적 설명: 접속 기록을 표준 출력 대신 로거로 남긴다.

        코드적 해석: 접속한 주소와 요청 줄, 응답 코드만 기록한다. 요청 본문과 토큰은 기록하지 않는다.

        Args:
            format: 기록 문장 형식.
            *args: 형식에 채울 값.
        """
        logger.info('%s %s', self.address_string(), format % args)

    def _handle(self):
        """기능적 설명: 요청을 검사하고 통과하면 AI 서버로 전달한다.

        코드적 해석: 토큰이 틀리면 401, 허용 목록에 없는 메서드와 경로이면 404를 돌려준다. POST이면 본문 길이를 확인해
        본문을 읽고, 그 뒤 AI 서버로 전달한다.
        """
        if not self._is_authorized():
            self._send_json(401, {'error': 'unauthorized'}, {'WWW-Authenticate': 'Bearer'})
            return

        path = urlsplit(self.path).path
        if (self.command, path) not in ALLOWED_ROUTES:
            self._send_json(404, {'error': 'not_found'})
            return

        body = None
        if self.command == 'POST':
            body = self._read_body()
            if body is None:
                return

        self._forward(path, body)

    def _is_authorized(self):
        """기능적 설명: 요청의 토큰이 서버에 설정한 토큰과 같은지 확인한다.

        코드적 해석: Authorization 헤더가 'Bearer 토큰' 형식인지 보고, 토큰을 걸리는 시간이 일정한 비교 함수로 대조한다.
        글자를 하나씩 비교하며 멈추는 방식은 응답 시간 차이로 토큰을 추측당할 수 있어 쓰지 않는다.

        Returns:
            토큰이 맞으면 True.
        """
        scheme, _, supplied = self.headers.get('Authorization', '').partition(' ')
        if scheme.lower() != 'bearer':
            return False
        return hmac.compare_digest(supplied.strip().encode('utf-8'), self.server.token)

    def _read_body(self):
        """기능적 설명: POST 요청의 본문을 상한 이내에서 읽는다.

        코드적 해석: Content-Length 헤더가 없거나 숫자가 아니면 411, 상한을 넘으면 본문을 읽기 전에 413을 돌려준다.
        검사를 통과하면 선언된 길이만큼만 읽어 반환한다. 오류 응답을 보낸 경우에는 None을 반환한다.

        Returns:
            본문 바이트. 오류 응답을 이미 보냈으면 None.
        """
        try:
            length = int(self.headers.get('Content-Length', ''))
        except ValueError:
            length = -1

        if length < 0:
            self._send_json(411, {'error': 'length_required'})
            return None
        if length > MAX_REQUEST_BYTES:
            self._send_json(413, {'error': 'request_too_large'})
            return None

        return self.rfile.read(length)

    def _forward(self, path, body):
        """기능적 설명: 요청을 AI 서버로 보내고 받은 응답을 그대로 돌려준다.

        코드적 해석: 클라이언트의 토큰은 AI 서버로 보내지 않고 본문과 Content-Type만 전달한다. AI 서버가 오류 상태로 응답하면
        그 상태 코드와 본문을 그대로 돌려준다. 연결하지 못하면 502, 시간 안에 응답이 없으면 504, 응답이 상한보다 크면 502를 돌려준다.

        Args:
            path: 전달할 경로.
            body: 전달할 본문. 본문이 없는 요청이면 None.
        """
        headers = {}
        if body is not None:
            headers['Content-Type'] = self.headers.get('Content-Type', 'application/json')

        upstream_request = request.Request(
            self.server.upstream + path, data=body, headers=headers, method=self.command,
        )
        try:
            with _DIRECT_OPENER.open(upstream_request, timeout=self.server.upstream_timeout) as response:
                status = response.status
                content_type = response.headers.get('Content-Type', 'application/json')
                content = response.read(MAX_RESPONSE_BYTES + 1)
        except error.HTTPError as exc:
            status = exc.code
            content_type = exc.headers.get('Content-Type', 'application/json')
            content = exc.read(MAX_RESPONSE_BYTES + 1)
        except (error.URLError, OSError) as exc:
            reason = exc.reason if isinstance(exc, error.URLError) else exc
            if isinstance(reason, TimeoutError):
                logger.warning('AI server timed out')
                self._send_json(504, {'error': 'upstream_timeout'})
            else:
                logger.warning('AI server unreachable: %s', type(reason).__name__)
                self._send_json(502, {'error': 'upstream_unreachable'})
            return

        if len(content) > MAX_RESPONSE_BYTES:
            logger.warning('AI server response exceeded the size limit')
            self._send_json(502, {'error': 'upstream_response_too_large'})
            return

        self._send_raw(status, content_type, content)

    def _send_json(self, status, payload, extra_headers=None):
        """기능적 설명: JSON 형식의 응답을 보낸다.

        코드적 해석: 내용을 JSON 문자열로 바꿔 _send_raw로 보낸다.

        Args:
            status: 응답 상태 코드.
            payload: 응답에 담을 딕셔너리.
            extra_headers: 추가로 넣을 헤더 딕셔너리.
        """
        self._send_raw(status, 'application/json', json.dumps(payload).encode('utf-8'), extra_headers)

    def _send_raw(self, status, content_type, content, extra_headers=None):
        """기능적 설명: 상태 코드와 본문을 담아 응답을 보낸다.

        코드적 해석: 상태 줄과 헤더를 쓰고 본문을 보낸다. HEAD 요청에는 규약에 따라 본문을 보내지 않는다.

        Args:
            status: 응답 상태 코드.
            content_type: 본문 형식.
            content: 본문 바이트.
            extra_headers: 추가로 넣을 헤더 딕셔너리.
        """
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Content-Length', str(len(content)))
        for name, value in (extra_headers or {}).items():
            self.send_header(name, value)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(content)


class ProxyServer(ThreadingHTTPServer):
    """기능적 설명: 요청마다 별도 스레드로 처리하는 프록시 서버.

    코드적 해석: 접속 주소와 함께 토큰, AI 서버 주소, 응답 대기 시간을 받아 보관하고, 처리기(ProxyHandler)가 서버 객체를 통해 읽어 쓴다.
    AI 응답을 기다리는 요청이 다른 요청을 막지 않도록 요청마다 스레드를 만든다.

    Attributes:
        token: 요청이 가져야 하는 토큰(바이트).
        upstream: 전달할 AI 서버 주소(끝의 /는 제거).
        upstream_timeout: AI 서버 응답을 기다리는 최대 시간(초).
    """

    daemon_threads = True

    def __init__(self, address, token, upstream, upstream_timeout):
        """기능적 설명: 프록시 서버를 만든다.

        코드적 해석: 지정한 주소에서 접속을 받도록 서버를 만들고 설정값을 보관한다.

        Args:
            address: (주소, 포트) 튜플.
            token: 요청이 가져야 하는 토큰(바이트).
            upstream: 전달할 AI 서버 주소.
            upstream_timeout: AI 서버 응답을 기다리는 최대 시간(초).
        """
        super().__init__(address, ProxyHandler)
        self.token = token
        self.upstream = upstream.rstrip('/')
        self.upstream_timeout = upstream_timeout


def read_token(environ):
    """기능적 설명: 환경 변수에서 프록시 토큰을 읽는다.

    코드적 해석: 토큰은 실행 명령에 적으면 프로세스 목록에 노출되므로 환경 변수로만 받는다.
    값이 없거나 최소 길이보다 짧으면 이유를 알리고 실행을 중단한다.

    Args:
        environ: 환경 변수 딕셔너리.

    Returns:
        토큰(바이트).

    Raises:
        SystemExit: 토큰이 없거나 너무 짧은 경우.
    """
    token = environ.get(TOKEN_ENV_NAME, '').strip()
    if len(token) < MIN_TOKEN_LENGTH:
        raise SystemExit(
            f'{TOKEN_ENV_NAME} 환경 변수에 {MIN_TOKEN_LENGTH}자 이상의 토큰을 지정해 주세요. '
            '예: openssl rand -hex 32'
        )
    return token.encode('utf-8')


def main():
    """기능적 설명: 프록시 서버를 실행한다.

    코드적 해석: 실행 옵션과 토큰을 읽어 서버를 만들고, 종료(Ctrl+C)될 때까지 요청을 받는다. 종료할 때 접속 대기를 닫는다.
    """
    parser = argparse.ArgumentParser(description='Mac mini AI 서버 앞단 토큰 확인 프록시')
    parser.add_argument('--host', default=DEFAULT_HOST, help='접속을 받을 주소 (기본 %(default)s)')
    parser.add_argument('--port', type=int, default=DEFAULT_PORT, help='접속을 받을 포트 (기본 %(default)s)')
    parser.add_argument('--upstream', default=DEFAULT_UPSTREAM, help='전달할 AI 서버 주소 (기본 %(default)s)')
    parser.add_argument(
        '--upstream-timeout', type=int, default=DEFAULT_UPSTREAM_TIMEOUT,
        help='AI 서버 응답을 기다리는 최대 시간(초) (기본 %(default)s)',
    )
    args = parser.parse_args()
    token = read_token(os.environ)

    logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')
    server = ProxyServer((args.host, args.port), token, args.upstream, args.upstream_timeout)
    logger.info('listening on %s:%s, forwarding to %s', args.host, args.port, args.upstream)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    sys.exit(main())
