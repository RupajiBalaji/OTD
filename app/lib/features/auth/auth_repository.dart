import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/api/api_client.dart';
import '../../core/api/endpoints.dart';
import 'auth_models.dart';

abstract class AuthRepository {
  bool validateName(String name) => name.trim().length >= 2;
  bool validateEmail(String email) => RegExp(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$').hasMatch(email.trim());
  bool validatePassword(String password) => password.length >= 8;

  Future<AuthResponse> login({
    required String email,
    required String password,
  });

  Future<AuthResponse> register({
    required String name,
    required String email,
    required String password,
  });

  Future<void> logout();

  Future<AuthUser?> currentUser();
}

class MockAuthRepository extends AuthRepository {
  AuthUser? _cachedUser;

  @override
  Future<AuthResponse> login({
    required String email,
    required String password,
  }) async {
    // Simulate backend network latency
    await Future.delayed(const Duration(milliseconds: 700));

    final user = AuthUser(
      id: 'usr_mock_001',
      name: email.split('@').first.capitalize(),
      email: email,
      role: 'user',
    );
    const tokens = AuthTokens(
      accessToken: 'jwt_mock_access_token_12345',
      refreshToken: 'jwt_mock_refresh_token_67890',
    );

    _cachedUser = user;
    return AuthResponse(user: user, tokens: tokens);
  }

  @override
  Future<AuthResponse> register({
    required String name,
    required String email,
    required String password,
  }) async {
    await Future.delayed(const Duration(milliseconds: 800));

    final user = AuthUser(
      id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
      name: name,
      email: email,
      role: 'user',
    );
    const tokens = AuthTokens(
      accessToken: 'jwt_mock_access_token_register_12345',
      refreshToken: 'jwt_mock_refresh_token_register_67890',
    );

    _cachedUser = user;
    return AuthResponse(user: user, tokens: tokens);
  }

  @override
  Future<void> logout() async {
    await Future.delayed(const Duration(milliseconds: 200));
    _cachedUser = null;
  }

  @override
  Future<AuthUser?> currentUser() async {
    return _cachedUser;
  }
}

extension StringExtension on String {
  String capitalize() {
    if (isEmpty) return this;
    return '${this[0].toUpperCase()}${substring(1)}';
  }
}

class AuthFailure implements Exception {
  final String message;
  const AuthFailure(this.message);
}

class ServerAuthRepository extends AuthRepository {
  ServerAuthRepository(this._dio);
  final Dio _dio;
  AuthResponse? _session;

  static AuthResponse decodeSession(Object? body, List<String> cookies) {
    const invalid = AuthFailure('The sign-in server returned an incomplete session.');
    if (body is! Map<String, dynamic> || body['success'] != true) {
      throw invalid;
    }
    final user = body['user'];
    final token = body['accessToken'];
    if (user is! Map<String, dynamic> || token is! String || token.trim().isEmpty) {
      throw invalid;
    }
    for (final field in ['id', 'name', 'email']) {
      final value = user[field];
      if (value is! String || value.trim().isEmpty) {
        throw invalid;
      }
    }
    final refresh = cookies
        .map((cookie) => cookie.split(';').first.trim())
        .firstWhere((pair) => pair.startsWith('refreshToken='), orElse: () => '');
    if (refresh.length <= 'refreshToken='.length) {
      throw invalid;
    }
    return AuthResponse(
      user: AuthUser.fromJson(user),
      tokens: AuthTokens(
        accessToken: token,
        refreshToken: Uri.decodeComponent(refresh.substring('refreshToken='.length)),
      ),
    );
  }

  Future<AuthResponse> _authenticate(String path, Map<String, String> data) async {
    final origin = Uri.tryParse(_dio.options.baseUrl);
    if (origin == null || origin.host.isEmpty || origin.userInfo.isNotEmpty ||
        (origin.scheme != 'https' &&
            !(origin.scheme == 'http' &&
              const ['localhost', '127.0.0.1', '10.0.2.2'].contains(origin.host)))) {
      throw const AuthFailure('Configure a secure OTD server URL.');
    }
    try {
      final result = await _dio.post<Object?>(path, data: data,
          options: Options(followRedirects: false));
      final session = decodeSession(result.data, result.headers['set-cookie'] ?? const []);
      _session = session;
      return session;
    } on DioException catch (error) {
      switch (error.response?.statusCode) {
        case 401:
          throw const AuthFailure('Check your email and password.');
        case 409:
          throw const AuthFailure('That email is already registered. Try signing in.');
        case 400:
        case 422:
          throw const AuthFailure('Check your details and try again.');
        default:
          throw const AuthFailure('Could not reach the OTD sign-in service. Try again later.');
      }
    }
  }

  @override
  Future<AuthResponse> login({required String email, required String password}) =>
      _authenticate(Endpoints.login, {'email': email.trim(), 'password': password});

  @override
  Future<AuthResponse> register({
    required String name, required String email, required String password,
  }) => _authenticate(Endpoints.register, {
    'name': name.trim(), 'email': email.trim(), 'password': password,
  });

  @override
  Future<AuthUser?> currentUser() async => _session?.user;

  @override
  Future<void> logout() async {
    final session = _session;
    _session = null;
    if (session == null) return;
    try {
      await _dio.post<Object?>(Endpoints.logout,
          data: {'refreshToken': session.tokens.refreshToken},
          options: Options(followRedirects: false));
    } on DioException {
      // Offline sign-out clears the in-memory session even if revocation fails.
    }
  }
}

final authRepositoryProvider = Provider<AuthRepository>((ref) {
  if (!Endpoints.hasConfiguredServer) return MockAuthRepository();
  final dio = ApiClient().dio;
  ref.onDispose(() => dio.close(force: true));
  return ServerAuthRepository(dio);
});
