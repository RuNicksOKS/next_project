# AI 채팅 API와 AI 서버 호출 테스트
import io
import json
from unittest.mock import MagicMock, patch
from urllib import error

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings
from rest_framework.test import APIClient, APITestCase
from rest_framework.throttling import SimpleRateThrottle

from apps.auth.models import User

from .. import concurrency
from ..chat.serializers import (
    MAX_HISTORY_CHARS,
    MAX_HISTORY_MESSAGES,
    MAX_MESSAGE_LENGTH,
    validate_chat_messages,
)
from ..chat.throttles import ChatThrottle
from ..llm import AiServerError, request_reply

LOGIN_URL = '/api/test/login/'
ME_URL = '/api/test/me/'
CHAT_URL = '/api/test/chat/'
GUEST_LOGIN_URL = '/api/test/guest_login/'
PASSWORD = 'Old-pass1!'
FRONTEND_ORIGIN = 'http://localhost:3000'
REPLY_FUNCTION = 'apps.ai_chat.chat.views.request_reply'


def user_message(content):
    """기능적 설명: 회원 메시지 한 개를 만든다.

    코드적 해석: role이 user인 메시지 딕셔너리를 반환한다.

    Args:
        content: 메시지 글.

    Returns:
        메시지 딕셔너리.
    """
    return {'role': 'user', 'content': content}


def assistant_message(content):
    """기능적 설명: AI 메시지 한 개를 만든다.

    코드적 해석: role이 assistant인 메시지 딕셔너리를 반환한다.

    Args:
        content: 메시지 글.

    Returns:
        메시지 딕셔너리.
    """
    return {'role': 'assistant', 'content': content}


class ChatApiTests(APITestCase):
    """기능적 설명: AI 채팅 API의 검증.

    코드적 해석: AI 서버 호출은 가짜로 바꾸고, 정상 응답, 입력 오류, AI 서버 오류, 동시 요청 제한, 로그인과 CSRF 권한을 확인한다.
    """

    def setUp(self):
        """기능적 설명: 로그인한 브라우저 상태 준비.

        코드적 해석: 회원을 만들어 로그인하고 CSRF 토큰을 받는다.
        """
        cache.clear()
        self.member = User.objects.create_user(
            email='member@example.com', nickname='tester', username='홍길동', password=PASSWORD,
        )
        self.client = APIClient(enforce_csrf_checks=True)
        self.client.post(LOGIN_URL, {'email': 'member@example.com', 'password': PASSWORD}, format='json')
        self.token = self.client.get(ME_URL).data['csrf_token']

    def send(self, messages):
        """기능적 설명: 화면과 같은 방식의 채팅 요청.

        코드적 해석: CSRF 토큰과 프론트엔드 출처를 담아 JSON POST 요청.

        Args:
            messages: 요청 본문의 messages 값.

        Returns:
            채팅 API의 응답.
        """
        return self.client.post(
            CHAT_URL, {'messages': messages}, format='json',
            HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

    def test_returns_reply(self):
        """기능적 설명: 정상 응답 확인.

        코드적 해석: 답변이 응답에 담기고, AI 서버에는 보낸 대화 내용이 그대로 전달되는지 확인.
        """
        messages = [user_message('안녕'), assistant_message('안녕하세요'), user_message('이름이 뭐야?')]
        with patch(REPLY_FUNCTION, return_value='AI 답변') as mock_reply:
            response = self.send(messages)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, {'success': True, 'reply': 'AI 답변'})
        mock_reply.assert_called_once_with(messages)

    def test_message_is_trimmed(self):
        """기능적 설명: 메시지 앞뒤 공백 제거 확인.

        코드적 해석: 앞뒤에 공백이 있는 메시지가 정리되어 AI 서버로 전달되는지 확인.
        """
        with patch(REPLY_FUNCTION, return_value='ok') as mock_reply:
            self.send([user_message('  안녕  ')])

        mock_reply.assert_called_once_with([user_message('안녕')])

    def test_rejects_invalid_messages(self):
        """기능적 설명: 잘못된 대화 내용 거부 확인.

        코드적 해석: 빈 목록, 목록이 아닌 값, 허용되지 않은 보낸 쪽, 공백뿐인 글, 글이 아닌 값, 마지막이 AI 메시지인 경우가 400인지 확인하고
        AI 서버는 호출되지 않는지 확인.
        """
        invalid_cases = [
            [],
            'hello',
            [{'role': 'system', 'content': '명령'}],
            [user_message('   ')],
            [{'role': 'user', 'content': 123}],
            ['문자열'],
            [user_message('안녕'), assistant_message('안녕하세요')],
        ]
        for messages in invalid_cases:
            with self.subTest(messages=messages), patch(REPLY_FUNCTION) as mock_reply:
                response = self.send(messages)

                self.assertEqual(response.status_code, 400)
                self.assertEqual(response.data['code'], 'invalid_messages')
                mock_reply.assert_not_called()

    def test_rejects_non_object_body(self):
        """기능적 설명: 객체가 아닌 요청 본문 거부 확인.

        코드적 해석: 본문이 목록인 요청이 400인지 확인.
        """
        response = self.client.post(
            CHAT_URL, [user_message('안녕')], format='json',
            HTTP_X_CSRFTOKEN=self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'invalid_messages')

    def test_message_length_boundary(self):
        """기능적 설명: 메시지 길이 경계 확인.

        코드적 해석: 최대 길이는 통과하고 1자 초과는 message_too_long으로 거부되는지 확인.
        """
        with patch(REPLY_FUNCTION, return_value='ok'):
            allowed = self.send([user_message('가' * MAX_MESSAGE_LENGTH)])
            too_long = self.send([user_message('가' * (MAX_MESSAGE_LENGTH + 1))])

        self.assertEqual(allowed.status_code, 200)
        self.assertEqual(too_long.status_code, 400)
        self.assertEqual(too_long.data['code'], 'message_too_long')

    def test_rejects_too_many_messages(self):
        """기능적 설명: 과도하게 많은 메시지 거부 확인.

        코드적 해석: 받아들이는 최대 개수를 넘는 요청이 400인지 확인.
        """
        messages = [user_message('안녕')] * 101

        response = self.send(messages)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data['code'], 'invalid_messages')

    def test_ai_server_failure(self):
        """기능적 설명: AI 서버 오류 응답 확인.

        코드적 해석: AI 서버에서 답변을 받지 못하면 502와 ai_unavailable을 반환하고, 처리 중 표시가 남지 않아 바로 다시 보낼 수 있는지 확인.
        """
        with patch(REPLY_FUNCTION, side_effect=AiServerError):
            failed = self.send([user_message('안녕')])
        with patch(REPLY_FUNCTION, return_value='ok'):
            retried = self.send([user_message('안녕')])

        self.assertEqual(failed.status_code, 502)
        self.assertEqual(failed.data['code'], 'ai_unavailable')
        self.assertEqual(retried.status_code, 200)

    def test_rejects_while_previous_request_is_running(self):
        """기능적 설명: 같은 회원의 동시 요청 제한 확인.

        코드적 해석: 이전 요청이 처리 중이라는 표시가 있으면 409를 반환하고 AI 서버를 호출하지 않으며, 그 표시를 지우지 않는지 확인.
        """
        key = concurrency.member_lock_key(self.member.pk)
        cache.set(key, True, timeout=60)

        with patch(REPLY_FUNCTION) as mock_reply:
            response = self.send([user_message('안녕')])

        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.data['code'], 'chat_in_progress')
        mock_reply.assert_not_called()
        self.assertIsNotNone(cache.get(key))

    def test_rejects_when_server_is_busy(self):
        """기능적 설명: AI 서버 처리 자리가 없을 때의 응답 확인.

        코드적 해석: 대기 시간 안에 자리를 얻지 못하면 503과 ai_busy를 반환하고, 회원의 처리 중 표시는 정리되는지 확인.
        """
        with patch.object(concurrency._slots, 'acquire', return_value=False), patch(REPLY_FUNCTION) as mock_reply:
            response = self.send([user_message('안녕')])

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.data['code'], 'ai_busy')
        mock_reply.assert_not_called()
        self.assertIsNone(cache.get(concurrency.member_lock_key(self.member.pk)))

    def test_other_member_is_not_blocked(self):
        """기능적 설명: 다른 회원의 처리 중 표시가 영향을 주지 않는지 확인.

        코드적 해석: 다른 회원 번호로 처리 중 표시가 있어도 내 요청은 정상 처리되는지 확인.
        """
        cache.set(concurrency.member_lock_key(self.member.pk + 1000), True, timeout=60)

        with patch(REPLY_FUNCTION, return_value='ok'):
            response = self.send([user_message('안녕')])

        self.assertEqual(response.status_code, 200)

    def test_requires_login(self):
        """기능적 설명: 로그인 권한 확인.

        코드적 해석: 로그인하지 않은 요청이 401이고 AI 서버를 호출하지 않는지 확인.
        """
        with patch(REPLY_FUNCTION) as mock_reply:
            response = APIClient().post(CHAT_URL, {'messages': [user_message('안녕')]}, format='json')

        self.assertEqual(response.status_code, 401)
        mock_reply.assert_not_called()

    def test_requires_csrf_token(self):
        """기능적 설명: CSRF 검사 확인.

        코드적 해석: 로그인했지만 CSRF 토큰이 없는 요청이 403인지 확인.
        """
        with patch(REPLY_FUNCTION) as mock_reply:
            response = self.client.post(
                CHAT_URL, {'messages': [user_message('안녕')]}, format='json', HTTP_ORIGIN=FRONTEND_ORIGIN,
            )

        self.assertEqual(response.status_code, 403)
        mock_reply.assert_not_called()

    def test_rejects_other_methods(self):
        """기능적 설명: 허용하지 않는 메서드 확인.

        코드적 해석: GET 요청이 405인지 확인.
        """
        self.assertEqual(self.client.get(CHAT_URL).status_code, 405)

    def test_throttle(self):
        """기능적 설명: 요청 횟수 제한 확인.

        코드적 해석: 허용 횟수를 1회로 낮추면 두 번째 요청이 429인지 확인.
        """
        with patch.object(ChatThrottle, 'get_rate', return_value='1/min'), patch(REPLY_FUNCTION, return_value='ok'):
            first = self.send([user_message('안녕')])
            second = self.send([user_message('안녕')])

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 429)


class GuestChatApiTests(APITestCase):
    """기능적 설명: 게스트의 AI 채팅 API 검증.

    코드적 해석: 게스트의 정상 사용, CSRF 검사, 대기 없는 거절, 개인 및 전체 요청 횟수 제한을 확인한다.
    """

    def setUp(self):
        """기능적 설명: 게스트 브라우저 상태 준비.

        코드적 해석: 요청 횟수 기록을 지우고 게스트 한 명을 만든다.
        """
        cache.clear()
        self.client, self.token = self.enter_as_guest()

    def enter_as_guest(self):
        """기능적 설명: 새 게스트 브라우저를 만든다.

        코드적 해석: 게스트 로그인 후 CSRF 토큰을 받는다.

        Returns:
            (클라이언트, CSRF 토큰) 튜플.
        """
        client = APIClient(enforce_csrf_checks=True)
        client.post(GUEST_LOGIN_URL, {}, format='json')
        return client, client.get(ME_URL).data['csrf_token']

    def send(self, client=None, token=None):
        """기능적 설명: 게스트의 채팅 요청.

        코드적 해석: 지정한 게스트(없으면 기본 게스트)로 메시지 하나를 보낸다.

        Args:
            client: 게스트의 클라이언트.
            token: 그 게스트의 CSRF 토큰.

        Returns:
            채팅 API의 응답.
        """
        return (client or self.client).post(
            CHAT_URL, {'messages': [user_message('안녕')]}, format='json',
            HTTP_X_CSRFTOKEN=token or self.token, HTTP_ORIGIN=FRONTEND_ORIGIN,
        )

    def test_returns_reply(self):
        """기능적 설명: 게스트의 정상 응답 확인.

        코드적 해석: 게스트 요청이 200과 답변을 받는지 확인.
        """
        with patch(REPLY_FUNCTION, return_value='AI 답변'):
            response = self.send()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['reply'], 'AI 답변')

    def test_requires_csrf_token(self):
        """기능적 설명: 게스트의 CSRF 검사 확인.

        코드적 해석: 토큰 없는 요청이 403이고 AI 서버를 호출하지 않는지 확인.
        """
        with patch(REPLY_FUNCTION) as mock_reply:
            response = self.client.post(
                CHAT_URL, {'messages': [user_message('안녕')]}, format='json', HTTP_ORIGIN=FRONTEND_ORIGIN,
            )

        self.assertEqual(response.status_code, 403)
        mock_reply.assert_not_called()

    def test_does_not_wait_when_server_is_busy(self):
        """기능적 설명: 게스트는 대기하지 않는지 확인.

        코드적 해석: 처리 자리가 없으면 대기 시간 0으로 확인한 뒤 503을 반환하는지 확인.
        """
        with patch.object(concurrency._slots, 'acquire', return_value=False) as mock_acquire:
            response = self.send()

        self.assertEqual(response.status_code, 503)
        mock_acquire.assert_called_once_with(timeout=0)

    def test_session_throttle_does_not_use_total_quota(self):
        """기능적 설명: 개인 제한에 걸린 요청이 전체 횟수를 쓰지 않는지 확인.

        코드적 해석: 개인 1회, 전체 2회로 낮춘 뒤 한 게스트가 반복 요청해도 다른 게스트는 한 번 보낼 수 있고,
        전체 횟수를 모두 쓰면 새 게스트도 429인지 확인.
        """
        rates = {'guest_chat': '1/min', 'guest_chat_total': '2/hour'}
        second_guest = self.enter_as_guest()
        third_guest = self.enter_as_guest()

        with patch.dict(SimpleRateThrottle.THROTTLE_RATES, rates), patch(REPLY_FUNCTION, return_value='ok'):
            first = self.send()
            repeated = [self.send() for _ in range(3)]
            other = self.send(*second_guest)
            over_total = self.send(*third_guest)

        self.assertEqual(first.status_code, 200)
        self.assertEqual([response.status_code for response in repeated], [429, 429, 429])
        self.assertEqual(other.status_code, 200)
        self.assertEqual(over_total.status_code, 429)

    def test_member_limit_is_not_applied_to_guest(self):
        """기능적 설명: 게스트에게 회원용 제한을 적용하지 않는지 확인.

        코드적 해석: 회원용 제한을 1회로 낮춰도 게스트는 두 번 보낼 수 있는지 확인.
        """
        with patch.object(ChatThrottle, 'get_rate', return_value='1/min'), patch(REPLY_FUNCTION, return_value='ok'):
            first = self.send()
            second = self.send()

        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 200)


class ChatHistoryTests(SimpleTestCase):
    """기능적 설명: 긴 대화를 AI가 처리할 수 있는 길이로 줄이는 규칙의 검증.

    코드적 해석: 메시지 수와 글자 수 상한, 마지막 메시지 보존, 회원 메시지로 시작하는지를 확인한다.
    """

    def test_keeps_only_recent_messages(self):
        """기능적 설명: 메시지 수 상한 확인.

        코드적 해석: 오래된 메시지는 버려지고 최근 메시지가 상한만큼 남으며 마지막 메시지가 유지되는지 확인.
        """
        messages = []
        for number in range(30):
            messages.append(user_message(f'질문{number}'))
            messages.append(assistant_message(f'답변{number}'))
        messages.append(user_message('마지막'))

        trimmed, error_code = validate_chat_messages({'messages': messages})

        self.assertIsNone(error_code)
        self.assertLessEqual(len(trimmed), MAX_HISTORY_MESSAGES)
        self.assertEqual(trimmed[-1], user_message('마지막'))
        self.assertEqual(trimmed[0]['role'], 'user')

    def test_keeps_recent_messages_within_char_limit(self):
        """기능적 설명: 글자 수 상한 확인.

        코드적 해석: 긴 메시지가 쌓이면 전체 글자 수가 상한 이내로 줄고 마지막 메시지는 항상 남는지 확인.
        """
        messages = [
            user_message('가' * 3000), assistant_message('나' * 3000),
            user_message('다' * 3000), assistant_message('라' * 3000),
            user_message('마' * 3000),
        ]

        trimmed, _ = validate_chat_messages({'messages': messages})

        self.assertLessEqual(sum(len(message['content']) for message in trimmed), MAX_HISTORY_CHARS)
        self.assertEqual(trimmed[-1]['content'], '마' * 3000)
        self.assertEqual(trimmed[0]['role'], 'user')

    def test_last_message_survives_when_alone_exceeds_budget(self):
        """기능적 설명: 마지막 메시지 보존 확인.

        코드적 해석: 이전 대화가 길어도 최대 길이의 마지막 메시지 하나는 반드시 남는지 확인.
        """
        messages = [user_message('가' * 4000), assistant_message('나' * 4000), user_message('다' * 4000)]

        trimmed, _ = validate_chat_messages({'messages': messages})

        self.assertEqual(trimmed[-1]['content'], '다' * 4000)


@override_settings(
    AI_CHAT_BASE_URL='http://ai.example:8081/',
    AI_CHAT_API_TOKEN='secret-token',
    AI_CHAT_MODEL='default_model',
    AI_CHAT_TIMEOUT=5,
    AI_CHAT_MAX_TOKENS=256,
)
class RequestReplyTests(SimpleTestCase):
    """기능적 설명: AI 서버 호출 함수의 검증.

    코드적 해석: 실제 연결 대신 가짜 응답을 사용해 요청 형식과 응답 해석, 각종 실패가 AiServerError로 바뀌는지 확인한다.
    """

    def fake_response(self, body):
        """기능적 설명: AI 서버의 가짜 응답 만들기.

        코드적 해석: with 문으로 열 수 있고 read()가 주어진 본문을 돌려주는 가짜 응답을 반환한다.

        Args:
            body: 응답 본문 바이트.

        Returns:
            가짜 응답 객체.
        """
        response = MagicMock()
        response.__enter__.return_value = response
        response.read.return_value = body
        return response

    def completion(self, content):
        """기능적 설명: 정상 응답 본문 만들기.

        코드적 해석: OpenAI 호환 형식의 JSON 바이트를 반환한다.

        Args:
            content: 답변 글.

        Returns:
            응답 본문 바이트.
        """
        return json.dumps({'choices': [{'message': {'role': 'assistant', 'content': content}}]}).encode()

    def test_sends_expected_request_and_returns_reply(self):
        """기능적 설명: 요청 형식과 정상 응답 확인.

        코드적 해석: 주소, 토큰 헤더, 모델, 대화 내용, 비스트리밍 설정이 맞게 전송되고 답변의 앞뒤 공백이 제거되는지 확인.
        """
        messages = [user_message('안녕')]
        with patch('apps.ai_chat.llm.request.urlopen', return_value=self.fake_response(self.completion(' 안녕하세요 \n'))) as mock_open:
            reply = request_reply(messages)

        ai_request = mock_open.call_args.args[0]
        body = json.loads(ai_request.data)
        self.assertEqual(reply, '안녕하세요')
        self.assertEqual(ai_request.full_url, 'http://ai.example:8081/v1/chat/completions')
        self.assertEqual(ai_request.get_header('Authorization'), 'Bearer secret-token')
        self.assertEqual(mock_open.call_args.kwargs['timeout'], 5)
        self.assertEqual(body, {
            'model': 'default_model', 'messages': messages, 'max_tokens': 256, 'stream': False,
        })

    @override_settings(AI_CHAT_HTTP_PROXY='http://localhost:1055')
    def test_uses_configured_proxy(self):
        """기능적 설명: 프록시 설정이 있으면 AI 요청이 그 프록시를 거치는지 확인.

        코드적 해석: build_opener에 전달된 프록시 주소와 요청 전송을 확인.
        """
        with patch('apps.ai_chat.llm.request.build_opener') as mock_build:
            mock_build.return_value.open.return_value = self.fake_response(self.completion('ok'))
            self.assertEqual(request_reply([{'role': 'user', 'content': 'hi'}]), 'ok')

        proxy_handler = mock_build.call_args.args[0]
        self.assertEqual(proxy_handler.proxies, {'http': 'http://localhost:1055'})

    @override_settings(AI_CHAT_API_TOKEN='')
    def test_omits_authorization_without_token(self):
        """기능적 설명: 토큰이 없을 때 헤더 생략 확인.

        코드적 해석: 토큰 설정이 비어 있으면 Authorization 헤더를 보내지 않는지 확인.
        """
        with patch('apps.ai_chat.llm.request.urlopen', return_value=self.fake_response(self.completion('ok'))) as mock_open:
            request_reply([user_message('안녕')])

        self.assertIsNone(mock_open.call_args.args[0].get_header('Authorization'))

    @override_settings(AI_CHAT_BASE_URL='')
    def test_fails_without_server_address(self):
        """기능적 설명: 서버 주소 미설정 확인.

        코드적 해석: 주소가 비어 있으면 연결을 시도하지 않고 AiServerError가 나는지 확인.
        """
        with patch('apps.ai_chat.llm.request.urlopen') as mock_open:
            with self.assertRaises(AiServerError):
                request_reply([user_message('안녕')])

        mock_open.assert_not_called()

    def test_failures_become_ai_server_error(self):
        """기능적 설명: 각종 실패의 변환 확인.

        코드적 해석: 연결 실패, 시간 초과, 오류 상태 응답, JSON이 아닌 응답, 형식이 다른 응답, 빈 답변이 모두 AiServerError가 되는지 확인.
        """
        http_error = error.HTTPError('http://ai.example', 401, 'Unauthorized', {}, io.BytesIO(b''))
        failing_calls = {
            'connection': {'side_effect': error.URLError('refused')},
            'timeout': {'side_effect': TimeoutError()},
            'http_error': {'side_effect': http_error},
            'not_json': {'return_value': self.fake_response(b'<html>')},
            'wrong_shape': {'return_value': self.fake_response(b'{"choices": []}')},
            'null_content': {'return_value': self.fake_response(json.dumps({'choices': [{'message': {'content': None}}]}).encode())},
            'empty_reply': {'return_value': self.fake_response(self.completion('   '))},
        }
        for name, behavior in failing_calls.items():
            with self.subTest(name), patch('apps.ai_chat.llm.request.urlopen', **behavior):
                with self.assertRaises(AiServerError):
                    request_reply([user_message('안녕')])
