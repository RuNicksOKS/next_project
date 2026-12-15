# AI 서버 프록시 테스트 (실행: ai_server 폴더에서 python3 -m unittest)
import json
import socket
import threading
import time
import unittest
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import proxy

TOKEN = 'test-token-0123456789abcdef'
BEARER = {'Authorization': f'Bearer {TOKEN}'}
CHAT_PATH = '/v1/chat/completions'
MODELS_PATH = '/v1/models'
CHAT_BODY = json.dumps({'messages': [{'role': 'user', 'content': '안녕'}]}).encode('utf-8')


class FakeUpstreamHandler(BaseHTTPRequestHandler):
    """기능적 설명: 테스트용 가짜 AI 서버의 요청 처리기.

    코드적 해석: 받은 요청을 서버 객체의 기록 목록에 남기고, 서버 객체에 지정된 상태 코드와 본문으로 응답한다.
    """

    def do_GET(self):
        """기능적 설명: 요청을 기록하고 미리 정한 응답을 보낸다.

        코드적 해석: 본문을 읽어 기록하고, 지정된 지연 시간만큼 기다린 뒤 지정된 상태와 본문으로 응답한다. POST도 같은 함수를 쓴다.
        """
        length = int(self.headers.get('Content-Length', 0))
        self.server.received.append({
            'method': self.command,
            'path': self.path,
            'headers': {name.lower(): value for name, value in self.headers.items()},
            'body': self.rfile.read(length),
        })
        time.sleep(self.server.delay)
        self.send_response(self.server.status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(self.server.reply)))
        self.end_headers()
        self.wfile.write(self.server.reply)

    do_POST = do_GET

    def log_message(self, format, *args):
        """기능적 설명: 테스트 출력이 어지러워지지 않도록 접속 기록을 남기지 않는다.

        코드적 해석: 아무 동작도 하지 않는다.

        Args:
            format: 기록 문장 형식.
            *args: 형식에 채울 값.
        """


class FakeUpstream(ThreadingHTTPServer):
    """기능적 설명: 테스트용 가짜 AI 서버.

    코드적 해석: 빈 포트에서 요청을 받고, 받은 요청 기록과 응답 설정(상태, 본문, 지연)을 보관한다.
    """

    daemon_threads = True

    def __init__(self):
        """기능적 설명: 가짜 AI 서버를 만든다.

        코드적 해석: 운영체제가 정한 빈 포트에서 접속을 받도록 하고 응답 설정을 기본값으로 채운다.
        """
        super().__init__(('127.0.0.1', 0), FakeUpstreamHandler)
        self.reset()

    def reset(self):
        """기능적 설명: 기록과 응답 설정을 처음 상태로 되돌린다.

        코드적 해석: 받은 요청 목록을 비우고 정상(200) 응답, 지연 없음으로 되돌린다.
        """
        self.received = []
        self.status = 200
        self.reply = b'{"choices": [{"message": {"content": "ok"}}]}'
        self.delay = 0


def start(server):
    """기능적 설명: 서버를 별도 스레드에서 실행한다.

    코드적 해석: 요청을 받는 반복문을 데몬 스레드로 시작한다.

    Args:
        server: 실행할 서버.
    """
    threading.Thread(target=server.serve_forever, daemon=True).start()


def stop(server):
    """기능적 설명: 서버를 멈추고 접속 대기를 닫는다.

    코드적 해석: 반복문을 멈추게 한 뒤 소켓을 닫는다.

    Args:
        server: 멈출 서버.
    """
    server.shutdown()
    server.server_close()


class ProxyTests(unittest.TestCase):
    """기능적 설명: 프록시의 검증.

    코드적 해석: 가짜 AI 서버 앞에 실제 프록시를 띄우고 정상 전달, 토큰 오류, 허용되지 않은 경로, 크기 제한, AI 서버 오류를 확인한다.
    """

    @classmethod
    def setUpClass(cls):
        """기능적 설명: 가짜 AI 서버와 프록시를 실행한다.

        코드적 해석: 가짜 AI 서버를 띄우고, 그 주소로 전달하는 프록시를 띄운다.
        """
        cls.upstream = FakeUpstream()
        start(cls.upstream)
        cls.proxy = proxy.ProxyServer(
            ('127.0.0.1', 0), TOKEN.encode(), f'http://127.0.0.1:{cls.upstream.server_port}', 5,
        )
        start(cls.proxy)

    @classmethod
    def tearDownClass(cls):
        """기능적 설명: 테스트용 서버를 모두 멈춘다.

        코드적 해석: 프록시와 가짜 AI 서버를 차례로 멈춘다.
        """
        stop(cls.proxy)
        stop(cls.upstream)

    def setUp(self):
        """기능적 설명: 각 테스트 전에 가짜 AI 서버의 상태를 초기화한다.

        코드적 해석: 이전 테스트의 기록과 응답 설정을 지운다.
        """
        self.upstream.reset()

    def call(self, method, path, body=None, headers=None, server=None):
        """기능적 설명: 프록시에 요청을 보내고 응답을 받는다.

        코드적 해석: 프록시 주소로 연결해 요청을 보내고 상태 코드와 본문, 헤더를 돌려준다.

        Args:
            method: 요청 메서드.
            path: 요청 경로.
            body: 요청 본문 바이트.
            headers: 요청 헤더.
            server: 요청할 프록시. 없으면 기본 프록시.

        Returns:
            (상태 코드, 본문 바이트, 응답 헤더 딕셔너리) 튜플.
        """
        target = server or self.proxy
        connection = HTTPConnection('127.0.0.1', target.server_port, timeout=10)
        try:
            connection.request(method, path, body=body, headers=headers or {})
            response = connection.getresponse()
            return response.status, response.read(), dict(response.getheaders())
        finally:
            connection.close()

    def raw_call(self, request_bytes):
        """기능적 설명: HTTP 요청을 직접 만들어 보내고 첫 줄의 상태 코드를 받는다.

        코드적 해석: 라이브러리가 자동으로 넣는 헤더 없이 원하는 요청을 그대로 보내고, 연결이 닫힐 때까지 받은 응답의 상태 코드를 반환한다.

        Args:
            request_bytes: 보낼 요청 전체.

        Returns:
            응답 상태 코드.
        """
        with socket.create_connection(('127.0.0.1', self.proxy.server_port), timeout=10) as connection:
            connection.sendall(request_bytes)
            data = b''
            while True:
                chunk = connection.recv(4096)
                if not chunk:
                    break
                data += chunk
        return int(data.split(b' ', 2)[1])

    def test_forwards_chat_request(self):
        """기능적 설명: 채팅 요청 전달 확인.

        코드적 해석: 올바른 토큰의 POST가 AI 서버에 같은 본문으로 전달되고, 응답이 그대로 돌아오며, 토큰은 AI 서버로 넘어가지 않는지 확인.
        """
        status, body, _ = self.call(
            'POST', CHAT_PATH, CHAT_BODY, {**BEARER, 'Content-Type': 'application/json'},
        )

        self.assertEqual(status, 200)
        self.assertEqual(json.loads(body)['choices'][0]['message']['content'], 'ok')
        self.assertEqual(len(self.upstream.received), 1)
        received = self.upstream.received[0]
        self.assertEqual(received['method'], 'POST')
        self.assertEqual(received['path'], CHAT_PATH)
        self.assertEqual(received['body'], CHAT_BODY)
        self.assertEqual(received['headers']['content-type'], 'application/json')
        self.assertNotIn('authorization', received['headers'])

    def test_forwards_models_request(self):
        """기능적 설명: 모델 목록 요청 전달 확인.

        코드적 해석: 올바른 토큰의 GET이 AI 서버에 전달되고 200이 돌아오는지 확인.
        """
        status, _, _ = self.call('GET', MODELS_PATH, headers=BEARER)

        self.assertEqual(status, 200)
        self.assertEqual(self.upstream.received[0]['path'], MODELS_PATH)

    def test_query_string_is_not_forwarded(self):
        """기능적 설명: 쿼리 문자열 비전달 확인.

        코드적 해석: 허용된 경로 뒤에 쿼리가 붙어도 허용되며, AI 서버에는 경로만 전달되는지 확인.
        """
        status, _, _ = self.call('GET', MODELS_PATH + '?x=1', headers=BEARER)

        self.assertEqual(status, 200)
        self.assertEqual(self.upstream.received[0]['path'], MODELS_PATH)

    def test_rejects_missing_or_wrong_token(self):
        """기능적 설명: 토큰 오류 거부 확인.

        코드적 해석: 헤더 없음, 틀린 토큰, 일부만 맞는 토큰, 빈 토큰, 다른 인증 방식은 모두 401이고 AI 서버로 전달되지 않는지 확인.
        """
        wrong_headers = [
            {},
            {'Authorization': 'Bearer wrong-token'},
            {'Authorization': f'Bearer {TOKEN[:-1]}'},
            {'Authorization': f'Bearer {TOKEN}x'},
            {'Authorization': 'Bearer '},
            {'Authorization': TOKEN},
            {'Authorization': f'Basic {TOKEN}'},
        ]
        for headers in wrong_headers:
            with self.subTest(headers=headers):
                status, _, response_headers = self.call('POST', CHAT_PATH, CHAT_BODY, headers)

                self.assertEqual(status, 401)
                self.assertEqual(response_headers.get('WWW-Authenticate'), 'Bearer')

        self.assertEqual(self.upstream.received, [])

    def test_unauthorized_request_to_unknown_path_is_401(self):
        """기능적 설명: 토큰 없는 요청에 경로 정보를 알려주지 않는지 확인.

        코드적 해석: 토큰이 없으면 없는 경로를 요청해도 404가 아니라 401이 돌아오는지 확인.
        """
        status, _, _ = self.call('GET', '/admin')

        self.assertEqual(status, 401)

    def test_rejects_paths_and_methods_not_allowed(self):
        """기능적 설명: 허용되지 않은 경로와 메서드 거부 확인.

        코드적 해석: 올바른 토큰이라도 다른 경로, 허용된 경로의 다른 메서드, 그 밖의 메서드는 404이고 AI 서버로 전달되지 않는지 확인.
        """
        blocked = [
            ('GET', '/'),
            ('GET', CHAT_PATH),
            ('POST', MODELS_PATH),
            ('GET', '/v1/completions'),
            ('POST', '/v1/chat/completions/extra'),
            ('GET', '/v1/../models'),
            ('DELETE', MODELS_PATH),
            ('PUT', CHAT_PATH),
            ('HEAD', MODELS_PATH),
        ]
        for method, path in blocked:
            with self.subTest(method=method, path=path):
                status, _, _ = self.call(method, path, headers=BEARER)

                self.assertEqual(status, 404)

        self.assertEqual(self.upstream.received, [])

    def test_post_without_content_length(self):
        """기능적 설명: 본문 길이가 없는 POST 거부 확인.

        코드적 해석: Content-Length가 없는 POST는 411이고 AI 서버로 전달되지 않는지 확인.
        """
        request_bytes = (
            f'POST {CHAT_PATH} HTTP/1.1\r\nHost: x\r\nAuthorization: Bearer {TOKEN}\r\n\r\n'
        ).encode()

        self.assertEqual(self.raw_call(request_bytes), 411)
        self.assertEqual(self.upstream.received, [])

    def test_request_size_boundary(self):
        """기능적 설명: 요청 크기 경계 확인.

        코드적 해석: 상한 크기의 본문은 전달되고, 1바이트 초과는 본문을 읽기 전에 413으로 거부되는지 확인.
        """
        allowed_body = b'a' * proxy.MAX_REQUEST_BYTES
        status, _, _ = self.call('POST', CHAT_PATH, allowed_body, BEARER)
        self.assertEqual(status, 200)
        self.assertEqual(len(self.upstream.received[0]['body']), proxy.MAX_REQUEST_BYTES)

        self.upstream.reset()
        too_large = (
            f'POST {CHAT_PATH} HTTP/1.1\r\nHost: x\r\nAuthorization: Bearer {TOKEN}\r\n'
            f'Content-Length: {proxy.MAX_REQUEST_BYTES + 1}\r\n\r\n'
        ).encode()
        self.assertEqual(self.raw_call(too_large), 413)
        self.assertEqual(self.upstream.received, [])

    def test_passes_upstream_error_status(self):
        """기능적 설명: AI 서버 오류 응답 전달 확인.

        코드적 해석: AI 서버가 400, 500으로 응답하면 같은 상태 코드와 본문이 그대로 돌아오는지 확인.
        """
        for upstream_status in (400, 500):
            with self.subTest(status=upstream_status):
                self.upstream.status = upstream_status
                self.upstream.reply = b'{"error": "from upstream"}'

                status, body, _ = self.call('POST', CHAT_PATH, CHAT_BODY, BEARER)

                self.assertEqual(status, upstream_status)
                self.assertEqual(json.loads(body), {'error': 'from upstream'})

    def test_response_size_limit(self):
        """기능적 설명: 응답 크기 상한 확인.

        코드적 해석: AI 서버 응답이 상한보다 크면 그대로 전달하지 않고 502를 돌려주는지 확인.
        """
        self.upstream.reply = b'a' * (proxy.MAX_RESPONSE_BYTES + 1)

        status, _, _ = self.call('POST', CHAT_PATH, CHAT_BODY, BEARER)

        self.assertEqual(status, 502)

    def test_upstream_unreachable(self):
        """기능적 설명: AI 서버 중단 시 응답 확인.

        코드적 해석: 아무도 접속을 받지 않는 포트로 전달하는 프록시가 502를 돌려주는지 확인.
        """
        with socket.socket() as probe:
            probe.bind(('127.0.0.1', 0))
            closed_port = probe.getsockname()[1]
        dead_upstream_proxy = proxy.ProxyServer(
            ('127.0.0.1', 0), TOKEN.encode(), f'http://127.0.0.1:{closed_port}', 5,
        )
        start(dead_upstream_proxy)
        self.addCleanup(stop, dead_upstream_proxy)

        status, _, _ = self.call('POST', CHAT_PATH, CHAT_BODY, BEARER, server=dead_upstream_proxy)

        self.assertEqual(status, 502)

    def test_upstream_timeout(self):
        """기능적 설명: AI 서버 응답 지연 시 응답 확인.

        코드적 해석: 대기 시간보다 늦게 응답하는 AI 서버에 대해 504를 돌려주는지 확인.
        """
        self.upstream.delay = 1
        slow_proxy = proxy.ProxyServer(
            ('127.0.0.1', 0), TOKEN.encode(), f'http://127.0.0.1:{self.upstream.server_port}', 0.3,
        )
        start(slow_proxy)
        self.addCleanup(stop, slow_proxy)

        status, _, _ = self.call('POST', CHAT_PATH, CHAT_BODY, BEARER, server=slow_proxy)

        self.assertEqual(status, 504)


class ReadTokenTests(unittest.TestCase):
    """기능적 설명: 토큰 환경 변수 읽기의 검증.

    코드적 해석: 없는 경우, 너무 짧은 경우, 정상인 경우를 확인한다.
    """

    def test_rejects_missing_or_short_token(self):
        """기능적 설명: 토큰이 없거나 짧으면 실행을 중단하는지 확인.

        코드적 해석: 환경 변수가 없는 경우, 공백뿐인 경우, 최소 길이보다 1자 짧은 경우 SystemExit가 나는지 확인.
        """
        for environ in ({}, {proxy.TOKEN_ENV_NAME: '   '}, {proxy.TOKEN_ENV_NAME: 'a' * (proxy.MIN_TOKEN_LENGTH - 1)}):
            with self.subTest(environ=environ):
                with self.assertRaises(SystemExit):
                    proxy.read_token(environ)

    def test_accepts_token_of_minimum_length(self):
        """기능적 설명: 최소 길이 토큰 허용 확인.

        코드적 해석: 최소 길이의 토큰이 앞뒤 공백이 제거된 바이트로 반환되는지 확인.
        """
        token = 'a' * proxy.MIN_TOKEN_LENGTH

        self.assertEqual(proxy.read_token({proxy.TOKEN_ENV_NAME: f' {token} '}), token.encode())


if __name__ == '__main__':
    unittest.main()
