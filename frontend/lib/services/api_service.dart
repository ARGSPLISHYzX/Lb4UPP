import 'package:http/http.dart' as http;
import 'dart:convert';

class ApiService {
  static const String baseUrl = 'http://localhost:3000'; // Replace with your backend URL

  Future<http.Response> get(String endpoint) async {
    final url = Uri.parse('$baseUrl$endpoint');
    return await http.get(
      url,
      headers: <String, String>{
        'Content-Type': 'application/json',
      },
    );
  }

  Future<http.Response> post(String endpoint, dynamic body) async {
    final url = Uri.parse('$baseUrl$endpoint');
    return await http.post(
      url,
      headers: <String, String>{
        'Content-Type': 'application/json',
      },
      body: body,
    );
  }

  // Specific methods for dashboard data
  Future<Map<String, dynamic>> getDashboardData() async {
    try {
      final response = await get('/api/dashboard/stats');
      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Failed to load dashboard data: ${response.statusCode}');
      }
    } catch (e) {
      print('Error fetching dashboard data: $e');
      rethrow;
    }
  }

  // Methods for individual stats
  Future<int> getTotalStocks() async {
    try {
      final response = await get('/api/reports/stock');
      if (response.statusCode == 200) {
        final List<dynamic> stocks = json.decode(response.body);
        // Sum up all quantities
        int total = 0;
        for (var item in stocks) {
          total += item['totalQuantity'] ?? 0;
        }
        return total;
      } else {
        throw Exception('Failed to load stock data: ${response.statusCode}');
      }
    } catch (e) {
      print('Error fetching total stocks: $e');
      throw e;
    }
  }

  Future<int> getExpiredBatches() async {
    try {
      final response = await get('/api/reports/expired');
      if (response.statusCode == 200) {
        final List<dynamic> expiredBatches = json.decode(response.body);
        return expiredBatches.length;
      } else {
        throw Exception('Failed to load expired batches: ${response.statusCode}');
      }
    } catch (e) {
      print('Error fetching expired batches: $e');
      throw e;
    }
  }

  Future<int> getRecentMovements() async {
    try {
      // We would need to implement this endpoint in the backend
      // For now, it's a placeholder
      final response = await get('/api/movements/recent?hours=24');
      if (response.statusCode == 200) {
        final List<dynamic> movements = json.decode(response.body);
        return movements.length;
      } else {
        throw Exception('Failed to load recent movements: ${response.statusCode}');
      }
    } catch (e) {
      print('Error fetching recent movements: $e');
      throw e;
    }
  }
}