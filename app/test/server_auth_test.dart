import 'package:fashion_companion_app/features/auth/auth_repository.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  const body = {
    'success': true,
    'user': {'id': 'u1', 'name': 'Sam', 'email': 'sam@example.com'},
    'accessToken': 'test-access',
  };

  test('reads Express access token and separate refresh cookie', () {
    final session = ServerAuthRepository.decodeSession(body, [
      'other=x; HttpOnly',
      'refreshToken=test%2Bvalue; HttpOnly; Path=/api/auth; SameSite=Strict',
    ]);
    expect(session.user.id, 'u1');
    expect(session.tokens.accessToken, 'test-access');
    expect(session.tokens.refreshToken, 'test+value');
  });

  test('rejects missing refresh cookie and incomplete server users', () {
    expect(() => ServerAuthRepository.decodeSession(body, []),
        throwsA(isA<AuthFailure>()));
    expect(() => ServerAuthRepository.decodeSession(
      {...body, 'user': <String, dynamic>{}}, ['refreshToken=test'],
    ), throwsA(isA<AuthFailure>()));
  });
}
