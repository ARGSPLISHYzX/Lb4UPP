import 'package:shared_preferences/shared_preferences.dart';

class JwtTokenService {
  static const String _tokenKey = 'jwt_token';

  // Save JWT token
  static Future<void> saveToken(String token) async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.setString(_tokenKey, token);
  }

  // Get JWT token
  static Future<String?> getToken() async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    return prefs.getString(_tokenKey);
  }

  // Remove JWT token
  static Future<void> removeToken() async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.remove(_tokenKey);
  }

  // Check if token is valid (has not expired)
  static bool isTokenValid(String? token) {
    if (token == null) {
      return false;
    }

    try {
      // For a full implementation, we would decode the JWT and check the exp claim
      // For now, we'll just return true if the token exists
      // In a real implementation, you'd want to check the token's expiration
      return true;
    } catch (e) {
      return false;
    }
  }
}